from src.models.user import db
from datetime import datetime

class Inquiry(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(120), nullable=False)
    phone = db.Column(db.String(20))
    company = db.Column(db.String(100))
    subject = db.Column(db.String(200), nullable=False)
    message = db.Column(db.Text, nullable=False)
    service_interest = db.Column(db.String(100))  # Which service they're interested in
    budget_range = db.Column(db.String(50))
    timeline = db.Column(db.String(50))
    project_brief_file = db.Column(db.String(255))  # File path for uploaded brief
    status = db.Column(db.String(20), default='new')  # new, contacted, in_progress, completed, closed
    priority = db.Column(db.String(10), default='normal')  # low, normal, high
    assigned_to = db.Column(db.String(100))
    notes = db.Column(db.Text)  # Internal notes
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    contacted_at = db.Column(db.DateTime)

    def __repr__(self):
        return f'<Inquiry {self.name} - {self.subject}>'

    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'email': self.email,
            'phone': self.phone,
            'company': self.company,
            'subject': self.subject,
            'message': self.message,
            'service_interest': self.service_interest,
            'budget_range': self.budget_range,
            'timeline': self.timeline,
            'project_brief_file': self.project_brief_file,
            'status': self.status,
            'priority': self.priority,
            'assigned_to': self.assigned_to,
            'notes': self.notes,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None,
            'contacted_at': self.contacted_at.isoformat() if self.contacted_at else None
        }

