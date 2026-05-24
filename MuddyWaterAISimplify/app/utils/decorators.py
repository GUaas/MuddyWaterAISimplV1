# 装饰器
from functools import wraps
from flask import request, jsonify
from .auth import verify_token
from ..models.user import User


def token_required(f):
    """需要认证的装饰器"""
    @wraps(f)
    def decorated_function(*args, **kwargs):
        token = request.headers.get('Authorization')
        if not token:
            return jsonify({'error': '缺少认证令牌'}), 401
        
        # 移除Bearer前缀
        if token.startswith('Bearer '):
            token = token.split(' ')[1]
        
        user_id = verify_token(token)
        if not user_id:
            return jsonify({'error': '无效的认证令牌'}), 401
        
        # 获取用户信息
        user = User.query.get(user_id)
        if not user:
            return jsonify({'error': '用户不存在'}), 401
        
        # 将用户信息添加到请求上下文
        request.user = user
        return f(*args, **kwargs)
    return decorated_function
