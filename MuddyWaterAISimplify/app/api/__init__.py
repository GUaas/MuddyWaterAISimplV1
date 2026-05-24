# API初始化
from flask import Blueprint
from .auth.routes import auth_bp
from .text.routes import text_bp
from .history.routes import history_bp
from .user.routes import user_bp
from .export.routes import export_bp
from .summary.routes import summary_bp

# 创建API蓝图
api_bp = Blueprint('api', __name__)

# 注册子蓝图
api_bp.register_blueprint(auth_bp, url_prefix='/auth')
api_bp.register_blueprint(text_bp, url_prefix='/text')
api_bp.register_blueprint(history_bp, url_prefix='/history')
api_bp.register_blueprint(user_bp, url_prefix='/user')
api_bp.register_blueprint(export_bp, url_prefix='/export')
api_bp.register_blueprint(summary_bp, url_prefix='/summary')

