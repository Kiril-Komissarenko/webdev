// Global variables
let services = [];
let projects = [];
let testimonials = [];
let faqs = [];

// DOM Content Loaded
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

// Initialize Application
function initializeApp() {
    setupNavigation();
    setupScrollEffects();
    loadData();
    setupContactForm();
    setupPortfolioFilters();
    setupFAQFilters();
    setupAnimations();
}

// Navigation Setup
function setupNavigation() {
    const navToggle = document.querySelector('.nav-toggle');
    const navMenu = document.querySelector('.nav-menu');
    const navLinks = document.querySelectorAll('.nav-link');
    const navbar = document.querySelector('.navbar');

    // Mobile menu toggle
    navToggle.addEventListener('click', function() {
        navToggle.classList.toggle('active');
        navMenu.classList.toggle('active');
    });

    // Close mobile menu when clicking on a link
    navLinks.forEach(link => {
        link.addEventListener('click', function() {
            navToggle.classList.remove('active');
            navMenu.classList.remove('active');
        });
    });

    // Navbar scroll effect
    window.addEventListener('scroll', function() {
        if (window.scrollY > 100) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    // Smooth scrolling for anchor links
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            const targetSection = document.querySelector(targetId);
            
            if (targetSection) {
                const offsetTop = targetSection.offsetTop - 80;
                window.scrollTo({
                    top: offsetTop,
                    behavior: 'smooth'
                });
            }
        });
    });
}

// Scroll Effects
function setupScrollEffects() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
            }
        });
    }, observerOptions);

    // Observe all fade-in elements
    document.querySelectorAll('.fade-in').forEach(el => {
        observer.observe(el);
    });
}

// Load Data from API
async function loadData() {
    showLoading();
    
    try {
        await Promise.all([
            loadServices(),
            loadProjects(),
            loadTestimonials(),
            loadFAQs()
        ]);
    } catch (error) {
        console.error('Error loading data:', error);
        showError('Failed to load website data. Please refresh the page.');
    } finally {
        hideLoading();
    }
}

// Load Services
async function loadServices() {
    try {
        const response = await fetch('/api/services');
        if (!response.ok) throw new Error('Failed to fetch services');
        
        services = await response.json();
        renderServices();
    } catch (error) {
        console.error('Error loading services:', error);
    }
}

// Render Services
function renderServices() {
    const servicesGrid = document.getElementById('services-grid');
    if (!servicesGrid) return;

    servicesGrid.innerHTML = services.map(service => {
        const features = JSON.parse(service.features || '[]');
        const priceText = service.price_type === 'starting_from' 
            ? `Starting at $${service.price.toLocaleString()}` 
            : `$${service.price.toLocaleString()}`;

        return `
            <div class="service-card ${service.is_featured ? 'featured' : ''} fade-in">
                <div class="service-header">
                    <span class="service-category">${service.category}</span>
                    <h3 class="service-name">${service.name}</h3>
                    <div class="service-price">
                        ${priceText}
                        ${service.price_type === 'starting_from' ? '<span class="price-type">+</span>' : ''}
                    </div>
                </div>
                <p class="service-description">${service.short_description || service.description}</p>
                <ul class="service-features">
                    ${features.map(feature => `<li>${feature}</li>`).join('')}
                </ul>
                ${service.delivery_time ? `
                    <div class="service-delivery">
                        <strong>Delivery:</strong> ${service.delivery_time}
                    </div>
                ` : ''}
                <a href="#contact" class="btn btn-primary">Get Started</a>
            </div>
        `;
    }).join('');

    // Re-observe new elements
    document.querySelectorAll('.service-card.fade-in').forEach(el => {
        const observer = new IntersectionObserver(function(entries) {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                }
            });
        }, { threshold: 0.1 });
        observer.observe(el);
    });
}

// Load Projects
async function loadProjects() {
    try {
        const response = await fetch('/api/projects');
        if (!response.ok) throw new Error('Failed to fetch projects');
        
        projects = await response.json();
        renderProjects();
    } catch (error) {
        console.error('Error loading projects:', error);
    }
}

// Render Projects
function renderProjects(filter = 'all') {
    const portfolioGrid = document.getElementById('portfolio-grid');
    if (!portfolioGrid) return;

    const filteredProjects = filter === 'all' 
        ? projects 
        : projects.filter(project => project.category === filter);

    portfolioGrid.innerHTML = filteredProjects.map(project => {
        const tags = JSON.parse(project.tags || '[]');
        const technologies = JSON.parse(project.technologies || '[]');

        return `
            <div class="project-card fade-in" data-category="${project.category}">
                <div class="project-image">
                    ${project.image_url ? 
                        `<img src="${project.image_url}" alt="${project.title}" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
                         <div style="display:none; width:100%; height:100%; align-items:center; justify-content:center; background:linear-gradient(135deg, #667eea 0%, #764ba2 100%); color:white; font-size:3rem;">
                            <i class="fas fa-image"></i>
                         </div>` : 
                        `<i class="fas fa-image"></i>`
                    }
                </div>
                <div class="project-content">
                    <span class="project-category">${project.category}</span>
                    <h3 class="project-title">${project.title}</h3>
                    ${project.client_name ? `<p class="project-client">Client: ${project.client_name}</p>` : ''}
                    <p class="project-description">${project.short_description || project.description}</p>
                    ${tags.length > 0 ? `
                        <div class="project-tags">
                            ${tags.map(tag => `<span class="project-tag">${tag}</span>`).join('')}
                        </div>
                    ` : ''}
                    ${project.project_url ? `
                        <a href="${project.project_url}" target="_blank" class="project-link">
                            View Project <i class="fas fa-external-link-alt"></i>
                        </a>
                    ` : ''}
                </div>
            </div>
        `;
    }).join('');

    // Re-observe new elements
    document.querySelectorAll('.project-card.fade-in').forEach(el => {
        const observer = new IntersectionObserver(function(entries) {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                }
            });
        }, { threshold: 0.1 });
        observer.observe(el);
    });
}

// Setup Portfolio Filters
function setupPortfolioFilters() {
    const filterBtns = document.querySelectorAll('.filter-btn');
    
    filterBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            // Remove active class from all buttons
            filterBtns.forEach(b => b.classList.remove('active'));
            // Add active class to clicked button
            this.classList.add('active');
            
            // Filter projects
            const filter = this.getAttribute('data-filter');
            renderProjects(filter);
        });
    });
}

// Load Testimonials
async function loadTestimonials() {
    try {
        const response = await fetch('/api/testimonials');
        if (!response.ok) throw new Error('Failed to fetch testimonials');
        
        testimonials = await response.json();
        renderTestimonials();
    } catch (error) {
        console.error('Error loading testimonials:', error);
    }
}

// Render Testimonials
function renderTestimonials() {
    const testimonialsSlider = document.getElementById('testimonials-slider');
    if (!testimonialsSlider) return;

    testimonialsSlider.innerHTML = testimonials.map(testimonial => {
        const initials = testimonial.client_name
            .split(' ')
            .map(name => name.charAt(0))
            .join('')
            .toUpperCase();

        const stars = '★'.repeat(testimonial.rating) + '☆'.repeat(5 - testimonial.rating);

        return `
            <div class="testimonial-card fade-in">
                <p class="testimonial-text">${testimonial.testimonial_text}</p>
                <div class="testimonial-author">
                    <div class="author-avatar">
                        ${testimonial.client_image ? 
                            `<img src="${testimonial.client_image}" alt="${testimonial.client_name}">` : 
                            initials
                        }
                    </div>
                    <div class="author-info">
                        <h4>${testimonial.client_name}</h4>
                        ${testimonial.client_position && testimonial.client_company ? 
                            `<p class="author-company">${testimonial.client_position}, ${testimonial.client_company}</p>` :
                            testimonial.client_company ? 
                                `<p class="author-company">${testimonial.client_company}</p>` : ''
                        }
                        <div class="testimonial-rating">
                            ${stars.split('').map(star => `<span class="star">${star}</span>`).join('')}
                        </div>
                    </div>
                </div>
            </div>
        `;
    }).join('');

    // Re-observe new elements
    document.querySelectorAll('.testimonial-card.fade-in').forEach(el => {
        const observer = new IntersectionObserver(function(entries) {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                }
            });
        }, { threshold: 0.1 });
        observer.observe(el);
    });
}

// Load FAQs
async function loadFAQs() {
    try {
        const response = await fetch('/api/faqs');
        if (!response.ok) throw new Error('Failed to fetch FAQs');
        
        faqs = await response.json();
        renderFAQs();
    } catch (error) {
        console.error('Error loading FAQs:', error);
    }
}

// Render FAQs
function renderFAQs(filter = 'all') {
    const faqList = document.getElementById('faq-list');
    if (!faqList) return;

    const filteredFAQs = filter === 'all' 
        ? faqs 
        : faqs.filter(faq => faq.category === filter);

    faqList.innerHTML = filteredFAQs.map((faq, index) => `
        <div class="faq-item fade-in">
            <button class="faq-question" data-index="${index}">
                ${faq.question}
                <i class="fas fa-chevron-down"></i>
            </button>
            <div class="faq-answer">
                <p>${faq.answer}</p>
            </div>
        </div>
    `).join('');

    // Setup FAQ toggle functionality
    document.querySelectorAll('.faq-question').forEach(question => {
        question.addEventListener('click', function() {
            const answer = this.nextElementSibling;
            const isActive = this.classList.contains('active');
            
            // Close all other FAQs
            document.querySelectorAll('.faq-question').forEach(q => {
                q.classList.remove('active');
                q.nextElementSibling.classList.remove('active');
            });
            
            // Toggle current FAQ
            if (!isActive) {
                this.classList.add('active');
                answer.classList.add('active');
            }
        });
    });

    // Re-observe new elements
    document.querySelectorAll('.faq-item.fade-in').forEach(el => {
        const observer = new IntersectionObserver(function(entries) {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                }
            });
        }, { threshold: 0.1 });
        observer.observe(el);
    });
}

// Setup FAQ Filters
function setupFAQFilters() {
    const categoryBtns = document.querySelectorAll('.category-btn');
    
    categoryBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            // Remove active class from all buttons
            categoryBtns.forEach(b => b.classList.remove('active'));
            // Add active class to clicked button
            this.classList.add('active');
            
            // Filter FAQs
            const category = this.getAttribute('data-category');
            renderFAQs(category);
        });
    });
}

// Setup Contact Form
function setupContactForm() {
    const contactForm = document.getElementById('contact-form');
    if (!contactForm) return;

    contactForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const formData = new FormData(this);
        const submitBtn = this.querySelector('button[type="submit"]');
        const originalText = submitBtn.textContent;
        
        try {
            // Show loading state
            submitBtn.textContent = 'Sending...';
            submitBtn.disabled = true;
            
            // Handle file upload first if there's a file
            let filename = null;
            const fileInput = formData.get('file');
            if (fileInput && fileInput.size > 0) {
                const fileFormData = new FormData();
                fileFormData.append('file', fileInput);
                
                const fileResponse = await fetch('/api/upload', {
                    method: 'POST',
                    body: fileFormData
                });
                
                if (fileResponse.ok) {
                    const fileResult = await fileResponse.json();
                    filename = fileResult.filename;
                }
            }
            
            // Prepare inquiry data
            const inquiryData = {
                name: formData.get('name'),
                email: formData.get('email'),
                phone: formData.get('phone'),
                company: formData.get('company'),
                subject: formData.get('subject'),
                message: formData.get('message'),
                service_interest: formData.get('service_interest'),
                budget_range: formData.get('budget_range'),
                timeline: formData.get('timeline'),
                project_brief_file: filename
            };
            
            // Submit inquiry
            const response = await fetch('/api/inquiries', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(inquiryData)
            });
            
            if (response.ok) {
                const result = await response.json();
                showSuccess('Thank you! Your message has been sent successfully. We\'ll get back to you soon.');
                contactForm.reset();
            } else {
                const error = await response.json();
                throw new Error(error.error || 'Failed to send message');
            }
            
        } catch (error) {
            console.error('Error submitting form:', error);
            showError('Failed to send message. Please try again or contact us directly.');
        } finally {
            // Reset button state
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
        }
    });
}

// Setup Animations
function setupAnimations() {
    // Add fade-in class to elements that should animate
    const animatedElements = [
        '.service-card',
        '.project-card',
        '.testimonial-card',
        '.faq-item',
        '.feature',
        '.contact-item'
    ];
    
    animatedElements.forEach(selector => {
        document.querySelectorAll(selector).forEach(el => {
            el.classList.add('fade-in');
        });
    });
}

// Utility Functions
function showLoading() {
    const overlay = document.getElementById('loading-overlay');
    if (overlay) {
        overlay.classList.add('active');
    }
}

function hideLoading() {
    const overlay = document.getElementById('loading-overlay');
    if (overlay) {
        overlay.classList.remove('active');
    }
}

function showSuccess(message) {
    // Create and show success notification
    const notification = createNotification(message, 'success');
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.remove();
    }, 5000);
}

function showError(message) {
    // Create and show error notification
    const notification = createNotification(message, 'error');
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.remove();
    }, 5000);
}

function createNotification(message, type) {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 1rem 1.5rem;
        border-radius: 10px;
        color: white;
        font-weight: 500;
        z-index: 10000;
        max-width: 400px;
        box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
        animation: slideIn 0.3s ease;
        background: ${type === 'success' ? '#4caf50' : '#f44336'};
    `;
    notification.textContent = message;
    
    // Add close button
    const closeBtn = document.createElement('button');
    closeBtn.innerHTML = '×';
    closeBtn.style.cssText = `
        background: none;
        border: none;
        color: white;
        font-size: 1.5rem;
        cursor: pointer;
        margin-left: 1rem;
        padding: 0;
    `;
    closeBtn.onclick = () => notification.remove();
    notification.appendChild(closeBtn);
    
    return notification;
}

// Add CSS for notification animation
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
`;
document.head.appendChild(style);

