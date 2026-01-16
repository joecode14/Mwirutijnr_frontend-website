// Configuration for the application
const CONFIG = {
    // API Configuration
    API_BASE_URL: 'https://mwiruti-jnr-backend.onrender.com/api', // Your Render backend URL
    
    // Application Settings
    APP_NAME: 'MWIRUTI JNR',
    VERSION: '1.0.0',
    
    // Feature Flags
    FEATURES: {
        ADMIN_PANEL: true,
        IMAGE_UPLOAD: true,
        SELL_FORM: true
    },
    
    // Validation
    VALIDATION: {
        PHONE_REGEX: /^(?:\+?254|0)?(?:7\d{8}|1\d{8})$/,
        EMAIL_REGEX: /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    },
    
    // Local Storage Keys
    STORAGE_KEYS: {
        AUTH_TOKEN: 'mwiruti_auth_token',
        USER_DATA: 'mwiruti_user_data'
    },
    
    // UI Constants
    UI: {
        DEBOUNCE_DELAY: 300,
        NOTIFICATION_TIMEOUT: 3000
    }
};

// Environment detection
const ENV = {
    IS_PRODUCTION: window.location.hostname !== 'localhost',
    IS_DEVELOPMENT: window.location.hostname === 'localhost',
    API_URL: CONFIG.API_BASE_URL
};

// Export for use in other files
window.CONFIG = CONFIG;
window.ENV = ENV;