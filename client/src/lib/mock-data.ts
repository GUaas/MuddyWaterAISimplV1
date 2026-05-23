/**
 * 模拟简化引擎 —— 前端 Demo 用
 * 后续对接后端时替换此文件中的函数即可
 */

export interface SimplifyResult {
  id: string;
  originalText: string;
  simplifiedText: string;
  originalWordCount: number;
  simplifiedWordCount: number;
  reductionRate: number;
  timestamp: Date;
  mode: SimplifyMode;
  fileName?: string;
}

export type SimplifyMode = "SimplV1";

export const SIMPLIFY_MODES: { value: SimplifyMode; label: string; description: string }[] = [
  { value: "SimplV1", label: "SimplV1", description: "智能文本简化模型" },
];

// 模拟简化映射表
const MOCK_SIMPLIFICATIONS: Record<string, Record<SimplifyMode, string>> = {
  default: {
    SimplV1: "这是简化后的文本。核心观点已保留，冗余表达已去除。",
  },
};

export function countChineseWords(text: string): number {
  // 中文按字符计数，英文按空格分词
  const chineseChars = text.match(/[\u4e00-\u9fa5]/g)?.length || 0;
  const englishWords = text.replace(/[\u4e00-\u9fa5]/g, "").trim().split(/\s+/).filter(Boolean).length;
  return chineseChars + englishWords;
}

function simulateSimplify(text: string, mode: SimplifyMode): string {
  if (!text.trim()) return "";

  // 根据模式不同，模拟不同程度的简化
  const sentences = text.split(/[。！？\n]+/).filter(Boolean);
  const ratios: Record<SimplifyMode, number> = {
    SimplV1: 0.6,
  };

  const ratio = ratios[mode];
  const keepCount = Math.max(1, Math.ceil(sentences.length * ratio));
  const kept = sentences.slice(0, keepCount);

  // 模拟对每个句子的简化
  const simplified = kept.map((s) => {
    const trimmed = s.trim();
    if (trimmed.length <= 10) return trimmed;
    // 模拟去除修饰词
    return trimmed
      .replace(/非常|十分|极其|特别|相当|比较|稍微|略微/g, "")
      .replace(/的确|确实|事实上|实际上|总的来说|综上所述|换句话说/g, "")
      .replace(/在某种程度上|从某种意义上说|不可否认的是/g, "")
      .replace(/\s+/g, "")
      .trim();
  });

  const result = simplified.join("。");
  return result + (result && !result.endsWith("。") ? "。" : "");
}

let idCounter = 0;

export function generateId(): string {
  idCounter++;
  return `sim_${Date.now()}_${idCounter}`;
}

export async function mockSimplifyText(
  text: string,
  mode: SimplifyMode
): Promise<SimplifyResult> {
  // 模拟网络延迟
  await new Promise((resolve) => setTimeout(resolve, 800 + Math.random() * 1200));

  const simplifiedText = simulateSimplify(text, mode);
  const originalWordCount = countChineseWords(text);
  const simplifiedWordCount = countChineseWords(simplifiedText);
  const reductionRate = originalWordCount > 0
    ? Math.round(((originalWordCount - simplifiedWordCount) / originalWordCount) * 100)
    : 0;

  return {
    id: generateId(),
    originalText: text,
    simplifiedText,
    originalWordCount,
    simplifiedWordCount,
    reductionRate,
    timestamp: new Date(),
    mode,
  };
}

// 模拟历史记录
export const MOCK_HISTORY: SimplifyResult[] = [
  {
    id: "hist_1",
    originalText: "在当今这个信息爆炸的时代，人们每天都要面对海量的文本信息，如何快速有效地从大量文字中提取关键信息，成为了一个非常重要的课题。文本简化技术应运而生，它能够帮助用户将冗长复杂的文本转化为简洁明了的表达。",
    simplifiedText: "信息时代，快速提取关键信息很重要。文本简化技术能将冗长文本转化为简洁表达。",
    originalWordCount: 89,
    simplifiedWordCount: 34,
    reductionRate: 62,
    timestamp: new Date(Date.now() - 3600000),
    mode: "SimplV1",
  },
  {
    id: "hist_2",
    originalText: "根据最新的市场调研报告显示，我们公司在第三季度的营收同比增长了百分之二十三，其中新产品线贡献了大约百分之四十的增长份额，这表明我们的产品创新战略正在取得显著成效。",
    simplifiedText: "Q3营收同比增长23%，新产品线贡献40%增长，产品创新战略成效显著。",
    originalWordCount: 72,
    simplifiedWordCount: 28,
    reductionRate: 61,
    timestamp: new Date(Date.now() - 7200000),
    mode: "SimplV1",
  },
  {
    id: "hist_3",
    originalText: "本研究通过对大规模语料库的深入分析，探讨了自然语言处理技术在文本简化领域的应用前景。实验结果表明，基于深度学习的方法在保持语义完整性的同时，能够有效降低文本的复杂度。",
    simplifiedText: "本研究分析大规模语料库，探讨NLP在文本简化中的应用。实验表明深度学习方法能有效降低文本复杂度并保持语义完整。",
    originalWordCount: 75,
    simplifiedWordCount: 45,
    reductionRate: 40,
    timestamp: new Date(Date.now() - 86400000),
    mode: "SimplV1",
  },
];

// 示例文本
export const EXAMPLE_TEXTS = [
  {
    title: "新闻报道",
    text: "据新华社报道，在刚刚结束的全球气候变化峰会上，来自世界各国的代表们经过长达两周的艰苦谈判，终于就减少碳排放的具体目标达成了一致意见。与会代表们一致认为，应对气候变化是全人类共同面临的紧迫挑战，各国需要在保持经济发展的同时，采取更加积极有效的措施来减少温室气体排放，以确保地球的可持续发展。",
  },
  {
    title: "产品说明",
    text: "本产品是一款专门为现代都市白领人群精心设计和开发的智能健康管理应用程序。它能够通过先进的人工智能算法，实时监测和分析用户的各项健康数据指标，包括但不限于心率、血压、睡眠质量、运动量等关键健康参数，并根据每位用户的具体身体状况和健康目标，提供个性化的、科学合理的健康建议和改善方案。",
  },
  {
    title: "学术摘要",
    text: "本文旨在系统性地综述近年来深度学习技术在自然语言处理领域中的最新研究进展和应用成果。通过对大量相关文献的梳理和分析，我们发现基于Transformer架构的预训练语言模型已经在包括文本分类、情感分析、机器翻译、文本摘要等在内的多个核心NLP任务上取得了突破性的进展，显著超越了传统方法的性能表现。",
  },
];
