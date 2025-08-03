from src.models.user import db
from datetime import datetime

class Testimonial(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    client_name = db.Column(db.String(100), nullable=False)
    client_company = db.Column(db.String(100))
    client_position = db.Column(db.String(100))
    client_image = db.Column(db.String(255))
    testimonial_text = db.Column(db.Text, nullable=False)
    rating = db.Column(db.Integer, default=5)  # 1-5 star rating
    project_title = db.Column(db.String(200))
    is_featured = db.Column(db.Boolean, default=False)
    is_published = db.Column(db.Boolean, default=True)
    order_index = db.Column(db.Integer, default=0)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    def __repr__(self):
        return f'<Testimonial {self.client_name}>'

    def to_dict(self):
        return {
            'id': self.id,
            'client_name': self.client_name,
            'client_company': self.client_company,
            'client_position': self.client_position,
            'client_image': self.client_image,
            'testimonial_text': self.testimonial_text,
            'rating': self.rating,
            'project_title': self.project_title,
            'is_featured': self.is_featured,
            'is_published': self.is_published,
            'order_index': self.order_index,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None
        }

