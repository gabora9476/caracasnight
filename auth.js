// Sistema de Autenticación

function handleLogin(e) {
    e.preventDefault();
    
    const username = document.getElementById('loginUsername').value;
    const password = document.getElementById('loginPassword').value;
    
    // Demo credentials
    if (username === 'admin' && password === 'admin123') {
        isAuthenticated = true;
        currentUser = { username: 'admin', role: 'admin' };
        
        closeLoginModal();
        showAdminButtons();
        showToast('¡Bienvenido Administrator!', 'success');
        updateAdminStats();
    } else {
        showToast('Credenciales incorrectas', 'error');
    }
}

function logout() {
    isAuthenticated = false;
    currentUser = null;
    hideAdminButtons();
    closeAdminPanel();
    showToast('Sesión cerrada correctamente', 'success');
}

function showAdminButtons() {
    const elements = {
        hide: ['loginBtn', 'mobileLoginBtn'],
        show: ['adminBtn', 'logoutBtn', 'mobileAdminBtn', 'mobileLogoutBtn']
    };
    
    elements.hide.forEach(id => {
        const elem = document.getElementById(id);
        if (elem) elem.classList.add('hidden');
    });
    
    elements.show.forEach(id => {
        const elem = document.getElementById(id);
        if (elem) elem.classList.remove('hidden');
    });
}

function hideAdminButtons() {
    const elements = {
        show: ['loginBtn', 'mobileLoginBtn'],
        hide: ['adminBtn', 'logoutBtn', 'mobileAdminBtn', 'mobileLogoutBtn']
    };
    
    elements.show.forEach(id => {
        const elem = document.getElementById(id);
        if (elem) elem.classList.remove('hidden');
    });
    
    elements.hide.forEach(id => {
        const elem = document.getElementById(id);
        if (elem) elem.classList.add('hidden');
    });
}

// Gestión de modales de login
function openLoginModal() {
    const modal = document.getElementById('loginModal');
    if (modal) {
        modal.classList.add('active');
        document.getElementById('loginUsername').focus();
    }
}

function closeLoginModal() {
    const modal = document.getElementById('loginModal');
    if (modal) {
        modal.classList.remove('active');
        document.getElementById('loginForm').reset();
    }
}

// Panel de administración
function toggleAdminPanel() {
    if (!isAuthenticated) {
        showToast('Debes iniciar sesión primero', 'error');
        openLoginModal();
        return;
    }
    
    const panel = document.getElementById('adminPanel');
    if (panel) {
        const isOpen = !panel.classList.contains('translate-x-full');
        
        if (isOpen) {
            closeAdminPanel();
        } else {
            openAdminPanel();
        }
    }
}

function openAdminPanel() {
    const panel = document.getElementById('adminPanel');
    if (panel) {
        panel.classList.remove('translate-x-full');
        loadProductsAdmin();
        loadSliderAdmin();
        updateAdminStats();
    }
}

function closeAdminPanel() {
    const panel = document.getElementById('adminPanel');
    if (panel) {
        panel.classList.add('translate-x-full');
    }
}

// Gestión de pestañas del admin
function switchAdminTab(tabName) {
    if (!isAuthenticated) return;
    
    currentAdminTab = tabName;
    
    // Actualizar pestañas
    const tabs = ['products', 'slider', 'settings'];
    tabs.forEach(tab => {
        const tabBtn = document.getElementById(`${tab}Tab`);
        const tabContent = document.getElementById(`${tab}TabContent`);
        
        if (tabBtn && tabContent) {
            if (tab === tabName) {
                tabBtn.classList.add('active');
                tabContent.classList.remove('hidden');
            } else {
                tabBtn.classList.remove('active');
                tabContent.classList.add('hidden');
            }
        }
    });
    
    // Cargar contenido específico
    switch (tabName) {
        case 'products':
            loadProductsAdmin();
            break;
        case 'slider':
            loadSliderAdmin();
            break;
        case 'settings':
            // Cargar configuraciones si es necesario
            break;
    }
}

// Actualizar estadísticas del admin
function updateAdminStats() {
    if (!isAuthenticated) return;
    
    const totalProducts = storeData.products.length;
    const activeProducts = storeData.products.filter(p => p.status === 'active').length;
    const totalSliderImages = storeData.sliderImages.filter(img => img.active).length;
    const totalValue = storeData.products
        .filter(p => p.status === 'active')
        .reduce((sum, p) => sum + p.price, 0);
    
    // Actualizar elementos del DOM
    const updateElement = (id, value) => {
        const elem = document.getElementById(id);
        if (elem) elem.textContent = value;
    };
    
    updateElement('totalProducts', totalProducts);
    updateElement('activeProducts', activeProducts);
    updateElement('totalSliderImages', totalSliderImages);
    updateElement('totalValue', `${totalValue.toLocaleString()}`);
    
    // Actualizar badge de notificaciones si hay productos inactivos
    const inactiveProducts = totalProducts - activeProducts;
    const badge = document.getElementById('adminNotificationBadge');
    if (badge) {
        if (inactiveProducts > 0) {
            badge.textContent = inactiveProducts;
            badge.classList.remove('hidden');
        } else {
            badge.classList.add('hidden');
        }
    }
}// Sistema de Autenticación con Supabase

async function handleLogin(e) {
    e.preventDefault();
    
    const username = document.getElementById('loginUsername').value;
    const password = document.getElementById('loginPassword').value;
    const submitBtn = e.target.querySelector('button[type="submit"]');
    
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin mr-2"></i> Iniciando sesión...';
    
    try {
        // Buscar usuario en Supabase
        const { data: users, error } = await supabase
            .from('users')
            .select('*')
            .eq('username', username)
            .eq('password', password) // En producción, usar hash
            .single();
        
        if (error || !users) {
            showToast('Credenciales incorrectas', 'error');
            return;
        }
        
        isAuthenticated = true;
        currentUser = {
            id: users.id,
            username: users.username,
            role: users.role,
            email: users.email
        };
        
        // Guardar sesión en localStorage
        localStorage.setItem('caracasStoreUser', JSON.stringify(currentUser));
        
        closeLoginModal();
        showAdminButtons();
        showToast(`¡Bienvenido ${users.username}!`, 'success');
        
        if (currentUser.role === 'admin') {
            updateAdminStats();
        }
        
    } catch (error) {
        console.error('Error al iniciar sesión:', error);
        showToast('Error al iniciar sesión', 'error');
    } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = '<i class="fas fa-sign-in-alt mr-2"></i> Iniciar Sesión';
    }
}

function logout() {
    isAuthenticated = false;
    currentUser = null;
    localStorage.removeItem('caracasStoreUser');
    hideAdminButtons();
    closeAdminPanel();
    showToast('Sesión cerrada correctamente', 'success');
}

function showAdminButtons() {
    const elements = {
        hide: ['loginBtn', 'mobileLoginBtn'],
        show: currentUser.role === 'admin' 
            ? ['adminBtn', 'logoutBtn', 'mobileAdminBtn', 'mobileLogoutBtn']
            : ['logoutBtn', 'mobileLogoutBtn']
    };
    
    elements.hide.forEach(id => {
        const elem = document.getElementById(id);
        if (elem) elem.classList.add('hidden');
    });
    
    elements.show.forEach(id => {
        const elem = document.getElementById(id);
        if (elem) elem.classList.remove('hidden');
    });
}

function hideAdminButtons() {
    const elements = {
        show: ['loginBtn', 'mobileLoginBtn'],
        hide: ['adminBtn', 'logoutBtn', 'mobileAdminBtn', 'mobileLogoutBtn']
    };
    
    elements.show.forEach(id => {
        const elem = document.getElementById(id);
        if (elem) elem.classList.remove('hidden');
    });
    
    elements.hide.forEach(id => {
        const elem = document.getElementById(id);
        if (elem) elem.classList.add('hidden');
    });
}

// Gestión de modales de login
function openLoginModal() {
    const modal = document.getElementById('loginModal');
    if (modal) {
        modal.classList.add('active');
        document.getElementById('loginUsername').focus();
    }
}

function closeLoginModal() {
    const modal = document.getElementById('loginModal');
    if (modal) {
        modal.classList.remove('active');
        document.getElementById('loginForm').reset();
    }
}

// Panel de administración
function toggleAdminPanel() {
    if (!isAuthenticated) {
        showToast('Debes iniciar sesión primero', 'error');
        openLoginModal();
        return;
    }
    
    if (currentUser.role !== 'admin') {
        showToast('No tienes permisos de administrador', 'error');
        return;
    }
    
    const panel = document.getElementById('adminPanel');
    if (panel) {
        const isOpen = !panel.classList.contains('translate-x-full');
        
        if (isOpen) {
            closeAdminPanel();
        } else {
            openAdminPanel();
        }
    }
}

function openAdminPanel() {
    const panel = document.getElementById('adminPanel');
    if (panel) {
        panel.classList.remove('translate-x-full');
        loadProductsAdmin();
        loadCoinsAdmin();
        loadSliderAdmin();
        updateAdminStats();
    }
}

function closeAdminPanel() {
    const panel = document.getElementById('adminPanel');
    if (panel) {
        panel.classList.add('translate-x-full');
    }
}

// Gestión de pestañas del admin
function switchAdminTab(tabName) {
    if (!isAuthenticated) return;
    
    currentAdminTab = tabName;
    
    // Actualizar pestañas
    const tabs = ['products', 'coins', 'slider', 'users', 'settings'];
    tabs.forEach(tab => {
        const tabBtn = document.getElementById(`${tab}Tab`);
        const tabContent = document.getElementById(`${tab}TabContent`);
        
        if (tabBtn && tabContent) {
            if (tab === tabName) {
                tabBtn.classList.add('active');
                tabContent.classList.remove('hidden');
            } else {
                tabBtn.classList.remove('active');
                tabContent.classList.add('hidden');
            }
        }
    });
    
    // Cargar contenido específico
    switch (tabName) {
        case 'products':
            loadProductsAdmin();
            break;
        case 'coins':
            loadCoinsAdmin();
            break;
        case 'slider':
            loadSliderAdmin();
            break;
        case 'users':
            if (currentUser.role === 'admin') {
                loadUsersAdmin();
            }
            break;
        case 'settings':
            break;
    }
}

// Actualizar estadísticas del admin
function updateAdminStats() {
    if (!isAuthenticated || currentUser.role !== 'admin') return;
    
    const totalProducts = storeData.products.length;
    const activeProducts = storeData.products.filter(p => p.status === 'active').length;
    const totalCoins = storeData.coins.length;
    const totalSliderImages = storeData.sliderImages.filter(img => img.active).length;
    const totalValue = storeData.products
        .filter(p => p.status === 'active')
        .reduce((sum, p) => sum + p.price, 0);
    
    // Actualizar elementos del DOM
    const updateElement = (id, value) => {
        const elem = document.getElementById(id);
        if (elem) elem.textContent = value;
    };
    
    updateElement('totalProducts', totalProducts);
    updateElement('activeProducts', activeProducts);
    updateElement('totalCoins', totalCoins);
    updateElement('totalSliderImages', totalSliderImages);
    updateElement('totalValue', `${totalValue.toLocaleString()} USDT`);
    
    // Actualizar badge de notificaciones si hay productos inactivos
    const inactiveProducts = totalProducts - activeProducts;
    const badge = document.getElementById('adminNotificationBadge');
    if (badge) {
        if (inactiveProducts > 0) {
            badge.textContent = inactiveProducts;
            badge.classList.remove('hidden');
        } else {
            badge.classList.add('hidden');
        }
    }
}

// Cargar usuarios (solo admin)
async function loadUsersAdmin() {
    if (currentUser.role !== 'admin') return;
    
    const container = document.getElementById('usersListAdmin');
    if (!container) return;
    
    try {
        const { data: users, error } = await supabase
            .from('users')
            .select('*')
            .order('created_at', { ascending: false });
        
        if (error) throw error;
        
        container.innerHTML = '';
        
        users.forEach(user => {
            const div = document.createElement('div');
            div.className = 'border rounded-lg p-4 flex items-center justify-between bg-white hover:bg-gray-50 transition';
            
            const roleClass = user.role === 'admin' ? 'bg-purple-100 text-purple-800' : 'bg-blue-100 text-blue-800';
            
            div.innerHTML = `
                <div class="flex items-center space-x-4">
                    <div class="w-10 h-10 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold">
                        ${user.username.charAt(0).toUpperCase()}
                    </div>
                    <div>
                        <h5 class="font-medium text-gray-800">${user.username}</h5>
                        <p class="text-sm text-gray-600">${user.email || 'Sin email'}</p>
                        <span class="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${roleClass}">
                            ${user.role === 'admin' ? 'Administrador' : 'Editor'}
                        </span>
                    </div>
                </div>
                ${user.id !== currentUser.id ? `
                <div class="flex space-x-2">
                    <button onclick="editUser(${user.id})" class="bg-yellow-500 hover:bg-yellow-600 text-white p-2 rounded transition" title="Editar">
                        <i class="fas fa-edit text-sm"></i>
                    </button>
                    <button onclick="deleteUser(${user.id})" class="bg-red-500 hover:bg-red-600 text-white p-2 rounded transition" title="Eliminar">
                        <i class="fas fa-trash text-sm"></i>
                    </button>
                </div>
                ` : ''}
            `;
            
            container.appendChild(div);
        });
        
    } catch (error) {
        console.error('Error al cargar usuarios:', error);
        showToast('Error al cargar usuarios', 'error');
    }
}

// Añadir usuario
async function addUser(userData) {
    try {
        const { data, error } = await supabase
            .from('users')
            .insert([{
                username: userData.username,
                password: userData.password,
                email: userData.email,
                role: userData.role
            }])
            .select()
            .single();
        
        if (error) throw error;
        
        showToast('Usuario creado correctamente', 'success');
        loadUsersAdmin();
        return data;
    } catch (error) {
        console.error('Error al crear usuario:', error);
        showToast('Error al crear usuario', 'error');
        throw error;
    }
}

// Eliminar usuario
async function deleteUser(id) {
    showConfirmation(
        'Eliminar Usuario',
        '¿Estás seguro de que deseas eliminar este usuario?',
        async () => {
            try {
                const { error } = await supabase
                    .from('users')
                    .delete()
                    .eq('id', id);
                
                if (error) throw error;
                
                showToast('Usuario eliminado correctamente', 'success');
                loadUsersAdmin();
            } catch (error) {
                console.error('Error al eliminar usuario:', error);
                showToast('Error al eliminar usuario', 'error');
            }
        }
    );
}

// Verificar sesión al cargar
function checkSession() {
    const savedUser = localStorage.getItem('caracasStoreUser');
    if (savedUser) {
        try {
            currentUser = JSON.parse(savedUser);
            isAuthenticated = true;
            showAdminButtons();
            
            if (currentUser.role === 'admin') {
                updateAdminStats();
            }
        } catch (error) {
            console.error('Error al restaurar sesión:', error);
            localStorage.removeItem('caracasStoreUser');
        }
    }
}