// Main Application JavaScript
class MWIRUTIApp {
    constructor() {
        this.api = window.api;
        this.isAdmin = false;
        this.currentUser = null;
        this.motorcycles = [];
        this.testimonials = [];
        
        this.init();
    }

    async init() {
        try {
            // Initialize UI
            this.initUI();
            
            // Check authentication
            await this.checkAuth();
            
            // Load data
            await this.loadData();
            
            // Bind events
            this.bindEvents();
            
            // Hide loading screen
            this.hideLoading();
            
        } catch (error) {
            console.error('Initialization error:', error);
            this.showNotification('Failed to initialize app', 'error');
            this.hideLoading();
        }
    }

    initUI() {
        // Initialize feather icons
        if (typeof feather !== 'undefined') {
            feather.replace();
        }
    }

    async checkAuth() {
        try {
            const token = localStorage.getItem(CONFIG.STORAGE_KEYS.AUTH_TOKEN);
            if (token) {
                const user = await this.api.getCurrentUser();
                this.currentUser = user;
                this.isAdmin = user.role === 'admin';
                this.updateUIForAdminState();
            }
        } catch (error) {
            // Token expired or invalid
            this.api.setAuthToken(null);
        }
    }

    async loadData() {
        try {
            // Load motorcycles
            const motorcyclesData = await this.api.getMotorcycles();
            this.motorcycles = motorcyclesData.filter(bike => bike.featured);
            this.renderMotorcycles();
            
            // Load testimonials
            const testimonialsData = await this.api.getTestimonials();
            this.testimonials = testimonialsData;
            this.renderTestimonials();
            
            this.updateDataStatus('Data loaded successfully', 'success');
            
        } catch (error) {
            console.error('Error loading data:', error);
            this.updateDataStatus('Error loading data', 'error');
            this.showNotification('Failed to load data from server', 'error');
        }
    }

    renderMotorcycles() {
        const grid = document.getElementById('motorcycleGrid');
        if (!grid) return;

        if (this.motorcycles.length === 0) {
            grid.innerHTML = `
                <div class="md:col-span-3 text-center py-12">
                    <i data-feather="alert-circle" class="w-16 h-16 text-gray-400 mx-auto mb-4"></i>
                    <h3 class="text-xl font-semibold text-gray-700 mb-2">No Motorcycles Available</h3>
                    <p class="text-gray-500">Check back soon for new listings</p>
                </div>
            `;
            return;
        }

        grid.innerHTML = this.motorcycles.map(bike => `
            <div class="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-2xl transition-all">
                <div class="relative w-full h-48 bg-gradient-to-br from-gray-100 to-gray-200 overflow-hidden">
                    ${bike.images && bike.images.length > 0 ? `
                        <img src="${bike.images[0]}" 
                             alt="${this.escapeHtml(bike.name)}" 
                             class="w-full h-full object-cover">
                        ${bike.images.length > 1 ? `
                            <div class="absolute top-2 right-2 bg-black/70 text-white text-xs px-2 py-1 rounded-full">
                                ${bike.images.length} photos
                            </div>
                        ` : ''}
                    ` : `
                        <div class="w-full h-full flex flex-col items-center justify-center text-gray-400">
                            <i data-feather="camera" class="w-12 h-12 mb-3"></i>
                            <p class="font-semibold">No Photo</p>
                        </div>
                    `}
                </div>

                <div class="p-5">
                    <h3 class="text-xl font-bold mb-2 text-slate-800">${this.escapeHtml(bike.name)}</h3>
                    <p class="text-2xl font-bold text-orange-600 mb-3">${this.escapeHtml(bike.price)}</p>
                    <p class="text-gray-600 mb-3">${this.escapeHtml(bike.description)}</p>
                    <div class="flex justify-between text-sm text-gray-500 border-t pt-3">
                        <div class="flex items-center gap-1">
                            <i data-feather="calendar" class="w-4 h-4"></i>
                            <span>${this.escapeHtml(bike.year)}</span>
                        </div>
                        <div class="flex items-center gap-1">
                            <i data-feather="map-pin" class="w-4 h-4"></i>
                            <span>${this.escapeHtml(bike.location)}</span>
                        </div>
                    </div>
                    <div class="mt-4 space-y-2">
                        <button onclick="app.inquiryMotorcycle(${bike.id})" 
                                class="w-full bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white py-2 rounded-lg transition text-sm font-semibold">
                            <i data-feather="message-circle" class="inline w-4 h-4 mr-2"></i> Inquire
                        </button>
                    </div>
                </div>
            </div>
        `).join('');

        if (typeof feather !== 'undefined') {
            feather.replace();
        }
    }

    renderTestimonials() {
        // Implementation for testimonials
    }

    updateUIForAdminState() {
        // Show/hide admin controls
    }

    // Utility Methods
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    showNotification(message, type = 'info') {
        // Create and show notification
        const notification = document.createElement('div');
        notification.className = `fixed top-4 right-4 px-4 py-3 rounded-lg shadow-lg z-50 ${
            type === 'success' ? 'bg-green-500' :
            type === 'error' ? 'bg-red-500' :
            type === 'warning' ? 'bg-yellow-500' : 'bg-blue-500'
        } text-white`;
        notification.textContent = message;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.remove();
        }, CONFIG.UI.NOTIFICATION_TIMEOUT);
    }

    updateDataStatus(message, type = 'info') {
        const statusEl = document.getElementById('dataStatus');
        if (statusEl) {
            const colorClasses = {
                success: 'bg-green-50 text-green-600',
                error: 'bg-red-50 text-red-600',
                info: 'bg-blue-50 text-blue-600'
            };
            
            statusEl.className = `text-sm px-3 py-1 rounded-lg ${colorClasses[type] || colorClasses.info}`;
            statusEl.innerHTML = `<i data-feather="${type === 'success' ? 'check-circle' : type === 'error' ? 'alert-circle' : 'info'}" class="inline w-3 h-3 mr-1"></i><span>${message}</span>`;
            
            if (typeof feather !== 'undefined') {
                feather.replace();
            }
        }
    }

    hideLoading() {
        const loadingScreen = document.getElementById('loadingScreen');
        if (loadingScreen) {
            loadingScreen.style.opacity = '0';
            setTimeout(() => {
                loadingScreen.classList.add('hidden');
            }, 300);
        }
    }

    // Event Handlers
    bindEvents() {
        // Login form
        const loginForm = document.getElementById('loginForm');
        if (loginForm) {
            loginForm.addEventListener('submit', async (e) => {
                e.preventDefault();
                await this.handleLogin();
            });
        }

        // Sell form
        const sellForm = document.getElementById('sellMotorcycleForm');
        if (sellForm) {
            sellForm.addEventListener('submit', async (e) => {
                e.preventDefault();
                await this.handleSellForm();
            });
        }

        // Modal controls
        const closeLoginModal = document.getElementById('closeLoginModal');
        if (closeLoginModal) {
            closeLoginModal.addEventListener('click', () => {
                this.hideLoginModal();
            });
        }

        const adminLoginBtn = document.getElementById('adminLoginBtn');
        if (adminLoginBtn) {
            adminLoginBtn.addEventListener('click', () => {
                this.showLoginModal();
            });
        }

        // Mobile menu
        const mobileMenuBtn = document.getElementById('mobileMenuBtn');
        if (mobileMenuBtn) {
            mobileMenuBtn.addEventListener('click', () => {
                this.toggleMobileMenu();
            });
        }
    }

    async handleLogin() {
        const email = document.getElementById('adminEmail').value;
        const password = document.getElementById('adminPassword').value;
        const errorDiv = document.getElementById('loginError');

        try {
            const result = await this.api.login(email, password);
            
            if (result.success) {
                this.currentUser = result.user;
                this.isAdmin = result.user.role === 'admin';
                this.updateUIForAdminState();
                this.hideLoginModal();
                this.showNotification('Login successful', 'success');
            } else {
                errorDiv.classList.remove('hidden');
                errorDiv.querySelector('#errorMessage').textContent = result.message || 'Invalid credentials';
            }
        } catch (error) {
            errorDiv.classList.remove('hidden');
            errorDiv.querySelector('#errorMessage').textContent = error.message || 'Login failed';
        }
    }

    async handleSellForm() {
        const form = document.getElementById('sellMotorcycleForm');
        const formData = new FormData(form);
        const data = Object.fromEntries(formData);

        // Basic validation
        if (!data.name || !data.phone || !data.details) {
            this.showNotification('Please fill in all required fields', 'error');
            return;
        }

        try {
            await this.api.submitSellForm(data);
            form.reset();
            this.showNotification('Inquiry submitted successfully! We\'ll contact you soon.', 'success');
        } catch (error) {
            this.showNotification('Failed to submit inquiry: ' + error.message, 'error');
        }
    }

    // Modal methods
    showLoginModal() {
        const modal = document.getElementById('loginModal');
        if (modal) {
            modal.classList.remove('hidden');
            document.getElementById('adminEmail').focus();
        }
    }

    hideLoginModal() {
        const modal = document.getElementById('loginModal');
        if (modal) {
            modal.classList.add('hidden');
            const form = document.getElementById('loginForm');
            if (form) form.reset();
            const errorDiv = document.getElementById('loginError');
            if (errorDiv) errorDiv.classList.add('hidden');
        }
    }

    toggleMobileMenu() {
        const menuBtn = document.getElementById('mobileMenuBtn');
        const icon = menuBtn.querySelector('i');
        icon.setAttribute('data-feather', icon.getAttribute('data-feather') === 'menu' ? 'x' : 'menu');
        feather.replace();
    }

    // Business methods
    inquiryMotorcycle(bikeId) {
        const bike = this.motorcycles.find(b => b.id === bikeId);
        if (!bike) return;

        const message = `Hello MWIRUTI JNR, I'm interested in the ${bike.name} motorcycle. Please send me more details.`;
        const whatsappURL = `https://wa.me/254725101417?text=${encodeURIComponent(message)}`;
        window.open(whatsappURL, '_blank');
    }
}

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.app = new MWIRUTIApp();
});