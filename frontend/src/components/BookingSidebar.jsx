
import { useState, useEffect } from "react";
import { NavLink } from "react-router-dom";
import storage from "../utils/storage.js";
import "../../public/styles/BookingSidebar.css";

function BookingSidebar() {
    const [profile, setProfile] = useState({
        firstName: "",
        lastName: "",
        username: "",
        profileImage: ""
    });

    const [email, setEmail] = useState("");

    // Load profile and authentication data
    useEffect(() => {
        const savedProfile = storage.get("creatorProfile", null);
        const savedSession = storage.get("creatorAuthSession", null);

        if (savedProfile) {
            setProfile(savedProfile);
        }

        if (savedSession) {
            setEmail(savedSession.email || "");
        }
    }, []);

    // Dynamic creator details
    const creatorName = [
        profile.firstName,
        profile.lastName
    ].filter(Boolean).join(" ") || "Creator";

    const username = profile.username || "username";

    const profileImage = profile.profileImage || "";

    // Profile initials fallback
    const initials = [
        profile.firstName?.charAt(0),
        profile.lastName?.charAt(0)
    ]
        .filter(Boolean)
        .join("")
        .toUpperCase() || "CR";

    return (
        <aside className="booking-sidebar">

            <div className="booking-brand">
                <span className="brand-icon"></span>
                <strong>Creators.app</strong>
            </div>

            <div className="website-label">
                YOUR WEBSITE
            </div>

            {/* Dynamic Website Link */}
            <div className="website-link">

                <span className="website-avatar">
                    {profileImage ? (
                        <img
                            src={profileImage}
                            alt={creatorName}
                            onError={(e) => {
                                e.currentTarget.style.display = "none";
                            }}
                        />
                    ) : (
                        initials
                    )}
                </span>

                <span className="link-heading">
                    creators.app/{username}
                </span>

                <i className="bi bi-chevron-right ms-auto"></i>

            </div>

            <div className="sidebar-label">
                OVERVIEW
            </div>

            <nav className="booking-nav">

                <NavLink
                    to="/bookings"
                    className="booking-nav-link bg-transparent border-0"
                >
                    <i className="bi bi-house-door"></i>
                    Home
                </NavLink>

                <NavLink
                    to="/bookings"
                    className="booking-nav-link active"
                >
                    <i className="bi bi-calendar3"></i>
                    Bookings
                </NavLink>

                <NavLink
                    to="/bookings"
                    className="booking-nav-link bg-transparent border-0"
                >
                    <i className="bi bi-chat-dots"></i>
                    Messages
                </NavLink>

                <NavLink
                    to="/bookings"
                    className="booking-nav-link bg-transparent border-0"
                >
                    <i className="bi bi-bar-chart"></i>
                    Analytics
                </NavLink>

            </nav>

            <div className="sidebar-label">
                MAIN
            </div>

            <nav className="booking-nav">

                <a
                    href="#"
                    className="booking-nav-link"
                    onClick={(e) => e.preventDefault()}
                >
                    <img
                        src="/assets/Handshake.svg"
                        alt=""
                    />

                    Brands & Work

                    <span className="notification-count">
                        3
                    </span>
                </a>

                <a
                    href="#"
                    className="booking-nav-link"
                    onClick={(e) => e.preventDefault()}
                >
                    <i className="bi bi-lightning"></i>
                    DM Automation
                </a>

                <a
                    href="#"
                    className="booking-nav-link"
                    onClick={(e) => e.preventDefault()}
                >
                    <i className="bi bi-images"></i>
                    Scheduling Posts
                </a>

            </nav>

            <div className="sidebar-label">
                MORE
            </div>

            <nav className="booking-nav">

                <a
                    href="#"
                    className="booking-nav-link"
                    onClick={(e) => e.preventDefault()}
                >
                    <i className="bi bi-wallet2"></i>
                    Wallet & Earnings
                </a>

                <a
                    href="#"
                    className="booking-nav-link"
                    onClick={(e) => e.preventDefault()}
                >
                    <i className="bi bi-book"></i>
                    Learn & Earn
                </a>

            </nav>

            {/* Dynamic Profile Section */}
            <div className="sidebar-profile">

                <span className="profile-avatar">

                    {profileImage ? (
                        <img
                            src={profileImage}
                            alt={creatorName}
                            onError={(e) => {
                                e.currentTarget.style.display = "none";
                            }}
                        />
                    ) : (
                        initials
                    )}

                </span>

                <div>
                    <strong>{creatorName}</strong>

                    <small>
                        {email || "No email available"}
                    </small>
                </div>

            </div>

        </aside>
    );
}

export default BookingSidebar;
