
const storage = {
    // Save data
    set: (key, value) => {
        try {
            localStorage.setItem(key, JSON.stringify(value));
            return true;
        } catch (error) {
            console.error("Storage save error:", error);
            return false;
        }
    },

    // Get data
    get: (key, fallback = null) => {
        try {
            const data = localStorage.getItem(key);

            return data !== null
                ? JSON.parse(data)
                : fallback;
        } catch (error) {
            console.error("Storage read error:", error);
            return fallback;
        }
    },

    // Remove specific data
    remove: (key) => {
        try {
            localStorage.removeItem(key);
            return true;
        } catch (error) {
            console.error("Storage remove error:", error);
            return false;
        }
    },

    // Clear all data
    clear: () => {
        try {
            localStorage.clear();
            return true;
        } catch (error) {
            console.error("Storage clear error:", error);
            return false;
        }
    },

    // Check key exists
    has: (key) => {
        return localStorage.getItem(key) !== null;
    }
};

export default storage;
