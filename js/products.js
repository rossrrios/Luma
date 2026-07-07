/**
 * LUMA - Products Page JavaScript
 * Enhanced filtering and interactions
 */

// DOM Elements
const productsGrid = document.getElementById('productsGrid');
const filtersToggle = document.getElementById('filtersToggle');
const filtersDrawer = document.getElementById('filtersDrawer');
const filtersOverlay = document.getElementById('filtersOverlay');
const filtersClose = document.getElementById('filtersClose');
const sortSelect = document.getElementById('sortSelect');
const viewBtns = document.querySelectorAll('.view-btn');
const filterOptions = document.querySelectorAll('.filter-option');
const filtersClear = document.querySelector('.filters-clear');

// Products data
const products = [
    {
        id: 1,
        name: 'Velvet Accent Chair',
        category: 'Living Room',
        price: 599,
        originalPrice: null,
        badge: 'New',
        colors: ['#8fbc8f', '#deb887', '#708090', '#4a4a4a'],
        image: '../assets/images/sofa.jpg'
    },
    {
        id: 2,
        name: 'Minimalist Floor Lamp',
        category: 'Lighting',
        price: 349,
        originalPrice: null,
        badge: null,
        colors: ['#1a1a1a', '#f5f5f5'],
        image: '../assets/images/alfombra.jpg'
    },
    {
        id: 3,
        name: 'Oak Nightstand',
        category: 'Bedroom',
        price: 249,
        originalPrice: 312,
        badge: '-20%',
        colors: ['#c4a77d'],
        image: '../assets/images/marco.jpg'
    },
    {
        id: 4,
        name: 'Ceramic Vase Set',
        category: 'Dining',
        price: 129,
        originalPrice: null,
        badge: null,
        colors: ['#f5f5f5', '#2d2d2d'],
        image: '../assets/images/mesita.jpg'
    },
    {
        id: 5,
        name: 'Linen Throw Pillow',
        category: 'Living Room',
        price: 79,
        originalPrice: null,
        badge: null,
        colors: ['#e8e4e0', '#d4cec8', '#c4beb8'],
        image: '../assets/images/cama.jpg'
    },
    {
        id: 6,
        name: 'Duvet Cover Set',
        category: 'Bedroom',
        price: 189,
        originalPrice: null,
        badge: 'New',
        colors: ['#f5f5f5', '#e8e4e0'],
        image: '../assets/images/combo.jpg'
    },
    {
        id: 7,
        name: 'Pendant Light',
        category: 'Lighting',
        price: 279,
        originalPrice: null,
        badge: null,
        colors: ['#1a1a1a', '#c4a77d'],
        image: '../assets/images/sofa.jpg'
    },
    {
        id: 8,
        name: 'Dining Table',
        category: 'Dining',
        price: 849,
        originalPrice: 999,
        badge: '-15%',
        colors: ['#c4a77d', '#4a4a4a'],
        image: '../assets/images/alfombra.jpg'
    },
    {
        id: 9,
        name: 'Coffee Table',
        category: 'Living Room',
        price: 449,
        originalPrice: null,
        badge: null,
        colors: ['#c4a77d', '#1a1a1a'],
        image: '../assets/images/marco.jpg'
    }
];

// Active filters state
let activeFilters = {
    category: 'All Products',
    material: null,
    color: null,
    priceMin: 0,
    priceMax: Infinity
};

/**
 * Initialize products page
 */
function initProductsPage() {
    initFilters();
    initViewToggle();
    initSort();
    initFilterOptions();
    initClearFilters();
}

/**
 * Initialize mobile filters
 */
function initFilters() {
    if (!filtersToggle || !filtersDrawer || !filtersOverlay) return;
    
    const openFilters = () => {
        filtersDrawer.classList.add('active');
        filtersOverlay.classList.add('active');
        document.body.style.overflow = 'hidden';
        filtersToggle.setAttribute('aria-expanded', 'true');
        filtersOverlay.setAttribute('aria-hidden', 'false');
    };
    
    const closeFilters = () => {
        filtersDrawer.classList.remove('active');
        filtersOverlay.classList.remove('active');
        document.body.style.overflow = '';
        filtersToggle.setAttribute('aria-expanded', 'false');
        filtersOverlay.setAttribute('aria-hidden', 'true');
    };
    
    filtersToggle.addEventListener('click', openFilters);
    filtersClose.addEventListener('click', closeFilters);
    filtersOverlay.addEventListener('click', closeFilters);
    
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && filtersDrawer.classList.contains('active')) {
            closeFilters();
        }
    });
}

/**
 * Initialize view toggle
 */
function initViewToggle() {
    viewBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            viewBtns.forEach(b => {
                b.classList.remove('active');
                b.setAttribute('aria-pressed', 'false');
            });
            btn.classList.add('active');
            btn.setAttribute('aria-pressed', 'true');
            
            const view = btn.dataset.view;
            if (productsGrid) {
                if (view === 'list') {
                    productsGrid.classList.add('list');
                } else {
                    productsGrid.classList.remove('list');
                }
            }
        });
    });
}

/**
 * Initialize sort functionality
 */
function initSort() {
    if (!sortSelect) return;
    
    sortSelect.addEventListener('change', (e) => {
        const sortBy = e.target.value;
        sortProducts(sortBy);
    });
}

/**
 * Sort products
 */
function sortProducts(sortBy) {
    let sortedProducts = [...products];
    
    switch (sortBy) {
        case 'price-low':
            sortedProducts.sort((a, b) => a.price - b.price);
            break;
        case 'price-high':
            sortedProducts.sort((a, b) => b.price - a.price);
            break;
        case 'newest':
            sortedProducts.sort((a, b) => b.id - a.id);
            break;
        case 'bestselling':
            break;
        default:
            break;
    }
    
    renderProducts(sortedProducts);
}

/**
 * Initialize filter options
 */
function initFilterOptions() {
    filterOptions.forEach(option => {
        option.addEventListener('click', () => {
            const filterGroup = option.closest('.filter-options');
            const groupTitle = option.closest('.filter-group')?.querySelector('.filter-group-title')?.textContent;
            
            if (filterGroup) {
                const options = filterGroup.querySelectorAll('.filter-option');
                options.forEach(opt => {
                    opt.classList.remove('active');
                    opt.setAttribute('aria-checked', 'false');
                });
            }
            
            option.classList.add('active');
            option.setAttribute('aria-checked', 'true');
            
            const label = option.querySelector('.filter-label')?.textContent;
            
            if (groupTitle === 'Category') {
                activeFilters.category = label;
            } else if (groupTitle === 'Material') {
                activeFilters.material = label === 'All Materials' ? null : label;
            } else if (groupTitle === 'Color') {
                activeFilters.color = label === 'All Colors' ? null : label;
            }
            
            applyFilters();
        });
        
        // Keyboard support
        option.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                option.click();
            }
        });
    });
}

/**
 * Initialize clear filters
 */
function initClearFilters() {
    if (!filtersClear) return;
    
    filtersClear.addEventListener('click', () => {
        activeFilters = {
            category: 'All Products',
            material: null,
            color: null,
            priceMin: 0,
            priceMax: Infinity
        };
        
        filterOptions.forEach((option, index) => {
            if (index === 0) {
                option.classList.add('active');
                option.setAttribute('aria-checked', 'true');
            } else {
                option.classList.remove('active');
                option.setAttribute('aria-checked', 'false');
            }
        });
        
        const priceInputs = document.querySelectorAll('.price-input');
        if (priceInputs.length === 2) {
            priceInputs[0].value = '$0';
            priceInputs[1].value = '$1000';
        }
        
        if (sortSelect) {
            sortSelect.value = 'featured';
        }
        
        renderProducts(products);
        
        if (typeof LUMA !== 'undefined' && LUMA.showNotification) {
            LUMA.showNotification('Filters cleared', 'success');
        }
    });
}

/**
 * Apply all active filters
 */
function applyFilters() {
    let filteredProducts = [...products];
    
    if (activeFilters.category && activeFilters.category !== 'All Products') {
        filteredProducts = filteredProducts.filter(p => 
            p.category === activeFilters.category
        );
    }
    
    if (activeFilters.priceMin > 0 || activeFilters.priceMax < Infinity) {
        filteredProducts = filteredProducts.filter(p => 
            p.price >= activeFilters.priceMin && p.price <= activeFilters.priceMax
        );
    }
    
    // Update count
    const countElement = document.querySelector('.products-count');
    if (countElement) {
        countElement.textContent = `Showing 1-${filteredProducts.length} of ${filteredProducts.length} products`;
    }
    
    renderProducts(filteredProducts);
}

/**
 * Render products to the grid
 */
function renderProducts(productsToRender) {
    if (!productsGrid) return;
    
    // Add fade out effect
    productsGrid.style.opacity = '0.5';
    productsGrid.style.transition = 'opacity 0.2s ease';
    
    setTimeout(() => {
        productsGrid.innerHTML = productsToRender.map(product => `
            <article class="product-card" role="listitem">
                <div class="product-card-image-wrapper">
                    <a href="product.html" class="product-card-image" aria-label="${product.name} - ${formatPrice(product.price)}">
                        <img src="${product.image}" alt="${product.name}" style="width: 100%; height: 100%; object-fit: cover;">
                    </a>
                    ${product.badge ? `<span class="product-card-badge">${product.badge}</span>` : ''}
                    <div class="product-card-quick">
                        <span class="btn btn-primary btn-sm" style="width: 100%; pointer-events: none;">Quick View</span>
                    </div>
                </div>
                <div class="product-card-info">
                    <span class="product-card-category">${product.category}</span>
                    <h3 class="product-card-title"><a href="product.html">${product.name}</a></h3>
                    <div class="product-card-price">
                        <span class="product-card-price-current">${formatPrice(product.price)}</span>
                        ${product.originalPrice ? `<span class="product-card-price-original">${formatPrice(product.originalPrice)}</span>` : ''}
                    </div>
                </div>
            </article>
        `).join('');
        
        // Fade in
        productsGrid.style.opacity = '1';
    }, 200);
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', initProductsPage);
