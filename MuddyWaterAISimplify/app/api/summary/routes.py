from flask import Blueprint, request, jsonify, send_file, Response, stream_with_context
import json
import os
from datetime import datetime
from functools import partial
from ...models import db
from ...models.history import History
from ...utils.decorators import token_required
from ...utils.summary_generator import SummaryGenerator

summary_bp = Blueprint('summary', __name__)

def format_sse(data):
    return f"data: {json.dumps(data, ensure_ascii=False)}\n\n"

def ensure_report_dir(pdf_dir):
    if not os.path.exists(pdf_dir):
        os.makedirs(pdf_dir, exist_ok=True)

def save_pdf_and_get_path(pdf_dir, record_id, html_content):
    ensure_report_dir(pdf_dir)
    filename = f'{record_id}.pdf'
    pdf_path = os.path.join(pdf_dir, filename)

    generator = SummaryGenerator()
    pdf_buffer = generator.convert_html_to_pdf(html_content)

    with open(pdf_path, 'wb') as f:
        f.write(pdf_buffer.read())

    return pdf_path

@summary_bp.route('/generate', methods=['POST'])
@token_required
def generate_summary():
    """生成总结报告（如果已存在则返回已存在的）"""
    try:
        data = request.get_json()
        if not data:
            return jsonify({'code': 400, 'message': '请提供JSON格式数据', 'data': None}), 400

        record_id = data.get('recordId')

        if not record_id:
            return jsonify({'code': 400, 'message': '请提供记录ID', 'data': None}), 400

        record = History.query.filter_by(
            record_id=record_id,
            user_id=request.user.id
        ).first()

        if not record:
            return jsonify({'code': 404, 'message': '没有找到对应的记录', 'data': None}), 404

        if record.report_html and record.report_pdf_path:
            return jsonify({
                'code': 200,
                'message': '返回已生成的报告',
                'data': {
                    'html': record.report_html,
                    'recordId': record_id,
                    'title': record.report_title,
                    'generatedAt': record.report_generated_at.strftime('%Y-%m-%d %H:%M:%S') if record.report_generated_at else None,
                    'isExisting': True
                }
            }), 200

        title = data.get('title', '内容总结报告')
        simplified_text = record.simplified_content
        created_at_str = record.created_at.strftime('%Y-%m-%d %H:%M:%S')

        from flask import current_app
        api_key = current_app.config.get('LONGCAT_API_KEY')
        api_url = current_app.config.get('LONGCAT_API_URL')
        model = current_app.config.get('LONGCAT_MODEL')
        pdf_dir = current_app.config.get('REPORT_PDF_DIR')

        def generate():
            try:
                yield format_sse({'status': 'loading', 'message': '正在准备生成报告...', 'progress': 0})

                generator = SummaryGenerator(
                    api_key=api_key,
                    api_url=api_url,
                    model=model
                )

                yield format_sse({'status': 'loading', 'message': '正在调用AI模型生成内容...', 'progress': 20})

                html_content = generator.generate_html_stream(
                    title=title,
                    simplified_text=simplified_text,
                    created_at=created_at_str,
                    progress_callback=partial(yield_sse_message, yield_format_sse)
                )

                yield format_sse({'status': 'loading', 'message': '正在保存HTML报告...', 'progress': 50})

                yield format_sse({'status': 'loading', 'message': '正在生成PDF...', 'progress': 70})

                pdf_path = save_pdf_and_get_path(pdf_dir, record_id, html_content)

                yield format_sse({'status': 'loading', 'message': '正在保存到数据库...', 'progress': 90})

                record_for_db = History.query.filter_by(record_id=record_id).first()
                if record_for_db:
                    record_for_db.report_title = title
                    record_for_db.report_html = html_content
                    record_for_db.report_pdf_path = pdf_path
                    record_for_db.report_generated_at = datetime.now()
                    db.session.commit()
                    generated_at_str = record_for_db.report_generated_at.strftime('%Y-%m-%d %H:%M:%S')
                else:
                    generated_at_str = datetime.now().strftime('%Y-%m-%d %H:%M:%S')

                yield format_sse({
                    'success': True,
                    'html': html_content,
                    'recordId': record_id,
                    'title': title,
                    'generatedAt': generated_at_str,
                    'progress': 100
                })

            except Exception as e:
                print(f"[Server] 生成总结网页时出错: {str(e)}")
                import traceback
                traceback.print_exc()
                yield format_sse({'status': 'error', 'error': str(e)})

        def yield_format_sse(progress, message):
            yield format_sse({'status': 'loading', 'message': message, 'progress': progress})

        def yield_sse_message(yield_func, progress, message):
            yield yield_func(progress, message)

        return Response(
            stream_with_context(generate()),
            mimetype='text/event-stream',
            headers={
                'Cache-Control': 'no-cache',
                'X-Accel-Buffering': 'no'
            }
        )

    except Exception as e:
        print(f"[Server] 处理请求时出错: {str(e)}")
        return jsonify({'code': 500, 'message': f'处理失败: {str(e)}', 'data': None}), 500

@summary_bp.route('/regenerate', methods=['POST'])
@token_required
def regenerate_summary():
    """重新生成总结报告（会覆盖旧报告）"""
    try:
        data = request.get_json()
        if not data:
            return jsonify({'code': 400, 'message': '请提供JSON格式数据', 'data': None}), 400

        record_id = data.get('recordId')
        title = data.get('title', '内容总结报告')

        if not record_id:
            return jsonify({'code': 400, 'message': '请提供记录ID', 'data': None}), 400

        record = History.query.filter_by(
            record_id=record_id,
            user_id=request.user.id
        ).first()

        if not record:
            return jsonify({'code': 404, 'message': '没有找到对应的记录', 'data': None}), 404

        simplified_text = record.simplified_content
        created_at_str = record.created_at.strftime('%Y-%m-%d %H:%M:%S')

        from flask import current_app
        api_key = current_app.config.get('LONGCAT_API_KEY')
        api_url = current_app.config.get('LONGCAT_API_URL')
        model = current_app.config.get('LONGCAT_MODEL')
        pdf_dir = current_app.config.get('REPORT_PDF_DIR')

        def generate():
            try:
                yield format_sse({'status': 'loading', 'message': '正在重新生成报告...', 'progress': 0})

                generator = SummaryGenerator(
                    api_key=api_key,
                    api_url=api_url,
                    model=model
                )

                yield format_sse({'status': 'loading', 'message': '正在调用AI模型...', 'progress': 20})

                html_content = generator.generate_html_stream(
                    title=title,
                    simplified_text=simplified_text,
                    created_at=created_at_str,
                    progress_callback=partial(yield_sse_message, yield_format_sse)
                )

                yield format_sse({'status': 'loading', 'message': '正在保存HTML报告...', 'progress': 50})

                yield format_sse({'status': 'loading', 'message': '正在重新生成PDF...', 'progress': 70})

                pdf_path = save_pdf_and_get_path(pdf_dir, record_id, html_content)

                yield format_sse({'status': 'loading', 'message': '正在保存到数据库...', 'progress': 90})

                record_for_db = History.query.filter_by(record_id=record_id).first()
                if record_for_db:
                    record_for_db.report_title = title
                    record_for_db.report_html = html_content
                    record_for_db.report_pdf_path = pdf_path
                    record_for_db.report_generated_at = datetime.now()
                    db.session.commit()
                    generated_at_str = record_for_db.report_generated_at.strftime('%Y-%m-%d %H:%M:%S')
                else:
                    generated_at_str = datetime.now().strftime('%Y-%m-%d %H:%M:%S')

                yield format_sse({
                    'success': True,
                    'html': html_content,
                    'recordId': record_id,
                    'title': title,
                    'generatedAt': generated_at_str,
                    'progress': 100
                })

            except Exception as e:
                print(f"[Server] 重新生成报告时出错: {str(e)}")
                import traceback
                traceback.print_exc()
                yield format_sse({'status': 'error', 'error': str(e)})

        def yield_format_sse(progress, message):
            yield format_sse({'status': 'loading', 'message': message, 'progress': progress})

        def yield_sse_message(yield_func, progress, message):
            yield yield_func(progress, message)

        return Response(
            stream_with_context(generate()),
            mimetype='text/event-stream',
            headers={
                'Cache-Control': 'no-cache',
                'X-Accel-Buffering': 'no'
            }
        )

    except Exception as e:
        print(f"[Server] 处理请求时出错: {str(e)}")
        return jsonify({'code': 500, 'message': f'处理失败: {str(e)}', 'data': None}), 500

@summary_bp.route('/download/pdf', methods=['POST'])
@token_required
def download_summary_pdf():
    """下载PDF报告（直接发送已保存的文件）"""
    try:
        data = request.get_json()
        if not data:
            return jsonify({'code': 400, 'message': '请提供JSON格式数据', 'data': None}), 400

        record_id = data.get('recordId')

        if not record_id:
            return jsonify({'code': 400, 'message': '请提供记录ID', 'data': None}), 400

        record = History.query.filter_by(
            record_id=record_id,
            user_id=request.user.id
        ).first()

        if not record:
            return jsonify({'code': 404, 'message': '没有找到对应的记录', 'data': None}), 404

        if not record.report_pdf_path or not os.path.exists(record.report_pdf_path):
            return jsonify({'code': 400, 'message': '该记录还没有生成PDF报告，请先生成报告', 'data': None}), 400

        pdf_filename = f'summary_{record_id}.pdf'

        return send_file(
            record.report_pdf_path,
            mimetype='application/pdf',
            as_attachment=True,
            download_name=pdf_filename
        )

    except Exception as e:
        print(f"[Server] 下载PDF时出错: {str(e)}")
        return jsonify({'code': 500, 'message': f'下载PDF失败: {str(e)}', 'data': None}), 500

@summary_bp.route('/download/html', methods=['POST'])
@token_required
def download_summary_html():
    """下载HTML报告（浏览器直接打开，完美显示中文和样式）"""
    try:
        data = request.get_json()
        if not data:
            return jsonify({'code': 400, 'message': '请提供JSON格式数据', 'data': None}), 400

        record_id = data.get('recordId')

        if not record_id:
            return jsonify({'code': 400, 'message': '请提供记录ID', 'data': None}), 400

        record = History.query.filter_by(
            record_id=record_id,
            user_id=request.user.id
        ).first()

        if not record:
            return jsonify({'code': 404, 'message': '没有找到对应的记录', 'data': None}), 404

        if not record.report_html:
            return jsonify({'code': 400, 'message': '该记录还没有生成报告，请先生成报告', 'data': None}), 400

        html_filename = f'summary_{record_id}.html'

        return Response(
            record.report_html,
            mimetype='text/html; charset=utf-8',
            headers={
                'Content-Disposition': f'attachment; filename*=UTF-8\'\'{html_filename}',
                'Content-Type': 'text/html; charset=utf-8'
            }
        )

    except Exception as e:
        print(f"[Server] 下载HTML时出错: {str(e)}")
        return jsonify({'code': 500, 'message': f'下载HTML失败: {str(e)}', 'data': None}), 500

@summary_bp.route('/search', methods=['GET'])
@token_required
def search_history():
    """搜索历史记录（支持标题、原始内容、简化内容的模糊搜索）"""
    try:
        keyword = request.args.get('keyword', '').strip()

        if not keyword:
            return jsonify({'code': 400, 'message': '请提供搜索关键词', 'data': None}), 400

        if len(keyword) < 2:
            return jsonify({'code': 400, 'message': '关键词长度至少2个字符', 'data': None}), 400

        keyword_pattern = f'%{keyword}%'

        records = History.query.filter(
            History.user_id == request.user.id,
            db.or_(
                History.report_title.ilike(keyword_pattern),
                History.original_content.ilike(keyword_pattern),
                History.simplified_content.ilike(keyword_pattern)
            )
        ).order_by(History.created_at.desc()).limit(50).all()

        results = []
        for r in records:
            results.append({
                'recordId': r.record_id,
                'title': r.report_title or '无标题',
                'originalLength': r.original_length,
                'simplifiedLength': r.simplified_length,
                'compressRate': round(r.compress_rate * 100, 1),
                'hasReport': r.report_html is not None,
                'createdAt': r.created_at.strftime('%Y-%m-%d %H:%M:%S') if r.created_at else None,
                'reportGeneratedAt': r.report_generated_at.strftime('%Y-%m-%d %H:%M:%S') if r.report_generated_at else None
            })

        return jsonify({
            'code': 200,
            'message': f'找到{len(results)}条记录',
            'data': {
                'keyword': keyword,
                'count': len(results),
                'records': results
            }
        }), 200

    except Exception as e:
        print(f"[Server] 搜索历史记录时出错: {str(e)}")
        return jsonify({'code': 500, 'message': f'搜索失败: {str(e)}', 'data': None}), 500

@summary_bp.route('/get', methods=['GET'])
@token_required
def get_summary():
    """获取已生成的报告信息"""
    try:
        record_id = request.args.get('recordId')

        if not record_id:
            return jsonify({'code': 400, 'message': '请提供记录ID', 'data': None}), 400

        record = History.query.filter_by(
            record_id=record_id,
            user_id=request.user.id
        ).first()

        if not record:
            return jsonify({'code': 404, 'message': '没有找到对应的记录', 'data': None}), 404

        if not record.report_html:
            return jsonify({
                'code': 200,
                'message': '该记录还没有生成报告',
                'data': {
                    'hasReport': False,
                    'recordId': record_id
                }
            }), 200

        return jsonify({
            'code': 200,
            'message': '获取成功',
            'data': {
                'hasReport': True,
                'recordId': record_id,
                'title': record.report_title,
                'html': record.report_html,
                'hasPdf': record.report_pdf_path is not None and os.path.exists(record.report_pdf_path),
                'generatedAt': record.report_generated_at.strftime('%Y-%m-%d %H:%M:%S') if record.report_generated_at else None
            }
        }), 200

    except Exception as e:
        print(f"[Server] 处理请求时出错: {str(e)}")
        return jsonify({'code': 500, 'message': f'处理失败: {str(e)}', 'data': None}), 500