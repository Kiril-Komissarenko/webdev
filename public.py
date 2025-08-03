from flask import Blueprint, request, jsonify
from src.models.service import Service, db
from src.models.project import Project
from src.models.testimonial import Testimonial
from src.models.faq import FAQ
from src.models.inquiry import Inquiry
import json
import os
from werkzeug.utils import secure_filename

public_bp = Blueprint('public', __name__)

# Services endpoints
@public_bp.route('/services', methods=['GET'])
def get_services():
    try:
        services = Service.query.filter_by(is_active=True).order_by(Service.order_index).all()
        return jsonify([service.to_dict() for service in services]), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@public_bp.route('/services/featured', methods=['GET'])
def get_featured_services():
    try:
        services = Service.query.filter_by(is_active=True, is_featured=True).order_by(Service.order_index).all()
        return jsonify([service.to_dict() for service in services]), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# Projects/Portfolio endpoints
@public_bp.route('/projects', methods=['GET'])
def get_projects():
    try:
        projects = Project.query.filter_by(is_published=True).order_by(Project.order_index).all()
        return jsonify([project.to_dict() for project in projects]), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@public_bp.route('/projects/featured', methods=['GET'])
def get_featured_projects():
    try:
        projects = Project.query.filter_by(is_published=True, is_featured=True).order_by(Project.order_index).all()
        return jsonify([project.to_dict() for project in projects]), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@public_bp.route('/projects/<int:project_id>', methods=['GET'])
def get_project(project_id):
    try:
        project = Project.query.filter_by(id=project_id, is_published=True).first()
        if not project:
            return jsonify({'error': 'Project not found'}), 404
        return jsonify(project.to_dict()), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# Testimonials endpoints
@public_bp.route('/testimonials', methods=['GET'])
def get_testimonials():
    try:
        testimonials = Testimonial.query.filter_by(is_published=True).order_by(Testimonial.order_index).all()
        return jsonify([testimonial.to_dict() for testimonial in testimonials]), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@public_bp.route('/testimonials/featured', methods=['GET'])
def get_featured_testimonials():
    try:
        testimonials = Testimonial.query.filter_by(is_published=True, is_featured=True).order_by(Testimonial.order_index).all()
        return jsonify([testimonial.to_dict() for testimonial in testimonials]), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# FAQs endpoints
@public_bp.route('/faqs', methods=['GET'])
def get_faqs():
    try:
        category = request.args.get('category')
        if category:
            faqs = FAQ.query.filter_by(is_published=True, category=category).order_by(FAQ.order_index).all()
        else:
            faqs = FAQ.query.filter_by(is_published=True).order_by(FAQ.order_index).all()
        return jsonify([faq.to_dict() for faq in faqs]), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# Contact/Inquiry endpoints
@public_bp.route('/inquiries', methods=['POST'])
def create_inquiry():
    try:
        data = request.get_json()
        
        # Validate required fields
        required_fields = ['name', 'email', 'subject', 'message']
        for field in required_fields:
            if not data.get(field):
                return jsonify({'error': f'{field} is required'}), 400
        
        inquiry = Inquiry(
            name=data['name'],
            email=data['email'],
            phone=data.get('phone'),
            company=data.get('company'),
            subject=data['subject'],
            message=data['message'],
            service_interest=data.get('service_interest'),
            budget_range=data.get('budget_range'),
            timeline=data.get('timeline')
        )
        
        db.session.add(inquiry)
        db.session.commit()
        
        return jsonify({
            'message': 'Inquiry submitted successfully',
            'inquiry_id': inquiry.id
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@public_bp.route('/upload', methods=['POST'])
def upload_file():
    try:
        if 'file' not in request.files:
            return jsonify({'error': 'No file provided'}), 400
        
        file = request.files['file']
        if file.filename == '':
            return jsonify({'error': 'No file selected'}), 400
        
        # Check file type (allow common document types)
        allowed_extensions = {'pdf', 'doc', 'docx', 'txt', 'zip', 'rar'}
        if not ('.' in file.filename and 
                file.filename.rsplit('.', 1)[1].lower() in allowed_extensions):
            return jsonify({'error': 'File type not allowed'}), 400
        
        filename = secure_filename(file.filename)
        upload_path = os.path.join(os.path.dirname(__file__), '..', 'uploads', filename)
        file.save(upload_path)
        
        return jsonify({
            'message': 'File uploaded successfully',
            'filename': filename
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

