# 文本处理相关路由
import time
import uuid
from flask import Blueprint, request, jsonify, Response, stream_with_context
from ...models import db
from ...models.history import History
from ...utils.decorators import token_required

# 创建蓝图
text_bp = Blueprint('text', __name__)

@text_bp.route('/simplify', methods=['POST'])
@token_required
def simplify_text():
    """文本简化（流式输出）"""
    try:
        print("[API] 接收到文本简化请求")
        print(f"[API] 当前用户: {request.user.username}")

        from ...utils.text_simplifier import TextSimplifier
        import torch

        start_time = time.time()

        data = request.get_json()
        if not data:
            return jsonify({'error': '请提供JSON格式数据'}), 400

        original_text = data.get('text', '').strip()

        if not original_text:
            return jsonify({'error': '文本不能为空'}), 400

        model = data.get('model', 'NovoV1')
        keep_format = data.get('keepFormat', False)

        original_length = len(original_text)

        def generate():
            nonlocal start_time
            device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
            simplifier = TextSimplifier('NovoV1', device=device)

            all_results = []
            total_chunks = 0

            for simplified_chunk in simplifier.simplify_stream(original_text):
                all_results.append(simplified_chunk)
                chunk_data = {
                    'chunk': simplified_chunk,
                    'done': False
                }
                yield f"data: {jsonify(chunk_data).get_data(as_text=True)}\n\n"

            total_time = round(time.time() - start_time, 2)
            simplified_text = "".join(all_results)
            simplified_length = len(simplified_text)
            compress_rate = round(simplified_length / original_length, 2) if original_length > 0 else 0
            record_id = str(uuid.uuid4())[:6]

            history = History(
                record_id=record_id,
                user_id=request.user.id,
                original_content=original_text,
                simplified_content=simplified_text,
                original_length=original_length,
                simplified_length=simplified_length,
                compress_rate=compress_rate,
                model=model,
                keep_format=keep_format
            )
            db.session.add(history)
            db.session.commit()
            print(f"[API] 历史记录已保存: {record_id}")

            final_data = {
                'success': True,
                'record_id': record_id,
                'timing': {'total': total_time},
                'done': True
            }
            yield f"data: {jsonify(final_data).get_data(as_text=True)}\n\n"

        return Response(
            stream_with_context(generate()),
            mimetype='text/event-stream',
            headers={
                'Cache-Control': 'no-cache',
                'X-Accel-Buffering': 'no'
            }
        )

    except Exception as e:
        print(f"[Server] 处理文本时出错: {str(e)}")
        db.session.rollback()
        error_data = jsonify({'error': f'处理失败: {str(e)}'}).get_data(as_text=True)
        return Response(f"data: {error_data}\n\n", mimetype='text/event-stream')
