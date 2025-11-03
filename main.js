// Inicialización Principal de la Aplicación

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', async function() {
    await initializeApp();
});

async function initializeApp() {
    // Set current year and last update date
    updateFooterInfo();
    
    // Check for existing session
    checkSession();
    
    // Load initial data from Supabase
    await initializeData();
    
    // Load content
    loadProducts();
    loadCoins();
    loadSlider();
    
    // Setup event listeners
    setupEventListeners();
    
    // Initialize UI components
    initializeUIEvents();
    initializeFileUploads();
    setupSliderControls();
    setupSliderInteraction();
    
    // Update admin stats if authenticated
    if (isAuthenticated && currentUser.role === 'admin') {
        updateAdminStats();
    }
    
    // Initialize slider
    initializeSlider();
    
    console.log('CaracasStore initialized successfully');
}

function updateFooterInfo() {
    const yearElement = document.getElementById('year');
    const lastUpdateElement = document.getElementById('lastUpdate');
    
    if (yearElement) {
        yearElement.textContent = new Date().getFullYear();
    }
    
    if (lastUpdateElement) {
        lastUpdateElement.textContent = new Date().toLocaleDateString('es-ES');
    }
}

function setupEventListeners() {
    // Mobile menu toggle
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const mobileMenu = document.getElementById('mobileMenu');
    
    if (mobileMenuBtn && mobileMenu) {
        mobileMenuBtn.addEventListener('click', () => {
            mobileMenu.classList.toggle('hidden');
        });
    }

    // Login form
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }

    // Product form
    const productForm = document.getElementById('productForm');
    if (productForm) {
        productForm.addEventListener('submit', handleProductSubmit);
    }

    // Coin pack form
    const coinPackForm = document.getElementById('coinPackForm');
    if (coinPackForm) {
        coinPackForm.addEventListener('submit', handleCoinPackSubmit);
    }

    // Slider image form
    const sliderImageForm = document.getElementById('sliderImageForm');
    if (sliderImageForm) {
        sliderImageForm.addEventListener('submit', handleSliderImageSubmit);
    }

    // User form
    const userForm = document.getElementById('userForm');
    if (userForm) {
        userForm.addEventListener('submit', handleUserSubmit);
    }

    // Product search and filter
    const productSearch = document.getElementById('productSearch');
    const productFilter = document.getElementById('productFilter');
    
    if (productSearch) {
        productSearch.addEventListener('input', filterProducts);
    }
    
    if (productFilter) {
        productFilter.addEventListener('change', filterProducts);
    }

    // Coin search and filter
    const coinSearch = document.getElementById('coinSearch');
    const coinFilter = document.getElementById('coinFilter');
    
    if (coinSearch) {
        coinSearch.addEventListener('input', filterCoins);
    }
    
    if (coinFilter) {
        coinFilter.addEventListener('change', filterCoins);
    }

    // Smooth scroll for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });

    // Close dropdowns when clicking outside
    document.addEventListener('click', function(e) {
        if (mobileMenu && !mobileMenu.contains(e.target) && !mobileMenuBtn.contains(e.target)) {
            mobileMenu.classList.add('hidden');
        }
    });

    console.log('Event listeners setup complete');
}

// User form handler
async function handleUserSubmit(e) {
    e.preventDefault();
    
    if (!isAuthenticated || currentUser.role !== 'admin') {
        showToast('No tienes permisos para realizar esta acción', 'error');
        return;
    }
    
    const submitBtn = e.target.querySelector('button[type="submit"]');
    submitBtn.disabled = true;
    
    try {
        const userData = {
            username: document.getElementById('userName').value,
            password: document.getElementById('userPassword').value,
            email: document.getElementById('userEmail').value,
            role: document.getElementById('userRole').value
        };
        
        await addUser(userData);
        closeUserModal();
        
    } catch (error) {
        console.error('Error al crear usuario:', error);
    } finally {
        submitBtn.disabled = false;
    }
}

function openAddUserModal() {
    document.getElementById('userForm').reset();
    document.getElementById('userFormModal').classList.add('active');
}

function closeUserModal() {
    const modal = document.getElementById('userFormModal');
    if (modal) {
        modal.classList.remove('active');
        document.getElementById('userForm').reset();
    }
}

// Global utility functions
window.openLoginModal = openLoginModal;
window.closeLoginModal = closeLoginModal;
window.logout = logout;
window.toggleAdminPanel = toggleAdminPanel;
window.switchAdminTab = switchAdminTab;
window.openAddProductModal = openAddProductModal;
window.openProductModal = openProductModal;
window.editProduct = editProduct;
window.toggleProductStatusHandler = toggleProductStatusHandler;
window.deleteProductHandler = deleteProductHandler;
window.addFeatureField = addFeatureField;
window.removeFeature = removeFeature;
window.removeMainImage = removeMainImage;
window.removeSliderImage = removeSliderImage;
window.removeCoinImage = removeCoinImage;
window.removeGalleryImage = removeGalleryImage;
window.openAddCoinPackModal = openAddCoinPackModal;
window.editCoinPack = editCoinPack;
window.toggleCoinPackStatusHandler = toggleCoinPackStatusHandler;
window.deleteCoinPackHandler = deleteCoinPackHandler;
window.closeCoinFormModal = closeCoinFormModal;
window.handleCoinPurchase = handleCoinPurchase;
window.openSliderImageModal = openSliderImageModal;
window.closeSliderModal = closeSliderModal;
window.toggleSliderImageStatusHandler = toggleSliderImageStatusHandler;
window.deleteSliderImageHandler = deleteSliderImageHandler;
window.nextSlide = nextSlide;
window.prevSlide = prevSlide;
window.goToSlide = goToSlide;
window.closeModal = closeModal;
window.closeFormModal = closeFormModal;
window.closeConfirmation = closeConfirmation;
window.connectToServer = connectToServer;
window.openAddUserModal = openAddUserModal;
window.closeUserModal = closeUserModal;
window.deleteUser = deleteUser;
window.handlePurchase = handlePurchase;

// Error handling
window.addEventListener('error', function(e) {
    console.error('Global error:', e.error);
    showToast('Ha ocurrido un error inesperado', 'error');
});

// Handle unhandled promise rejections
window.addEventListener('unhandledrejection', function(e) {
    console.error('Unhandled promise rejection:', e.reason);
    showToast('Error en la aplicación', 'error');
    e.preventDefault();
});

// Performance monitoring
window.addEventListener('load', function() {
    if ('performance' in window) {
        const loadTime = performance.now();
        console.log(`App loaded in ${Math.round(loadTime)}ms`);
    }
});

// App visibility change handler
document.addEventListener('visibilitychange', function() {
    if (document.visibilityState === 'visible') {
        if (isAuthenticated && currentUser.role === 'admin') {
            updateAdminStats();
        }
    }
});

// Keyboard shortcuts
document.addEventListener('keydown', function(e) {
    // Ctrl/Cmd + K to open search
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        const searchInput = document.getElementById('productSearch');
        if (searchInput) {
            searchInput.focus();
        }
    }
    
    // Admin shortcuts (only when authenticated)
    if (isAuthenticated && currentUser.role === 'admin') {
        if ((e.ctrlKey || e.metaKey) && ['1', '2', '3', '4', '5'].includes(e.key)) {
            e.preventDefault();
            const tabs = ['products', 'coins', 'slider', 'users', 'settings'];
            const tabIndex = parseInt(e.key) - 1;
            if (tabs[tabIndex]) {
                switchAdminTab(tabs[tabIndex]);
            }
        }
    }
});

console.log('CaracasStore main.js loaded');