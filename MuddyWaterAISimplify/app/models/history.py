# 历史记录模型
from datetime import datetime
from .. import db

class History(db.Model):
    """历史记录模型"""
    id = db.Column(db.Integer, primary_key=True)
    record_id = db.Column(db.String(20), unique=True, nullable=False, index=True)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False, index=True)
    original_content = db.Column(db.Text, nullable=False)
    simplified_content = db.Column(db.Text, nullable=False)
    original_length = db.Column(db.Integer, nullable=False)
    simplified_length = db.Column(db.Integer, nullable=False)
    compress_rate = db.Column(db.Float, nullable=False)
    model = db.Column(db.String(20), nullable=False, default='NovoV1')
    keep_format = db.Column(db.Boolean, nullable=False, default=False)
    report_title = db.Column(db.String(200), nullable=True)
    report_html = db.Column(db.Text, nullable=True)
    report_pdf_path = db.Column(db.String(500), nullable=True)
    report_generated_at = db.Column(db.DateTime, nullable=True)
    created_at = db.Column(db.DateTime, server_default=db.func.now())
    updated_at = db.Column(db.DateTime, server_default=db.func.now(), onupdate=db.func.now())

    def __repr__(self):
        return f'<History {self.record_id}>'
