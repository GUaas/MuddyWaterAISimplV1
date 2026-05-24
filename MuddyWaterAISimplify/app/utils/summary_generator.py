from io import BytesIO
from datetime import datetime
import os

FONT_DIR = os.path.join(os.path.dirname(__file__), '..', 'static', 'fonts')
CHINESE_FONT_PATHS = [
    os.path.join(FONT_DIR, 'simhei.ttf'),
    os.path.join(FONT_DIR, 'simsun.ttc'),
]

def _register_chinese_fonts():
    from reportlab.pdfbase import pdfmetrics
    from reportlab.pdfbase.ttfonts import TTFont

    for font_path in CHINESE_FONT_PATHS:
        if not os.path.exists(font_path):
            continue
        fn = os.path.basename(font_path)
        if fn.lower() == 'simhei.ttf':
            font_name = 'SimHei'
        elif fn.lower() == 'simsun.ttc':
            font_name = 'SimSun'
        else:
            font_name = fn.replace('.ttf', '').replace('.ttc', '').replace('.OTF', '')
        try:
            if fn.lower().endswith('.ttc'):
                pdfmetrics.registerFont(TTFont(font_name, font_path, subfontIndex=0))
            else:
                pdfmetrics.registerFont(TTFont(font_name, font_path))
        except Exception:
            pass

    from xhtml2pdf.context import default
    default.DEFAULT_FONT['simhei'] = 'SimHei'
    default.DEFAULT_FONT['simsun'] = 'SimSun'
    default.DEFAULT_FONT['microsoftyahei'] = 'SimHei'
    default.DEFAULT_FONT['sans-serif'] = 'SimHei'

_register_chinese_fonts()

class SummaryGenerator:
    SYSTEM_PROMPT = """你是一个专业的会议内容总结专家。你的任务是根据用户提供的会议或文本内容，生成一个结构清晰、内容完整的HTML总结报告。

生成要求：
1. 生成完整的HTML代码，包含<head>和<body>标签
2. 使用现代CSS样式，确保页面美观、专业、可读性强
3. 页面需要包含以下结构：
   - 标题区域（报告标题）
   - 基本信息区域（生成时间等）
   - 内容摘要/会议要点区域
   - 关键信息区域（重要讨论、决策等）
   - 总结/结论区域
   - 页脚
4. 使用清晰的视觉层次，使用颜色区分不同区域
5. 确保HTML代码可以直接在浏览器中渲染
6. 不要使用外部CSS/JS文件，所有样式都内联在<style>标签中
7. 样式需要支持打印（@media print）
8. 中文内容需要正确显示，CSS必须包含中文字体：font-family: "Microsoft YaHei", "SimHei", "SimSun", sans-serif;
9. 报告内容要有深度和实际意义，不是简单的列表
10. 必须在<style>标签的body或*选择器中设置：font-family: "Microsoft YaHei", "SimHei", "SimSun", sans-serif;

重要：只输出HTML代码，不要有任何解释说明。生成的HTML必须包含支持中文显示的CSS字体设置。"""

    def __init__(self, api_key=None, api_url=None, model=None):
        self.api_key = api_key
        self.api_url = api_url
        self.model = model

    def generate_html(self, title, simplified_text, created_at):
        from .llm_client import LLMClient

        llm = LLMClient(
            api_key=self.api_key,
            api_url=self.api_url,
            model=self.model
        )

        user_prompt = f"""请为以下会议/文本内容生成一个专业的HTML总结报告。

报告标题：{title}
内容创建时间：{created_at}

内容如下：
{simplified_text}

请根据以上内容生成一个专业的总结报告，包括：
1. 内容摘要/主要议题
2. 关键讨论点
3. 重要决策或结论
4. 后续行动或待办事项（如果有）
5. 总结

请生成一个美观的HTML页面来展示这些内容。"""

        messages = [
            {'role': 'system', 'content': self.SYSTEM_PROMPT},
            {'role': 'user', 'content': user_prompt}
        ]

        html_content = llm.chat(messages, temperature=0.7, max_tokens=8192)

        html_content = self._clean_html_response(html_content)

        return html_content

    def generate_html_stream(self, title, simplified_text, created_at, progress_callback=None):
        from .llm_client import LLMClient

        llm = LLMClient(
            api_key=self.api_key,
            api_url=self.api_url,
            model=self.model
        )

        if progress_callback:
            progress_callback(30, '正在发送请求到AI模型...')

        user_prompt = f"""请为以下会议/文本内容生成一个专业的HTML总结报告。

报告标题：{title}
内容创建时间：{created_at}

内容如下：
{simplified_text}

请根据以上内容生成一个专业的总结报告，包括：
1. 内容摘要/主要议题
2. 关键讨论点
3. 重要决策或结论
4. 后续行动或待办事项（如果有）
5. 总结

请生成一个美观的HTML页面来展示这些内容。"""

        messages = [
            {'role': 'system', 'content': self.SYSTEM_PROMPT},
            {'role': 'user', 'content': user_prompt}
        ]

        if progress_callback:
            progress_callback(40, '正在等待AI生成内容...')

        html_content = ''
        for chunk in llm.chat_stream(messages, temperature=0.7, max_tokens=8192):
            html_content += chunk
            if progress_callback:
                progress_callback(50, 'AI正在生成HTML内容...')

        if progress_callback:
            progress_callback(70, '正在处理生成的HTML...')

        html_content = self._clean_html_response(html_content)

        if progress_callback:
            progress_callback(80, 'HTML处理完成...')

        return html_content

    def _clean_html_response(self, html_content):
        html_content = html_content.strip()

        if html_content.startswith('```html'):
            html_content = html_content[7:]
        elif html_content.startswith('```'):
            html_content = html_content[3:]

        if html_content.endswith('```'):
            html_content = html_content[:-3]

        html_content = html_content.strip()

        if '<!DOCTYPE html>' not in html_content and '<html' not in html_content:
            html_content = '<!DOCTYPE html>\n<html>\n' + html_content

        if '</html>' not in html_content:
            html_content = html_content + '\n</html>'

        html_content = self._ensure_chinese_font(html_content)

        return html_content

    def _ensure_chinese_font(self, html_content):
        import re

        font_css = """
        body, td, th, p, div, span, li, h1, h2, h3, h4, h5, h6 {
            font-family: SimHei, SimSun, sans-serif !important;
        }
        """

        style_match = re.search(r'<style[^>]*>(.*?)</style>', html_content, re.DOTALL | re.IGNORECASE)
        if style_match:
            style_content = style_match.group(1)
            if 'body' in style_content:
                style_content = re.sub(
                    r'body\s*\{',
                    'body { font-family: SimHei, SimSun, sans-serif; ',
                    style_content
                )
            style_content = font_css + '\n' + style_content
            html_content = html_content.replace(style_match.group(0), f'<style>{style_content}</style>')
        else:
            head_match = re.search(r'</head>', html_content, re.IGNORECASE)
            if head_match:
                font_style = f'<style>{font_css}</style>'
                html_content = html_content.replace(head_match.group(0), font_style + '</head>')
        return html_content

    def convert_html_to_pdf(self, html_content):
        try:
            from xhtml2pdf import pisa

            _register_chinese_fonts()

            pdf_buffer = BytesIO()

            pdf = pisa.CreatePDF(
                BytesIO(html_content.encode('utf-8')),
                pdf_buffer,
                path=FONT_DIR
            )

            if pdf.err:
                print(f"[PDF] xhtml2pdf conversion warnings/errors: {pdf.err}")

            pdf_buffer.seek(0)
            return pdf_buffer
        except ImportError:
            raise RuntimeError('请安装 xhtml2pdf: pip install xhtml2pdf')
        except Exception as e:
            raise RuntimeError(f'PDF转换失败: {str(e)}')
