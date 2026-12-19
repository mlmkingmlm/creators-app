
import { useState, useEffect } from "react";
import PhotoCropModal from "../components/PhotoCropModal";
import storage from "../utils/storage.js";
import "../../public/styles/Profile.css";

function ProfileCompletion({ onContinue }) {
    const [firstName, setFirstName] = useState("");
    const [lastName, setLastName] = useState("");
    const [username, setUsername] = useState("");

    const [profileImage, setProfileImage] = useState("");
    const [selectedImage, setSelectedImage] = useState(null);

    const [errors, setErrors] = useState({
        profileImage: "A profile photo is required"
    });

    // Load saved profile
    useEffect(() => {
        const savedProfile = storage.get("creatorProfile", null);

        if (savedProfile) {
            setFirstName(savedProfile.firstName || "");
            setLastName(savedProfile.lastName || "");
            setUsername(savedProfile.username || "");
            setProfileImage(savedProfile.profileImage || "");

            if (savedProfile.profileImage) {
                setErrors({});
            }
        }
    }, []);

    // Validate fields
    const validateField = (name, value) => {
        const trimmedValue = value.trim();

        switch (name) {
            case "firstName":
                if (!trimmedValue) {
                    return "First name is required";
                }

                if (trimmedValue.length < 2) {
                    return "First name must contain at least 2 characters";
                }

                if (!/^[a-zA-Z\s'-]+$/.test(trimmedValue)) {
                    return "Enter a valid first name";
                }

                return "";

            case "lastName":
                if (!trimmedValue) {
                    return "Last name is required";
                }

                if (trimmedValue.length < 2) {
                    return "Last name must contain at least 2 characters";
                }

                if (!/^[a-zA-Z\s'-]+$/.test(trimmedValue)) {
                    return "Enter a valid last name";
                }

                return "";

            case "username":
                if (!trimmedValue) {
                    return "Username is required";
                }

                if (trimmedValue.length < 3) {
                    return "Username must contain at least 3 characters";
                }

                if (trimmedValue.length > 20) {
                    return "Username cannot exceed 20 characters";
                }

                if (!/^[a-z0-9_]+$/.test(trimmedValue)) {
                    return "Only lowercase letters, numbers and underscore are allowed";
                }

                return "";

            default:
                return "";
        }
    };

    // Validate complete form
    const validateForm = () => {
        const newErrors = {
            firstName: validateField("firstName", firstName),
            lastName: validateField("lastName", lastName),
            username: validateField("username", username),
            profileImage: profileImage
                ? ""
                : "A profile photo is required"
        };

        Object.keys(newErrors).forEach((key) => {
            if (!newErrors[key]) {
                delete newErrors[key];
            }
        });

        setErrors(newErrors);

        return Object.keys(newErrors).length === 0;
    };

    // Handle image selection
    const handleImageChange = (e) => {
        const file = e.target.files?.[0];

        if (!file) return;

        const allowedTypes = [
            "image/jpeg",
            "image/png"
        ];

        // File type validation
        if (!allowedTypes.includes(file.type)) {
            setErrors((prev) => ({
                ...prev,
                profileImage:
                    "Invalid file. Please use a PNG or JPG image."
            }));

            e.target.value = "";
            return;
        }

        // File size validation - 5 MB
        if (file.size > 5 * 1024 * 1024) {
            setErrors((prev) => ({
                ...prev,
                profileImage:
                    "This file is too large. Please use a PNG or JPG under 5MB."
            }));

            e.target.value = "";
            return;
        }

        // Valid image
        setErrors((prev) => ({
            ...prev,
            profileImage: ""
        }));

        const imageUrl = URL.createObjectURL(file);

        setSelectedImage(imageUrl);

        e.target.value = "";
    };

    // Update form fields
    const handleFieldChange = (name, value) => {
        const updatedValue =
            name === "username"
                ? value.toLowerCase()
                    .replace(/[^a-z0-9_]/g, "")
                    .slice(0, 20)
                : value;

        if (name === "firstName") {
            setFirstName(updatedValue);
        }

        if (name === "lastName") {
            setLastName(updatedValue);
        }

        if (name === "username") {
            setUsername(updatedValue);
        }

        setErrors((prev) => ({
            ...prev,
            [name]: validateField(name, updatedValue)
        }));
    };

    // Form validity
    const isValid =
        firstName.trim().length >= 2 &&
        lastName.trim().length >= 2 &&
        username.trim().length >= 3 &&
        Boolean(profileImage) &&
        !validateField("firstName", firstName) &&
        !validateField("lastName", lastName) &&
        !validateField("username", username);

    // Continue
    const handleContinue = () => {
        if (!validateForm()) return;

        const profileData = {
            firstName: firstName.trim(),
            lastName: lastName.trim(),
            username: username.trim(),
            profileImage
        };

        const saved = storage.set(
            "creatorProfile",
            profileData
        );

        if (!saved) {
            setErrors((prev) => ({
                ...prev,
                general: "Unable to save profile. Please try again."
            }));
            return;
        }

        onContinue?.(profileData);
    };

    return (
        <div className="profile-card">

            <div className="profile-heading text-center">
                <h2>Complete your profile</h2>
                <p>This is how fans will see you.</p>
            </div>

            {/* Profile Image */}
            <div className="profile-image-wrapper">

                <label
                    htmlFor="profile-upload"
                    className={`profile-upload ${errors.profileImage ? "border-danger" : ""
                        }`}
                >
                    {profileImage ? (
                        <img
                            src={profileImage}
                            className="w-100 h-100"
                            alt="Profile"
                        />
                    ) : (
                        <img
                            src="/assets/User.svg"
                            className="user-icon"
                            alt="Profile"
                        />
                    )}

                    {!profileImage && (
                        <span className="upload-plus">
                            +
                        </span>
                    )}
                </label>

                <input
                    type="file"
                    id="profile-upload"
                    accept="image/png,image/jpeg"
                    hidden
                    onChange={handleImageChange}
                />

            </div>

            {/* Profile Image Error */}
            {errors.profileImage && (
                <div className="profile-image-error text-center">
                    <small className="text-danger">
                        <i className="bi bi-exclamation-triangle me-2"></i>
                        {errors.profileImage}
                    </small>
                </div>
            )}

            {profileImage && (
                <label
                    className="replace-photo w-100 text-center"
                    htmlFor="profile-upload"
                >
                    Replace Photo
                </label>
            )}

            {/* Profile Form */}
            <div className="profile-form">

                <div className="row g-2 mb-3">

                    {/* First Name */}
                    <div className="col-6">
                        <label className="form-label">
                            First Name
                        </label>

                        <input
                            type="text"
                            className={`form-control ${errors.firstName ? "is-invalid" : ""
                                }`}
                            placeholder="First name"
                            value={firstName}
                            onChange={(e) =>
                                handleFieldChange(
                                    "firstName",
                                    e.target.value
                                )
                            }
                        />

                        {errors.firstName && (
                            <small className="text-danger">
                                {errors.firstName}
                            </small>
                        )}
                    </div>

                    {/* Last Name */}
                    <div className="col-6">
                        <label className="form-label">
                            Last Name
                        </label>

                        <input
                            type="text"
                            className={`form-control ${errors.lastName ? "is-invalid" : ""
                                }`}
                            placeholder="Last name"
                            value={lastName}
                            onChange={(e) =>
                                handleFieldChange(
                                    "lastName",
                                    e.target.value
                                )
                            }
                        />

                        {errors.lastName && (
                            <small className="text-danger">
                                {errors.lastName}
                            </small>
                        )}
                    </div>

                </div>

                {/* Username */}
                <div className="mb-2">
                    <label className="form-label">
                        Username
                    </label>

                    <input
                        type="text"
                        className={`form-control ${errors.username ? "is-invalid" : ""
                            }`}
                        placeholder="Choose a username"
                        value={username}
                        onChange={(e) =>
                            handleFieldChange(
                                "username",
                                e.target.value
                            )
                        }
                    />

                    {errors.username && (
                        <small className="text-danger">
                            {errors.username}
                        </small>
                    )}

                    <div className="username-preview">
                        creators.app/{username || "username"}
                    </div>
                </div>

                {errors.general && (
                    <small className="text-danger d-block mb-2">
                        {errors.general}
                    </small>
                )}

                <button
                    className="profile-continue-btn w-100"
                    disabled={!isValid}
                    onClick={handleContinue}
                >
                    Continue
                </button>

            </div>

            {/* Photo Crop Modal */}
            {selectedImage && (
                <PhotoCropModal
                    image={selectedImage}
                    onClose={() => {
                        URL.revokeObjectURL(selectedImage);
                        setSelectedImage(null);
                    }}
                    onSave={(croppedImage) => {
                        // Base64 image save in state
                        setProfileImage(croppedImage);

                        setErrors((prev) => ({
                            ...prev,
                            profileImage: ""
                        }));

                        // Only revoke original selected image URL
                        URL.revokeObjectURL(selectedImage);
                        setSelectedImage(null);
                    }}
                />
            )}

        </div>
    );
}

export default ProfileCompletion;
