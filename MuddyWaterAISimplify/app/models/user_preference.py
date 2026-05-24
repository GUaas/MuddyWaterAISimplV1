# 用户偏好设置模型
from .. import db

class UserPreference(db.Model):
    """用户偏好设置模型"""
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), unique=True, nullable=False)
    auto_simplify = db.Column(db.Boolean, nullable=False, default=False)
    keep_format = db.Column(db.Boolean, nullable=False, default=True)
    diff_highlight = db.Column(db.Boolean, nullable=False, default=False)
    
    def __repr__(self):
        return f'<UserPreference {self.user_id}>'
