/**
 * LUMA - Cart Page JavaScript
 * Handles cart functionality, quantity updates, and summary calculations
 */

// DOM Elements
const cartItemsContainer = document.getElementById('cartItems');
const cartEmpty = document.getElementById('cartEmpty');
const cartSummary = document.getElementById('cartSummary');
const subtotalElement = document.getElementById('subtotal');
const shippingElement = document.getElementById('shipping');
const taxElement = document.getElementById('tax');
const totalElement = document.getElementById('total');
const promoForm = document.getElementById('promoForm');
const promoInput = document.getElementById('promoInput');
const cartCountText = document.querySelector('.cart-page-count');

// Cart state
let cart = loadCart() || getSampleCart();

/**
 * Load cart from localStorage with error handling
 */
function loadCart() {
    try {
        const saved = localStorage.getItem('lumaCart');
        return saved ? JSON.parse(saved) : null;
    } catch (e) {
        console.warn('Failed to load cart from localStorage:', e);
        return null;
    }
}

/**
 * Get sample cart data for demo
 */
function getSampleCart() {
    return [
        {
            id: 1,
            name: 'Velvet Accent Chair',
            category: 'Living Room',
            price: 599,
            color: 'Sage Green',
            size: 'Standard',
            quantity: 1,
            image: '../assets/images/sofa.jpg'
        },
        {
            id: 2,
            name: 'Minimalist Floor Lamp',
            category: 'Lighting',
            price: 349,
            color: 'Matte Black',
            size: null,
            quantity: 1,
            image: '../assets/images/alfombra.jpg'
        }
    ];
}

/**
 * Initialize cart page
 */
function initCartPage() {
    renderCart();
    updateCartSummary();
    initPromoForm();
}

/**
 * Render cart items
 */
function renderCart() {
    if (!cartItemsContainer) return;
    
    if (cart.length === 0) {
        cartItemsContainer.style.display = 'none';
        if (cartEmpty) cartEmpty.style.display = 'block';
        if (cartSummary) cartSummary.style.display = 'none';
        if (cartCountText) cartCountText.textContent = '0 items';
        return;
    }
    
    cartItemsContainer.style.display = 'block';
    if (cartEmpty) cartEmpty.style.display = 'none';
    if (cartSummary) cartSummary.style.display = 'block';
    
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    if (cartCountText) cartCountText.textContent = `${totalItems} item${totalItems !== 1 ? 's' : ''}`;
    
    cartItemsContainer.innerHTML = cart.map(item => `
        <article class="cart-item" data-id="${item.id}" data-color="${item.color}" data-size="${item.size || ''}">
            <a href="product.html" class="cart-item-image" aria-label="View ${item.name}">
                <img src="${item.image}" alt="${item.name}" style="width: 100%; height: 100%; object-fit: cover;" aria-hidden="true">
            </a>
            <div class="cart-item-details">
                <span class="cart-item-category">${item.category}</span>
                <h3 class="cart-item-title">
                    <a href="product.html">${item.name}</a>
                </h3>
                <div class="cart-item-options">
                    ${item.color ? `<span class="cart-item-option">Color: <span>${item.color}</span></span>` : ''}
                    ${item.size ? `<span class="cart-item-option">Size: <span>${item.size}</span></span>` : ''}
                </div>
                <div class="cart-item-actions">
                    <div class="cart-item-quantity" role="group" aria-label="Quantity for ${item.name}">
                        <button class="quantity-btn minus" aria-label="Decrease quantity" data-id="${item.id}" data-color="${item.color}" data-size="${item.size || ''}">
                            <svg viewBox="0 0 24 24" aria-hidden="true">
                                <line x1="5" y1="12" x2="19" y2="12"></line>
                            </svg>
                        </button>
                        <input type="number" class="quantity-input" value="${item.quantity}" min="1" max="10" data-id="${item.id}" data-color="${item.color}" data-size="${item.size || ''}" aria-label="Quantity">
                        <button class="quantity-btn plus" aria-label="Increase quantity" data-id="${item.id}" data-color="${item.color}" data-size="${item.size || ''}">
                            <svg viewBox="0 0 24 24" aria-hidden="true">
                                <line x1="12" y1="5" x2="12" y2="19"></line>
                                <line x1="5" y1="12" x2="19" y2="12"></line>
                            </svg>
                        </button>
                    </div>
                    <button class="cart-item-remove" data-id="${item.id}" data-color="${item.color}" data-size="${item.size || ''}" aria-label="Remove ${item.name} from cart">
                        <svg viewBox="0 0 24 24" aria-hidden="true">
                            <path d="M3 6h18M8 6V4a2 2 0 012-2h4a2 2 0 012 2v2m3 0v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6h14z"></path>
                        </svg>
                        Remove
                    </button>
                </div>
            </div>
            <div class="cart-item-price">
                <div class="cart-item-current">${formatPrice(item.price * item.quantity)}</div>
            </div>
        </article>
    `).join('');
    
    initCartEventListeners();
}

/**
 * Initialize cart event listeners
 */
function initCartEventListeners() {
    document.querySelectorAll('.quantity-btn.minus').forEach(btn => {
        btn.addEventListener('click', () => {
            const id = parseInt(btn.dataset.id);
            const color = btn.dataset.color;
            const size = btn.dataset.size || null;
            updateQuantity(id, color, size, -1);
        });
    });
    
    document.querySelectorAll('.quantity-btn.plus').forEach(btn => {
        btn.addEventListener('click', () => {
            const id = parseInt(btn.dataset.id);
            const color = btn.dataset.color;
            const size = btn.dataset.size || null;
            updateQuantity(id, color, size, 1);
        });
    });
    
    document.querySelectorAll('.quantity-input').forEach(input => {
        input.addEventListener('change', () => {
            const id = parseInt(input.dataset.id);
            const color = input.dataset.color;
            const size = input.dataset.size || null;
            const quantity = parseInt(input.value) || 1;
            
            const item = cart.find(item => 
                item.id === id && 
                item.color === color && 
                item.size === size
            );
            
            if (item) {
                item.quantity = Math.max(1, Math.min(10, quantity));
                saveCart();
                renderCart();
                updateCartSummary();
            }
        });
    });
    
    document.querySelectorAll('.cart-item-remove').forEach(btn => {
        btn.addEventListener('click', () => {
            const id = parseInt(btn.dataset.id);
            const color = btn.dataset.color;
            const size = btn.dataset.size || null;
            removeItem(id, color, size);
        });
    });
}

/**
 * Update item quantity
 */
function updateQuantity(id, color, size, change) {
    const item = cart.find(item => 
        item.id === id && 
        item.color === color && 
        item.size === size
    );
    
    if (item) {
        const newQuantity = item.quantity + change;
        
        if (newQuantity <= 0) {
            removeItem(id, color, size);
        } else if (newQuantity <= 10) {
            item.quantity = newQuantity;
            saveCart();
            renderCart();
            updateCartSummary();
        }
    }
}

/**
 * Remove item from cart
 */
function removeItem(id, color, size) {
    const item = cart.find(item => 
        item.id === id && item.color === color && item.size === size
    );
    
    cart = cart.filter(item => 
        !(item.id === id && item.color === color && item.size === size)
    );
    
    saveCart();
    renderCart();
    updateCartSummary();
    updateHeaderCartCount();
    
    if (typeof LUMA !== 'undefined' && LUMA.showNotification) {
        LUMA.showNotification(`${item?.name || 'Item'} removed from cart`, 'success');
    }
}

/**
 * Update cart summary
 */
function updateCartSummary() {
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const shipping = subtotal >= 150 ? 0 : 15;
    const tax = Math.round(subtotal * 0.08);
    const total = subtotal + shipping + tax;
    
    if (subtotalElement) subtotalElement.textContent = formatPrice(subtotal);
    if (shippingElement) shippingElement.textContent = shipping === 0 ? 'Free' : formatPrice(shipping);
    if (taxElement) taxElement.textContent = formatPrice(tax);
    if (totalElement) totalElement.textContent = formatPrice(total);
}

/**
 * Initialize promo form
 */
function initPromoForm() {
    if (!promoForm) return;
    
    promoForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const code = promoInput.value.trim().toUpperCase();
        
        if (code === 'LUMA20') {
            if (typeof LUMA !== 'undefined' && LUMA.showNotification) {
                LUMA.showNotification('Promo code applied! 20% discount added.', 'success');
            }
            promoInput.value = '';
        } else if (code === 'WELCOME10') {
            if (typeof LUMA !== 'undefined' && LUMA.showNotification) {
                LUMA.showNotification('Welcome discount applied! 10% off your order.', 'success');
            }
            promoInput.value = '';
        } else {
            if (typeof LUMA !== 'undefined' && LUMA.showNotification) {
                LUMA.showNotification('Invalid promo code. Please try again.', 'error');
            }
        }
    });
}

/**
 * Update header cart count
 */
function updateHeaderCartCount() {
    const cartCountElements = document.querySelectorAll('#cartCount');
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    
    cartCountElements.forEach(element => {
        element.textContent = totalItems;
        element.style.display = totalItems > 0 ? 'flex' : 'none';
    });
}

/**
 * Save cart to localStorage
 */
function saveCart() {
    try {
        localStorage.setItem('lumaCart', JSON.stringify(cart));
    } catch (e) {
        console.warn('Failed to save cart to localStorage:', e);
    }
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', initCartPage);
