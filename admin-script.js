// Global variables
let currentUser = null;
let currentSection = 'dashboard';
let authToken = localStorage.getItem('authToken');

// DOM Content Loaded
document.addEventListener('DOMContentLoaded', function() {
    initializeAdmin();
});

// Initialize Admin Panel
function initializeAdmin() {
    // Check if user is already logged in
    if (authToken) {
        showDashboard();
        loadDashboardData();
    } else {
        showLogin();
    }
    
    setupEventListeners();
}

// Setup Event Listeners
function setupEventListeners() {
    // Login form
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }
    
    // Logout button
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', handleLogout);
    }
    
    // Navigation links
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const section = this.getAttribute('data-section');
            switchSection(section);
        });
    });
    
    // Modal close
    const modalClose = document.querySelector('.modal-close');
    if (modalClose) {
        modalClose.addEventListener('click', closeModal);
    }
    
    // Add buttons
    setupAddButtons();
    
    // Status filter
    const statusFilter = document.getElementById('status-filter');
    if (statusFilter) {
        statusFilter.addEventListener('change', function() {
            loadInquiries(this.value);
        });
    }
}

// Setup Add Buttons
function setupAddButtons() {
    const addButtons = [
        { id: 'add-service-btn', action: () => showServiceForm() },
        { id: 'add-project-btn', action: () => showProjectForm() },
        { id: 'add-testimonial-btn', action: () => showTestimonialForm() },
        { id: 'add-faq-btn', action: () => showFAQForm() }
    ];
    
    addButtons.forEach(button => {
        const element = document.getElementById(button.id);
        if (element) {
            element.addEventListener('click', button.action);
        }
    });
}

// Authentication Functions
async function handleLogin(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const credentials = {
        username: formData.get('username'),
        password: formData.get('password')
    };
    
    try {
        showLoading();
        
        const response = await fetch('/api/admin/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(credentials)
        });
        
        if (response.ok) {
            const result = await response.json();
            currentUser = result.admin;
            // For session-based auth, we don't need to store a token
            authToken = 'session'; // Just a flag to indicate we're authenticated
            localStorage.setItem('authToken', authToken);
            
            showDashboard();
            loadDashboardData();
            showNotification('Login successful!', 'success');
        } else {
            const error = await response.json();
            showNotification(error.error || 'Login failed', 'error');
        }
    } catch (error) {
        console.error('Login error:', error);
        showNotification('Login failed. Please try again.', 'error');
    } finally {
        hideLoading();
    }
}

function handleLogout() {
    authToken = null;
    currentUser = null;
    localStorage.removeItem('authToken');
    showLogin();
    showNotification('Logged out successfully', 'info');
}

// UI Functions
function showLogin() {
    document.getElementById('login-screen').classList.remove('hidden');
    document.getElementById('admin-dashboard').classList.add('hidden');
}

function showDashboard() {
    document.getElementById('login-screen').classList.add('hidden');
    document.getElementById('admin-dashboard').classList.remove('hidden');
    
    if (currentUser) {
        document.getElementById('admin-name').textContent = currentUser.username;
    }
}

function switchSection(sectionName) {
    // Update navigation
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
    });
    document.querySelector(`[data-section="${sectionName}"]`).classList.add('active');
    
    // Update content sections
    document.querySelectorAll('.content-section').forEach(section => {
        section.classList.remove('active');
    });
    document.getElementById(`${sectionName}-section`).classList.add('active');
    
    // Update page title
    const titles = {
        dashboard: 'Dashboard',
        services: 'Services Management',
        projects: 'Projects Management',
        inquiries: 'Inquiries Management',
        testimonials: 'Testimonials Management',
        faqs: 'FAQs Management'
    };
    document.getElementById('page-title').textContent = titles[sectionName];
    
    currentSection = sectionName;
    
    // Load section data
    loadSectionData(sectionName);
}

async function loadSectionData(section) {
    switch (section) {
        case 'dashboard':
            loadDashboardData();
            break;
        case 'services':
            loadServices();
            break;
        case 'projects':
            loadProjects();
            break;
        case 'inquiries':
            loadInquiries();
            break;
        case 'testimonials':
            loadTestimonials();
            break;
        case 'faqs':
            loadFAQs();
            break;
    }
}

// Dashboard Functions
async function loadDashboardData() {
    try {
        showLoading();
        
        const [services, projects, inquiries] = await Promise.all([
            fetch('/api/admin/services', { headers: getAuthHeaders() }),
            fetch('/api/admin/projects', { headers: getAuthHeaders() }),
            fetch('/api/admin/inquiries', { headers: getAuthHeaders() })
        ]);
        
        const servicesData = await services.json();
        const projectsData = await projects.json();
        const inquiriesData = await inquiries.json();
        
        // Update stats
        document.getElementById('total-services').textContent = servicesData.length;
        document.getElementById('total-projects').textContent = projectsData.length;
        document.getElementById('total-inquiries').textContent = inquiriesData.length;
        
        const newInquiries = inquiriesData.filter(inquiry => inquiry.status === 'new');
        document.getElementById('new-inquiries').textContent = newInquiries.length;
        
        // Load recent inquiries
        loadRecentInquiries(inquiriesData.slice(0, 5));
        
    } catch (error) {
        console.error('Error loading dashboard data:', error);
        showNotification('Failed to load dashboard data', 'error');
    } finally {
        hideLoading();
    }
}

function loadRecentInquiries(inquiries) {
    const tbody = document.querySelector('#recent-inquiries-table tbody');
    tbody.innerHTML = inquiries.map(inquiry => `
        <tr>
            <td>${inquiry.name}</td>
            <td>${inquiry.email}</td>
            <td>${inquiry.subject}</td>
            <td><span class="status-badge status-${inquiry.status}">${inquiry.status}</span></td>
            <td>${formatDate(inquiry.created_at)}</td>
            <td>
                <div class="action-buttons">
                    <button class="btn btn-sm btn-primary" onclick="viewInquiry(${inquiry.id})">View</button>
                    <button class="btn btn-sm btn-success" onclick="updateInquiryStatus(${inquiry.id}, 'contacted')">Contact</button>
                </div>
            </td>
        </tr>
    `).join('');
}

// Services Management
async function loadServices() {
    try {
        showLoading();
        
        const response = await fetch('/api/admin/services', {
            headers: getAuthHeaders()
        });
        
        if (response.ok) {
            const services = await response.json();
            renderServicesTable(services);
        } else {
            throw new Error('Failed to load services');
        }
    } catch (error) {
        console.error('Error loading services:', error);
        showNotification('Failed to load services', 'error');
    } finally {
        hideLoading();
    }
}

function renderServicesTable(services) {
    const tbody = document.querySelector('#services-table tbody');
    tbody.innerHTML = services.map(service => `
        <tr>
            <td>${service.name}</td>
            <td>${service.category}</td>
            <td>$${service.price.toLocaleString()}</td>
            <td><span class="status-badge status-${service.is_active ? 'active' : 'inactive'}">${service.is_active ? 'Active' : 'Inactive'}</span></td>
            <td>${service.is_featured ? '<span class="featured-badge">Featured</span>' : ''}</td>
            <td>
                <div class="action-buttons">
                    <button class="btn btn-sm btn-primary" onclick="editService(${service.id})">Edit</button>
                    <button class="btn btn-sm btn-danger" onclick="deleteService(${service.id})">Delete</button>
                </div>
            </td>
        </tr>
    `).join('');
}

// Projects Management
async function loadProjects() {
    try {
        showLoading();
        
        const response = await fetch('/api/admin/projects', {
            headers: getAuthHeaders()
        });
        
        if (response.ok) {
            const projects = await response.json();
            renderProjectsTable(projects);
        } else {
            throw new Error('Failed to load projects');
        }
    } catch (error) {
        console.error('Error loading projects:', error);
        showNotification('Failed to load projects', 'error');
    } finally {
        hideLoading();
    }
}

function renderProjectsTable(projects) {
    const tbody = document.querySelector('#projects-table tbody');
    
    if (projects.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="7" class="text-center">
                    <div class="empty-state">
                        <h3>No Projects Yet</h3>
                        <p>Start building your portfolio by adding your first project.</p>
                        <button class="btn btn-primary" onclick="showProjectForm()">Add First Project</button>
                    </div>
                </td>
            </tr>
        `;
    } else if (projects.length === 1) {
        // Special handling for single project - show more details
        const project = projects[0];
        tbody.innerHTML = `
            <tr>
                <td colspan="7">
                    <div class="project-card">
                        <div class="project-header">
                            <h4>${project.title}</h4>
                            <div class="project-badges">
                                ${project.is_featured ? '<span class="badge featured">FEATURED</span>' : ''}
                                ${project.is_published ? '<span class="badge active">PUBLISHED</span>' : '<span class="badge inactive">DRAFT</span>'}
                            </div>
                        </div>
                        <div class="project-details">
                            <p><strong>Client:</strong> ${project.client_name || 'Not specified'}</p>
                            <p><strong>Category:</strong> ${project.category || 'Not specified'}</p>
                            <p><strong>Description:</strong> ${project.short_description || project.description?.substring(0, 100) + '...' || 'No description'}</p>
                            ${project.project_url ? `<p><strong>URL:</strong> <a href="${project.project_url}" target="_blank">${project.project_url}</a></p>` : ''}
                            <p><strong>Created:</strong> ${formatDate(project.created_at)}</p>
                        </div>
                        <div class="project-actions">
                            <button class="btn btn-sm btn-primary" onclick="editProject(${project.id})">Edit</button>
                            <button class="btn btn-sm btn-danger" onclick="deleteProject(${project.id})">Delete</button>
                            ${project.project_url ? `<a href="${project.project_url}" target="_blank" class="btn btn-sm btn-secondary">View Live</a>` : ''}
                        </div>
                    </div>
                </td>
            </tr>
        `;
    } else {
        // Standard table view for multiple projects
        tbody.innerHTML = projects.map(project => `
            <tr>
                <td>${project.title}</td>
                <td>${project.client_name || 'N/A'}</td>
                <td>${project.category}</td>
                <td><span class="status-badge ${project.is_published ? 'status-published' : 'status-draft'}">${project.is_published ? 'Published' : 'Draft'}</span></td>
                <td>${project.is_featured ? '<span class="featured-badge">Featured</span>' : ''}</td>
                <td>${formatDate(project.created_at)}</td>
                <td>
                    <div class="action-buttons">
                        <button class="btn btn-sm btn-primary" onclick="editProject(${project.id})">Edit</button>
                        <button class="btn btn-sm btn-danger" onclick="deleteProject(${project.id})">Delete</button>
                    </div>
                </td>
            </tr>
        `).join('');
    }
}

// Inquiries Management
async function loadInquiries(statusFilter = '') {
    try {
        showLoading();
        
        let url = '/api/admin/inquiries';
        if (statusFilter) {
            url += `?status=${statusFilter}`;
        }
        
        const response = await fetch(url, {
            headers: getAuthHeaders()
        });
        
        if (response.ok) {
            const inquiries = await response.json();
            renderInquiriesTable(inquiries);
        } else {
            throw new Error('Failed to load inquiries');
        }
    } catch (error) {
        console.error('Error loading inquiries:', error);
        showNotification('Failed to load inquiries', 'error');
    } finally {
        hideLoading();
    }
}

function renderInquiriesTable(inquiries) {
    const tbody = document.querySelector('#inquiries-table tbody');
    tbody.innerHTML = inquiries.map(inquiry => `
        <tr>
            <td>${inquiry.name}</td>
            <td>${inquiry.email}</td>
            <td>${inquiry.subject}</td>
            <td>${inquiry.service_interest || 'N/A'}</td>
            <td><span class="status-badge status-${inquiry.status}">${inquiry.status}</span></td>
            <td><span class="status-badge priority-${inquiry.priority}">${inquiry.priority}</span></td>
            <td>${formatDate(inquiry.created_at)}</td>
            <td>
                <div class="action-buttons">
                    <button class="btn btn-sm btn-primary" onclick="viewInquiry(${inquiry.id})">View</button>
                    <button class="btn btn-sm btn-warning" onclick="editInquiry(${inquiry.id})">Edit</button>
                    <button class="btn btn-sm btn-danger" onclick="deleteInquiry(${inquiry.id})">Delete</button>
                </div>
            </td>
        </tr>
    `).join('');
}

// Testimonials Management
async function loadTestimonials() {
    try {
        showLoading();
        
        const response = await fetch('/api/admin/testimonials', {
            headers: getAuthHeaders()
        });
        
        if (response.ok) {
            const testimonials = await response.json();
            renderTestimonialsTable(testimonials);
        } else {
            throw new Error('Failed to load testimonials');
        }
    } catch (error) {
        console.error('Error loading testimonials:', error);
        showNotification('Failed to load testimonials', 'error');
    } finally {
        hideLoading();
    }
}

function renderTestimonialsTable(testimonials) {
    const tbody = document.querySelector('#testimonials-table tbody');
    tbody.innerHTML = testimonials.map(testimonial => `
        <tr>
            <td>${testimonial.client_name}</td>
            <td>${testimonial.client_company || 'N/A'}</td>
            <td>${'★'.repeat(testimonial.rating)}${'☆'.repeat(5 - testimonial.rating)}</td>
            <td><span class="status-badge status-${testimonial.status}">${testimonial.status}</span></td>
            <td>${testimonial.is_featured ? '<span class="featured-badge">Featured</span>' : ''}</td>
            <td>
                <div class="action-buttons">
                    <button class="btn btn-sm btn-primary" onclick="editTestimonial(${testimonial.id})">Edit</button>
                    <button class="btn btn-sm btn-danger" onclick="deleteTestimonial(${testimonial.id})">Delete</button>
                </div>
            </td>
        </tr>
    `).join('');
}

// FAQs Management
async function loadFAQs() {
    try {
        showLoading();
        
        const response = await fetch('/api/admin/faqs', {
            headers: getAuthHeaders()
        });
        
        if (response.ok) {
            const faqs = await response.json();
            renderFAQsTable(faqs);
        } else {
            throw new Error('Failed to load FAQs');
        }
    } catch (error) {
        console.error('Error loading FAQs:', error);
        showNotification('Failed to load FAQs', 'error');
    } finally {
        hideLoading();
    }
}

function renderFAQsTable(faqs) {
    const tbody = document.querySelector('#faqs-table tbody');
    tbody.innerHTML = faqs.map(faq => `
        <tr>
            <td>${faq.question.length > 50 ? faq.question.substring(0, 50) + '...' : faq.question}</td>
            <td>${faq.category}</td>
            <td><span class="status-badge status-${faq.status}">${faq.status}</span></td>
            <td>${faq.sort_order}</td>
            <td>
                <div class="action-buttons">
                    <button class="btn btn-sm btn-primary" onclick="editFAQ(${faq.id})">Edit</button>
                    <button class="btn btn-sm btn-danger" onclick="deleteFAQ(${faq.id})">Delete</button>
                </div>
            </td>
        </tr>
    `).join('');
}

// Modal Functions
function showModal(title, content) {
    document.getElementById('modal-title').textContent = title;
    document.getElementById('modal-body').innerHTML = content;
    document.getElementById('modal').classList.add('active');
}

function closeModal() {
    document.getElementById('modal').classList.remove('active');
}

// Form Functions
function showServiceForm(service = null) {
    const isEdit = service !== null;
    const title = isEdit ? 'Edit Service' : 'Add Service';
    
    const form = `
        <form id="service-form">
            <div class="form-row">
                <div class="form-group">
                    <label for="service-name">Service Name *</label>
                    <input type="text" id="service-name" name="name" value="${service?.name || ''}" required>
                </div>
                <div class="form-group">
                    <label for="service-category">Category *</label>
                    <select id="service-category" name="category" required>
                        <option value="">Select Category</option>
                        <option value="basic" ${service?.category === 'basic' ? 'selected' : ''}>Basic</option>
                        <option value="premium" ${service?.category === 'premium' ? 'selected' : ''}>Premium</option>
                        <option value="enterprise" ${service?.category === 'enterprise' ? 'selected' : ''}>Enterprise</option>
                    </select>
                </div>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label for="service-price">Price *</label>
                    <input type="number" id="service-price" name="price" value="${service?.price || ''}" required>
                </div>
                <div class="form-group">
                    <label for="service-price-type">Price Type</label>
                    <select id="service-price-type" name="price_type">
                        <option value="fixed" ${service?.price_type === 'fixed' ? 'selected' : ''}>Fixed</option>
                        <option value="starting_from" ${service?.price_type === 'starting_from' ? 'selected' : ''}>Starting From</option>
                    </select>
                </div>
            </div>
            <div class="form-group">
                <label for="service-description">Description *</label>
                <textarea id="service-description" name="description" required>${service?.description || ''}</textarea>
            </div>
            <div class="form-group">
                <label for="service-features">Features (JSON Array)</label>
                <textarea id="service-features" name="features" placeholder='["Feature 1", "Feature 2", "Feature 3"]'>${service?.features || ''}</textarea>
            </div>
            <div class="form-group">
                <label for="service-delivery">Delivery Time</label>
                <input type="text" id="service-delivery" name="delivery_time" value="${service?.delivery_time || ''}" placeholder="e.g., 7-10 days">
            </div>
            <div class="form-row">
                <div class="form-group">
                    <div class="checkbox-group">
                        <input type="checkbox" id="service-active" name="is_active" ${service?.is_active ? 'checked' : ''}>
                        <label for="service-active">Active</label>
                    </div>
                </div>
                <div class="form-group">
                    <div class="checkbox-group">
                        <input type="checkbox" id="service-featured" name="is_featured" ${service?.is_featured ? 'checked' : ''}>
                        <label for="service-featured">Featured</label>
                    </div>
                </div>
            </div>
            <div class="form-group">
                <button type="submit" class="btn btn-primary">${isEdit ? 'Update' : 'Create'} Service</button>
                <button type="button" class="btn btn-secondary" onclick="closeModal()">Cancel</button>
            </div>
        </form>
    `;
    
    showModal(title, form);
    
    document.getElementById('service-form').addEventListener('submit', function(e) {
        e.preventDefault();
        saveService(service?.id);
    });
}

async function saveService(serviceId = null) {
    const form = document.getElementById('service-form');
    const formData = new FormData(form);
    
    const serviceData = {
        name: formData.get('name'),
        category: formData.get('category'),
        price: parseFloat(formData.get('price')),
        price_type: formData.get('price_type'),
        description: formData.get('description'),
        features: formData.get('features'),
        delivery_time: formData.get('delivery_time'),
        is_active: formData.has('is_active'),
        is_featured: formData.has('is_featured')
    };
    
    try {
        showLoading();
        
        const url = serviceId ? `/api/admin/services/${serviceId}` : '/api/admin/services';
        const method = serviceId ? 'PUT' : 'POST';
        
        const response = await fetch(url, {
            method: method,
            headers: {
                'Content-Type': 'application/json',
                ...getAuthHeaders()
            },
            body: JSON.stringify(serviceData)
        });
        
        if (response.ok) {
            closeModal();
            loadServices();
            showNotification(`Service ${serviceId ? 'updated' : 'created'} successfully!`, 'success');
        } else {
            const error = await response.json();
            showNotification(error.error || 'Failed to save service', 'error');
        }
    } catch (error) {
        console.error('Error saving service:', error);
        showNotification('Failed to save service', 'error');
    } finally {
        hideLoading();
    }
}

// CRUD Operations
async function editService(id) {
    try {
        const response = await fetch(`/api/admin/services/${id}`, {
            headers: getAuthHeaders()
        });
        
        if (response.ok) {
            const service = await response.json();
            showServiceForm(service);
        } else {
            showNotification('Failed to load service details', 'error');
        }
    } catch (error) {
        console.error('Error loading service:', error);
        showNotification('Failed to load service details', 'error');
    }
}

async function deleteService(id) {
    if (!confirm('Are you sure you want to delete this service?')) return;
    
    try {
        showLoading();
        
        const response = await fetch(`/api/admin/services/${id}`, {
            method: 'DELETE',
            headers: getAuthHeaders()
        });
        
        if (response.ok) {
            loadServices();
            showNotification('Service deleted successfully!', 'success');
        } else {
            showNotification('Failed to delete service', 'error');
        }
    } catch (error) {
        console.error('Error deleting service:', error);
        showNotification('Failed to delete service', 'error');
    } finally {
        hideLoading();
    }
}

async function viewInquiry(id) {
    try {
        const response = await fetch(`/api/admin/inquiries/${id}`, {
            headers: getAuthHeaders()
        });
        
        if (response.ok) {
            const inquiry = await response.json();
            showInquiryDetails(inquiry);
        } else {
            showNotification('Failed to load inquiry details', 'error');
        }
    } catch (error) {
        console.error('Error loading inquiry:', error);
        showNotification('Failed to load inquiry details', 'error');
    }
}

function showInquiryDetails(inquiry) {
    const content = `
        <div class="inquiry-details">
            <div class="form-row">
                <div class="form-group">
                    <label>Name:</label>
                    <p>${inquiry.name}</p>
                </div>
                <div class="form-group">
                    <label>Email:</label>
                    <p>${inquiry.email}</p>
                </div>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label>Phone:</label>
                    <p>${inquiry.phone || 'N/A'}</p>
                </div>
                <div class="form-group">
                    <label>Company:</label>
                    <p>${inquiry.company || 'N/A'}</p>
                </div>
            </div>
            <div class="form-group">
                <label>Subject:</label>
                <p>${inquiry.subject}</p>
            </div>
            <div class="form-group">
                <label>Message:</label>
                <p>${inquiry.message}</p>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label>Service Interest:</label>
                    <p>${inquiry.service_interest || 'N/A'}</p>
                </div>
                <div class="form-group">
                    <label>Budget Range:</label>
                    <p>${inquiry.budget_range || 'N/A'}</p>
                </div>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label>Timeline:</label>
                    <p>${inquiry.timeline || 'N/A'}</p>
                </div>
                <div class="form-group">
                    <label>Status:</label>
                    <p><span class="status-badge status-${inquiry.status}">${inquiry.status}</span></p>
                </div>
            </div>
            ${inquiry.project_brief_file ? `
                <div class="form-group">
                    <label>Project Brief:</label>
                    <p><a href="/uploads/${inquiry.project_brief_file}" target="_blank">Download File</a></p>
                </div>
            ` : ''}
            <div class="form-group">
                <label>Date Submitted:</label>
                <p>${formatDate(inquiry.created_at)}</p>
            </div>
            <div class="form-group">
                <button class="btn btn-success" onclick="updateInquiryStatus(${inquiry.id}, 'contacted')">Mark as Contacted</button>
                <button class="btn btn-warning" onclick="updateInquiryStatus(${inquiry.id}, 'in_progress')">Mark as In Progress</button>
                <button class="btn btn-primary" onclick="updateInquiryStatus(${inquiry.id}, 'completed')">Mark as Completed</button>
                <button class="btn btn-secondary" onclick="closeModal()">Close</button>
            </div>
        </div>
    `;
    
    showModal('Inquiry Details', content);
}

async function updateInquiryStatus(id, status) {
    try {
        showLoading();
        
        const response = await fetch(`/api/admin/inquiries/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                ...getAuthHeaders()
            },
            body: JSON.stringify({ status: status })
        });
        
        if (response.ok) {
            closeModal();
            loadInquiries();
            loadDashboardData();
            showNotification('Inquiry status updated successfully!', 'success');
        } else {
            showNotification('Failed to update inquiry status', 'error');
        }
    } catch (error) {
        console.error('Error updating inquiry status:', error);
        showNotification('Failed to update inquiry status', 'error');
    } finally {
        hideLoading();
    }
}

// Utility Functions
function getAuthHeaders() {
    // For session-based authentication, we don't need special headers
    // The session cookie will be sent automatically
    return {};
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
}

function showLoading() {
    document.getElementById('loading-overlay').classList.add('active');
}

function hideLoading() {
    document.getElementById('loading-overlay').classList.remove('active');
}

function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    
    const closeBtn = document.createElement('button');
    closeBtn.innerHTML = '×';
    closeBtn.style.cssText = `
        background: none;
        border: none;
        color: inherit;
        font-size: 1.5rem;
        cursor: pointer;
        margin-left: 1rem;
        padding: 0;
    `;
    closeBtn.onclick = () => notification.remove();
    notification.appendChild(closeBtn);
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.remove();
    }, 5000);
}

// Project CRUD Operations
function showProjectForm(project = null) {
    const isEdit = project !== null;
    const title = isEdit ? 'Edit Project' : 'Add Project';
    
    const form = `
        <form id="project-form">
            <div class="form-row">
                <div class="form-group">
                    <label for="project-title">Project Title *</label>
                    <input type="text" id="project-title" name="title" value="${project?.title || ''}" required>
                </div>
                <div class="form-group">
                    <label for="project-category">Category *</label>
                    <select id="project-category" name="category" required>
                        <option value="">Select Category</option>
                        <option value="corporate" ${project?.category === 'corporate' ? 'selected' : ''}>Corporate</option>
                        <option value="e-commerce" ${project?.category === 'e-commerce' ? 'selected' : ''}>E-commerce</option>
                        <option value="portfolio" ${project?.category === 'portfolio' ? 'selected' : ''}>Portfolio</option>
                        <option value="blog" ${project?.category === 'blog' ? 'selected' : ''}>Blog</option>
                        <option value="landing" ${project?.category === 'landing' ? 'selected' : ''}>Landing Page</option>
                    </select>
                </div>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label for="project-client">Client Name</label>
                    <input type="text" id="project-client" name="client_name" value="${project?.client_name || ''}">
                </div>
                <div class="form-group">
                    <div class="checkbox-group">
                        <input type="checkbox" id="project-published" name="is_published" ${project?.is_published ? 'checked' : ''}>
                        <label for="project-published">Published</label>
                    </div>
                </div>
            </div>
            <div class="form-group">
                <label for="project-description">Description *</label>
                <textarea id="project-description" name="description" required>${project?.description || ''}</textarea>
            </div>
            <div class="form-group">
                <label for="project-short-description">Short Description</label>
                <textarea id="project-short-description" name="short_description" placeholder="Brief description for portfolio cards">${project?.short_description || ''}</textarea>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label for="project-url">Project URL</label>
                    <input type="url" id="project-url" name="project_url" value="${project?.project_url || ''}" placeholder="https://example.com">
                </div>
                <div class="form-group">
                    <label for="project-image">Image URL</label>
                    <input type="url" id="project-image" name="image_url" value="${project?.image_url || ''}" placeholder="https://example.com/image.jpg">
                </div>
            </div>
            <div class="form-group">
                <label for="project-technologies">Technologies (JSON Array)</label>
                <textarea id="project-technologies" name="technologies" placeholder='["React", "Node.js", "MongoDB"]'>${project?.technologies || ''}</textarea>
            </div>
            <div class="form-group">
                <label for="project-tags">Tags (JSON Array)</label>
                <textarea id="project-tags" name="tags" placeholder='["Responsive", "Modern", "Fast"]'>${project?.tags || ''}</textarea>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <div class="checkbox-group">
                        <input type="checkbox" id="project-featured" name="is_featured" ${project?.is_featured ? 'checked' : ''}>
                        <label for="project-featured">Featured Project</label>
                    </div>
                </div>
            </div>
            <div class="form-group">
                <button type="submit" class="btn btn-primary">${isEdit ? 'Update' : 'Create'} Project</button>
                <button type="button" class="btn btn-secondary" onclick="closeModal()">Cancel</button>
            </div>
        </form>
    `;
    
    showModal(title, form);
    
    document.getElementById('project-form').addEventListener('submit', function(e) {
        e.preventDefault();
        saveProject(project?.id);
    });
}

async function saveProject(projectId = null) {
    const form = document.getElementById('project-form');
    const formData = new FormData(form);
    
    const projectData = {
        title: formData.get('title'),
        category: formData.get('category'),
        client_name: formData.get('client_name'),
        description: formData.get('description'),
        short_description: formData.get('short_description'),
        project_url: formData.get('project_url'),
        image_url: formData.get('image_url'),
        technologies: formData.get('technologies'),
        tags: formData.get('tags'),
        is_featured: formData.has('is_featured'),
        is_published: formData.has('is_published')
    };
    
    try {
        showLoading();
        
        const url = projectId ? `/api/admin/projects/${projectId}` : '/api/admin/projects';
        const method = projectId ? 'PUT' : 'POST';
        
        const response = await fetch(url, {
            method: method,
            headers: {
                'Content-Type': 'application/json',
                ...getAuthHeaders()
            },
            body: JSON.stringify(projectData)
        });
        
        if (response.ok) {
            closeModal();
            loadProjects();
            loadDashboardData();
            showNotification(`Project ${projectId ? 'updated' : 'created'} successfully!`, 'success');
        } else {
            const error = await response.json();
            showNotification(error.error || 'Failed to save project', 'error');
        }
    } catch (error) {
        console.error('Error saving project:', error);
        showNotification('Failed to save project', 'error');
    } finally {
        hideLoading();
    }
}

async function editProject(id) {
    try {
        const response = await fetch(`/api/admin/projects/${id}`, {
            headers: getAuthHeaders()
        });
        
        if (response.ok) {
            const project = await response.json();
            showProjectForm(project);
        } else {
            showNotification('Failed to load project details', 'error');
        }
    } catch (error) {
        console.error('Error loading project:', error);
        showNotification('Failed to load project details', 'error');
    }
}

async function deleteProject(id) {
    if (!confirm('Are you sure you want to delete this project?')) return;
    
    try {
        showLoading();
        
        const response = await fetch(`/api/admin/projects/${id}`, {
            method: 'DELETE',
            headers: getAuthHeaders()
        });
        
        if (response.ok) {
            loadProjects();
            loadDashboardData();
            showNotification('Project deleted successfully!', 'success');
        } else {
            showNotification('Failed to delete project', 'error');
        }
    } catch (error) {
        console.error('Error deleting project:', error);
        showNotification('Failed to delete project', 'error');
    } finally {
        hideLoading();
    }
}

// Testimonial CRUD Operations
function showTestimonialForm(testimonial = null) {
    const isEdit = testimonial !== null;
    const title = isEdit ? 'Edit Testimonial' : 'Add Testimonial';
    
    const form = `
        <form id="testimonial-form">
            <div class="form-row">
                <div class="form-group">
                    <label for="testimonial-client-name">Client Name *</label>
                    <input type="text" id="testimonial-client-name" name="client_name" value="${testimonial?.client_name || ''}" required>
                </div>
                <div class="form-group">
                    <label for="testimonial-rating">Rating *</label>
                    <select id="testimonial-rating" name="rating" required>
                        <option value="">Select Rating</option>
                        <option value="5" ${testimonial?.rating === 5 ? 'selected' : ''}>5 Stars</option>
                        <option value="4" ${testimonial?.rating === 4 ? 'selected' : ''}>4 Stars</option>
                        <option value="3" ${testimonial?.rating === 3 ? 'selected' : ''}>3 Stars</option>
                        <option value="2" ${testimonial?.rating === 2 ? 'selected' : ''}>2 Stars</option>
                        <option value="1" ${testimonial?.rating === 1 ? 'selected' : ''}>1 Star</option>
                    </select>
                </div>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label for="testimonial-company">Company</label>
                    <input type="text" id="testimonial-company" name="client_company" value="${testimonial?.client_company || ''}">
                </div>
                <div class="form-group">
                    <label for="testimonial-position">Position</label>
                    <input type="text" id="testimonial-position" name="client_position" value="${testimonial?.client_position || ''}">
                </div>
            </div>
            <div class="form-group">
                <label for="testimonial-text">Testimonial Text *</label>
                <textarea id="testimonial-text" name="testimonial_text" required>${testimonial?.testimonial_text || ''}</textarea>
            </div>
            <div class="form-group">
                <label for="testimonial-image">Client Image URL</label>
                <input type="url" id="testimonial-image" name="client_image" value="${testimonial?.client_image || ''}" placeholder="https://example.com/photo.jpg">
            </div>
            <div class="form-row">
                <div class="form-group">
                    <div class="checkbox-group">
                        <input type="checkbox" id="testimonial-published" name="is_published" ${testimonial?.is_published ? 'checked' : ''}>
                        <label for="testimonial-published">Published</label>
                    </div>
                </div>
                <div class="form-group">
                    <div class="checkbox-group">
                        <input type="checkbox" id="testimonial-featured" name="is_featured" ${testimonial?.is_featured ? 'checked' : ''}>
                        <label for="testimonial-featured">Featured Testimonial</label>
                    </div>
                </div>
            </div>
            <div class="form-group">
                <button type="submit" class="btn btn-primary">${isEdit ? 'Update' : 'Create'} Testimonial</button>
                <button type="button" class="btn btn-secondary" onclick="closeModal()">Cancel</button>
            </div>
        </form>
    `;
    
    showModal(title, form);
    
    document.getElementById('testimonial-form').addEventListener('submit', function(e) {
        e.preventDefault();
        saveTestimonial(testimonial?.id);
    });
}

async function saveTestimonial(testimonialId = null) {
    const form = document.getElementById('testimonial-form');
    const formData = new FormData(form);
    
    const testimonialData = {
        client_name: formData.get('client_name'),
        rating: parseInt(formData.get('rating')),
        client_company: formData.get('client_company'),
        client_position: formData.get('client_position'),
        testimonial_text: formData.get('testimonial_text'),
        client_image: formData.get('client_image'),
        is_featured: formData.has('is_featured'),
        is_published: formData.has('is_published')
    };
    
    try {
        showLoading();
        
        const url = testimonialId ? `/api/admin/testimonials/${testimonialId}` : '/api/admin/testimonials';
        const method = testimonialId ? 'PUT' : 'POST';
        
        const response = await fetch(url, {
            method: method,
            headers: {
                'Content-Type': 'application/json',
                ...getAuthHeaders()
            },
            body: JSON.stringify(testimonialData)
        });
        
        if (response.ok) {
            closeModal();
            loadTestimonials();
            loadDashboardData();
            showNotification(`Testimonial ${testimonialId ? 'updated' : 'created'} successfully!`, 'success');
        } else {
            const error = await response.json();
            showNotification(error.error || 'Failed to save testimonial', 'error');
        }
    } catch (error) {
        console.error('Error saving testimonial:', error);
        showNotification('Failed to save testimonial', 'error');
    } finally {
        hideLoading();
    }
}

async function editTestimonial(id) {
    try {
        const response = await fetch(`/api/admin/testimonials/${id}`, {
            headers: getAuthHeaders()
        });
        
        if (response.ok) {
            const testimonial = await response.json();
            showTestimonialForm(testimonial);
        } else {
            showNotification('Failed to load testimonial details', 'error');
        }
    } catch (error) {
        console.error('Error loading testimonial:', error);
        showNotification('Failed to load testimonial details', 'error');
    }
}

async function deleteTestimonial(id) {
    if (!confirm('Are you sure you want to delete this testimonial?')) return;
    
    try {
        showLoading();
        
        const response = await fetch(`/api/admin/testimonials/${id}`, {
            method: 'DELETE',
            headers: getAuthHeaders()
        });
        
        if (response.ok) {
            loadTestimonials();
            loadDashboardData();
            showNotification('Testimonial deleted successfully!', 'success');
        } else {
            showNotification('Failed to delete testimonial', 'error');
        }
    } catch (error) {
        console.error('Error deleting testimonial:', error);
        showNotification('Failed to delete testimonial', 'error');
    } finally {
        hideLoading();
    }
}

// FAQ CRUD Operations
function showFAQForm(faq = null) {
    const isEdit = faq !== null;
    const title = isEdit ? 'Edit FAQ' : 'Add FAQ';
    
    const form = `
        <form id="faq-form">
            <div class="form-group">
                <label for="faq-question">Question *</label>
                <textarea id="faq-question" name="question" required>${faq?.question || ''}</textarea>
            </div>
            <div class="form-group">
                <label for="faq-answer">Answer *</label>
                <textarea id="faq-answer" name="answer" required>${faq?.answer || ''}</textarea>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label for="faq-category">Category</label>
                    <select id="faq-category" name="category">
                        <option value="general" ${faq?.category === 'general' ? 'selected' : ''}>General</option>
                        <option value="pricing" ${faq?.category === 'pricing' ? 'selected' : ''}>Pricing</option>
                        <option value="technical" ${faq?.category === 'technical' ? 'selected' : ''}>Technical</option>
                        <option value="support" ${faq?.category === 'support' ? 'selected' : ''}>Support</option>
                        <option value="process" ${faq?.category === 'process' ? 'selected' : ''}>Process</option>
                    </select>
                </div>
                <div class="form-group">
                    <label for="faq-order">Display Order</label>
                    <input type="number" id="faq-order" name="order_index" value="${faq?.order_index || 0}" min="0">
                </div>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <div class="checkbox-group">
                        <input type="checkbox" id="faq-published" name="is_published" ${faq?.is_published ? 'checked' : ''}>
                        <label for="faq-published">Published</label>
                    </div>
                </div>
            </div>
            <div class="form-group">
                <button type="submit" class="btn btn-primary">${isEdit ? 'Update' : 'Create'} FAQ</button>
                <button type="button" class="btn btn-secondary" onclick="closeModal()">Cancel</button>
            </div>
        </form>
    `;
    
    showModal(title, form);
    
    document.getElementById('faq-form').addEventListener('submit', function(e) {
        e.preventDefault();
        saveFAQ(faq?.id);
    });
}

async function saveFAQ(faqId = null) {
    const form = document.getElementById('faq-form');
    const formData = new FormData(form);
    
    const faqData = {
        question: formData.get('question'),
        answer: formData.get('answer'),
        category: formData.get('category'),
        order_index: parseInt(formData.get('order_index')) || 0,
        is_published: formData.has('is_published')
    };
    
    try {
        showLoading();
        
        const url = faqId ? `/api/admin/faqs/${faqId}` : '/api/admin/faqs';
        const method = faqId ? 'PUT' : 'POST';
        
        const response = await fetch(url, {
            method: method,
            headers: {
                'Content-Type': 'application/json',
                ...getAuthHeaders()
            },
            body: JSON.stringify(faqData)
        });
        
        if (response.ok) {
            closeModal();
            loadFAQs();
            loadDashboardData();
            showNotification(`FAQ ${faqId ? 'updated' : 'created'} successfully!`, 'success');
        } else {
            const error = await response.json();
            showNotification(error.error || 'Failed to save FAQ', 'error');
        }
    } catch (error) {
        console.error('Error saving FAQ:', error);
        showNotification('Failed to save FAQ', 'error');
    } finally {
        hideLoading();
    }
}

async function editFAQ(id) {
    try {
        const response = await fetch(`/api/admin/faqs/${id}`, {
            headers: getAuthHeaders()
        });
        
        if (response.ok) {
            const faq = await response.json();
            showFAQForm(faq);
        } else {
            showNotification('Failed to load FAQ details', 'error');
        }
    } catch (error) {
        console.error('Error loading FAQ:', error);
        showNotification('Failed to load FAQ details', 'error');
    }
}

async function deleteFAQ(id) {
    if (!confirm('Are you sure you want to delete this FAQ?')) return;
    
    try {
        showLoading();
        
        const response = await fetch(`/api/admin/faqs/${id}`, {
            method: 'DELETE',
            headers: getAuthHeaders()
        });
        
        if (response.ok) {
            loadFAQs();
            loadDashboardData();
            showNotification('FAQ deleted successfully!', 'success');
        } else {
            showNotification('Failed to delete FAQ', 'error');
        }
    } catch (error) {
        console.error('Error deleting FAQ:', error);
        showNotification('Failed to delete FAQ', 'error');
    } finally {
        hideLoading();
    }
}

function editInquiry(id) {
    showNotification('Inquiry editing coming soon!', 'info');
}

function deleteInquiry(id) {
    showNotification('Inquiry deletion coming soon!', 'info');
}

