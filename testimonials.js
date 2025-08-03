// Testimonials page functionality
document.addEventListener('DOMContentLoaded', function() {
    loadTestimonials();
    setupFilterButtons();
});

let allTestimonials = [];

// Load testimonials from API
async function loadTestimonials() {
    try {
        const response = await fetch('/api/testimonials');
        if (response.ok) {
            allTestimonials = await response.json();
            renderFeaturedTestimonial();
            renderTestimonials(allTestimonials);
        } else {
            console.error('Failed to load testimonials');
            showErrorMessage();
        }
    } catch (error) {
        console.error('Error loading testimonials:', error);
        showErrorMessage();
    }
}

// Render featured testimonial
function renderFeaturedTestimonial() {
    const featuredTestimonial = allTestimonials.find(t => t.is_featured) || allTestimonials[0];
    const container = document.getElementById('featured-testimonial-container');
    
    if (!featuredTestimonial) {
        container.style.display = 'none';
        return;
    }

    container.innerHTML = `
        <div class="featured-testimonial-card">
            <div class="featured-quote">
                <i class="fas fa-quote-left quote-icon"></i>
                <blockquote>${featuredTestimonial.testimonial_text}</blockquote>
            </div>
            <div class="featured-author">
                <div class="author-image">
                    <img src="${featuredTestimonial.client_image_url || '/static/images/default-avatar.jpg'}" alt="${featuredTestimonial.client_name}">
                </div>
                <div class="author-info">
                    <h3>${featuredTestimonial.client_name}</h3>
                    <p class="author-position">${featuredTestimonial.position || 'Client'}</p>
                    <p class="author-company">${featuredTestimonial.company || 'Company'}</p>
                    <div class="rating">
                        ${renderStars(featuredTestimonial.rating)}
                    </div>
                </div>
            </div>
        </div>
    `;
}

// Render testimonials in the grid
function renderTestimonials(testimonials) {
    const container = document.getElementById('testimonials-container');
    
    if (testimonials.length === 0) {
        container.innerHTML = `
            <div class="no-testimonials">
                <i class="fas fa-comments"></i>
                <h3>No Testimonials Found</h3>
                <p>We're collecting feedback from our amazing clients. Check back soon!</p>
            </div>
        `;
        return;
    }

    container.innerHTML = testimonials.map(testimonial => `
        <div class="testimonial-card" data-rating="${testimonial.rating}" data-featured="${testimonial.is_featured}">
            <div class="testimonial-header">
                <div class="client-image">
                    <img src="${testimonial.client_image_url || '/static/images/default-avatar.jpg'}" alt="${testimonial.client_name}" loading="lazy">
                </div>
                <div class="client-info">
                    <h3 class="client-name">${testimonial.client_name}</h3>
                    <p class="client-position">${testimonial.position || 'Client'}</p>
                    <p class="client-company">${testimonial.company || 'Company'}</p>
                </div>
                <div class="testimonial-badges">
                    ${testimonial.is_featured ? '<span class="badge featured">Featured</span>' : ''}
                </div>
            </div>
            <div class="testimonial-content">
                <div class="rating">
                    ${renderStars(testimonial.rating)}
                </div>
                <blockquote class="testimonial-text">${testimonial.testimonial_text}</blockquote>
                <div class="testimonial-date">
                    <i class="fas fa-calendar"></i> ${formatDate(testimonial.created_at)}
                </div>
            </div>
        </div>
    `).join('');

    // Add animation to testimonial cards
    animateTestimonialCards();
}

// Render star rating
function renderStars(rating) {
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;
    const emptyStars = 5 - Math.ceil(rating);
    
    let starsHTML = '';
    
    // Full stars
    for (let i = 0; i < fullStars; i++) {
        starsHTML += '<i class="fas fa-star"></i>';
    }
    
    // Half star
    if (hasHalfStar) {
        starsHTML += '<i class="fas fa-star-half-alt"></i>';
    }
    
    // Empty stars
    for (let i = 0; i < emptyStars; i++) {
        starsHTML += '<i class="far fa-star"></i>';
    }
    
    return `<div class="stars">${starsHTML}</div><span class="rating-text">${rating}/5</span>`;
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
            filterTestimonials(filter);
        });
    });
}

// Filter testimonials
function filterTestimonials(filter) {
    let filteredTestimonials = allTestimonials;
    
    switch (filter) {
        case 'all':
            filteredTestimonials = allTestimonials;
            break;
        case '5':
            filteredTestimonials = allTestimonials.filter(t => t.rating === 5);
            break;
        case '4':
            filteredTestimonials = allTestimonials.filter(t => t.rating === 4);
            break;
        case 'featured':
            filteredTestimonials = allTestimonials.filter(t => t.is_featured);
            break;
    }
    
    renderTestimonials(filteredTestimonials);
}

// Animate testimonial cards on load
function animateTestimonialCards() {
    const cards = document.querySelectorAll('.testimonial-card');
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
    const container = document.getElementById('testimonials-container');
    container.innerHTML = `
        <div class="error-message">
            <i class="fas fa-exclamation-triangle"></i>
            <h3>Unable to Load Testimonials</h3>
            <p>We're experiencing technical difficulties. Please try again later.</p>
            <button onclick="loadTestimonials()" class="btn btn-primary">Retry</button>
        </div>
    `;
}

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

// Auto-rotate featured testimonials (if multiple featured testimonials exist)
function autoRotateFeatured() {
    const featuredTestimonials = allTestimonials.filter(t => t.is_featured);
    if (featuredTestimonials.length > 1) {
        let currentIndex = 0;
        
        setInterval(() => {
            currentIndex = (currentIndex + 1) % featuredTestimonials.length;
            const container = document.getElementById('featured-testimonial-container');
            
            // Fade out
            container.style.opacity = '0';
            
            setTimeout(() => {
                // Update content
                const testimonial = featuredTestimonials[currentIndex];
                container.innerHTML = `
                    <div class="featured-testimonial-card">
                        <div class="featured-quote">
                            <i class="fas fa-quote-left quote-icon"></i>
                            <blockquote>${testimonial.testimonial_text}</blockquote>
                        </div>
                        <div class="featured-author">
                            <div class="author-image">
                                <img src="${testimonial.client_image_url || '/static/images/default-avatar.jpg'}" alt="${testimonial.client_name}">
                            </div>
                            <div class="author-info">
                                <h3>${testimonial.client_name}</h3>
                                <p class="author-position">${testimonial.position || 'Client'}</p>
                                <p class="author-company">${testimonial.company || 'Company'}</p>
                                <div class="rating">
                                    ${renderStars(testimonial.rating)}
                                </div>
                            </div>
                        </div>
                    </div>
                `;
                
                // Fade in
                container.style.opacity = '1';
            }, 300);
        }, 8000); // Rotate every 8 seconds
    }
}

// Initialize auto-rotation after testimonials are loaded
setTimeout(() => {
    if (allTestimonials.length > 0) {
        autoRotateFeatured();
    }
}, 2000);

