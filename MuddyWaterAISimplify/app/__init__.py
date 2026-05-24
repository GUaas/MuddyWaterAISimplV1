# 应用初始化
from flask import Flask
from flask_cors import CORS
from .config.config import Config
from .models import db, bcrypt

def create_app():
    """创建应用实例"""
    app = Flask(__name__)
    
    # 加载配置
    app.config.from_object(Config)
    
    # 启用CORS
    CORS(app)
    
    # 初始化数据库
    db.init_app(app)
    bcrypt.init_app(app)
    
    # 导入模型（避免循环导入）
    from .models.user import User
    from .models.history import History
    from .models.user_preference import UserPreference
    
    # 注册蓝图
    from .api import api_bp
    app.register_blueprint(api_bp, url_prefix='/api')
    
    # 健康检查路由
    @app.route('/api/health', methods=['GET'])
    def health_check():
        return {'status': 'ok', 'message': '服务正常运行'}
    
    # 初始化文本简化器
    # 注意：simpl_simplifier已经在utils/__init__.py中初始化
    
    # 创建数据库表
    with app.app_context():
        db.create_all()
    
    return app
