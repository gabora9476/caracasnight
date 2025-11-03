// UI Helpers - Funciones auxiliares para la interfaz

// Sistema de notificaciones Toast
function showToast(message, type = 'info', duration = 5000) {
    const toastContainer = document.getElementById('toastContainer');
    if (!toastContainer) return;
    
    const toast = document.createElement('div');
    const colors = {
        success: 'bg-green-500',
        error: 'bg-red-500',
        warning: 'bg-yellow-500',
        info: 'bg-blue-500'
    };
    
    const icons = {
        success: 'fas fa-check-circle',
        error: 'fas fa-exclamation-circle',
        warning: 'fas fa-exclamation-triangle',
        info: 'fas fa-info-circle'
    };
    
    toast.className = `toast ${colors[type] || colors.info} text-white p-4 rounded-lg shadow-lg max-w-sm`;
    toast.innerHTML = `
        <div class="flex items-center space-x-3">
            <i class="${icons[type] || icons.info}"></i>
            <span>${message}</span>
            <button onclick="removeToast(this)" class="ml-auto text-white/80 hover:text-white">
                <i class="fas fa-times"></i>
            </button>
        </div>
    `;
    
    toastContainer.appendChild(toast);
    
    // Mostrar toast
    setTimeout(() => toast.classList.add('show'), 100);
    
    // Auto-remover después del tiempo especificado
    setTimeout(() => removeToast(toast), duration);
}

function removeToast(element) {
    const toast = element.closest ? element.closest('.toast') : element;
    if (toast) {
        toast.classList.remove('show');
        setTimeout(() => {
            if (toast.parentNode) {
                toast.parentNode.removeChild(toast);
            }
        }, 300);
    }
}

// Sistema de confirmación
let confirmationCallback = null;

function showConfirmation(title, message, callback) {
    confirmationCallback = callback;
    
    const modal = document.getElementById('confirmationModal');
    const titleElement = document.getElementById('confirmationTitle');
    const messageElement = document.getElementById('confirmationMessage');
    
    if (modal && titleElement && messageElement) {
        titleElement.textContent = title;
        messageElement.textContent = message;
        modal.classList.add('active');
        
        const actionButton = document.getElementById('confirmationAction');
        if (actionButton) {
            actionButton.onclick = function() {
                if (confirmationCallback) {
                    confirmationCallback();
                    confirmationCallback = null;
                }
                closeConfirmation();
            };
        }
    }
}

function closeConfirmation() {
    const modal = document.getElementById('confirmationModal');
    if (modal) {
        modal.classList.remove('active');
        confirmationCallback = null;
    }
}

// Gestión de modales generales
function closeModal() {
    const modals = ['productModal', 'loginModal', 'productFormModal', 'coinPackFormModal', 'sliderImageModal', 'confirmationModal', 'userFormModal'];
    modals.forEach(modalId => {
        const modal = document.getElementById(modalId);
        if (modal && modal.classList.contains('active')) {
            modal.classList.remove('active');
        }
    });
}

// Gestión de formularios
function closeFormModal() {
    const modal = document.getElementById('productFormModal');
    if (modal) {
        modal.classList.remove('active');
        document.getElementById('productForm').reset();
        clearImagePreviews();
        editingProductId = null;
    }
}

function closeSliderModal() {
    const modal = document.getElementById('sliderImageModal');
    if (modal) {
        modal.classList.remove('active');
        document.getElementById('sliderImageForm').reset();
        clearSliderImagePreview();
    }
}

// Gestión de características en formularios
function addFeatureField(value = '') {
    const container = document.getElementById('featuresContainer');
    if (!container) return;
    
    const div = document.createElement('div');
    div.className = 'flex items-center feature-item';
    div.innerHTML = `
        <input type="text" value="${value}" class="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Escribe una característica">
        <button type="button" onclick="removeFeature(this)" class="ml-2 text-red-500 hover:text-red-700 p-2">
            <i class="fas fa-times"></i>
        </button>
    `;
    
    container.appendChild(div);
}

function removeFeature(button) {
    const featureItem = button.closest('.feature-item');
    if (featureItem) {
        featureItem.remove();
    }
}

// Limpiar previews de imágenes
function clearImagePreviews() {
    const elements = [
        'mainImagePreview',
        'galleryPreview',
        'sliderImagePreview',
        'coinImagePreview'
    ];
    
    elements.forEach(id => {
        const elem = document.getElementById(id);
        if (elem) {
            elem.classList.add('hidden');
            if (id === 'galleryPreview') {
                elem.innerHTML = '';
            }
        }
    });
    
    const inputs = [
        'mainImageInput',
        'galleryInput',
        'sliderImageInput',
        'coinImageInput'
    ];
    
    inputs.forEach(id => {
        const input = document.getElementById(id);
        if (input) input.value = '';
    });
    
    // Limpiar data-url attributes
    const images = [
        'mainImagePreviewImg',
        'sliderImagePreviewImg',
        'coinImagePreviewImg'
    ];
    
    images.forEach(id => {
        const img = document.getElementById(id);
        if (img) {
            img.removeAttribute('data-url');
            img.src = '';
        }
    });
}

function clearSliderImagePreview() {
    const preview = document.getElementById('sliderImagePreview');
    if (preview) {
        preview.classList.add('hidden');
    }
    
    const input = document.getElementById('sliderImageInput');
    if (input) input.value = '';
    
    const img = document.getElementById('sliderImagePreviewImg');
    if (img) {
        img.removeAttribute('data-url');
        img.src = '';
    }
}

// Gestión de eventos del teclado
function setupKeyboardEvents() {
    document.addEventListener('keydown', function(e) {
        // Escape para cerrar modales
        if (e.key === 'Escape') {
            closeModal();
            closeAdminPanel();
        }
        
        // Enter en formularios
        if (e.key === 'Enter' && e.target.tagName === 'INPUT' && e.target.type !== 'textarea') {
            const form = e.target.closest('form');
            if (form) {
                e.preventDefault();
                const submitButton = form.querySelector('button[type="submit"]');
                if (submitButton && !submitButton.disabled) {
                    submitButton.click();
                }
            }
        }
    });
}

// Gestión de clic fuera de modales
function setupModalClickOutside() {
    document.addEventListener('click', function(e) {
        if (e.target.classList.contains('modal') && e.target.classList.contains('active')) {
            closeModal();
        }
    });
}

// Inicializar eventos de UI
function initializeUIEvents() {
    setupKeyboardEvents();
    setupModalClickOutside();
    
    // Cerrar menú móvil al hacer clic fuera
    document.addEventListener('click', function(e) {
        const mobileMenu = document.getElementById('mobileMenu');
        const mobileMenuBtn = document.getElementById('mobileMenuBtn');
        
        if (mobileMenu && !mobileMenu.contains(e.target) && mobileMenuBtn && !mobileMenuBtn.contains(e.target)) {
            mobileMenu.classList.add('hidden');
        }
    });
    
    // Cerrar admin panel al hacer clic fuera
    document.addEventListener('click', function(e) {
        const adminPanel = document.getElementById('adminPanel');
        const adminBtn = document.getElementById('adminBtn');
        const mobileAdminBtn = document.getElementById('mobileAdminBtn');
        
        if (adminPanel && 
            !adminPanel.classList.contains('translate-x-full') &&
            !adminPanel.contains(e.target) && 
            !adminBtn?.contains(e.target) &&
            !mobileAdminBtn?.contains(e.target)) {
            closeAdminPanel();
        }
    });
}

// Utilidades de animación
function animateElement(element, animation, duration = 500) {
    if (!element) return;
    
    element.style.animation = `${animation} ${duration}ms ease-out forwards`;
    
    setTimeout(() => {
        element.style.animation = '';
    }, duration);
}

// Funciones de scroll suave
function smoothScrollTo(targetId) {
    const target = document.getElementById(targetId);
    if (target) {
        target.scrollIntoView({ 
            behavior: 'smooth',
            block: 'start'
        });
    }
}

// Utilidad para debouncing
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