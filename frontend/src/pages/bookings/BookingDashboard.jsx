
import { useState } from "react";
import BookingSidebar from "../../components/BookingSidebar";
import Availability from "../../components/Availability";
import BookingRequests from "../../components/BookingRequests";
import "../../../public/styles/BookingDashboard.css";

function BookingsDashboard() {

    // Check setup completion
    const [bookingSetupComplete, setBookingSetupComplete] = useState(
        () => localStorage.getItem("bookingSetupComplete") === "true"
    );

    // Restore availability screen after refresh
    const [showAvailability, setShowAvailability] = useState(
        () => localStorage.getItem("bookingSetupStarted") === "true"
    );

    // Open availability screen
    const openAvailability = () => {
        localStorage.setItem("bookingSetupStarted", "true");
        setShowAvailability(true);
    };

    // Go back to setup screen
    const handleAvailabilityBack = () => {
        localStorage.setItem("bookingSetupStarted", "false");
        setShowAvailability(false);
    };

    // Save availability and mark setup as completed
    const handleAvailabilitySave = () => {
        localStorage.setItem("bookingSetupComplete", "true");
        localStorage.setItem("bookingSetupStarted", "false");

        setBookingSetupComplete(true);
        setShowAvailability(false);
    };

    return (
        <div className="bookings-layout">
            <BookingSidebar />

            <main className="bookings-main">

                {showAvailability ? (
                    <Availability
                        onBack={handleAvailabilityBack}
                        onSave={handleAvailabilitySave}
                    />
                ) : bookingSetupComplete ? (
                    <BookingRequests
                        onManageAvailability={openAvailability}
                    />
                ) : (
                    <>
                        {/* Page Heading */}
                        <div className="bookings-heading">
                            <h2>Bookings</h2>
                            <p>Get booked for 1:1 calls by fans and brands.</p>
                        </div>

                        {/* Hero Section */}
                        <section className="booking-hero">
                            <div className="booking-hero-content">
                                <span className="hero-label">
                                    BOOKINGS · 1:1 CALLS
                                </span>

                                <h1>
                                    Get paid for your time,
                                    <br />
                                    and let brands come to you
                                </h1>

                                <p>
                                    Fans book paid video or voice calls with you.
                                    Brands book calls to talk collabs. You set the
                                    hours and prices — and approve every request.
                                </p>

                                <button
                                    className="hero-setup-btn"
                                    onClick={openAvailability}
                                >
                                    Set up bookings
                                    <i className="bi bi-arrow-up-right"></i>
                                </button>

                                <small>
                                    Takes about 3 minutes. Nothing goes live until
                                    you share your link.
                                </small>
                            </div>

                            {/* Right Illustration */}
                            <div className="booking-hero-visual">
                                <div className="hero-circle circle-one"></div>
                                <div className="hero-circle circle-two"></div>
                                <div className="hero-circle circle-three"></div>

                                <div className="booking-request-card">
                                    <div className="request-avatar">P</div>

                                    <div className="request-details">
                                        <strong>Priya Sharma</strong>
                                        <span>Video · 30 min · Thu 4:00 PM</span>
                                    </div>

                                    <strong className="request-price">₹1,500</strong>

                                    <div className="request-actions">
                                        <button>Decline</button>
                                        <button>Accept</button>
                                    </div>
                                </div>

                                <div className="brand-notification">
                                    <img src="/assets/Handshake.svg" alt="" />
                                    Nike wants a collab call
                                </div>
                            </div>
                        </section>

                        {/* Get Started */}
                        <section className="booking-get-started">
                            <div className="get-started-header">
                                <span>GET STARTED · 2 STEPS + 2 OPTIONAL</span>

                                <div className="progress-info">
                                    <div className="progress-lines">
                                        <span></span>
                                        <span></span>
                                    </div>
                                    <small>0 of 2 done</small>
                                </div>
                            </div>

                            <div className="get-started-cards">
                                <div className="setup-step">
                                    <span className="step-number">1</span>

                                    <h3>Set your hours &amp; prices</h3>

                                    <p>
                                        Pick when people can book you and what each
                                        call costs — all on one page.
                                    </p>

                                    <button
                                        className="step-action-btn"
                                        onClick={openAvailability}
                                    >
                                        <i className="bi bi-calendar3"></i>
                                        Set hours &amp; prices
                                    </button>
                                </div>

                                <div className="setup-step">
                                    <span className="step-number">2</span>

                                    <h3>
                                        Let AI take brand calls
                                        <span className="optional-tag">Optional</span>
                                    </h3>

                                    <p>
                                        Your AI agent talks in your voice, finds out
                                        budget and timeline, and sends you a summary.
                                    </p>
                                </div>
                            </div>
                        </section>
                    </>
                )}

            </main>
        </div>
    );
}

export default BookingsDashboard;
