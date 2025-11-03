// Gestión de Subida de Archivos con ImgBB

const IMGBB_API_KEY = '81a2fff719e38c03f1a619ba1f4d0dbf';

// Subir imagen a ImgBB
async function uploadToImgBB(file) {
    try {
        // Convertir archivo a base64
        const reader = new FileReader();
        
        return new Promise((resolve, reject) => {
            reader.onload = async function(e) {
                try {
                    // Extraer solo la parte base64 (sin el prefijo data:image/...)
                    const base64String = e.target.result.split(',')[1];
                    
                    // Crear FormData
                    const formData = new FormData();
                    formData.append('image', base64String);
                    
                    // Subir a ImgBB
                    const response = await fetch(`https://api.imgbb.com/1/upload?key=${IMGBB_API_KEY}`, {
                        method: 'POST',
                        body: formData
                    });
                    
                    const result = await response.json();
                    
                    if (result.success && result.data && result.data.url) {
                        resolve(result.data.url);
                    } else {
                        console.error('Respuesta de ImgBB:', result);
                        reject(new Error(result.error?.message || 'Error al subir imagen a ImgBB'));
                    }
                } catch (error) {
                    console.error('Error al procesar respuesta de ImgBB:', error);
                    reject(error);
                }
            };
            
            reader.onerror = function() {
                reject(new Error('Error al leer el archivo'));
            };
            
            reader.readAsDataURL(file);
        });
        
    } catch (error) {
        console.error('Error en uploadToImgBB:', error);
        throw error;
    }
}

function setupFileUploads() {
    // Main image upload
    const mainImageUpload = document.getElementById('mainImageUpload');
    const mainImageInput = document.getElementById('mainImageInput');
    
    if (mainImageUpload && mainImageInput) {
        mainImageUpload.addEventListener('click', () => mainImageInput.click());
        mainImageUpload.addEventListener('dragover', handleDragOver);
        mainImageUpload.addEventListener('drop', (e) => handleImageDrop(e, 'main'));
        mainImageInput.addEventListener('change', (e) => handleMainImageSelect(e));
    }

    // Gallery upload
    const galleryUpload = document.getElementById('galleryUpload');
    const galleryInput = document.getElementById('galleryInput');
    
    if (galleryUpload && galleryInput) {
        galleryUpload.addEventListener('click', () => galleryInput.click());
        galleryUpload.addEventListener('dragover', handleDragOver);
        galleryUpload.addEventListener('drop', (e) => handleImageDrop(e, 'gallery'));
        galleryInput.addEventListener('change', handleGalleryImageSelect);
    }

    // Slider image upload
    const sliderImageUpload = document.getElementById('sliderImageUpload');
    const sliderImageInput = document.getElementById('sliderImageInput');
    
    if (sliderImageUpload && sliderImageInput) {
        sliderImageUpload.addEventListener('click', () => sliderImageInput.click());
        sliderImageUpload.addEventListener('dragover', handleDragOver);
        sliderImageUpload.addEventListener('drop', (e) => handleImageDrop(e, 'slider'));
        sliderImageInput.addEventListener('change', handleSliderImageSelect);
    }
    
    // Coin pack image upload
    const coinImageUpload = document.getElementById('coinImageUpload');
    const coinImageInput = document.getElementById('coinImageInput');
    
    if (coinImageUpload && coinImageInput) {
        coinImageUpload.addEventListener('click', () => coinImageInput.click());
        coinImageUpload.addEventListener('dragover', handleDragOver);
        coinImageUpload.addEventListener('drop', (e) => handleImageDrop(e, 'coin'));
        coinImageInput.addEventListener('change', handleCoinImageSelect);
    }
}

function handleDragOver(e) {
    e.preventDefault();
    e.currentTarget.classList.add('drag-over');
}

function handleDragLeave(e) {
    e.preventDefault();
    e.currentTarget.classList.remove('drag-over');
}

function handleImageDrop(e, type) {
    e.preventDefault();
    e.currentTarget.classList.remove('drag-over');
    
    const files = e.dataTransfer.files;
    if (files.length > 0) {
        if (type === 'main' || type === 'slider' || type === 'coin') {
            processImageFile(files[0], type);
        } else if (type === 'gallery') {
            processMultipleImages(files);
        }
    }
}

async function handleMainImageSelect(e) {
    const file = e.target.files[0];
    if (file) await processImageFile(file, 'main');
}

async function handleGalleryImageSelect(e) {
    const files = e.target.files;
    if (files.length > 0) await processMultipleImages(files);
}

async function handleSliderImageSelect(e) {
    const file = e.target.files[0];
    if (file) await processImageFile(file, 'slider');
}

async function handleCoinImageSelect(e) {
    const file = e.target.files[0];
    if (file) await processImageFile(file, 'coin');
}

async function processImageFile(file, type) {
    // Validar tipo de archivo
    if (!file.type.startsWith('image/')) {
        showToast('Por favor selecciona un archivo de imagen válido', 'error');
        return;
    }

    // Validar tamaño (máximo 32MB para ImgBB free tier)
    if (file.size > 32 * 1024 * 1024) {
        showToast('El archivo es muy grande. Máximo 32MB', 'error');
        return;
    }

    try {
        showToast('Subiendo imagen...', 'info', 3000);
        
        // Subir a ImgBB
        const imageUrl = await uploadToImgBB(file);
        
        if (!imageUrl) {
            throw new Error('No se recibió URL de la imagen');
        }
        
        if (type === 'main') {
            showMainImagePreview(imageUrl);
        } else if (type === 'slider') {
            showSliderImagePreview(imageUrl);
        } else if (type === 'coin') {
            showCoinImagePreview(imageUrl);
        }
        
        showToast('Imagen subida correctamente', 'success');
    } catch (error) {
        console.error('Error al procesar imagen:', error);
        showToast(`Error al subir la imagen: ${error.message}`, 'error');
    }
}

async function processMultipleImages(files) {
    const galleryPreview = document.getElementById('galleryPreview');
    if (!galleryPreview) return;
    
    galleryPreview.classList.remove('hidden');
    
    for (const file of Array.from(files)) {
        if (file.type.startsWith('image/') && file.size <= 10 * 1024 * 1024) {
            try {
                showToast(`Subiendo ${file.name}...`, 'info', 2000);
                const imageUrl = await uploadToImgBB(file);
                addGalleryPreview(imageUrl, Date.now() + Math.random());
            } catch (error) {
                showToast(`Error al procesar ${file.name}`, 'error');
            }
        } else {
            if (!file.type.startsWith('image/')) {
                showToast(`${file.name} no es una imagen válida`, 'error');
            } else if (file.size > 10 * 1024 * 1024) {
                showToast(`${file.name} es muy grande (máximo 10MB)`, 'error');
            }
        }
    }
    
    showToast('Imágenes subidas correctamente', 'success');
}

function showMainImagePreview(imageUrl) {
    const preview = document.getElementById('mainImagePreview');
    const img = document.getElementById('mainImagePreviewImg');
    
    if (preview && img) {
        img.src = imageUrl;
        img.setAttribute('data-url', imageUrl);
        preview.classList.remove('hidden');
    }
}

function showSliderImagePreview(imageUrl) {
    const preview = document.getElementById('sliderImagePreview');
    const img = document.getElementById('sliderImagePreviewImg');
    
    if (preview && img) {
        img.src = imageUrl;
        img.setAttribute('data-url', imageUrl);
        preview.classList.remove('hidden');
    }
}

function showCoinImagePreview(imageUrl) {
    const preview = document.getElementById('coinImagePreview');
    const img = document.getElementById('coinImagePreviewImg');
    
    if (preview && img) {
        img.src = imageUrl;
        img.setAttribute('data-url', imageUrl);
        preview.classList.remove('hidden');
    }
}

function addGalleryPreview(imageUrl, index) {
    const galleryPreview = document.getElementById('galleryPreview');
    if (!galleryPreview) return;
    
    const div = document.createElement('div');
    div.className = 'relative group';
    div.setAttribute('data-index', index);
    div.setAttribute('data-url', imageUrl);
    div.innerHTML = `
        <img src="${imageUrl}" class="w-full h-24 object-cover rounded-lg">
        <button type="button" onclick="removeGalleryImage(this)" class="absolute top-1 right-1 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center opacity-0 group-hover:opacity-100 transition">
            <i class="fas fa-times text-xs"></i>
        </button>
    `;
    
    galleryPreview.appendChild(div);
}

function removeMainImage() {
    const preview = document.getElementById('mainImagePreview');
    const input = document.getElementById('mainImageInput');
    const img = document.getElementById('mainImagePreviewImg');
    
    if (preview) preview.classList.add('hidden');
    if (input) input.value = '';
    if (img) {
        img.src = '';
        img.removeAttribute('data-url');
    }
}

function removeSliderImage() {
    const preview = document.getElementById('sliderImagePreview');
    const input = document.getElementById('sliderImageInput');
    const img = document.getElementById('sliderImagePreviewImg');
    
    if (preview) preview.classList.add('hidden');
    if (input) input.value = '';
    if (img) {
        img.src = '';
        img.removeAttribute('data-url');
    }
}

function removeCoinImage() {
    const preview = document.getElementById('coinImagePreview');
    const input = document.getElementById('coinImageInput');
    const img = document.getElementById('coinImagePreviewImg');
    
    if (preview) preview.classList.add('hidden');
    if (input) input.value = '';
    if (img) {
        img.src = '';
        img.removeAttribute('data-url');
    }
}

function removeGalleryImage(button) {
    const galleryItem = button.closest('[data-index]');
    const galleryPreview = document.getElementById('galleryPreview');
    
    if (galleryItem) {
        galleryItem.remove();
    }
    
    // Hide gallery preview if no images left
    if (galleryPreview && galleryPreview.children.length === 0) {
        galleryPreview.classList.add('hidden');
    }
}

// Obtener URLs de las imágenes en galería
function getGalleryImageUrls() {
    const galleryPreview = document.getElementById('galleryPreview');
    if (!galleryPreview) return [];
    
    const imageElements = galleryPreview.querySelectorAll('[data-url]');
    return Array.from(imageElements).map(elem => elem.getAttribute('data-url'));
}

// Setup drag and drop visual feedback
function setupDragDropFeedback() {
    const uploadAreas = [
        'mainImageUpload',
        'galleryUpload', 
        'sliderImageUpload',
        'coinImageUpload'
    ];
    
    uploadAreas.forEach(id => {
        const element = document.getElementById(id);
        if (element) {
            element.addEventListener('dragenter', handleDragEnter);
            element.addEventListener('dragleave', handleDragLeave);
            element.addEventListener('drop', handleDragLeave);
        }
    });
}

function handleDragEnter(e) {
    e.preventDefault();
    e.currentTarget.classList.add('drag-over');
}

// Initialize file upload system
function initializeFileUploads() {
    setupFileUploads();
    setupDragDropFeedback();
}