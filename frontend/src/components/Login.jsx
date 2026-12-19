
import { useState, useRef } from "react";
import { FcGoogle } from "react-icons/fc";
import { FaApple } from "react-icons/fa";
import {
    FiArrowLeft,
    FiEye,
    FiEyeOff
} from "react-icons/fi";

import {
    validateField,
    validateForm
} from "../utils/validation.js";

import storage from "../utils/storage.js";
import "../../public/styles/Login.css";

// Validation rules
const loginRules = {
    email: [
        {
            type: "required",
            message: "Email is required"
        },
        {
            type: "email",
            message: "Enter a valid email address"
        }
    ]
};

const mobileRules = {
    email: [
        {
            type: "required",
            message: "Mobile number is required"
        },
        {
            type: "mobile",
            message: "Enter a valid Indian mobile number"
        }
    ]
};

const passwordRules = {
    password: [
        {
            type: "required",
            message: "Password is required"
        },
        {
            type: "password",
            message:
                "Use 8+ characters with uppercase, lowercase, number and special character"
        }
    ]
};

const existingPasswordRules = {
    password: [
        {
            type: "required",
            message: "Password is required"
        },
        {
            type: "minLength",
            value: 8,
            message: "Password must contain at least 8 characters"
        }
    ]
};

// Demo password hashing
const hashPassword = async (password) => {
    if (!window.crypto?.subtle) {
        throw new Error("Secure password hashing is unavailable.");
    }

    const encoder = new TextEncoder();
    const data = encoder.encode(password);

    const hashBuffer = await window.crypto.subtle.digest(
        "SHA-256",
        data
    );

    return Array.from(new Uint8Array(hashBuffer))
        .map((byte) => byte.toString(16).padStart(2, "0"))
        .join("");
};

function Login({ onAuthSuccess }) {
    const [useMobile, setUseMobile] = useState(false);

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const [errors, setErrors] = useState({});

    const [step, setStep] = useState("email");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);

    const [otp, setOtp] = useState([
        "", "", "", "", "", ""
    ]);

    const otpRefs = useRef([]);

    // Get registered users
    const getUsers = () => {
        const users = storage.get("demoUsers", []);

        return Array.isArray(users) ? users : [];
    };

    // Complete authentication
    const completeAuthentication = () => {
        const normalizedEmail = email.trim().toLowerCase();

        const session = {
            email: normalizedEmail,
            loginMethod: useMobile ? "mobile" : "email",
            authenticated: true,
            authenticatedAt: new Date().toISOString()
        };

        const saved = storage.set(
            "creatorAuthSession",
            session
        );

        if (!saved) {
            setErrors({
                general: "Unable to save your session. Please try again."
            });
            return;
        }

        setErrors({});
        onAuthSuccess?.();
    };

    // Email / mobile validation
    const handleContinue = (e) => {
        e.preventDefault();

        const result = validateForm(
            { email: email.trim() },
            useMobile ? mobileRules : loginRules
        );

        if (!result.isValid) {
            setErrors(result.errors);
            return;
        }

        setErrors({});
        setPassword("");

        if (useMobile) {
            setOtp(["", "", "", "", "", ""]);
            setStep("otp");
            return;
        }

        const users = getUsers();
        const normalizedEmail = email.trim().toLowerCase();

        const exists = users.some(
            (user) =>
                typeof user === "object" &&
                user?.email === normalizedEmail
        );

        setStep(exists ? "existing" : "new");
    };

    // Back to email / mobile screen
    const handleBack = () => {
        setStep("email");
        setPassword("");
        setErrors({});
        setShowPassword(false);
        setOtp(["", "", "", "", "", ""]);
    };

    // Register new user / verify existing user's password
    const handlePasswordSubmit = async (e) => {
        e.preventDefault();

        if (loading) return;

        const rules =
            step === "new"
                ? passwordRules
                : existingPasswordRules;

        const result = validateForm(
            { password },
            rules
        );

        if (!result.isValid) {
            setErrors(result.errors);
            return;
        }

        setLoading(true);
        setErrors({});

        try {
            const users = getUsers();
            const normalizedEmail = email.trim().toLowerCase();

            const passwordHash = await hashPassword(password);

            // NEW USER REGISTRATION
            if (step === "new") {
                const alreadyExists = users.some(
                    (user) =>
                        typeof user === "object" &&
                        user?.email === normalizedEmail
                );

                if (alreadyExists) {
                    setErrors({
                        password: "Account already exists. Please log in."
                    });
                    return;
                }

                const newUser = {
                    email: normalizedEmail,
                    passwordHash
                };

                const saved = storage.set(
                    "demoUsers",
                    [...users, newUser]
                );

                if (!saved) {
                    setErrors({
                        password: "Unable to create account. Please try again."
                    });
                    return;
                }

                completeAuthentication();
                return;
            }

            // EXISTING USER LOGIN
            const existingUser = users.find(
                (user) =>
                    typeof user === "object" &&
                    user?.email === normalizedEmail
            );

            if (!existingUser) {
                setErrors({
                    password: "Account not found. Please sign up."
                });
                return;
            }

            if (!existingUser.passwordHash) {
                setErrors({
                    password:
                        "This account needs to be registered again."
                });
                return;
            }

            // Compare password hash
            if (existingUser.passwordHash !== passwordHash) {
                setErrors({
                    password: "Incorrect password. Please try again."
                });
                return;
            }

            // Correct password
            completeAuthentication();

        } catch (error) {
            console.error("Authentication error:", error);

            setErrors({
                password: "Something went wrong. Please try again."
            });
        } finally {
            setLoading(false);
        }
    };

    // Forgot password
    const handleForgotPassword = () => {
        const error = validateField(email, [
            {
                type: "required",
                message: "Email is required"
            },
            {
                type: "email",
                message: "Enter a valid email address"
            }
        ]);

        if (error) {
            setErrors({ email: error });
            return;
        }

        setErrors({});
        setStep("reset-sent");
    };

    // OTP input change
    const handleOtpChange = (value, index) => {
        if (!/^\d?$/.test(value)) return;

        const updatedOtp = [...otp];
        updatedOtp[index] = value;

        setOtp(updatedOtp);
        setErrors({});

        if (value && index < 5) {
            otpRefs.current[index + 1]?.focus();
        }
    };

    // OTP keyboard navigation
    const handleOtpKeyDown = (e, index) => {
        if (
            e.key === "Backspace" &&
            !otp[index] &&
            index > 0
        ) {
            otpRefs.current[index - 1]?.focus();
        }

        if (e.key === "ArrowLeft" && index > 0) {
            otpRefs.current[index - 1]?.focus();
        }

        if (e.key === "ArrowRight" && index < 5) {
            otpRefs.current[index + 1]?.focus();
        }
    };

    // Paste OTP
    const handleOtpPaste = (e) => {
        e.preventDefault();

        const pasted = e.clipboardData
            .getData("text")
            .replace(/\D/g, "")
            .slice(0, 6);

        if (!pasted) return;

        const updatedOtp = [
            ...pasted.split(""),
            ...Array(6 - pasted.length).fill("")
        ];

        setOtp(updatedOtp);
        setErrors({});

        otpRefs.current[
            Math.min(pasted.length, 5)
        ]?.focus();
    };

    // Verify OTP - demo only
    const handleVerifyOtp = () => {
        const otpValue = otp.join("");

        const error = validateField(otpValue, [
            {
                type: "required",
                message: "OTP is required"
            },
            {
                type: "otp",
                message: "Enter a valid 6-digit OTP"
            }
        ]);

        if (error) {
            setErrors({ otp: error });
            return;
        }

        setErrors({});

        // Demo only: any six-digit OTP passes.
        // Actual OTP verification requires a backend.
        completeAuthentication();
    };

    // Resend OTP - demo only
    const handleResendOtp = () => {
        setOtp(["", "", "", "", "", ""]);
        setErrors({});

        otpRefs.current[0]?.focus();
    };

    // Phone display
    const phoneDisplay = email.trim().startsWith("+91")
        ? email.trim()
        : `+91 ${email.trim()}`;

    return (
        <div className="login-card-content p-4">

            {/* STEP 1: EMAIL / MOBILE */}
            {step === "email" && (
                <>
                    <div className="d-flex justify-content-center mb-3">
                        <div className="avatar-placeholder"></div>
                    </div>

                    <div className="login-heading text-center mb-4">
                        <h2>Welcome to Creators.app</h2>
                        <p>Please sign in or sign up below.</p>
                    </div>

                    <form onSubmit={handleContinue} noValidate>

                        <div className="d-flex justify-content-between align-items-center mb-2">

                            <label className="form-label mb-0">
                                {useMobile ? "Mobile Number" : "Email"}
                            </label>

                            <label className="mobile-toggle">

                                <input
                                    type="checkbox"
                                    checked={useMobile}
                                    onChange={(e) => {
                                        setUseMobile(e.target.checked);
                                        setEmail("");
                                        setErrors({});
                                    }}
                                />

                                <img
                                    src={
                                        useMobile
                                            ? "/assets/Email.svg"
                                            : "/assets/Vector.svg"
                                    }
                                    alt=""
                                    className="mobile-icon"
                                />

                                Use {useMobile ? "Email" : "Mobile Number"}

                            </label>

                        </div>

                        <input
                            type={useMobile ? "tel" : "email"}
                            className={`form-control login-input ${
                                errors.email ? "is-invalid" : ""
                            }`}
                            placeholder={
                                useMobile
                                    ? "+91 00000 00000"
                                    : "you@email.com"
                            }
                            value={email}
                            onChange={(e) => {
                                setEmail(e.target.value);
                                setErrors({});
                            }}
                            autoComplete={
                                useMobile ? "tel" : "email"
                            }
                            aria-invalid={Boolean(errors.email)}
                        />

                        {errors.email && (
                            <small className="text-danger">
                                {errors.email}
                            </small>
                        )}

                        <button
                            type="submit"
                            className="continue-btn w-100 mt-3"
                            disabled={!email.trim()}
                        >
                            {useMobile
                                ? "Send Code"
                                : "Continue with Email"}
                        </button>

                    </form>

                    {errors.general && (
                        <small className="text-danger">
                            {errors.general}
                        </small>
                    )}

                    {!useMobile && (
                        <div className="social-login mt-4 pt-3">

                            <button
                                type="button"
                                className="btn social-btn w-100 mb-2"
                            >
                                <FcGoogle size={16} />
                                Sign in with Google
                            </button>

                            <button
                                type="button"
                                className="btn social-btn w-100"
                            >
                                <FaApple size={16} />
                                Sign in with Apple
                            </button>

                        </div>
                    )}
                </>
            )}

            {/* STEP 2: EXISTING ACCOUNT */}
            {step === "existing" && (
                <>
                    <button
                        type="button"
                        className="back-btn"
                        onClick={handleBack}
                    >
                        <FiArrowLeft />
                    </button>

                    <div className="email-display">
                        <span>{email}</span>

                        <button
                            type="button"
                            onClick={handleBack}
                        >
                            Edit
                        </button>
                    </div>

                    <div className="password-heading">
                        <h3>Enter your password</h3>

                        <p>
                            Welcome back! Enter your password to continue.
                        </p>
                    </div>

                    <form onSubmit={handlePasswordSubmit} noValidate>

                        <div className="password-input-wrapper">

                            <input
                                type={showPassword ? "text" : "password"}
                                className={`form-control login-input ${
                                    errors.password ? "is-invalid" : ""
                                }`}
                                placeholder="Enter your password"
                                value={password}
                                onChange={(e) => {
                                    setPassword(e.target.value);
                                    setErrors({});
                                }}
                                autoComplete="current-password"
                                aria-invalid={Boolean(errors.password)}
                            />

                            <button
                                type="button"
                                className="password-eye"
                                onClick={() => setShowPassword(!showPassword)}
                            >
                                {showPassword ? <FiEyeOff /> : <FiEye />}
                            </button>

                        </div>

                        {errors.password && (
                            <small className="text-danger">
                                {errors.password}
                            </small>
                        )}

                        <div className="forgot-password">
                            <button
                                type="button"
                                onClick={() => {
                                    setErrors({});
                                    setStep("forgot");
                                }}
                            >
                                Forgot password?
                            </button>
                        </div>

                        <button
                            type="submit"
                            className="continue-btn w-100"
                            disabled={!password.trim() || loading}
                        >
                            {loading ? "Please wait..." : "Log In"}
                        </button>

                    </form>
                </>
            )}

            {/* STEP 3: FORGOT PASSWORD */}
            {step === "forgot" && (
                <>
                    <button
                        type="button"
                        className="back-btn"
                        onClick={() => {
                            setErrors({});
                            setStep("existing");
                        }}
                    >
                        <FiArrowLeft />
                    </button>

                    <div className="email-display">
                        <span>{email}</span>

                        <button
                            type="button"
                            onClick={() => {
                                setErrors({});
                                setStep("email");
                            }}
                        >
                            Edit
                        </button>
                    </div>

                    <div className="password-heading">
                        <h3>Reset your password</h3>

                        <p>
                            We'll send a reset link to the email above.
                        </p>
                    </div>

                    {errors.email && (
                        <small className="text-danger">
                            {errors.email}
                        </small>
                    )}

                    <button
                        type="button"
                        className="continue-btn w-100"
                        onClick={handleForgotPassword}
                    >
                        Send Reset Link
                    </button>
                </>
            )}

            {/* STEP 4: RESET LINK SENT */}
            {step === "reset-sent" && (
                <>
                    <button
                        type="button"
                        className="back-btn"
                        onClick={() => setStep("forgot")}
                    >
                        <FiArrowLeft />
                    </button>

                    <div className="email-display">
                        <span>{email}</span>

                        <button
                            type="button"
                            onClick={() => setStep("email")}
                        >
                            Edit
                        </button>
                    </div>

                    <div className="password-heading">
                        <h3>Check your inbox</h3>

                        <p>
                            We've sent a password reset link to {email}.
                        </p>
                    </div>

                    <button
                        type="button"
                        className="continue-btn w-100"
                        onClick={() => setStep("existing")}
                    >
                        Back to Log In
                    </button>

                    <div className="resend-link">
                        <span>Didn't get it?</span>

                        <button
                            type="button"
                            onClick={() => setStep("forgot")}
                        >
                            Resend link
                        </button>
                    </div>
                </>
            )}

            {/* STEP 5: NEW ACCOUNT */}
            {step === "new" && (
                <>
                    <button
                        type="button"
                        className="back-btn"
                        onClick={handleBack}
                    >
                        <FiArrowLeft />
                    </button>

                    <div className="email-display">
                        <span>{email}</span>

                        <button
                            type="button"
                            onClick={handleBack}
                        >
                            Edit
                        </button>
                    </div>

                    <div className="password-heading">
                        <h3>Create a password</h3>

                        <p>
                            You're creating a new Creators.app account.
                        </p>
                    </div>

                    <form onSubmit={handlePasswordSubmit} noValidate>

                        <div className="password-input-wrapper">

                            <input
                                type={showPassword ? "text" : "password"}
                                className={`form-control login-input ${
                                    errors.password ? "is-invalid" : ""
                                }`}
                                placeholder="Create a password"
                                value={password}
                                onChange={(e) => {
                                    setPassword(e.target.value);
                                    setErrors({});
                                }}
                                autoComplete="new-password"
                                aria-invalid={Boolean(errors.password)}
                            />

                            <button
                                type="button"
                                className="password-eye"
                                onClick={() => setShowPassword(!showPassword)}
                            >
                                {showPassword ? <FiEyeOff /> : <FiEye />}
                            </button>

                        </div>

                        {errors.password && (
                            <small className="text-danger">
                                {errors.password}
                            </small>
                        )}

                        <p className="password-hint">
                            Use 8+ characters with a mix of letters,
                            numbers & symbols.
                        </p>

                        <button
                            type="submit"
                            className="continue-btn w-100"
                            disabled={!password || loading}
                        >
                            {loading ? "Creating account..." : "Create Account"}
                        </button>

                    </form>
                </>
            )}

            {/* STEP 6: OTP VERIFICATION */}
            {step === "otp" && (
                <div className="otp-screen">

                    <button
                        type="button"
                        className="back-btn"
                        onClick={handleBack}
                    >
                        <FiArrowLeft />
                    </button>

                    <div className="otp-heading">
                        <h3>Enter verification code</h3>

                        <p>
                            We sent a 6-digit code to {phoneDisplay}.
                        </p>
                    </div>

                    <div className="otp-inputs">

                        {otp.map((digit, index) => (
                            <input
                                key={index}
                                ref={(el) => {
                                    otpRefs.current[index] = el;
                                }}
                                type="text"
                                inputMode="numeric"
                                maxLength={1}
                                value={digit}
                                onChange={(e) =>
                                    handleOtpChange(
                                        e.target.value,
                                        index
                                    )
                                }
                                onKeyDown={(e) =>
                                    handleOtpKeyDown(e, index)
                                }
                                onPaste={
                                    index === 0
                                        ? handleOtpPaste
                                        : undefined
                                }
                                className={`otp-box ${
                                    errors.otp ? "is-invalid" : ""
                                }`}
                                aria-label={`OTP digit ${index + 1}`}
                            />
                        ))}

                    </div>

                    {errors.otp && (
                        <small className="text-danger">
                            {errors.otp}
                        </small>
                    )}

                    <div className="otp-resend">
                        <span>Didn't get a code?</span>

                        <button
                            type="button"
                            onClick={handleResendOtp}
                        >
                            Resend
                        </button>
                    </div>

                    <button
                        type="button"
                        className="continue-btn w-100"
                        disabled={otp.some(digit => digit === "")}
                        onClick={handleVerifyOtp}
                    >
                        Verify
                    </button>

                </div>
            )}

        </div>
    );
}

export default Login;
