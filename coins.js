// Gestión de Packs de Coins

function loadCoins() {
    const coinsGrid = document.getElementById('coinsGrid');
    if (!coinsGrid) return;
    
    coinsGrid.innerHTML = '';
    
    const activeCoins = storeData.coins.filter(c => c.status === 'active');
    
    if (activeCoins.length === 0) {
        coinsGrid.innerHTML = '<p class="text-gray-500 text-center py-8 col-span-full">No hay packs de coins disponibles</p>';
        return;
    }
    
    activeCoins.forEach(coinPack => {
        const coinCard = createCoinCard(coinPack);
        coinsGrid.appendChild(coinCard);
    });
    
    if (isAuthenticated && currentUser.role === 'admin') {
        loadCoinsAdmin();
    }
}

function createCoinCard(coinPack) {
    const div = document.createElement('div');
    div.className = 'bg-white rounded-xl overflow-hidden shadow-md card-hover slide-in';
    
    const bonusText = coinPack.bonus > 0 ? `<span class="text-green-600 text-sm font-semibold">+${coinPack.bonus}% Bonus</span>` : '';
    
    div.innerHTML = `
        <div class="relative">
            <img src="${coinPack.image || 'https://via.placeholder.com/400x300?text=Coins'}" alt="${coinPack.name}" class="w-full h-48 object-cover">
            ${coinPack.bonus > 0 ? '<div class="absolute top-2 right-2 bg-green-500 text-white text-xs font-bold px-3 py-1 rounded-full">¡BONUS!</div>' : ''}
        </div>
        <div class="p-6">
            <div class="flex justify-between items-start mb-2">
                <h3 class="text-xl font-bold text-gray-800">${coinPack.name}</h3>
                <span class="bg-gradient-to-r from-yellow-500 to-orange-600 text-white text-sm font-bold px-3 py-1 rounded-full">
                    <i class="fas fa-coins mr-1"></i>${coinPack.amount.toLocaleString()}
                </span>
            </div>
            <p class="text-gray-600 mb-4 line-clamp-2">${coinPack.description}</p>
            <div class="flex justify-between items-center">
                <div>
                    <span class="text-lg font-bold text-blue-600">${coinPack.price.toLocaleString()} USDT</span>
                    ${bonusText}
                </div>
                <button onclick="handleCoinPurchase(${coinPack.id})" class="bg-gradient-to-r from-yellow-500 to-orange-600 hover:from-yellow-600 hover:to-orange-700 text-white px-4 py-2 rounded-lg transition">
                    <i class="fas fa-shopping-cart mr-1"></i> Comprar
                </button>
            </div>
        </div>
    `;
    
    return div;
}

function loadCoinsAdmin() {
    if (!isAuthenticated || currentUser.role !== 'admin') return;
    
    const container = document.getElementById('coinsListAdmin');
    if (!container) return;
    
    container.innerHTML = '';
    
    const filteredCoins = getFilteredCoins();
    
    if (filteredCoins.length === 0) {
        container.innerHTML = '<p class="text-gray-500 text-center py-8">No hay packs de coins</p>';
        return;
    }
    
    filteredCoins.forEach(coinPack => {
        const div = document.createElement('div');
        div.className = 'border rounded-lg p-4 flex items-center justify-between bg-white hover:bg-gray-50 transition';
        
        div.innerHTML = `
            <div class="flex items-center space-x-4">
                <img src="${coinPack.image || 'https://via.placeholder.com/100?text=Coins'}" alt="${coinPack.name}" class="w-16 h-16 object-cover rounded-lg">
                <div>
                    <h5 class="font-medium text-gray-800">${coinPack.name}</h5>
                    <p class="text-sm text-gray-600">${coinPack.price.toLocaleString()} USDT - ${coinPack.amount.toLocaleString()} Coins</p>
                    <div class="flex items-center gap-2">
                        <span class="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${coinPack.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}">
                            ${coinPack.status === 'active' ? 'Activo' : 'Inactivo'}
                        </span>
                        ${coinPack.bonus > 0 ? `<span class="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">+${coinPack.bonus}% Bonus</span>` : ''}
                    </div>
                </div>
            </div>
            <div class="flex space-x-2">
                <button onclick="editCoinPack(${coinPack.id})" class="bg-yellow-500 hover:bg-yellow-600 text-white p-2 rounded transition" title="Editar">
                    <i class="fas fa-edit text-sm"></i>
                </button>
                <button onclick="toggleCoinPackStatusHandler(${coinPack.id})" class="bg-blue-500 hover:bg-blue-600 text-white p-2 rounded transition" title="${coinPack.status === 'active' ? 'Desactivar' : 'Activar'}">
                    <i class="fas fa-${coinPack.status === 'active' ? 'eye-slash' : 'eye'} text-sm"></i>
                </button>
                <button onclick="deleteCoinPackHandler(${coinPack.id})" class="bg-red-500 hover:bg-red-600 text-white p-2 rounded transition" title="Eliminar">
                    <i class="fas fa-trash text-sm"></i>
                </button>
            </div>
        `;
        
        container.appendChild(div);
    });
}

function filterCoins() {
    loadCoinsAdmin();
}

async function handleCoinPackSubmit(e) {
    e.preventDefault();
    
    if (!isAuthenticated || currentUser.role !== 'admin') {
        showToast('No tienes permisos para realizar esta acción', 'error');
        return;
    }
    
    const submitBtn = e.target.querySelector('button[type="submit"]');
    const spinner = submitBtn.querySelector('.loading-spinner');
    const buttonText = submitBtn.querySelector('span:last-child');
    
    spinner.classList.remove('hidden');
    buttonText.textContent = editingCoinPackId ? 'Actualizando...' : 'Guardando...';
    submitBtn.disabled = true;
    
    try {
        const coinImageImg = document.getElementById('coinImagePreviewImg');
        const coinImageUrl = coinImageImg?.getAttribute('data-url') || '';
        
        const formData = {
            name: document.getElementById('coinPackName').value,
            amount: parseInt(document.getElementById('coinAmount').value),
            price: parseInt(document.getElementById('coinPrice').value),
            bonus: parseInt(document.getElementById('coinBonus').value) || 0,
            status: document.getElementById('coinStatus').value,
            description: document.getElementById('coinDescription').value,
            image: coinImageUrl
        };
        
        if (editingCoinPackId) {
            await updateCoinPack(editingCoinPackId, formData);
            showToast('Pack de coins actualizado correctamente', 'success');
        } else {
            await addCoinPack(formData);
            showToast('Pack de coins añadido correctamente', 'success');
        }
        
        closeCoinFormModal();
        await initializeData();
        loadCoins();
        updateAdminStats();
        editingCoinPackId = null;
        
    } catch (error) {
        console.error('Error al guardar pack de coins:', error);
        showToast('Error al guardar pack de coins', 'error');
    } finally {
        spinner.classList.add('hidden');
        buttonText.textContent = editingCoinPackId ? 'Actualizar' : 'Guardar';
        submitBtn.disabled = false;
    }
}

function openAddCoinPackModal() {
    editingCoinPackId = null;
    document.getElementById('coinPackForm').reset();
    clearImagePreviews();
    
    document.getElementById('coinFormModalTitle').textContent = 'Añadir Pack de Coins';
    document.getElementById('coinPackFormModal').classList.add('active');
}

function editCoinPack(id) {
    const coinPack = storeData.coins.find(c => c.id === id);
    if (!coinPack) return;
    
    editingCoinPackId = id;
    
    // Fill form with coin pack data
    document.getElementById('coinPackName').value = coinPack.name;
    document.getElementById('coinAmount').value = coinPack.amount;
    document.getElementById('coinPrice').value = coinPack.price;
    document.getElementById('coinBonus').value = coinPack.bonus || 0;
    document.getElementById('coinStatus').value = coinPack.status;
    document.getElementById('coinDescription').value = coinPack.description;
    
    // Show image if exists
    if (coinPack.image) {
        showCoinImagePreview(coinPack.image);
    }
    
    document.getElementById('coinFormModalTitle').textContent = 'Editar Pack de Coins';
    document.getElementById('coinPackFormModal').classList.add('active');
}

async function toggleCoinPackStatusHandler(id) {
    try {
        const coinPack = storeData.coins.find(c => c.id === id);
        if (!coinPack) return;
        
        const newStatus = coinPack.status === 'active' ? 'inactive' : 'active';
        await updateCoinPack(id, { ...coinPack, status: newStatus });
        
        await initializeData();
        loadCoins();
        updateAdminStats();
        
        showToast(`Pack de coins ${newStatus === 'active' ? 'activado' : 'desactivado'}`, 'success');
    } catch (error) {
        showToast('Error al cambiar estado', 'error');
    }
}

async function deleteCoinPackHandler(id) {
    const coinPack = storeData.coins.find(c => c.id === id);
    if (!coinPack) return;
    
    showConfirmation(
        'Eliminar Pack de Coins',
        `¿Estás seguro de que deseas eliminar "${coinPack.name}"? Esta acción no se puede deshacer.`,
        async () => {
            try {
                await deleteCoinPack(id);
                await initializeData();
                loadCoins();
                updateAdminStats();
                showToast('Pack de coins eliminado correctamente', 'success');
            } catch (error) {
                showToast('Error al eliminar pack de coins', 'error');
            }
        }
    );
}

function closeCoinFormModal() {
    const modal = document.getElementById('coinPackFormModal');
    if (modal) {
        modal.classList.remove('active');
        document.getElementById('coinPackForm').reset();
        clearImagePreviews();
        editingCoinPackId = null;
    }
}

// Sistema de compra de coins
async function handleCoinPurchase(id) {
    const coinPack = storeData.coins.find(c => c.id === id);
    if (!coinPack) return;
    
    try {
        // Generar serial de compra
        const serial = generatePurchaseSerial();
        
        // Calcular cantidad total con bonus
        const totalCoins = coinPack.amount + (coinPack.amount * (coinPack.bonus / 100));
        
        // Registrar compra en Supabase
        await registerPurchase({
            serial: serial,
            productType: 'coins',
            productId: coinPack.id,
            productName: coinPack.name,
            price: coinPack.price
        });
        
        // Preparar mensaje para WhatsApp
        const message = `🪙 *Nueva Solicitud de Compra de Coins*\n\n` +
                       `💰 *Pack:* ${coinPack.name}\n` +
                       `🎁 *Cantidad:* ${coinPack.amount.toLocaleString()} Coins${coinPack.bonus > 0 ? ` (+${coinPack.bonus}% = ${totalCoins.toLocaleString()} Total)` : ''}\n` +
                       `💵 *Precio:* ${coinPack.price.toLocaleString()} USDT\n` +
                       `🔖 *Serial de Compra:* ${serial}\n\n` +
                       `Por favor, confirma tu compra con este serial.`;
        
        // Abrir WhatsApp
        const whatsappUrl = `https://wa.me/${storeData.settings.whatsappNumber.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(message)}`;
        
        // Mostrar confirmación
        showToast(`Serial de compra: ${serial}`, 'success', 8000);
        
        // Abrir WhatsApp en nueva pestaña
        window.open(whatsappUrl, '_blank');
        
    } catch (error) {
        console.error('Error al procesar compra de coins:', error);
        showToast('Error al procesar la compra', 'error');
    }
}