import re
import torch
import os
from transformers import AutoTokenizer, AutoModelForSeq2SeqLM, AutoConfig, BartConfig, BartForConditionalGeneration

class SimplConfig(BartConfig):
    model_type = "simpl"

class SimplForConditionalGeneration(BartForConditionalGeneration):
    config_class = SimplConfig

AutoConfig.register("simpl", SimplConfig)
AutoModelForSeq2SeqLM.register(SimplConfig, SimplForConditionalGeneration)

# 设备配置
DEVICE = torch.device("cuda" if torch.cuda.is_available() else "cpu")
print(f"[TextSimplifier] 使用设备: {DEVICE}")


class TextSimplifier:
    MAX_CHARS = 100
    MIN_CHARS = 10  # 小片段长度，避免产生过短的片段

    # 定义标点优先级（用于寻找分割点）
    PUNCTUATIONS = {
        'high': ['。', '！', '？', '.', '!', '?'],  # 句子结束符 - 最高优先级
        'medium': ['；', ';'],  # 分句符 - 中等优先级
        'low': ['，', ',', '、']  # 短语分隔符 - 低优先级
    }

    def __init__(self, model_name='simpl', device=None):
        self.model_name = model_name
        self.device = device if device else ("cuda" if torch.cuda.is_available() else "cpu")

        # 只加载simpl模型
        project_root = os.path.dirname(os.path.dirname(os.path.dirname(__file__)))
        model_path = os.path.join(project_root, "simplify_256", "simpl_best_model")
        model_path_display = os.path.relpath(model_path)  # 相对路径显示
        print(f"[TextSimplifier] 使用设备: {self.device}")
        print(f"[TextSimplifier] 加载模型: {model_path_display}")

        self.tokenizer = AutoTokenizer.from_pretrained(model_path)
        self.model = AutoModelForSeq2SeqLM.from_pretrained(model_path)
        self.model = self.model.to(self.device)
        self.model.eval()

        print("[TextSimplifier] 模型和分词器加载完成！")

    def _split_into_sentences(self, text):
        """将文本分割成完整句子，保留句末标点"""
        if not text:
            return []

        sentence_pattern = r'[^。！？.!?；;]+[。！？.!?；;]?'
        sentences = re.findall(sentence_pattern, text)

        result = []
        for s in sentences:
            s = s.strip()
            if s:
                result.append(s)

        if not result and text.strip():
            result = [text.strip()]

        return result

    def _split_long_sentence(self, sentence, max_length):
        """超长句子在短语边界分割，返回片段列表"""
        if len(sentence) <= max_length:
            return [sentence]

        chunks = []
        current_chunk = ""
        phrase_end_punct = {'，', ',', '、', '；', ';'}

        i = 0
        while i < len(sentence):
            char = sentence[i]

            if len(current_chunk) + 1 > max_length:
                if current_chunk:
                    chunks.append(current_chunk)
                current_chunk = char
            else:
                current_chunk += char

                if char in phrase_end_punct and len(current_chunk) >= max_length * 0.6:
                    chunks.append(current_chunk)
                    current_chunk = ""

            i += 1

        if current_chunk:
            chunks.append(current_chunk)

        if not chunks:
            chunks = [sentence[:max_length]]

        return chunks

    def _smart_split(self, text, max_length=100):
        """
        优化后的智能分割算法 - 先分句后组合策略

        策略:
        1. 先将文本按句子完整分割
        2. 将句子逐个加入块中，直到接近max_length
        3. 超长句子在短语边界(逗号、分号)分割
        4. 确保每个块既保留完整句子结构，又不超过长度限制
        """
        if not text:
            return []

        text = text.strip()
        if not text:
            return []

        if len(text) <= max_length:
            return [text]

        sentences = self._split_into_sentences(text)
        chunks = []
        current_chunk = ""

        for sentence in sentences:
            sentence_len = len(sentence)

            if sentence_len > self.MAX_CHARS:
                if current_chunk:
                    chunks.append(current_chunk)
                    current_chunk = ""

                sub_chunks = self._split_long_sentence(sentence, self.MAX_CHARS)
                chunks.extend(sub_chunks)
                continue

            if not current_chunk:
                current_chunk = sentence
            elif len(current_chunk) + sentence_len <= self.MAX_CHARS:
                current_chunk += sentence
            else:
                chunks.append(current_chunk)
                current_chunk = sentence

        if current_chunk:
            chunks.append(current_chunk)

        return [c for c in chunks if c.strip()]

    def _merge_results(self, results):
        """合并多个简化结果"""
        return "".join(results)



    def simplify(self, text, max_input_length=256, max_output_length=256, num_beams=4):
        if len(text) > self.MAX_CHARS:
            chunks = self._smart_split(text, self.MAX_CHARS)
            results = []
            for chunk in chunks:
                simplified_chunk = self._simplify_single(chunk, max_input_length, max_output_length, num_beams)
                results.append(simplified_chunk)
            return self._merge_results(results)

        return self._simplify_single(text, max_input_length, max_output_length, num_beams)

    def simplify_stream(self, text, max_input_length=256, max_output_length=256, num_beams=4):
        """流式简化文本，每处理完一个片段就 yield 返回"""
        if len(text) > self.MAX_CHARS:
            chunks = self._smart_split(text, self.MAX_CHARS)
            for chunk in chunks:
                simplified_chunk = self._simplify_single(chunk, max_input_length, max_output_length, num_beams)
                yield simplified_chunk
        else:
            yield self._simplify_single(text, max_input_length, max_output_length, num_beams)

    def _simplify_single(self, text, max_input_length=256, max_output_length=256, num_beams=4):
        """单个文本片段的简化处理"""
        # simpl模型推理
        inputs = self.tokenizer(
            text,
            return_tensors="pt",
            max_length=128,        # 固定 MAX_SEQ_LEN = 128
            padding="max_length",
            truncation=True,
            return_token_type_ids=False  # 关键修复
        ).to(self.device)

        with torch.no_grad():
            outputs = self.model.generate(
                **inputs,
                max_length=64,
                num_beams=4,
                repetition_penalty=1.2
            )

        result = self.tokenizer.decode(outputs[0], skip_special_tokens=True)
        # 去除字符间的空格
        result = result.replace(' ', '')
        return result

    def simplify_batch(self, texts, batch_size=8, **kwargs):
        results = []
        for i in range(0, len(texts), batch_size):
            batch_texts = texts[i:i + batch_size]
            inputs = self.tokenizer(
                batch_texts,
                return_tensors="pt",
                max_length=128,
                truncation=True,
                padding="max_length",
                return_token_type_ids=False
            ).to(self.device)

            with torch.no_grad():
                outputs = self.model.generate(
                    **inputs,
                    max_length=64,
                    num_beams=4,
                    repetition_penalty=1.2
                )

            batch_results = self.tokenizer.batch_decode(outputs, skip_special_tokens=True)
            # 去除字符间的空格
            batch_results = [result.replace(' ', '') for result in batch_results]
            results.extend(batch_results)

        return results

# 创建全局文本简化器实例
try:
    print("[TextSimplifier] 正在创建全局实例...")
    simpl_simplifier = TextSimplifier('NovoV1', device=DEVICE)
    print("[TextSimplifier] 全局实例创建成功！")
except Exception as e:
    print(f"[TextSimplifier] 创建全局实例失败: {str(e)}")
    import traceback
    traceback.print_exc()
    simpl_simplifier = None