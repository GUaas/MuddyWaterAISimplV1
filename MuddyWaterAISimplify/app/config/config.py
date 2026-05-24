# 配置文件
import os

class Config:
    """基础配置"""
    SQLALCHEMY_DATABASE_URI = 'mysql+pymysql://root:12345@localhost:3306/jianyan?charset=utf8mb4'
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    SECRET_KEY = 'your-secret-key-here'
    JWT_SECRET_KEY = 'your-jwt-secret-key-here'
    JWT_EXPIRATION_DELTA = 3600


    #大模型接口
    LONGCAT_API_KEY = ''
    LONGCAT_API_URL = ''
    LONGCAT_MODEL = ''

    BASE_DIR = os.path.dirname(os.path.dirname(os.path.dirname(__file__)))
    REPORT_PDF_DIR = os.path.join(BASE_DIR, 'reports', 'pdfs')

class DevelopmentConfig(Config):
    """开发环境配置"""
    DEBUG = True

class ProductionConfig(Config):
    """生产环境配置"""
    DEBUG = False
