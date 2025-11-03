// Gestión de Productos con Sistema de Compras

function loadProducts() {
    const productsGrid = document.getElementById('productsGrid');
    if (!productsGrid) return;
    
    productsGrid.innerHTML = '';
    
    storeData.products.filter(p => p.status === 'active').forEach(product => {
        const productCard = createProductCard(product);
        productsGrid.appendChild(productCard);
    });
    
    if (isAuthenticated && currentUser.role === 'admin') {
        loadProductsAdmin();
    }
}

function createProductCard(product) {
    const div = document.createElement('div');
    div.className = 'bg-white rounded-xl overflow-hidden shadow-md card-hover slide-in';
    
    const badgeClass = product.category === 'ÉLITE' ? 'from-purple-500 to-pink-600' : 'from-blue-500 to-purple-600';
    
    div.innerHTML = `
        <img src="${product.main_image}" alt="${product.name}" class="w-full h-48 object-cover">
        <div class="p-6">
            <div class="flex justify-between items-start mb-2">
                <h3 class="text-xl font-bold text-gray-800">${product.name}</h3>
                <span class="bg-gradient-to-r ${badgeClass} text-white text-sm font-bold px-3 py-1 rounded-full">${product.category}</span>
            </div>
            <p class="text-gray-600 mb-4 line-clamp-2">${product.description}</p>
            <div class="flex justify-between items-center">
                <span class="text-lg font-bold text-blue-600">${product.price.toLocaleString()} USDT</span>
                <button onclick="openProductModal(${product.id})" class="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg transition">Ver más</button>
            </div>
        </div>
    `;
    
    return div;
}

function loadProductsAdmin() {
    if (!isAuthenticated || currentUser.role !== 'admin') return;
    
    const container = document.getElementById('productsListAdmin');
    if (!container) return;
    
    container.innerHTML = '';
    
    const filteredProducts = getFilteredProducts();
    
    if (filteredProducts.length === 0) {
        container.innerHTML = '<p class="text-gray-500 text-center py-8">No hay productos</p>';
        return;
    }
    
    filteredProducts.forEach(product => {
        const div = document.createElement('div');
        div.className = 'border rounded-lg p-4 flex items-center justify-between bg-white hover:bg-gray-50 transition';
        
        div.innerHTML = `
            <div class="flex items-center space-x-4">
                <img src="${product.main_image}" alt="${product.name}" class="w-16 h-16 object-cover rounded-lg">
                <div>
                    <h5 class="font-medium text-gray-800">${product.name}</h5>
                    <p class="text-sm text-gray-600">${product.price.toLocaleString()} USDT - ${product.category}</p>
                    <span class="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${product.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}">
                        ${product.status === 'active' ? 'Activo' : 'Inactivo'}
                    </span>
                </div>
            </div>
            <div class="flex space-x-2">
                <button onclick="editProduct(${product.id})" class="bg-yellow-500 hover:bg-yellow-600 text-white p-2 rounded transition" title="Editar">
                    <i class="fas fa-edit text-sm"></i>
                </button>
                <button onclick="toggleProductStatusHandler(${product.id})" class="bg-blue-500 hover:bg-blue-600 text-white p-2 rounded transition" title="${product.status === 'active' ? 'Desactivar' : 'Activar'}">
                    <i class="fas fa-${product.status === 'active' ? 'eye-slash' : 'eye'} text-sm"></i>
                </button>
                <button onclick="deleteProductHandler(${product.id})" class="bg-red-500 hover:bg-red-600 text-white p-2 rounded transition" title="Eliminar">
                    <i class="fas fa-trash text-sm"></i>
                </button>
            </div>
        `;
        
        container.appendChild(div);
    });
}

function filterProducts() {
    loadProductsAdmin();
}

async function handleProductSubmit(e) {
    e.preventDefault();
    
    if (!isAuthenticated || currentUser.role !== 'admin') {
        showToast('No tienes permisos para realizar esta acción', 'error');
        return;
    }
    
    const submitBtn = e.target.querySelector('button[type="submit"]');
    const spinner = submitBtn.querySelector('.loading-spinner');
    const buttonText = document.getElementById('submitButtonText');
    
    spinner.classList.remove('hidden');
    buttonText.textContent = editingProductId ? 'Actualizando...' : 'Guardando...';
    submitBtn.disabled = true;
    
    try {
        const mainImageImg = document.getElementById('mainImagePreviewImg');
        const mainImageUrl = mainImageImg?.getAttribute('data-url') || '';
        
        if (!mainImageUrl) {
            showToast('Por favor selecciona una imagen principal', 'error');
            spinner.classList.add('hidden');
            buttonText.textContent = 'Guardar Producto';
            submitBtn.disabled = false;
            return;
        }
        
        const formData = {
            name: document.getElementById('productName').value,
            price: parseInt(document.getElementById('productPrice').value),
            category: document.getElementById('productCategory').value,
            status: document.getElementById('productStatus').value,
            description: document.getElementById('productDescription').value,
            features: Array.from(document.querySelectorAll('#featuresContainer input')).map(input => input.value).filter(f => f.trim()),
            mainImage: mainImageUrl,
            gallery: getGalleryImageUrls()
        };
        
        if (editingProductId) {
            await updateProduct(editingProductId, formData);
            showToast('Producto actualizado correctamente', 'success');
        } else {
            await addProduct(formData);
            showToast('Producto añadido correctamente', 'success');
        }
        
        closeFormModal();
        await initializeData();
        loadProducts();
        updateAdminStats();
        editingProductId = null;
        
    } catch (error) {
        console.error('Error al guardar producto:', error);
        showToast('Error al guardar producto', 'error');
    } finally {
        spinner.classList.add('hidden');
        buttonText.textContent = 'Guardar Producto';
        submitBtn.disabled = false;
    }
}

function editProduct(id) {
    const product = storeData.products.find(p => p.id === id);
    if (!product) return;
    
    editingProductId = id;
    
    // Fill form with product data
    document.getElementById('productName').value = product.name;
    document.getElementById('productPrice').value = product.price;
    document.getElementById('productCategory').value = product.category;
    document.getElementById('productStatus').value = product.status;
    document.getElementById('productDescription').value = product.description;
    
    // Show main image
    if (product.main_image) {
        showMainImagePreview(product.main_image);
    }
    
    // Fill features
    const featuresContainer = document.getElementById('featuresContainer');
    featuresContainer.innerHTML = '';
    if (product.features && product.features.length > 0) {
        product.features.forEach(feature => {
            addFeatureField(feature);
        });
    } else {
        addFeatureField();
    }
    
    // Show gallery images
    if (product.gallery && product.gallery.length > 0) {
        const galleryPreview = document.getElementById('galleryPreview');
        galleryPreview.classList.remove('hidden');
        galleryPreview.innerHTML = '';
        
        product.gallery.forEach((imageUrl, index) => {
            addGalleryPreview(imageUrl, index);
        });
    }
    
    document.getElementById('formModalTitle').textContent = 'Editar Producto';
    document.getElementById('productFormModal').classList.add('active');
}

async function toggleProductStatusHandler(id) {
    try {
        await toggleProductStatus(id);
        await initializeData();
        loadProducts();
        updateAdminStats();
        
        const product = storeData.products.find(p => p.id === id);
        showToast(`Producto ${product.status === 'active' ? 'activado' : 'desactivado'}`, 'success');
    } catch (error) {
        showToast('Error al cambiar estado', 'error');
    }
}

async function deleteProductHandler(id) {
    const product = storeData.products.find(p => p.id === id);
    if (!product) return;
    
    showConfirmation(
        'Eliminar Producto',
        `¿Estás seguro de que deseas eliminar "${product.name}"? Esta acción no se puede deshacer.`,
        async () => {
            try {
                await deleteProduct(id);
                await initializeData();
                loadProducts();
                updateAdminStats();
                showToast('Producto eliminado correctamente', 'success');
            } catch (error) {
                showToast('Error al eliminar producto', 'error');
            }
        }
    );
}

function openAddProductModal() {
    editingProductId = null;
    document.getElementById('productForm').reset();
    clearImagePreviews();
    
    // Add initial feature field
    const featuresContainer = document.getElementById('featuresContainer');
    featuresContainer.innerHTML = '';
    addFeatureField();
    
    document.getElementById('formModalTitle').textContent = 'Añadir Producto';
    document.getElementById('productFormModal').classList.add('active');
}

function openProductModal(id) {
    const product = storeData.products.find(p => p.id === id);
    if (!product) return;
    
    // Fill modal with product data
    document.getElementById('modalTitle').textContent = product.name;
    document.getElementById('modalProductName').textContent = product.name;
    document.getElementById('modalPrice').textContent = `${product.price.toLocaleString()} USDT`;
    document.getElementById('modalDescription').textContent = product.description;
    document.getElementById('modalMainImage').src = product.main_image;
    
    // Set category badge
    const badge = document.getElementById('modalBadge');
    const badgeClass = product.category === 'ÉLITE' ? 'from-purple-500 to-pink-600' : 'from-blue-500 to-purple-600';
    badge.className = `bg-gradient-to-r ${badgeClass} text-white text-sm font-bold px-3 py-1 rounded-full inline-block mt-2`;
    badge.textContent = product.category;
    
    // Fill features list
    const featuresList = document.getElementById('modalFeatures');
    featuresList.innerHTML = '';
    if (product.features && product.features.length > 0) {
        product.features.forEach(feature => {
            const li = document.createElement('li');
            li.className = 'flex items-center';
            li.innerHTML = `<i class="fas fa-check text-green-500 mr-2"></i>${feature}`;
            featuresList.appendChild(li);
        });
    }
    
    // Fill thumbnails
    const thumbnails = document.getElementById('modalThumbnails');
    thumbnails.innerHTML = '';
    
    // Add main image as first thumbnail
    const mainThumb = createThumbnail(product.main_image, 0, true);
    thumbnails.appendChild(mainThumb);
    
    // Add gallery images
    if (product.gallery && product.gallery.length > 0) {
        product.gallery.forEach((img, index) => {
            const thumb = createThumbnail(img, index + 1);
            thumbnails.appendChild(thumb);
        });
    }
    
    // Setup buy button
    const buyButton = document.getElementById('modalBuyButton');
    if (buyButton) {
        buyButton.onclick = () => handlePurchase(product);
    }
    
    document.getElementById('productModal').classList.add('active');
}

function createThumbnail(src, index, isMain = false) {
    const div = document.createElement('div');
    div.className = `cursor-pointer rounded-lg overflow-hidden ${isMain ? 'ring-2 ring-blue-500' : 'hover:opacity-75 transition'}`;
    div.innerHTML = `<img src="${src}" alt="Thumbnail ${index}" class="w-full h-16 object-cover">`;
    
    div.addEventListener('click', () => {
        document.getElementById('modalMainImage').src = src;
        
        // Update active thumbnail
        const thumbnails = document.querySelectorAll('#modalThumbnails > div');
        thumbnails.forEach(thumb => {
            thumb.classList.remove('ring-2', 'ring-blue-500');
            thumb.classList.add('hover:opacity-75', 'transition');
        });
        
        div.classList.add('ring-2', 'ring-blue-500');
        div.classList.remove('hover:opacity-75', 'transition');
    });
    
    return div;
}

// Sistema de compras
async function handlePurchase(product) {
    try {
        // Generar serial de compra
        const serial = generatePurchaseSerial();
        
        // Registrar compra en Supabase
        await registerPurchase({
            serial: serial,
            productType: 'product',
            productId: product.id,
            productName: product.name,
            price: product.price
        });
        
        // Preparar mensaje para WhatsApp
        const message = `🛒 *Nueva Solicitud de Compra*\n\n` +
                       `📦 *Producto:* ${product.name}\n` +
                       `💰 *Precio:* ${product.price.toLocaleString()} USDT\n` +
                       `🔖 *Serial de Compra:* ${serial}\n` +
                       `📋 *Categoría:* ${product.category}\n\n` +
                       `Por favor, confirma tu compra con este serial.`;
        
        // Abrir WhatsApp
        const whatsappUrl = `https://wa.me/${storeData.settings.whatsappNumber.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(message)}`;
        
        // Mostrar confirmación
        showToast(`Serial de compra: ${serial}`, 'success', 8000);
        
        // Abrir WhatsApp en nueva pestaña
        window.open(whatsappUrl, '_blank');
        
        // Cerrar modal
        closeModal();
        
    } catch (error) {
        console.error('Error al procesar compra:', error);
        showToast('Error al procesar la compra', 'error');
    }
}