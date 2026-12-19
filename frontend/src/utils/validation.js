
const validators = {
    // Required field
    required: (value) => {
        return value !== null &&
            value !== undefined &&
            String(value).trim() !== "";
    },

    // Email validation
    email: (value) => {
        return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(
            String(value).trim()
        );
    },

    // Indian mobile number
    mobile: (value) => {
        const cleaned = String(value).replace(/[\s-]/g, "");
        return /^(\+91)?[6-9]\d{9}$/.test(cleaned);
    },

    // Password: minimum 8 characters,
    // one uppercase, one lowercase, one number, one special character
    password: (value) => {
        return /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/.test(
            value
        );
    },

    // Confirm password
    confirmPassword: (value, password) => {
        return value === password;
    },

    // OTP: exactly 6 digits
    otp: (value) => {
        return /^\d{6}$/.test(String(value));
    },

    // Minimum length
    minLength: (value, length) => {
        return String(value).trim().length >= length;
    },

    // Maximum length
    maxLength: (value, length) => {
        return String(value).trim().length <= length;
    }
};

// Generic field validation
export const validateField = (value, rules = [], extra = {}) => {
    for (const rule of rules) {
        const { type, message, value: ruleValue } = rule;

        let isValid = true;

        if (type === "required") {
            isValid = validators.required(value);
        }

        else if (type === "email") {
            isValid = validators.email(value);
        }

        else if (type === "mobile") {
            isValid = validators.mobile(value);
        }

        else if (type === "password") {
            isValid = validators.password(value);
        }

        else if (type === "confirmPassword") {
            isValid = validators.confirmPassword(
                value,
                extra.password
            );
        }

        else if (type === "otp") {
            isValid = validators.otp(value);
        }

        else if (type === "minLength") {
            isValid = validators.minLength(value, ruleValue);
        }

        else if (type === "maxLength") {
            isValid = validators.maxLength(value, ruleValue);
        }

        if (!isValid) {
            return message || "Invalid value";
        }
    }

    return "";
};

// Validate complete form
export const validateForm = (formData, validationRules) => {
    const errors = {};

    Object.keys(validationRules).forEach(field => {
        const error = validateField(
            formData[field],
            validationRules[field],
            formData
        );

        if (error) {
            errors[field] = error;
        }
    });

    return {
        isValid: Object.keys(errors).length === 0,
        errors
    };
};
