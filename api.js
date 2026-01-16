// API Service for communicating with backend
class APIService {
    constructor() {
        this.baseURL = CONFIG.API_BASE_URL;
        this.authToken = localStorage.getItem(CONFIG.STORAGE_KEYS.AUTH_TOKEN);
    }

    // Set authentication token
    setAuthToken(token) {
        this.authToken = token;
        if (token) {
            localStorage.setItem(CONFIG.STORAGE_KEYS.AUTH_TOKEN, token);
        } else {
            localStorage.removeItem(CONFIG.STORAGE_KEYS.AUTH_TOKEN);
        }
    }

    // Get headers for API requests
    getHeaders(includeAuth = true) {
        const headers = {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
        };

        if (includeAuth && this.authToken) {
            headers['Authorization'] = `Bearer ${this.authToken}`;
        }

        return headers;
    }

    // Handle API response
    async handleResponse(response) {
        if (!response.ok) {
            const error = await response.json().catch(() => ({
                message: `HTTP error! status: ${response.status}`
            }));
            throw new Error(error.message || 'An error occurred');
        }
        return response.json();
    }

    // Authentication API
    async login(email, password) {
        const response = await fetch(`${this.baseURL}/auth/login`, {
            method: 'POST',
            headers: this.getHeaders(false),
            body: JSON.stringify({ email, password })
        });
        
        const data = await this.handleResponse(response);
        if (data.token) {
            this.setAuthToken(data.token);
        }
        return data;
    }

    async logout() {
        try {
            await fetch(`${this.baseURL}/auth/logout`, {
                method: 'POST',
                headers: this.getHeaders()
            });
        } finally {
            this.setAuthToken(null);
            localStorage.removeItem(CONFIG.STORAGE_KEYS.USER_DATA);
        }
    }

    async getCurrentUser() {
        const response = await fetch(`${this.baseURL}/auth/me`, {
            headers: this.getHeaders()
        });
        return this.handleResponse(response);
    }

    // Motorcycles API
    async getMotorcycles() {
        const response = await fetch(`${this.baseURL}/motorcycles`, {
            headers: this.getHeaders(false)
        });
        return this.handleResponse(response);
    }

    async getMotorcycle(id) {
        const response = await fetch(`${this.baseURL}/motorcycles/${id}`, {
            headers: this.getHeaders(false)
        });
        return this.handleResponse(response);
    }

    async createMotorcycle(motorcycleData) {
        const response = await fetch(`${this.baseURL}/motorcycles`, {
            method: 'POST',
            headers: this.getHeaders(),
            body: JSON.stringify(motorcycleData)
        });
        return this.handleResponse(response);
    }

    async updateMotorcycle(id, motorcycleData) {
        const response = await fetch(`${this.baseURL}/motorcycles/${id}`, {
            method: 'PUT',
            headers: this.getHeaders(),
            body: JSON.stringify(motorcycleData)
        });
        return this.handleResponse(response);
    }

    async deleteMotorcycle(id) {
        const response = await fetch(`${this.baseURL}/motorcycles/${id}`, {
            method: 'DELETE',
            headers: this.getHeaders()
        });
        return this.handleResponse(response);
    }

    // Image Upload API
    async uploadImage(bikeId, imageFile) {
        const formData = new FormData();
        formData.append('image', imageFile);
        formData.append('bikeId', bikeId);

        const response = await fetch(`${this.baseURL}/motorcycles/${bikeId}/images`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${this.authToken}`
            },
            body: formData
        });
        return this.handleResponse(response);
    }

    async deleteImage(bikeId, imageId) {
        const response = await fetch(`${this.baseURL}/motorcycles/${bikeId}/images/${imageId}`, {
            method: 'DELETE',
            headers: this.getHeaders()
        });
        return this.handleResponse(response);
    }

    // Sell Form API
    async submitSellForm(formData) {
        const response = await fetch(`${this.baseURL}/enquiries`, {
            method: 'POST',
            headers: this.getHeaders(false),
            body: JSON.stringify(formData)
        });
        return this.handleResponse(response);
    }

    // Testimonials API
    async getTestimonials() {
        const response = await fetch(`${this.baseURL}/testimonials`, {
            headers: this.getHeaders(false)
        });
        return this.handleResponse(response);
    }

    async createTestimonial(testimonialData) {
        const response = await fetch(`${this.baseURL}/testimonials`, {
            method: 'POST',
            headers: this.getHeaders(),
            body: JSON.stringify(testimonialData)
        });
        return this.handleResponse(response);
    }

    // Health Check
    async healthCheck() {
        try {
            const response = await fetch(`${this.baseURL}/health`, {
                headers: this.getHeaders(false)
            });
            return response.ok;
        } catch (error) {
            return false;
        }
    }
}

// Create and export API instance
const api = new APIService();
window.api = api;