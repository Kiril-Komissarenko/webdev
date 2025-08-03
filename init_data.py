import os
import sys
sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))

from src.main import app
from src.models.admin import Admin, db
from src.models.service import Service
from src.models.project import Project
from src.models.testimonial import Testimonial
from src.models.faq import FAQ
import json
from datetime import datetime, date

def init_database():
    with app.app_context():
        # Create all tables
        db.create_all()
        
        # Create admin user
        if not Admin.query.filter_by(username='admin').first():
            admin = Admin(
                username='admin',
                email='admin@websitedesign.com',
                role='admin'
            )
            admin.set_password('admin123')
            db.session.add(admin)
            print("Created admin user: admin / admin123")
        
        # Create sample services
        if not Service.query.first():
            services = [
                {
                    'name': 'Basic Website Package',
                    'description': 'Perfect for small businesses and startups. Includes responsive design, contact forms, and basic SEO optimization.',
                    'short_description': 'Professional website for small businesses',
                    'price': 999.0,
                    'price_type': 'fixed',
                    'features': json.dumps([
                        'Responsive Design',
                        'Up to 5 Pages',
                        'Contact Form',
                        'Basic SEO',
                        'Mobile Optimized',
                        '30 Days Support'
                    ]),
                    'delivery_time': '7-10 days',
                    'category': 'basic',
                    'is_featured': True,
                    'order_index': 1
                },
                {
                    'name': 'Premium Website Package',
                    'description': 'Comprehensive solution for growing businesses. Includes advanced features, e-commerce capabilities, and extended support.',
                    'short_description': 'Advanced website with e-commerce features',
                    'price': 2499.0,
                    'price_type': 'fixed',
                    'features': json.dumps([
                        'Everything in Basic',
                        'Up to 15 Pages',
                        'E-commerce Integration',
                        'Advanced SEO',
                        'Blog System',
                        'Analytics Setup',
                        '90 Days Support'
                    ]),
                    'delivery_time': '14-21 days',
                    'category': 'premium',
                    'is_featured': True,
                    'order_index': 2
                },
                {
                    'name': 'Enterprise Solution',
                    'description': 'Custom enterprise-grade websites with advanced functionality, integrations, and ongoing maintenance.',
                    'short_description': 'Custom enterprise website solutions',
                    'price': 5000.0,
                    'price_type': 'starting_from',
                    'features': json.dumps([
                        'Custom Design & Development',
                        'Unlimited Pages',
                        'Advanced Integrations',
                        'Custom CMS',
                        'Performance Optimization',
                        'Security Features',
                        '1 Year Support'
                    ]),
                    'delivery_time': '4-8 weeks',
                    'category': 'enterprise',
                    'is_featured': False,
                    'order_index': 3
                }
            ]
            
            for service_data in services:
                service = Service(**service_data)
                db.session.add(service)
            
            print("Created sample services")
        
        # Create sample projects
        if not Project.query.first():
            projects = [
                {
                    'title': 'TechStart Solutions',
                    'description': 'Modern corporate website for a technology startup featuring clean design, service showcases, and client testimonials.',
                    'short_description': 'Corporate website for tech startup',
                    'client_name': 'TechStart Inc.',
                    'project_url': 'https://example.com/techstart',
                    'image_url': '/static/images/project1.jpg',
                    'tags': json.dumps(['Corporate', 'Technology', 'Responsive']),
                    'category': 'corporate',
                    'technologies': json.dumps(['HTML5', 'CSS3', 'JavaScript', 'Bootstrap']),
                    'completion_date': date(2024, 1, 15),
                    'is_featured': True,
                    'order_index': 1
                },
                {
                    'title': 'Artisan Marketplace',
                    'description': 'E-commerce platform for local artisans to showcase and sell their handmade products online.',
                    'short_description': 'E-commerce platform for artisans',
                    'client_name': 'Local Artisans Guild',
                    'project_url': 'https://example.com/artisan',
                    'image_url': '/static/images/project2.jpg',
                    'tags': json.dumps(['E-commerce', 'Marketplace', 'Responsive']),
                    'category': 'e-commerce',
                    'technologies': json.dumps(['React', 'Node.js', 'MongoDB', 'Stripe']),
                    'completion_date': date(2024, 2, 28),
                    'is_featured': True,
                    'order_index': 2
                },
                {
                    'title': 'Creative Portfolio',
                    'description': 'Stunning portfolio website for a creative agency showcasing their work in photography, design, and branding.',
                    'short_description': 'Creative agency portfolio',
                    'client_name': 'Creative Minds Agency',
                    'project_url': 'https://example.com/creative',
                    'image_url': '/static/images/project3.jpg',
                    'tags': json.dumps(['Portfolio', 'Creative', 'Photography']),
                    'category': 'portfolio',
                    'technologies': json.dumps(['Vue.js', 'CSS3', 'GSAP', 'Netlify']),
                    'completion_date': date(2024, 3, 10),
                    'is_featured': False,
                    'order_index': 3
                }
            ]
            
            for project_data in projects:
                project = Project(**project_data)
                db.session.add(project)
            
            print("Created sample projects")
        
        # Create sample testimonials
        if not Testimonial.query.first():
            testimonials = [
                {
                    'client_name': 'Sarah Johnson',
                    'client_company': 'TechStart Inc.',
                    'client_position': 'CEO',
                    'testimonial_text': 'The team delivered an exceptional website that perfectly represents our brand. The design is modern, user-friendly, and has significantly improved our online presence.',
                    'rating': 5,
                    'project_title': 'TechStart Solutions',
                    'is_featured': True,
                    'order_index': 1
                },
                {
                    'client_name': 'Michael Chen',
                    'client_company': 'Local Artisans Guild',
                    'client_position': 'Director',
                    'testimonial_text': 'Our e-commerce platform has transformed how our artisans sell their products. The website is intuitive, secure, and has increased our sales by 300%.',
                    'rating': 5,
                    'project_title': 'Artisan Marketplace',
                    'is_featured': True,
                    'order_index': 2
                },
                {
                    'client_name': 'Emily Rodriguez',
                    'client_company': 'Creative Minds Agency',
                    'client_position': 'Creative Director',
                    'testimonial_text': 'The portfolio website beautifully showcases our work and has helped us attract high-quality clients. The attention to detail is remarkable.',
                    'rating': 5,
                    'project_title': 'Creative Portfolio',
                    'is_featured': False,
                    'order_index': 3
                }
            ]
            
            for testimonial_data in testimonials:
                testimonial = Testimonial(**testimonial_data)
                db.session.add(testimonial)
            
            print("Created sample testimonials")
        
        # Create sample FAQs
        if not FAQ.query.first():
            faqs = [
                {
                    'question': 'How long does it take to build a website?',
                    'answer': 'The timeline depends on the complexity of your project. Basic websites typically take 7-10 days, while more complex projects can take 4-8 weeks. We provide detailed timelines during the consultation phase.',
                    'category': 'general',
                    'order_index': 1
                },
                {
                    'question': 'What is included in the website packages?',
                    'answer': 'Our packages include responsive design, mobile optimization, basic SEO, contact forms, and ongoing support. Premium packages also include e-commerce features, advanced SEO, and extended support periods.',
                    'category': 'pricing',
                    'order_index': 2
                },
                {
                    'question': 'Do you provide ongoing maintenance and support?',
                    'answer': 'Yes, all our packages include support periods ranging from 30 days to 1 year. We also offer ongoing maintenance plans for regular updates, security patches, and content changes.',
                    'category': 'general',
                    'order_index': 3
                },
                {
                    'question': 'Can you help with domain and hosting?',
                    'answer': 'Absolutely! We can help you choose and register a domain name, set up hosting, and handle all technical aspects of getting your website online.',
                    'category': 'technical',
                    'order_index': 4
                },
                {
                    'question': 'What payment methods do you accept?',
                    'answer': 'We accept all major credit cards, PayPal, and bank transfers. Payment is typically split into milestones: 50% upfront and 50% upon completion.',
                    'category': 'pricing',
                    'order_index': 5
                }
            ]
            
            for faq_data in faqs:
                faq = FAQ(**faq_data)
                db.session.add(faq)
            
            print("Created sample FAQs")
        
        # Commit all changes
        db.session.commit()
        print("Database initialized successfully!")

if __name__ == '__main__':
    init_database()

