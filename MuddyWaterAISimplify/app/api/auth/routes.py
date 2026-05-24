# 认证相关路由
from flask import Blueprint, request, jsonify
from ...models.user import User
from ...models import db, bcrypt
from ...utils.auth import generate_token

# 创建蓝图
auth_bp = Blueprint('auth', __name__)

@auth_bp.route('/register', methods=['POST'])
def register():
    """用户注册"""
    try:
        data = request.get_json()
        if not data:
            return jsonify({'error': '请提供JSON格式数据'}), 400
        
        username = data.get('username', '').strip()
        email = data.get('email', '').strip()
        password = data.get('password', '').strip()
        
        if not username or not email or not password:
            return jsonify({'error': '用户名、邮箱和密码不能为空'}), 400
        
        if len(password) < 6:
            return jsonify({'error': '密码长度至少为6位'}), 400
        
        # 检查用户名是否已存在
        existing_user = User.query.filter_by(username=username).first()
        if existing_user:
            return jsonify({'error': '用户名已存在'}), 400
        
        # 检查邮箱是否已存在
        existing_email = User.query.filter_by(email=email).first()
        if existing_email:
            return jsonify({'error': '邮箱已被注册'}), 400
        
        # 加密密码
        hashed_password = bcrypt.generate_password_hash(password).decode('utf-8')
        
        # 创建新用户
        new_user = User(username=username, email=email, password=hashed_password)
        db.session.add(new_user)
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': '注册成功',
            'user': {
                'id': new_user.id,
                'username': new_user.username,
                'email': new_user.email
            }
        }), 201
        
    except Exception as e:
        print(f"[Server] 注册时出错: {str(e)}")
        return jsonify({'error': f'注册失败: {str(e)}'}), 500

@auth_bp.route('/login', methods=['POST'])
def login():
    """用户登录"""
    try:
        data = request.get_json()
        if not data:
            return jsonify({'error': '请提供JSON格式数据'}), 400
        
        # 支持通过用户名或邮箱登录
        identifier = data.get('identifier', '').strip()
        password = data.get('password', '').strip()
        
        if not identifier or not password:
            return jsonify({'error': '用户名/邮箱和密码不能为空'}), 400
        
        # 查找用户
        user = User.query.filter((User.username == identifier) | (User.email == identifier)).first()
        if not user:
            return jsonify({'error': '用户名/邮箱或密码错误'}), 401
        
        # 验证密码
        if not bcrypt.check_password_hash(user.password, password):
            return jsonify({'error': '用户名/邮箱或密码错误'}), 401
        
        # 生成JWT令牌
        token = generate_token(user.id)
        
        return jsonify({
            'success': True,
            'message': '登录成功',
            'token': token,
            'user': {
                'id': user.id,
                'username': user.username,
                'email': user.email
            }
        }), 200
        
    except Exception as e:
        print(f"[Server] 登录时出错: {str(e)}")
        return jsonify({'error': f'登录失败: {str(e)}'}), 500
