from src.models.user import db
from datetime import datetime

class Project(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text, nullable=False)
    short_description = db.Column(db.String(255))
    client_name = db.Column(db.String(100))
    project_url = db.Column(db.String(255))
    image_url = db.Column(db.String(255))
    additional_images = db.Column(db.Text)  # JSON string of image URLs
    tags = db.Column(db.Text)  # JSON string of tags
    category = db.Column(db.String(50))  # e.g., "e-commerce", "corporate", "portfolio"
    technologies = db.Column(db.Text)  # JSON string of technologies used
    completion_date = db.Column(db.Date)
    is_featured = db.Column(db.Boolean, default=False)
    is_published = db.Column(db.Boolean, default=True)
    order_index = db.Column(db.Integer, default=0)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    def __repr__(self):
        return f'<Project {self.title}>'

    def to_dict(self):
        return {
            'id': self.id,
            'title': self.title,
            'description': self.description,
            'short_description': self.short_description,
            'client_name': self.client_name,
            'project_url': self.project_url,
            'image_url': self.image_url,
            'additional_images': self.additional_images,
            'tags': self.tags,
            'category': self.category,
            'technologies': self.technologies,
            'completion_date': self.completion_date.isoformat() if self.completion_date else None,
            'is_featured': self.is_featured,
            'is_published': self.is_published,
            'order_index': self.order_index,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None
        }

