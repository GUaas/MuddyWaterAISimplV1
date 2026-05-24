# 导出相关路由
from flask import Blueprint, request, jsonify, send_file
import json
from io import BytesIO
from datetime import datetime
from ...models.history import History
from ...utils.decorators import token_required

# 创建蓝图
export_bp = Blueprint('export', __name__)

@export_bp.route('/<format>', methods=['POST'])
@token_required
def export_results(format):
    """导出简化结果"""
    try:
        # 验证格式
        if format not in ['txt', 'md', 'json']:
            return jsonify({'code': 400, 'message': '不支持的导出格式', 'data': None}), 400
        
        # 获取请求数据
        data = request.get_json()
        if not data or 'recordIds' not in data:
            return jsonify({'code': 400, 'message': '请提供要导出的记录ID列表', 'data': None}), 400
        
        record_ids = data['recordIds']
        if not isinstance(record_ids, list):
            return jsonify({'code': 400, 'message': 'recordIds必须是数组', 'data': None}), 400
        
        # 查询记录
        records = History.query.filter(
            History.record_id.in_(record_ids),
            History.user_id == request.user.id
        ).all()
        
        if not records:
            return jsonify({'code': 404, 'message': '没有找到要导出的记录', 'data': None}), 404
        
        # 生成文件名
        timestamp = datetime.now().strftime('%Y%m%d_%H%M%S')
        filename = f'simplify_export_{timestamp}.{format}'
        
        # 根据格式生成文件内容
        if format == 'txt':
            content = generate_txt_content(records)
            mime_type = 'text/plain'
        elif format == 'md':
            content = generate_md_content(records)
            mime_type = 'text/markdown'
        elif format == 'json':
            content = generate_json_content(records)
            mime_type = 'application/json'
        
        # 创建文件流
        file_stream = BytesIO(content.encode('utf-8'))
        file_stream.seek(0)
        
        # 返回文件
        return send_file(
            file_stream,
            mimetype=mime_type,
            as_attachment=True,
            download_name=filename
        )
        
    except Exception as e:
        print(f"[Server] 导出简化结果时出错: {str(e)}")
        return jsonify({'code': 500, 'message': f'导出失败: {str(e)}', 'data': None}), 500

def generate_txt_content(records):
    """生成TXT格式内容"""
    content = []
    for i, record in enumerate(records, 1):
        content.append(f"=== 记录 {i} ===")
        content.append(f"原始内容:")
        content.append(record.original_content)
        content.append(f"\n简化内容:")
        content.append(record.simplified_content)
        content.append(f"\n压缩率: {record.compress_rate:.2f}")
        content.append(f"创建时间: {record.created_at.strftime('%Y-%m-%d %H:%M:%S')}")
        content.append("\n" + "="*50 + "\n")
    return '\n'.join(content)

def generate_md_content(records):
    """生成Markdown格式内容"""
    content = []
    content.append(f"# 简化结果导出")
    content.append(f"> 导出时间: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    content.append(f"> 导出数量: {len(records)}")
    content.append("\n")
    
    for i, record in enumerate(records, 1):
        content.append(f"## 记录 {i}")
        content.append(f"### 原始内容")
        content.append(f"```")
        content.append(record.original_content)
        content.append(f"```")
        content.append(f"### 简化内容")
        content.append(f"```")
        content.append(record.simplified_content)
        content.append(f"```")
        content.append(f"### 统计信息")
        content.append(f"- 压缩率: {record.compress_rate:.2f}")
        content.append(f"- 原始长度: {record.original_length}")
        content.append(f"- 简化长度: {record.simplified_length}")
        content.append(f"- 创建时间: {record.created_at.strftime('%Y-%m-%d %H:%M:%S')}")
        content.append("\n")
    return '\n'.join(content)

def generate_json_content(records):
    """生成JSON格式内容"""
    export_data = {
        'exportTime': datetime.now().isoformat() + 'Z',
        'recordCount': len(records),
        'records': []
    }
    
    for record in records:
        export_data['records'].append({
            'recordId': record.record_id,
            'originalContent': record.original_content,
            'simplifiedContent': record.simplified_content,
            'originalLength': record.original_length,
            'simplifiedLength': record.simplified_length,
            'compressRate': record.compress_rate,
            'mode': record.mode,
            'keepFormat': record.keep_format,
            'createdAt': record.created_at.isoformat() + 'Z',
            'updatedAt': record.updated_at.isoformat() + 'Z'
        })
    
    return json.dumps(export_data, ensure_ascii=False, indent=2)


