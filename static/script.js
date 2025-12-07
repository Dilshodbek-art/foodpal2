// FoodPal - Premium Food Delivery App

// Global state
let menu = [];
let cart = [];
let currentTheme = 'light';

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

// Initialize App
async function initializeApp() {
    // Check saved theme preference
    const savedTheme = localStorage.getItem('foodpal-theme') || 'light';
    setTheme(savedTheme);
    
    // Setup theme toggle
    const themeToggle = document.getElementById('themeToggle');
    themeToggle.addEventListener('click', toggleTheme);
    
    // Load menu
    await loadMenu();
    
    // Hide loading screen and show app
    setTimeout(() => {
        const loadingScreen = document.getElementById('loadingScreen');
        const app = document.getElementById('app');
        
        loadingScreen.classList.add('hidden');
        app.classList.add('loaded');
        
        // Initialize Telegram WebApp if available
        if (window.Telegram && window.Telegram.WebApp) {
            const tg = window.Telegram.WebApp;
            tg.expand();
            tg.ready();
            
            // Set theme based on Telegram theme
            if (tg.colorScheme === 'dark') {
                setTheme('dark');
            }
        }
    }, 1500);
    
    updateCartButton();
}

// Theme Management
function toggleTheme() {
    const newTheme = currentTheme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
}

function setTheme(theme) {
    currentTheme = theme;
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('foodpal-theme', theme);
    
    const themeIcon = document.querySelector('.theme-icon');
    if (themeIcon) {
        themeIcon.textContent = theme === 'light' ? '🌙' : '☀️';
    }
}

// Navigation
function navigateTo(sectionId) {
    // Hide all sections
    const sections = document.querySelectorAll('.content-section');
    sections.forEach(section => {
        section.classList.remove('active');
    });
    
    // Show target section
    const targetSection = document.getElementById(sectionId);
    if (targetSection) {
        targetSection.classList.add('active');
    }
    
    // Update nav buttons
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => {
        item.classList.remove('active');
        if (item.getAttribute('data-section') === sectionId) {
            item.classList.add('active');
        }
    });
    
    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
    
    // Update cart if navigating to cart section
    if (sectionId === 'cartSection') {
        renderCart();
    }
    
    // Update checkout if navigating to checkout
    if (sectionId === 'checkoutSection') {
        if (cart.length === 0) {
            showNotification('Your cart is empty! Add some items first.', 'warning');
            navigateTo('homeSection');
        } else {
            renderCheckoutSummary();
        }
    }
}

function showProfile() {
    showNotification('Profile feature coming soon! 👤', 'info');
}

// Load menu from API
async function loadMenu() {
    try {
        const response = await fetch('/api/menu');
        menu = await response.json();
        renderMenu();
    } catch (error) {
        console.error('Error loading menu:', error);
        document.getElementById('menuGrid').innerHTML = `
            <div style="grid-column: 1/-1; text-align: center; padding: 40px;">
                <div style="font-size: 3rem; margin-bottom: 16px;">😞</div>
                <p style="color: var(--text-secondary); font-size: 1.1rem;">Failed to load menu</p>
                <button onclick="location.reload()" class="btn btn-primary" style="margin-top: 20px;">
                    Retry
                </button>
            </div>
        `;
    }
}

// Render menu items
function renderMenu() {
    const menuGrid = document.getElementById('menuGrid');
    
    if (menu.length === 0) {
        menuGrid.innerHTML = `
            <div style="grid-column: 1/-1; text-align: center; padding: 60px 20px;">
                <div style="font-size: 4rem; margin-bottom: 16px; opacity: 0.5;">🍽️</div>
                <p style="color: var(--text-muted); font-size: 1.1rem;">No menu items available</p>
            </div>
        `;
        return;
    }
    
    menuGrid.innerHTML = menu.map(item => `
        <div class="menu-item" onclick="addToCart(${item.id})">
            <div class="menu-item-image">
                ${item.image ? `<img src="${item.image}" alt="${item.name}">` : item.emoji}
            </div>
            <div class="menu-item-content">
                <h3 class="menu-item-name">${item.name}</h3>
                <p class="menu-item-description">${item.description}</p>
                <div class="menu-item-footer">
                    <span class="menu-item-price">$${item.price.toFixed(2)}</span>
                    <button class="btn btn-primary btn-add" onclick="event.stopPropagation(); addToCart(${item.id})">
                        <span class="btn-icon">+</span>
                        Add
                    </button>
                </div>
            </div>
        </div>
    `).join('');
}

// Add item to cart
function addToCart(itemId) {
    const menuItem = menu.find(item => item.id === itemId);
    if (!menuItem) return;
    
    const cartItem = cart.find(item => item.id === itemId);
    
    if (cartItem) {
        cartItem.quantity++;
    } else {
        cart.push({
            id: menuItem.id,
            name: menuItem.name,
            price: menuItem.price,
            quantity: 1
        });
    }
    
    updateCartButton();
    showNotification(`${menuItem.name} added to cart! 🎉`, 'success');
    
    // Add haptic feedback if available
    if (window.Telegram && window.Telegram.WebApp) {
        window.Telegram.WebApp.HapticFeedback.impactOccurred('light');
    }
}

// Update cart quantity
function updateQuantity(itemId, change) {
    const cartItem = cart.find(item => item.id === itemId);
    if (!cartItem) return;
    
    cartItem.quantity += change;
    
    if (cartItem.quantity <= 0) {
        cart = cart.filter(item => item.id !== itemId);
        showNotification('Item removed from cart', 'info');
    }
    
    updateCartButton();
    renderCart();
    
    // Haptic feedback
    if (window.Telegram && window.Telegram.WebApp) {
        window.Telegram.WebApp.HapticFeedback.impactOccurred('light');
    }
}

// Update cart button and badge
function updateCartButton() {
    const navCartBadge = document.getElementById('navCartBadge');
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    
    if (totalItems > 0) {
        navCartBadge.style.display = 'block';
        navCartBadge.textContent = totalItems;
    } else {
        navCartBadge.style.display = 'none';
    }
}

// Show menu section
function showMenu() {
    navigateTo('homeSection');
}

// Show cart section
function showCart() {
    if (cart.length === 0) {
        showNotification('Your cart is empty! Add some delicious items first 🍔', 'warning');
        return;
    }
    navigateTo('cartSection');
}

// Render cart items
function renderCart() {
    const cartItems = document.getElementById('cartItems');
    const cartSummary = document.getElementById('cartSummary');
    
    if (cart.length === 0) {
        cartItems.innerHTML = `
            <div class="empty-cart">
                <div class="empty-cart-icon">🛒</div>
                <p style="font-size: 1.2rem; margin-bottom: 8px;">Your cart is empty</p>
                <p style="color: var(--text-muted);">Add some delicious items to get started!</p>
                <button onclick="navigateTo('homeSection')" class="btn btn-primary" style="margin-top: 24px;">
                    Browse Menu
                </button>
            </div>
        `;
        cartSummary.style.display = 'none';
        return;
    }
    
    cartSummary.style.display = 'block';
    
    cartItems.innerHTML = cart.map(item => `
        <div class="cart-item">
            <div class="cart-item-info">
                <div class="cart-item-name">${item.name}</div>
                <div class="cart-item-price">$${item.price.toFixed(2)} each</div>
            </div>
            <div class="cart-item-quantity">
                <button class="qty-btn" onclick="updateQuantity(${item.id}, -1)">−</button>
                <span class="qty-display">${item.quantity}</span>
                <button class="qty-btn" onclick="updateQuantity(${item.id}, 1)">+</button>
            </div>
            <div class="cart-item-total">$${(item.price * item.quantity).toFixed(2)}</div>
        </div>
    `).join('');
    
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    document.getElementById('cartTotal').textContent = `$${total.toFixed(2)}`;
}

// Show checkout section
function showCheckout() {
    if (cart.length === 0) {
        showNotification('Your cart is empty!', 'warning');
        return;
    }
    navigateTo('checkoutSection');
}

// Render checkout summary
function renderCheckoutSummary() {
    const checkoutItems = document.getElementById('checkoutItems');
    const checkoutTotal = document.getElementById('checkoutTotal');
    
    checkoutItems.innerHTML = cart.map(item => `
        <div class="checkout-item">
            <span>${item.name} × ${item.quantity}</span>
            <span style="font-weight: 600;">$${(item.price * item.quantity).toFixed(2)}</span>
        </div>
    `).join('');
    
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    checkoutTotal.textContent = `$${total.toFixed(2)}`;
}

// Handle checkout form submission
const checkoutForm = document.getElementById('checkoutForm');
if (checkoutForm) {
    checkoutForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const formData = new FormData(e.target);
        const orderData = {
            name: formData.get('name'),
            phone: formData.get('phone'),
            address: formData.get('address'),
            instructions: formData.get('instructions') || '',
            items: cart.map(item => ({
                id: item.id,
                name: item.name,
                price: item.price,
                quantity: item.quantity
            }))
        };
        
        try {
            // Disable submit button
            const submitBtn = e.target.querySelector('button[type="submit"]');
            const originalText = submitBtn.innerHTML;
            submitBtn.disabled = true;
            submitBtn.innerHTML = '<span class="btn-icon">⏳</span> Processing...';
            
            const response = await fetch('/api/order', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(orderData)
            });
            
            const result = await response.json();
            
            if (result.success) {
                // Show success message
                document.getElementById('orderIdDisplay').textContent = `#${result.order_id}`;
                navigateTo('successSection');
                
                // Notify Telegram
                if (window.Telegram && window.Telegram.WebApp) {
                    window.Telegram.WebApp.HapticFeedback.notificationOccurred('success');
                }
                
                // Reset form
                e.target.reset();
            } else {
                showNotification(result.message || 'Error placing order', 'error');
                submitBtn.disabled = false;
                submitBtn.innerHTML = originalText;
            }
        } catch (error) {
            console.error('Error submitting order:', error);
            showNotification('Failed to place order. Please try again.', 'error');
            const submitBtn = e.target.querySelector('button[type="submit"]');
            submitBtn.disabled = false;
            submitBtn.innerHTML = '<span class="btn-icon">✓</span> Confirm Order';
        }
    });
}

// Reset order and start fresh
function resetOrder() {
    cart = [];
    updateCartButton();
    navigateTo('homeSection');
    
    // Re-enable submit button
    const submitBtn = document.querySelector('#checkoutForm button[type="submit"]');
    if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = '<span class="btn-icon">✓</span> Confirm Order';
    }
}

// Enhanced notification system
function showNotification(message, type = 'info') {
    // Remove existing notifications
    const existing = document.querySelector('.notification-toast');
    if (existing) {
        existing.remove();
    }
    
    // Create notification
    const notification = document.createElement('div');
    notification.className = `notification-toast notification-${type}`;
    
    const icons = {
        success: '✓',
        error: '✗',
        warning: '⚠',
        info: 'ℹ'
    };
    
    notification.innerHTML = `
        <span class="notification-icon">${icons[type] || icons.info}</span>
        <span class="notification-message">${message}</span>
    `;
    
    notification.style.cssText = `
        position: fixed;
        top: 80px;
        left: 50%;
        transform: translateX(-50%) translateY(-20px);
        background: var(--card-bg);
        backdrop-filter: blur(20px);
        color: var(--text-primary);
        padding: 14px 24px;
        border-radius: 12px;
        box-shadow: var(--shadow-lg);
        z-index: 9999;
        opacity: 0;
        transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        display: flex;
        align-items: center;
        gap: 10px;
        font-weight: 500;
        border: 1px solid var(--glass-border);
        max-width: 90%;
    `;
    
    document.body.appendChild(notification);
    
    // Animate in
    requestAnimationFrame(() => {
        notification.style.opacity = '1';
        notification.style.transform = 'translateX(-50%) translateY(0)';
    });
    
    // Remove after delay
    setTimeout(() => {
        notification.style.opacity = '0';
        notification.style.transform = 'translateX(-50%) translateY(-20px)';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}
