# 数据库初始化
from flask_sqlalchemy import SQLAlchemy
from flask_bcrypt import Bcrypt

# 初始化数据库
db = SQLAlchemy()
# 初始化密码加密
bcrypt = Bcrypt()


