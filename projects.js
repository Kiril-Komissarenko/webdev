// Projects page functionality
document.addEventListener('DOMContentLoaded', function() {
    loadProjects();
    setupFilterButtons();
});

let allProjects = [];

// Load projects from API
async function loadProjects() {
    try {
        const response = await fetch('/api/projects');
        if (response.ok) {
            allProjects = await response.json();
            renderProjects(allProjects);
        } else {
            console.error('Failed to load projects');
            showErrorMessage();
        }
    } catch (error) {
        console.error('Error loading projects:', error);
        showErrorMessage();
    }
}

// Render projects in the grid
function renderProjects(projects) {
    const container = document.getElementById('projects-container');
    
    if (projects.length === 0) {
        container.innerHTML = `
            <div class="no-projects">
                <i class="fas fa-folder-open"></i>
                <h3>No Projects Found</h3>
                <p>We're working on some amazing projects. Check back soon!</p>
            </div>
        `;
        return;
    }

    container.innerHTML = projects.map(project => `
        <div class="project-card" data-category="${project.category}">
            <div class="project-image">
                <img src="${project.image_url || '/static/images/default-project.jpg'}" alt="${project.title}" loading="lazy">
                <div class="project-overlay">
                    <div class="project-actions">
                        ${project.project_url ? `<a href="${project.project_url}" target="_blank" class="project-btn"><i class="fas fa-external-link-alt"></i> View Live</a>` : ''}
                        <button class="project-btn" onclick="openProjectModal(${project.id})"><i class="fas fa-info-circle"></i> Details</button>
                    </div>
                </div>
                <div class="project-badges">
                    ${project.is_featured ? '<span class="badge featured">Featured</span>' : ''}
                    <span class="badge category">${project.category}</span>
                </div>
            </div>
            <div class="project-content">
                <h3 class="project-title">${project.title}</h3>
                <p class="project-client">${project.client_name || 'Client Name'}</p>
                <p class="project-description">${project.short_description || project.description?.substring(0, 120) + '...' || 'Project description coming soon.'}</p>
                <div class="project-technologies">
                    ${renderTechnologies(project.technologies)}
                </div>
                <div class="project-meta">
                    <span class="project-date"><i class="fas fa-calendar"></i> ${formatDate(project.created_at)}</span>
                    ${project.project_url ? `<a href="${project.project_url}" target="_blank" class="project-link"><i class="fas fa-external-link-alt"></i> Visit Site</a>` : ''}
                </div>
            </div>
        </div>
    `).join('');

    // Add animation to project cards
    animateProjectCards();
}

// Render technologies
function renderTechnologies(technologies) {
    if (!technologies) return '';
    
    try {
        const techArray = typeof technologies === 'string' ? JSON.parse(technologies) : technologies;
        return techArray.slice(0, 4).map(tech => `<span class="tech-tag">${tech}</span>`).join('');
    } catch (error) {
        return '';
    }
}

// Setup filter buttons
function setupFilterButtons() {
    const filterButtons = document.querySelectorAll('.filter-btn');
    
    filterButtons.forEach(button => {
        button.addEventListener('click', function() {
            // Remove active class from all buttons
            filterButtons.forEach(btn => btn.classList.remove('active'));
            // Add active class to clicked button
            this.classList.add('active');
            
            const filter = this.getAttribute('data-filter');
            filterProjects(filter);
        });
    });
}

// Filter projects
function filterProjects(category) {
    const filteredProjects = category === 'all' 
        ? allProjects 
        : allProjects.filter(project => project.category === category);
    
    renderProjects(filteredProjects);
}

// Open project modal with details
function openProjectModal(projectId) {
    const project = allProjects.find(p => p.id === projectId);
    if (!project) return;

    const modal = document.createElement('div');
    modal.className = 'project-modal';
    modal.innerHTML = `
        <div class="modal-overlay" onclick="closeProjectModal()"></div>
        <div class="modal-content">
            <button class="modal-close" onclick="closeProjectModal()"><i class="fas fa-times"></i></button>
            <div class="modal-header">
                <img src="${project.image_url || '/static/images/default-project.jpg'}" alt="${project.title}" class="modal-image">
                <div class="modal-info">
                    <h2>${project.title}</h2>
                    <p class="modal-client"><i class="fas fa-user"></i> ${project.client_name || 'Client Name'}</p>
                    <div class="modal-badges">
                        ${project.is_featured ? '<span class="badge featured">Featured</span>' : ''}
                        <span class="badge category">${project.category}</span>
                        ${project.is_published ? '<span class="badge published">Published</span>' : '<span class="badge draft">Draft</span>'}
                    </div>
                </div>
            </div>
            <div class="modal-body">
                <div class="modal-description">
                    <h3>Project Description</h3>
                    <p>${project.description || 'Detailed project description coming soon.'}</p>
                </div>
                <div class="modal-technologies">
                    <h3>Technologies Used</h3>
                    <div class="tech-list">
                        ${renderTechnologies(project.technologies)}
                    </div>
                </div>
                ${project.project_url ? `
                <div class="modal-actions">
                    <a href="${project.project_url}" target="_blank" class="btn btn-primary">
                        <i class="fas fa-external-link-alt"></i> View Live Project
                    </a>
                </div>
                ` : ''}
            </div>
        </div>
    `;

    document.body.appendChild(modal);
    document.body.style.overflow = 'hidden';
    
    // Animate modal in
    setTimeout(() => modal.classList.add('active'), 10);
}

// Close project modal
function closeProjectModal() {
    const modal = document.querySelector('.project-modal');
    if (modal) {
        modal.classList.remove('active');
        setTimeout(() => {
            document.body.removeChild(modal);
            document.body.style.overflow = '';
        }, 300);
    }
}

// Animate project cards on load
function animateProjectCards() {
    const cards = document.querySelectorAll('.project-card');
    cards.forEach((card, index) => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(30px)';
        
        setTimeout(() => {
            card.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
        }, index * 100);
    });
}

// Format date
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'short', 
        day: 'numeric' 
    });
}

// Show error message
function showErrorMessage() {
    const container = document.getElementById('projects-container');
    container.innerHTML = `
        <div class="error-message">
            <i class="fas fa-exclamation-triangle"></i>
            <h3>Unable to Load Projects</h3>
            <p>We're experiencing technical difficulties. Please try again later.</p>
            <button onclick="loadProjects()" class="btn btn-primary">Retry</button>
        </div>
    `;
}

// Handle escape key for modal
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
        closeProjectModal();
    }
});

// Smooth scroll for navigation links
document.querySelectorAll('a[href^="/#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const targetId = this.getAttribute('href').substring(2);
        const targetElement = document.getElementById(targetId);
        
        if (targetElement) {
            // Navigate to home page with hash
            window.location.href = '/' + this.getAttribute('href').substring(1);
        }
    });
});

