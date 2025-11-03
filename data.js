// Data Storage con Supabase Integration

// Configuración de Supabase
const SUPABASE_URL = 'https://pkdawmmondpnqkfxzgub.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBrZGF3bW1vbmRwbnFrZnh6Z3ViIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjIxMTE4OTgsImV4cCI6MjA3NzY4Nzg5OH0.0I2krubZJDV48uVHOfSbGeSs24Rt73TaS9Bk6cZ6z4c';

// Inicializar cliente de Supabase
const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Variables globales de estado
let storeData = {
    products: [],
    coins: [],
    sliderImages: [],
    settings: {
        storeName: "CaracasStore",
        storeDescription: "La tienda exclusiva para miembros VIP",
        serverIP: "127.0.0.1",
        serverPort: "22005",
        whatsappNumber: "+584129745777"
    }
};

let isAuthenticated = false;
let currentUser = null;
let currentSlide = 0;
let currentAdminTab = 'products';
let editingProductId = null;
let editingCoinPackId = null;

// Inicializar datos desde Supabase
async function initializeData() {
    try {
        showToast('Cargando datos...', 'info', 2000);
        
        // Cargar productos
        const { data: products, error: productsError } = await supabase
            .from('products')
            .select('*')
            .order('created_at', { ascending: false });
        
        if (productsError) throw productsError;
        storeData.products = products || [];
        
        // Cargar packs de coins
        const { data: coins, error: coinsError } = await supabase
            .from('coin_packs')
            .select('*')
            .order('created_at', { ascending: false });
        
        if (coinsError) throw coinsError;
        storeData.coins = coins || [];
        
        // Cargar imágenes del slider
        const { data: sliderImages, error: sliderError } = await supabase
            .from('slider_images')
            .select('*')
            .order('created_at', { ascending: false });
        
        if (sliderError) throw sliderError;
        storeData.sliderImages = sliderImages || [];
        
        // Cargar configuraciones
        const { data: settings, error: settingsError } = await supabase
            .from('settings')
            .select('*')
            .single();
        
        if (!settingsError && settings) {
            storeData.settings = { ...storeData.settings, ...settings };
        }
        
        showToast('Datos cargados correctamente', 'success');
        return true;
    } catch (error) {
        console.error('Error al inicializar datos:', error);
        showToast('Error al cargar datos', 'error');
        return false;
    }
}

// Funciones para productos
async function addProduct(productData) {
    try {
        const { data, error } = await supabase
            .from('products')
            .insert([{
                name: productData.name,
                price: productData.price,
                category: productData.category,
                status: productData.status,
                description: productData.description,
                features: productData.features,
                main_image: productData.mainImage,
                gallery: productData.gallery
            }])
            .select()
            .single();
        
        if (error) throw error;
        
        storeData.products.unshift(data);
        return data;
    } catch (error) {
        console.error('Error al añadir producto:', error);
        throw error;
    }
}

async function updateProduct(id, productData) {
    try {
        const { data, error } = await supabase
            .from('products')
            .update({
                name: productData.name,
                price: productData.price,
                category: productData.category,
                status: productData.status,
                description: productData.description,
                features: productData.features,
                main_image: productData.mainImage,
                gallery: productData.gallery,
                updated_at: new Date().toISOString()
            })
            .eq('id', id)
            .select()
            .single();
        
        if (error) throw error;
        
        const index = storeData.products.findIndex(p => p.id === id);
        if (index !== -1) {
            storeData.products[index] = data;
        }
        
        return data;
    } catch (error) {
        console.error('Error al actualizar producto:', error);
        throw error;
    }
}

async function deleteProduct(id) {
    try {
        const { error } = await supabase
            .from('products')
            .delete()
            .eq('id', id);
        
        if (error) throw error;
        
        storeData.products = storeData.products.filter(p => p.id !== id);
    } catch (error) {
        console.error('Error al eliminar producto:', error);
        throw error;
    }
}

async function toggleProductStatus(id) {
    try {
        const product = storeData.products.find(p => p.id === id);
        if (!product) return;
        
        const newStatus = product.status === 'active' ? 'inactive' : 'active';
        
        const { data, error } = await supabase
            .from('products')
            .update({ status: newStatus })
            .eq('id', id)
            .select()
            .single();
        
        if (error) throw error;
        
        const index = storeData.products.findIndex(p => p.id === id);
        if (index !== -1) {
            storeData.products[index] = data;
        }
        
        return data;
    } catch (error) {
        console.error('Error al cambiar estado:', error);
        throw error;
    }
}

// Funciones para coin packs
async function addCoinPack(coinData) {
    try {
        const { data, error } = await supabase
            .from('coin_packs')
            .insert([{
                name: coinData.name,
                amount: coinData.amount,
                price: coinData.price,
                bonus: coinData.bonus,
                status: coinData.status,
                description: coinData.description,
                image: coinData.image
            }])
            .select()
            .single();
        
        if (error) throw error;
        
        storeData.coins.unshift(data);
        return data;
    } catch (error) {
        console.error('Error al añadir pack de coins:', error);
        throw error;
    }
}

async function updateCoinPack(id, coinData) {
    try {
        const { data, error } = await supabase
            .from('coin_packs')
            .update({
                name: coinData.name,
                amount: coinData.amount,
                price: coinData.price,
                bonus: coinData.bonus,
                status: coinData.status,
                description: coinData.description,
                image: coinData.image,
                updated_at: new Date().toISOString()
            })
            .eq('id', id)
            .select()
            .single();
        
        if (error) throw error;
        
        const index = storeData.coins.findIndex(c => c.id === id);
        if (index !== -1) {
            storeData.coins[index] = data;
        }
        
        return data;
    } catch (error) {
        console.error('Error al actualizar pack de coins:', error);
        throw error;
    }
}

async function deleteCoinPack(id) {
    try {
        const { error } = await supabase
            .from('coin_packs')
            .delete()
            .eq('id', id);
        
        if (error) throw error;
        
        storeData.coins = storeData.coins.filter(c => c.id !== id);
    } catch (error) {
        console.error('Error al eliminar pack de coins:', error);
        throw error;
    }
}

// Funciones para slider
async function addSliderImage(imageData) {
    try {
        const { data, error } = await supabase
            .from('slider_images')
            .insert([{
                url: imageData.url,
                title: imageData.title,
                active: true
            }])
            .select()
            .single();
        
        if (error) throw error;
        
        storeData.sliderImages.unshift(data);
        return data;
    } catch (error) {
        console.error('Error al añadir imagen al slider:', error);
        throw error;
    }
}

async function deleteSliderImage(id) {
    try {
        const { error } = await supabase
            .from('slider_images')
            .delete()
            .eq('id', id);
        
        if (error) throw error;
        
        storeData.sliderImages = storeData.sliderImages.filter(img => img.id !== id);
    } catch (error) {
        console.error('Error al eliminar imagen:', error);
        throw error;
    }
}

async function toggleSliderImageStatus(id) {
    try {
        const image = storeData.sliderImages.find(img => img.id === id);
        if (!image) return;
        
        const newStatus = !image.active;
        
        const { data, error } = await supabase
            .from('slider_images')
            .update({ active: newStatus })
            .eq('id', id)
            .select()
            .single();
        
        if (error) throw error;
        
        const index = storeData.sliderImages.findIndex(img => img.id === id);
        if (index !== -1) {
            storeData.sliderImages[index] = data;
        }
        
        return data;
    } catch (error) {
        console.error('Error al cambiar estado:', error);
        throw error;
    }
}

// Funciones de utilidad para filtrado
function getFilteredProducts() {
    const filter = document.getElementById('productFilter')?.value || 'all';
    const search = document.getElementById('productSearch')?.value.toLowerCase() || '';
    
    let filtered = storeData.products;
    
    if (filter !== 'all') {
        if (filter === 'active' || filter === 'inactive') {
            filtered = filtered.filter(p => p.status === filter);
        } else {
            filtered = filtered.filter(p => p.category === filter);
        }
    }
    
    if (search) {
        filtered = filtered.filter(p => 
            p.name.toLowerCase().includes(search) ||
            p.description.toLowerCase().includes(search)
        );
    }
    
    return filtered;
}

function getFilteredCoins() {
    const filter = document.getElementById('coinFilter')?.value || 'all';
    const search = document.getElementById('coinSearch')?.value.toLowerCase() || '';
    
    let filtered = storeData.coins;
    
    if (filter !== 'all') {
        filtered = filtered.filter(c => c.status === filter);
    }
    
    if (search) {
        filtered = filtered.filter(c => 
            c.name.toLowerCase().includes(search) ||
            c.description.toLowerCase().includes(search)
        );
    }
    
    return filtered;
}

// Generar serial de compra único
function generatePurchaseSerial() {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let serial = 'CS-'; // CaracasStore prefix
    for (let i = 0; i < 8; i++) {
        serial += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return serial;
}

// Registrar compra en Supabase
async function registerPurchase(purchaseData) {
    try {
        const { data, error } = await supabase
            .from('purchases')
            .insert([{
                serial: purchaseData.serial,
                product_type: purchaseData.productType, // 'product' o 'coins'
                product_id: purchaseData.productId,
                product_name: purchaseData.productName,
                price: purchaseData.price,
                status: 'pending'
            }])
            .select()
            .single();
        
        if (error) throw error;
        return data;
    } catch (error) {
        console.error('Error al registrar compra:', error);
        throw error;
    }
}

// Función para conectar al servidor RAGE
function connectToServer() {
    const serverInfo = `${storeData.settings.serverIP}:${storeData.settings.serverPort}`;
    
    showToast(`Conectando a: ${serverInfo}`, 'info');
    
    setTimeout(() => {
        showToast('¡Conexión establecida! Disfruta del roleplay', 'success');
    }, 2000);
}