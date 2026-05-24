# 用户相关路由
from flask import Blueprint, request, jsonify
from datetime import datetime, date
from ...models import db
from ...models.history import History
from ...models.user_preference import UserPreference
from ...utils.decorators import token_required

# 创建蓝图
user_bp = Blueprint('user', __name__)

@user_bp.route('/stats', methods=['GET'])
@token_required
def get_user_stats():
    """获取用户统计数据"""
    try:
        # 查询用户的所有历史记录
        records = History.query.filter_by(user_id=request.user.id).all()
        
        # 计算统计数据
        total_simplify_count = len(records)
        total_processed_chars = sum(record.original_length for record in records)
        
        # 计算平均压缩率
        if total_simplify_count > 0:
            avg_compress_rate = sum(record.compress_rate for record in records) / total_simplify_count
        else:
            avg_compress_rate = 0
        
        # 计算今日简化次数
        today = date.today()
        today_simplify_count = History.query.filter(
            History.user_id == request.user.id,
            History.created_at >= datetime.combine(today, datetime.min.time())
        ).count()
        
        # 构建响应数据
        data = {
            'totalSimplifyCount': total_simplify_count,
            'avgCompressRate': round(avg_compress_rate, 2),
            'totalProcessedChars': total_processed_chars,
            'todaySimplifyCount': today_simplify_count
        }
        
        return jsonify({
            'code': 200,
            'message': '获取成功',
            'data': data
        }), 200
        
    except Exception as e:
        print(f"[Server] 获取用户统计数据时出错: {str(e)}")
        return jsonify({'code': 500, 'message': f'获取失败: {str(e)}', 'data': None}), 500

@user_bp.route('/preferences', methods=['GET'])
@token_required
def get_user_preferences():
    """获取用户偏好设置"""
    try:
        # 查询用户偏好设置
        preference = UserPreference.query.filter_by(user_id=request.user.id).first()
        
        # 如果不存在，创建默认设置
        if not preference:
            preference = UserPreference(
                user_id=request.user.id,
                auto_simplify=False,
                keep_format=True,
                diff_highlight=False
            )
            db.session.add(preference)
            db.session.commit()
        
        # 构建响应数据
        data = {
            'autoSimplify': preference.auto_simplify,
            'keepFormat': preference.keep_format,
            'diffHighlight': preference.diff_highlight
        }
        
        return jsonify({
            'code': 200,
            'message': '获取成功',
            'data': data
        }), 200
        
    except Exception as e:
        print(f"[Server] 获取用户偏好设置时出错: {str(e)}")
        return jsonify({'code': 500, 'message': f'获取失败: {str(e)}', 'data': None}), 500

@user_bp.route('/preferences', methods=['PUT'])
@token_required
def update_user_preferences():
    """修改用户偏好设置"""
    try:
        # 获取请求数据
        data = request.get_json()
        if not data:
            return jsonify({'code': 400, 'message': '请提供JSON格式数据', 'data': None}), 400
        
        # 查询用户偏好设置
        preference = UserPreference.query.filter_by(user_id=request.user.id).first()
        
        # 如果不存在，创建新的设置
        if not preference:
            preference = UserPreference(user_id=request.user.id)
            db.session.add(preference)
        
        # 更新设置
        if 'autoSimplify' in data:
            preference.auto_simplify = data['autoSimplify']
        if 'keepFormat' in data:
            preference.keep_format = data['keepFormat']
        if 'diffHighlight' in data:
            preference.diff_highlight = data['diffHighlight']
        
        db.session.commit()
        
        # 构建响应数据
        response_data = {
            'autoSimplify': preference.auto_simplify,
            'keepFormat': preference.keep_format,
            'diffHighlight': preference.diff_highlight
        }
        
        return jsonify({
            'code': 200,
            'message': '设置成功',
            'data': response_data
        }), 200
        
    except Exception as e:
        print(f"[Server] 修改用户偏好设置时出错: {str(e)}")
        db.session.rollback()
        return jsonify({'code': 500, 'message': f'设置失败: {str(e)}', 'data': None}), 500
