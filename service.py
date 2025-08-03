from src.models.user import db
from datetime import datetime

class Service(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    description = db.Column(db.Text, nullable=False)
    short_description = db.Column(db.String(255))
    price = db.Column(db.Float, nullable=False)
    price_type = db.Column(db.String(20), default='fixed')  # fixed, starting_from
    features = db.Column(db.Text)  # JSON string of features list
    delivery_time = db.Column(db.String(50))  # e.g., "7-10 days"
    category = db.Column(db.String(50))  # e.g., "basic", "premium", "enterprise"
    is_featured = db.Column(db.Boolean, default=False)
    is_active = db.Column(db.Boolean, default=True)
    order_index = db.Column(db.Integer, default=0)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    def __repr__(self):
        return f'<Service {self.name}>'

    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'description': self.description,
            'short_description': self.short_description,
            'price': self.price,
            'price_type': self.price_type,
            'features': self.features,
            'delivery_time': self.delivery_time,
            'category': self.category,
            'is_featured': self.is_featured,
            'is_active': self.is_active,
            'order_index': self.order_index,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None
        }

