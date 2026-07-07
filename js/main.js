/**
 * LUMA - Main JavaScript
 * Premium E-commerce Interactions
 */

// DOM Elements
const header = document.getElementById('header');
const menuToggle = document.getElementById('menuToggle');
const navMobile = document.getElementById('navMobile');
const cartCountElements = document.querySelectorAll('#cartCount');

// Cart state
let cart = [];
try {
    const storedCart = localStorage.getItem('lumaCart');
    cart = storedCart ? JSON.parse(storedCart) : [];
} catch (e) {
    cart = [];
}

/**
 * Initialize the application
 */
function init() {
    initHeader();
    initMobileMenu();
    initCartCount();
    initSmoothScroll();
    initScrollAnimations();
    initPageTransitions();
}

/**
 * Header scroll effect with performance optimization
 */
function initHeader() {
    if (!header) return;
    
    let lastScroll = 0;
    let ticking = false;
    
    window.addEventListener('scroll', () => {
        lastScroll = window.pageYOffset;
        
        if (!ticking) {
            window.requestAnimationFrame(() => {
                if (lastScroll > 50) {
                    header.classList.add('scrolled');
                } else {
                    header.classList.remove('scrolled');
                }
                ticking = false;
            });
            ticking = true;
        }
    }, { passive: true });
}

/**
 * Mobile menu toggle with smooth animations
 */
function initMobileMenu() {
    if (!menuToggle || !navMobile) return;
    
    const toggleMenu = () => {
        const isActive = navMobile.classList.toggle('active');
        menuToggle.classList.toggle('active');
        document.body.style.overflow = isActive ? 'hidden' : '';
        menuToggle.setAttribute('aria-expanded', isActive);
        
        // Animate nav links
        if (isActive) {
            const navLinks = navMobile.querySelectorAll('.nav-link');
            navLinks.forEach((link, index) => {
                link.style.opacity = '0';
                link.style.transform = 'translateX(-20px)';
                setTimeout(() => {
                    link.style.transition = 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)';
                    link.style.opacity = '1';
                    link.style.transform = 'translateX(0)';
                }, 50 + index * 50);
            });
        }
    };
    
    menuToggle.addEventListener('click', toggleMenu);
    
    // Close menu when clicking on a link
    const navLinks = navMobile.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            navMobile.classList.remove('active');
            menuToggle.classList.remove('active');
            document.body.style.overflow = '';
            menuToggle.setAttribute('aria-expanded', 'false');
        });
    });
    
    // Close menu when clicking outside
    document.addEventListener('click', (e) => {
        if (navMobile.classList.contains('active') && 
            !navMobile.contains(e.target) && 
            !menuToggle.contains(e.target)) {
            navMobile.classList.remove('active');
            menuToggle.classList.remove('active');
            document.body.style.overflow = '';
            menuToggle.setAttribute('aria-expanded', 'false');
        }
    });
    
    // Close menu on escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && navMobile.classList.contains('active')) {
            navMobile.classList.remove('active');
            menuToggle.classList.remove('active');
            document.body.style.overflow = '';
            menuToggle.setAttribute('aria-expanded', 'false');
        }
    });
}

/**
 * Update cart count in header with animation
 */
function initCartCount() {
    updateCartCount();
}

function updateCartCount() {
    const totalItems = cart.reduce((sum, item) => sum + (item.quantity || 1), 0);
    
    cartCountElements.forEach(element => {
        const currentValue = parseInt(element.textContent) || 0;
        element.textContent = totalItems;
        element.style.display = totalItems > 0 ? 'flex' : 'none';
        
        // Animate if value changed
        if (currentValue !== totalItems && totalItems > 0) {
            element.style.transform = 'scale(1.3)';
            setTimeout(() => {
                element.style.transform = 'scale(1)';
            }, 200);
        }
    });
}

/**
 * Smooth scroll for anchor links
 */
function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            if (href === '#') return;
            
            const target = document.querySelector(href);
            
            if (target) {
                e.preventDefault();
                const headerHeight = header ? header.offsetHeight : 0;
                const targetPosition = target.getBoundingClientRect().top + window.pageYOffset - headerHeight - 20;
                
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });
}

/**
 * Initialize scroll animations with IntersectionObserver
 */
function initScrollAnimations() {
    const observerOptions = {
        root: null,
        rootMargin: '0px 0px -60px 0px',
        threshold: 0.1
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                // Add staggered delay for siblings
                const siblings = entry.target.parentElement?.children;
                if (siblings) {
                    const siblingsArray = Array.from(siblings);
                    const siblingIndex = siblingsArray.indexOf(entry.target);
                    entry.target.style.animationDelay = `${siblingIndex * 0.08}s`;
                }
                
                entry.target.classList.add('animate-fadeInUp');
                entry.target.style.opacity = '1';
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);
    
    // Observe elements with animation class
    const animateElements = document.querySelectorAll(
        '.section-header, .product-card, .category-card, .about-grid, .hero-content, .hero-image'
    );
    
    animateElements.forEach(el => {
        el.style.opacity = '0';
        observer.observe(el);
    });
}

/**
 * Page transition effects
 */
function initPageTransitions() {
    // Add loading state to links
    document.querySelectorAll('a[href]').forEach(link => {
        // Skip anchor links, javascript links, and external links
        if (link.href.startsWith('javascript:') || 
            link.href.includes('#') || 
            link.hostname !== window.location.hostname) {
            return;
        }
        
        link.addEventListener('click', function(e) {
            // Don't interfere with target="_blank" links
            if (this.target === '_blank') return;
            
            // Add subtle loading effect
            document.body.style.opacity = '0.7';
            document.body.style.transition = 'opacity 0.15s ease';
        });
    });
    
    // Restore opacity on page show (back/forward navigation)
    window.addEventListener('pageshow', () => {
        document.body.style.opacity = '1';
    });
}

/**
 * Add item to cart with animation
 */
function addToCart(product) {
    if (!product || !product.id) return;
    
    const existingItem = cart.find(item => 
        item.id === product.id && 
        item.color === product.color && 
        item.size === product.size
    );
    
    if (existingItem) {
        existingItem.quantity = (existingItem.quantity || 1) + (product.quantity || 1);
    } else {
        cart.push({
            ...product,
            quantity: product.quantity || 1
        });
    }
    
    saveCart();
    updateCartCount();
    showNotification('Item added to cart!');
}

/**
 * Remove item from cart
 */
function removeFromCart(productId, color, size) {
    cart = cart.filter(item => 
        !(item.id === productId && item.color === color && item.size === size)
    );
    
    saveCart();
    updateCartCount();
}

/**
 * Update item quantity in cart
 */
function updateCartItemQuantity(productId, color, size, quantity) {
    const item = cart.find(item => 
        item.id === productId && 
        item.color === color && 
        item.size === size
    );
    
    if (item) {
        if (quantity <= 0) {
            removeFromCart(productId, color, size);
        } else {
            item.quantity = quantity;
            saveCart();
        }
    }
}

/**
 * Save cart to localStorage
 */
function saveCart() {
    try {
        localStorage.setItem('lumaCart', JSON.stringify(cart));
    } catch (e) {
        console.warn('Unable to save cart to localStorage');
    }
}

/**
 * Get cart items
 */
function getCart() {
    return cart;
}

/**
 * Clear cart
 */
function clearCart() {
    cart = [];
    saveCart();
    updateCartCount();
}

/**
 * Show notification with improved animation
 */
let notificationTimeout = null;
function showNotification(message, type = 'success') {
    // Remove existing notification
    const existingNotification = document.querySelector('.notification');
    if (existingNotification) {
        existingNotification.remove();
    }
    
    // Clear existing timeout
    if (notificationTimeout) {
        clearTimeout(notificationTimeout);
    }
    
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.setAttribute('role', 'alert');
    notification.setAttribute('aria-live', 'polite');
    notification.innerHTML = `
        <div class="notification-content">
            <span class="notification-message">${message}</span>
            <button class="notification-close" aria-label="Close notification">&times;</button>
        </div>
    `;
    
    document.body.appendChild(notification);
    
    // Close button
    const closeBtn = notification.querySelector('.notification-close');
    closeBtn.addEventListener('click', () => {
        notification.style.animation = 'slideOutRight 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards';
        setTimeout(() => notification.remove(), 300);
    });
    
    // Auto remove after 3 seconds
    notificationTimeout = setTimeout(() => {
        if (notification.parentNode) {
            notification.style.animation = 'slideOutRight 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards';
            setTimeout(() => notification.remove(), 300);
        }
    }, 3000);
}

/**
 * Format price
 */
function formatPrice(price) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
    }).format(price);
}

/**
 * Debounce function
 */
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

/**
 * Throttle function
 */
function throttle(func, limit) {
    let inThrottle;
    return function(...args) {
        if (!inThrottle) {
            func.apply(this, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}

// Export functions for use in other scripts
window.LUMA = {
    addToCart,
    removeFromCart,
    updateCartItemQuantity,
    getCart,
    clearCart,
    updateCartCount,
    showNotification,
    formatPrice,
    debounce,
    throttle
};
