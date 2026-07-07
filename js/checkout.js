/**
 * LUMA - Checkout Page JavaScript
 * Handles checkout form, payment methods, and order placement
 */

// DOM Elements
const checkoutForm = document.getElementById('checkoutForm');
const paymentMethods = document.querySelectorAll('.payment-method');
const cardForm = document.getElementById('cardForm');
const placeOrderBtn = document.getElementById('placeOrder');
const successModal = document.getElementById('successModal');
const summaryItems = document.getElementById('summaryItems');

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
            image: '../assets/images/combo.jpg'
        },
        {
            id: 2,
            name: 'Minimalist Floor Lamp',
            category: 'Lighting',
            price: 349,
            color: 'Matte Black',
            size: null,
            quantity: 1,
            image: '../assets/images/marco.jpg'
        }
    ];
}

/**
 * Initialize checkout page
 */
function initCheckoutPage() {
    renderSummaryItems();
    initPaymentMethods();
    initCardFormatting();
    initPlaceOrder();
    initFormValidation();
    initSuccessModal();
}

/**
 * Render summary items
 */
function renderSummaryItems() {
    if (!summaryItems) return;
    
    summaryItems.innerHTML = cart.map(item => `
        <div class="summary-item">
            <div class="summary-item-image">
                <img src="${item.image}" alt="${item.name}" style="width: 100%; height: 100%; object-fit: cover;" aria-label="${item.name}">
            </div>
            <div class="summary-item-info">
                <div class="summary-item-title">${item.name}</div>
                <div class="summary-item-options">${item.color}${item.size ? ' · ' + item.size : ''} · Qty: ${item.quantity}</div>
            </div>
            <div class="summary-item-price">${formatPrice(item.price * item.quantity)}</div>
        </div>
    `).join('');
}

/**
 * Initialize payment methods
 */
function initPaymentMethods() {
    paymentMethods.forEach(method => {
        method.addEventListener('click', () => {
            paymentMethods.forEach(m => {
                m.classList.remove('selected');
                m.setAttribute('aria-checked', 'false');
            });
            
            method.classList.add('selected');
            method.setAttribute('aria-checked', 'true');
            
            if (method.dataset.method === 'card') {
                if (cardForm) cardForm.style.display = 'block';
            } else {
                if (cardForm) cardForm.style.display = 'none';
            }
        });
    });
}

/**
 * Initialize card formatting
 */
function initCardFormatting() {
    const cardNumber = document.getElementById('cardNumber');
    const cardExpiry = document.getElementById('cardExpiry');
    const cardCvv = document.getElementById('cardCvv');
    
    if (cardNumber) {
        cardNumber.addEventListener('input', (e) => {
            let value = e.target.value.replace(/\D/g, '');
            value = value.replace(/(\d{4})(?=\d)/g, '$1 ');
            e.target.value = value.substring(0, 19);
        });
    }
    
    if (cardExpiry) {
        cardExpiry.addEventListener('input', (e) => {
            let value = e.target.value.replace(/\D/g, '');
            if (value.length >= 2) {
                value = value.substring(0, 2) + ' / ' + value.substring(2);
            }
            e.target.value = value.substring(0, 7);
        });
    }
    
    if (cardCvv) {
        cardCvv.addEventListener('input', (e) => {
            e.target.value = e.target.value.replace(/\D/g, '').substring(0, 4);
        });
    }
}

/**
 * Initialize place order button
 */
function initPlaceOrder() {
    if (!placeOrderBtn) return;
    
    placeOrderBtn.addEventListener('click', (e) => {
        e.preventDefault();
        
        if (!validateForm()) {
            return;
        }
        
        placeOrderBtn.disabled = true;
        placeOrderBtn.innerHTML = '<span class="spinner" aria-hidden="true"></span> Processing...';
        
        const style = document.createElement('style');
        style.textContent = `
            .spinner {
                display: inline-block;
                width: 20px;
                height: 20px;
                border: 2px solid rgba(255, 255, 255, 0.3);
                border-radius: 50%;
                border-top-color: #fff;
                animation: spin 1s ease-in-out infinite;
                margin-right: 8px;
            }
            @keyframes spin {
                to { transform: rotate(360deg); }
            }
        `;
        document.head.appendChild(style);
        
        setTimeout(() => {
            showSuccessModal();
            try {
                localStorage.removeItem('lumaCart');
            } catch (e) {
                console.warn('Failed to clear cart from localStorage:', e);
            }
            cart = [];
        }, 2000);
    });
}

/**
 * Validate form
 */
function validateForm() {
    const firstName = document.getElementById('firstName');
    const lastName = document.getElementById('lastName');
    const email = document.getElementById('email');
    const phone = document.getElementById('phone');
    const address = document.getElementById('address');
    const city = document.getElementById('city');
    const state = document.getElementById('state');
    const zip = document.getElementById('zip');
    
    const fields = [firstName, lastName, email, phone, address, city, state, zip];
    
    let isValid = true;
    
    fields.forEach(field => {
        if (!field) return;
        
        if (!field.value.trim()) {
            field.classList.add('error');
            isValid = false;
        } else {
            field.classList.remove('error');
        }
    });
    
    if (email && email.value) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email.value)) {
            email.classList.add('error');
            isValid = false;
        }
    }
    
    const selectedPayment = document.querySelector('.payment-method.selected');
    if (selectedPayment && selectedPayment.dataset.method === 'card') {
        const cardNumber = document.getElementById('cardNumber');
        const cardExpiry = document.getElementById('cardExpiry');
        const cardCvv = document.getElementById('cardCvv');
        const cardName = document.getElementById('cardName');
        
        const cardFields = [cardNumber, cardExpiry, cardCvv, cardName];
        
        cardFields.forEach(field => {
            if (!field) return;
            
            if (!field.value.trim()) {
                field.classList.add('error');
                isValid = false;
            } else {
                field.classList.remove('error');
            }
        });
    }
    
    if (!isValid) {
        if (typeof LUMA !== 'undefined' && LUMA.showNotification) {
            LUMA.showNotification('Please fill in all required fields.', 'error');
        }
        
        const firstError = document.querySelector('.form-input.error, .form-select.error');
        if (firstError) {
            firstError.focus();
        }
    }
    
    return isValid;
}

/**
 * Initialize form validation
 */
function initFormValidation() {
    const inputs = document.querySelectorAll('.form-input, .form-select');
    
    inputs.forEach(input => {
        input.addEventListener('blur', () => {
            if (input.hasAttribute('required') && !input.value.trim()) {
                input.classList.add('error');
            } else {
                input.classList.remove('error');
            }
        });
        
        input.addEventListener('input', () => {
            if (input.classList.contains('error') && input.value.trim()) {
                input.classList.remove('error');
            }
        });
    });
}

/**
 * Initialize success modal
 */
function initSuccessModal() {
    if (!successModal) return;
    
    const closeSuccessModal = () => {
        successModal.classList.remove('active');
        document.body.style.overflow = '';
    };
    
    const continueBtn = successModal.querySelector('a');
    if (continueBtn) {
        continueBtn.addEventListener('click', (e) => {
            e.preventDefault();
            closeSuccessModal();
            window.location.href = '../index.html';
        });
    }
    
    successModal.addEventListener('click', (e) => {
        if (e.target === successModal) {
            closeSuccessModal();
        }
    });
    
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && successModal.classList.contains('active')) {
            closeSuccessModal();
        }
    });
}

/**
 * Show success modal
 */
function showSuccessModal() {
    if (!successModal) return;
    
    successModal.classList.add('active');
    document.body.style.overflow = 'hidden';
    
    const continueBtn = successModal.querySelector('a');
    if (continueBtn) {
        continueBtn.focus();
    }
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', initCheckoutPage);
