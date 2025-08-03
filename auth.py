from flask import Blueprint, request, jsonify, session
from src.models.admin import Admin, db
from datetime import datetime
import functools

auth_bp = Blueprint('auth', __name__)

def login_required(f):
    @functools.wraps(f)
    def decorated_function(*args, **kwargs):
        if 'admin_id' not in session:
            return jsonify({'error': 'Authentication required'}), 401
        return f(*args, **kwargs)
    return decorated_function

@auth_bp.route('/admin/login', methods=['POST'])
def admin_login():
    try:
        data = request.get_json()
        username = data.get('username')
        password = data.get('password')
        
        if not username or not password:
            return jsonify({'error': 'Username and password are required'}), 400
        
        admin = Admin.query.filter_by(username=username, is_active=True).first()
        
        if admin and admin.check_password(password):
            session['admin_id'] = admin.id
            session['admin_username'] = admin.username
            
            # Update last login
            admin.last_login = datetime.utcnow()
            db.session.commit()
            
            return jsonify({
                'message': 'Login successful',
                'admin': admin.to_dict()
            }), 200
        else:
            return jsonify({'error': 'Invalid credentials'}), 401
            
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@auth_bp.route('/admin/logout', methods=['POST'])
@login_required
def admin_logout():
    try:
        session.clear()
        return jsonify({'message': 'Logout successful'}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@auth_bp.route('/admin/profile', methods=['GET'])
@login_required
def get_admin_profile():
    try:
        admin = Admin.query.get(session['admin_id'])
        if not admin:
            return jsonify({'error': 'Admin not found'}), 404
        return jsonify(admin.to_dict()), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@auth_bp.route('/admin/profile', methods=['PUT'])
@login_required
def update_admin_profile():
    try:
        admin = Admin.query.get(session['admin_id'])
        if not admin:
            return jsonify({'error': 'Admin not found'}), 404
        
        data = request.get_json()
        
        if 'email' in data:
            admin.email = data['email']
        if 'password' in data and data['password']:
            admin.set_password(data['password'])
        
        db.session.commit()
        return jsonify({
            'message': 'Profile updated successfully',
            'admin': admin.to_dict()
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@auth_bp.route('/admin/check', methods=['GET'])
def check_admin_auth():
    try:
        if 'admin_id' in session:
            admin = Admin.query.get(session['admin_id'])
            if admin and admin.is_active:
                return jsonify({
                    'authenticated': True,
                    'admin': admin.to_dict()
                }), 200
        
        return jsonify({'authenticated': False}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

