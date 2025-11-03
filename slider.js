// Gestión del Slider - Accesible para editores y admins

function loadSlider() {
    const container = document.getElementById('sliderContainer');
    const dots = document.getElementById('sliderDots');
    
    if (!container || !dots) return;
    
    container.innerHTML = '';
    dots.innerHTML = '';
    
    const activeImages = storeData.sliderImages.filter(img => img.active);
    
    if (activeImages.length === 0) {
        container.innerHTML = '<div class="flex items-center justify-center h-full bg-gray-200 text-gray-500">No hay imágenes en el slider</div>';
        return;
    }
    
    activeImages.forEach((image, index) => {
        // Create slide
        const slide = document.createElement('div');
        slide.className = `slide ${index === 0 ? 'active' : ''}`;
        slide.innerHTML = `<img src="${image.url}" alt="${image.title}" class="w-full h-full object-cover">`;
        container.appendChild(slide);
        
        // Create dot
        const dot = document.createElement('button');
        dot.className = `slider-dot w-3 h-3 rounded-full transition ${index === 0 ? 'bg-white' : 'bg-white/80 hover:bg-white'}`;
        dot.setAttribute('data-index', index);
        dot.setAttribute('aria-label', `Ir a la imagen ${index + 1}`);
        dot.addEventListener('click', () => goToSlide(index));
        dots.appendChild(dot);
    });
    
    // Reset current slide
    currentSlide = 0;
    
    if (isAuthenticated) {
        loadSliderAdmin();
    }
}

function loadSliderAdmin() {
    if (!isAuthenticated) return;
    
    const container = document.getElementById('sliderImagesAdmin');
    if (!container) return;
    
    container.innerHTML = '';
    
    if (storeData.sliderImages.length === 0) {
        container.innerHTML = '<p class="text-gray-500 text-center py-8">No hay imágenes en el slider</p>';
        return;
    }
    
    storeData.sliderImages.forEach(image => {
        const div = document.createElement('div');
        div.className = 'border rounded-lg p-4 bg-white';
        
        // Solo admins pueden desactivar/eliminar
        const adminControls = currentUser.role === 'admin' ? `
            <button onclick="toggleSliderImageStatusHandler(${image.id})" class="bg-blue-500 hover:bg-blue-600 text-white p-2 rounded transition" title="${image.active ? 'Desactivar' : 'Activar'}">
                <i class="fas fa-${image.active ? 'eye-slash' : 'eye'} text-sm"></i>
            </button>
            <button onclick="deleteSliderImageHandler(${image.id})" class="bg-red-500 hover:bg-red-600 text-white p-2 rounded transition" title="Eliminar">
                <i class="fas fa-trash text-sm"></i>
            </button>
        ` : '';
        
        div.innerHTML = `
            <div class="flex items-center space-x-4">
                <img src="${image.url}" alt="${image.title}" class="w-20 h-12 object-cover rounded">
                <div class="flex-1">
                    <h5 class="font-medium text-gray-800">${image.title || 'Sin título'}</h5>
                    <span class="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${image.active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}">
                        ${image.active ? 'Activo' : 'Inactivo'}
                    </span>
                </div>
                <div class="flex space-x-2">
                    ${adminControls}
                </div>
            </div>
        `;
        
        container.appendChild(div);
    });
}

async function handleSliderImageSubmit(e) {
    e.preventDefault();
    
    if (!isAuthenticated) {
        showToast('No tienes permisos para realizar esta acción', 'error');
        return;
    }
    
    const submitBtn = e.target.querySelector('button[type="submit"]');
    const spinner = submitBtn.querySelector('.loading-spinner');
    
    spinner.classList.remove('hidden');
    submitBtn.disabled = true;
    
    try {
        const title = document.getElementById('sliderImageTitle').value;
        const imageElement = document.getElementById('sliderImagePreviewImg');
        const imageUrl = imageElement?.getAttribute('data-url') || '';
        
        if (!imageUrl) {
            showToast('Por favor selecciona una imagen', 'error');
            spinner.classList.add('hidden');
            submitBtn.disabled = false;
            return;
        }
        
        await addSliderImage({
            url: imageUrl,
            title: title.trim() || 'Sin título'
        });
        
        closeSliderModal();
        await initializeData();
        loadSlider();
        updateAdminStats();
        
        spinner.classList.add('hidden');
        submitBtn.disabled = false;
        
        showToast('Imagen añadida al slider correctamente', 'success');
    } catch (error) {
        console.error('Error al añadir imagen:', error);
        showToast('Error al añadir imagen', 'error');
        spinner.classList.add('hidden');
        submitBtn.disabled = false;
    }
}

async function toggleSliderImageStatusHandler(id) {
    if (currentUser.role !== 'admin') {
        showToast('Solo los administradores pueden cambiar el estado', 'error');
        return;
    }
    
    try {
        await toggleSliderImageStatus(id);
        await initializeData();
        loadSlider();
        updateAdminStats();
        
        const image = storeData.sliderImages.find(img => img.id === id);
        showToast(`Imagen ${image.active ? 'activada' : 'desactivada'}`, 'success');
    } catch (error) {
        showToast('Error al cambiar estado', 'error');
    }
}

async function deleteSliderImageHandler(id) {
    if (currentUser.role !== 'admin') {
        showToast('Solo los administradores pueden eliminar imágenes', 'error');
        return;
    }
    
    const image = storeData.sliderImages.find(img => img.id === id);
    if (!image) return;
    
    showConfirmation(
        'Eliminar Imagen',
        '¿Estás seguro de que deseas eliminar esta imagen del slider?',
        async () => {
            try {
                await deleteSliderImage(id);
                await initializeData();
                loadSlider();
                updateAdminStats();
                showToast('Imagen eliminada correctamente', 'success');
            } catch (error) {
                showToast('Error al eliminar imagen', 'error');
            }
        }
    );
}

function openSliderImageModal() {
    if (!isAuthenticated) {
        showToast('Debes iniciar sesión primero', 'error');
        openLoginModal();
        return;
    }
    
    document.getElementById('sliderImageForm').reset();
    clearSliderImagePreview();
    document.getElementById('sliderImageModal').classList.add('active');
}

// Slider navigation functions
function initializeSlider() {
    const activeImages = storeData.sliderImages.filter(img => img.active);
    if (activeImages.length > 0) {
        showSlide(0);
        // Auto-slide every 5 seconds
        if (activeImages.length > 1) {
            startAutoSlide();
        }
    }
}

function showSlide(index) {
    const slides = document.querySelectorAll('.slide');
    const dots = document.querySelectorAll('.slider-dot');
    const activeImages = storeData.sliderImages.filter(img => img.active);
    
    if (activeImages.length === 0) return;
    
    // Wrap around if index is out of bounds
    if (index >= activeImages.length) index = 0;
    if (index < 0) index = activeImages.length - 1;
    
    currentSlide = index;
    
    // Update slides
    slides.forEach((slide, i) => {
        slide.classList.toggle('active', i === index);
    });
    
    // Update dots
    dots.forEach((dot, i) => {
        if (i === index) {
            dot.classList.remove('bg-white/80');
            dot.classList.add('bg-white');
        } else {
            dot.classList.remove('bg-white');
            dot.classList.add('bg-white/80');
        }
    });
}

function nextSlide() {
    const activeImages = storeData.sliderImages.filter(img => img.active);
    if (activeImages.length <= 1) return;
    
    showSlide(currentSlide + 1);
}

function prevSlide() {
    const activeImages = storeData.sliderImages.filter(img => img.active);
    if (activeImages.length <= 1) return;
    
    showSlide(currentSlide - 1);
}

function goToSlide(index) {
    showSlide(index);
}

// Setup slider controls
function setupSliderControls() {
    const nextBtn = document.getElementById('nextBtn');
    const prevBtn = document.getElementById('prevBtn');
    
    if (nextBtn) nextBtn.addEventListener('click', nextSlide);
    if (prevBtn) prevBtn.addEventListener('click', prevSlide);
    
    // Keyboard navigation for slider
    document.addEventListener('keydown', (e) => {
        if (document.activeElement.closest('.modal')) return;
        
        if (e.key === 'ArrowRight') {
            nextSlide();
        } else if (e.key === 'ArrowLeft') {
            prevSlide();
        }
    });
}

// Auto-slide functionality
let autoSlideInterval = null;

function startAutoSlide() {
    const activeImages = storeData.sliderImages.filter(img => img.active);
    if (activeImages.length > 1) {
        stopAutoSlide(); // Clear any existing interval
        autoSlideInterval = setInterval(nextSlide, 5000);
    }
}

function stopAutoSlide() {
    if (autoSlideInterval) {
        clearInterval(autoSlideInterval);
        autoSlideInterval = null;
    }
}

// Pause auto-slide on hover
function setupSliderInteraction() {
    const sliderContainer = document.querySelector('.slider-container');
    
    if (sliderContainer) {
        sliderContainer.addEventListener('mouseenter', stopAutoSlide);
        sliderContainer.addEventListener('mouseleave', startAutoSlide);
    }
}