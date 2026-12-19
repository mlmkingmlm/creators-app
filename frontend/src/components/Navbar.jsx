
import { useState } from "react";
import { Link } from "react-router-dom";
import { FiMenu, FiX } from "react-icons/fi";
import "../../public/styles/Navbar.css";

function Navbar({ onSignIn }) {
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    const closeMenu = () => {
        setIsMenuOpen(false);
    };

    const handleSignIn = () => {
        closeMenu();
        onSignIn?.();
    };

    return (
        <nav className="navbar navbar-expand-lg px-3">
            <div className="container-fluid">

                {/* Logo */}
                <Link
                    className=""
                    to="/"
                    onClick={closeMenu}
                >
                    <span className="logo-box"></span>
                </Link>

                {/* Mobile Toggle */}
                <button
                    className="navbar-toggler"
                    type="button"
                    onClick={() => setIsMenuOpen(!isMenuOpen)}
                    aria-controls="mainNavbar"
                    aria-expanded={isMenuOpen}
                    aria-label="Toggle navigation"
                >
                    {isMenuOpen ? (
                        <FiX size={24} />
                    ) : (
                        <FiMenu size={24} />
                    )}
                </button>

                {/* Navigation Links */}
                <div
                    className={`collapse navbar-collapse justify-content-center ${
                        isMenuOpen ? "show" : ""
                    }`}
                    id="mainNavbar"
                >
                    <ul className="navbar-nav align-items-lg-center gap-lg-4 my-3 my-lg-0">

                        <li className="nav-item">
                            <Link
                                className="nav-link"
                                to="/"
                                onClick={closeMenu}
                            >
                                Nav 1
                            </Link>
                        </li>

                        <li className="nav-item">
                            <Link
                                className="nav-link"
                                to="/"
                                onClick={closeMenu}
                            >
                                Nav 2
                            </Link>
                        </li>

                        <li className="nav-item">
                            <Link
                                className="nav-link"
                                to="/"
                                onClick={closeMenu}
                            >
                                Nav 3
                            </Link>
                        </li>

                        <li className="nav-item">
                            <Link
                                className="nav-link"
                                to="/"
                                onClick={closeMenu}
                            >
                                Nav 4
                            </Link>
                        </li>

                    </ul>

                    {/* Mobile Actions */}
                    <div className="d-flex flex-column flex-lg-row align-items-stretch align-items-lg-center gap-3 d-lg-none mb-3">

                        <button
                            className="signin-link border-0 bg-transparent"
                            onClick={handleSignIn}
                        >
                            Sign In
                        </button>

                        <Link
                            to="/register"
                            className="btn creator-btn"
                            onClick={closeMenu}
                        >
                            Join as a Creator
                        </Link>

                    </div>
                </div>

                {/* Desktop Actions */}
                <div className="d-none d-lg-flex align-items-center gap-3">

                    <button
                        className="signin-link border-0 bg-transparent"
                        onClick={onSignIn}
                    >
                        Sign In
                    </button>

                    <Link
                        to="/register"
                        className="btn creator-btn"
                    >
                        Join as a Creator
                    </Link>

                </div>

            </div>
        </nav>
    );
}

export default Navbar;
