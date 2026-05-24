# 历史记录相关路由
from flask import Blueprint, request, jsonify
from datetime import datetime
import uuid
from ...models import db
from ...models.history import History
from ...utils.decorators import token_required

# 创建蓝图
history_bp = Blueprint('history', __name__)

@history_bp.route('/list', methods=['GET'])
@token_required
def get_history_list():
    """获取历史记录列表"""
    try:
        # 获取请求参数
        page = request.args.get('page', 1, type=int)
        size = request.args.get('size', 10, type=int)
        start_time = request.args.get('startTime')
        end_time = request.args.get('endTime')
        
        # 限制每页最大条数
        if size > 50:
            size = 50
        
        # 构建查询
        query = History.query.filter_by(user_id=request.user.id)
        
        # 添加时间过滤
        if start_time:
            try:
                start_dt = datetime.strptime(start_time, '%Y-%m-%d %H:%M:%S')
                query = query.filter(History.created_at >= start_dt)
            except ValueError:
                pass
        
        if end_time:
            try:
                end_dt = datetime.strptime(end_time, '%Y-%m-%d %H:%M:%S')
                query = query.filter(History.created_at <= end_dt)
            except ValueError:
                pass
        
        # 分页查询
        pagination = query.order_by(History.created_at.desc()).paginate(
            page=page, per_page=size, error_out=False
        )
        
        # 构建响应数据（列表只返回标题和基本信息，不返回内容）
        records = []
        for record in pagination.items:
            title = record.original_content[:10] + '...' if len(record.original_content) > 10 else record.original_content
            records.append({
                'recordId': record.record_id,
                'title': title,
                'originalLength': record.original_length,
                'simplifiedLength': record.simplified_length,
                'compressRate': record.compress_rate,
                'createdAt': record.created_at.isoformat() + 'Z'
            })
        
        return jsonify({
            'code': 200,
            'message': '获取成功',
            'data': {
                'total': pagination.total,
                'pages': pagination.pages,
                'current': pagination.page,
                'records': records
            }
        }), 200
        
    except Exception as e:
        print(f"[Server] 获取历史记录列表时出错: {str(e)}")
        return jsonify({'code': 500, 'message': f'获取失败: {str(e)}', 'data': None}), 500

@history_bp.route('/detail/<record_id>', methods=['GET'])
@token_required
def get_history_detail(record_id):
    """获取单条历史记录详情"""
    try:
        # 查询记录
        record = History.query.filter_by(
            record_id=record_id,
            user_id=request.user.id
        ).first()
        
        if not record:
            return jsonify({'code': 404, 'message': '记录不存在', 'data': None}), 404
        
        # 构建响应数据
        data = {
            'recordId': record.record_id,
            'originalContent': record.original_content,
            'simplifiedContent': record.simplified_content,
            'originalLength': record.original_length,
            'simplifiedLength': record.simplified_length,
            'compressRate': record.compress_rate,
            'mode': record.model,
            'keepFormat': record.keep_format,
            'createdAt': record.created_at.isoformat() + 'Z',
            'updatedAt': record.updated_at.isoformat() + 'Z'
        }
        
        return jsonify({
            'code': 200,
            'message': '获取成功',
            'data': data
        }), 200
        
    except Exception as e:
        print(f"[Server] 获取历史记录详情时出错: {str(e)}")
        return jsonify({'code': 500, 'message': f'获取失败: {str(e)}', 'data': None}), 500

@history_bp.route('/<record_id>', methods=['DELETE'])
@token_required
def delete_history(record_id):
    """删除单条历史记录"""
    try:
        # 查询记录
        record = History.query.filter_by(
            record_id=record_id,
            user_id=request.user.id
        ).first()
        
        if not record:
            return jsonify({'code': 404, 'message': '记录不存在', 'data': None}), 404
        
        # 删除记录
        db.session.delete(record)
        db.session.commit()
        
        return jsonify({
            'code': 200,
            'message': '删除成功',
            'data': None
        }), 200
        
    except Exception as e:
        print(f"[Server] 删除历史记录时出错: {str(e)}")
        db.session.rollback()
        return jsonify({'code': 500, 'message': f'删除失败: {str(e)}', 'data': None}), 500

@history_bp.route('/clear', methods=['DELETE'])
@token_required
def clear_history():
    """清空全部历史记录"""
    try:
        # 删除用户的所有历史记录
        History.query.filter_by(user_id=request.user.id).delete()
        db.session.commit()
        
        return jsonify({
            'code': 200,
            'message': '清空成功',
            'data': None
        }), 200
        
    except Exception as e:
        print(f"[Server] 清空历史记录时出错: {str(e)}")
        db.session.rollback()
        return jsonify({'code': 500, 'message': f'清空失败: {str(e)}', 'data': None}), 500

@history_bp.route('/batch-detail', methods=['POST'])
@token_required
def get_batch_history_detail():
    """批量查询历史记录详情（包含完整内容）"""
    try:
        data = request.get_json()
        if not data or 'recordIds' not in data:
            return jsonify({'code': 400, 'message': '缺少 recordIds 参数', 'data': None}), 400
        
        record_ids = data['recordIds']
        if not isinstance(record_ids, list) or len(record_ids) == 0:
            return jsonify({'code': 400, 'message': 'recordIds 必须是非空数组', 'data': None}), 400
        
        if len(record_ids) > 50:
            return jsonify({'code': 400, 'message': '单次最多查询50条记录', 'data': None}), 400
        
        records = History.query.filter(
            History.record_id.in_(record_ids),
            History.user_id == request.user.id
        ).all()
        
        result = []
        for record in records:
            result.append({
                'recordId': record.record_id,
                'originalContent': record.original_content,
                'simplifiedContent': record.simplified_content,
                'originalLength': record.original_length,
                'simplifiedLength': record.simplified_length,
                'compressRate': record.compress_rate,
                'mode': record.model,
                'keepFormat': record.keep_format,
                'createdAt': record.created_at.isoformat() + 'Z',
                'updatedAt': record.updated_at.isoformat() + 'Z'
            })
        
        return jsonify({
            'code': 200,
            'message': '获取成功',
            'data': result
        }), 200
        
    except Exception as e:
        print(f"[Server] 批量查询历史记录详情时出错: {str(e)}")
        return jsonify({'code': 500, 'message': f'获取失败: {str(e)}', 'data': None}), 500
