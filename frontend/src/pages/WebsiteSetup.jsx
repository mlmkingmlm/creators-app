
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import storage from "../utils/storage.js";
import "../../public/styles/WebsiteSetup.css";

const themes = [
    { name: "Purple", color: "#592EFF" },
    { name: "Charcoal", color: "#000100" },
    { name: "Orange", color: "#FF4D00" },
    { name: "Red", color: "#E9281F" },
];

const fonts = ["Geist", "Figtree", "DM Sans", "Urbanist"];

function WebsiteSetup() {
    const navigate = useNavigate();

    const [selectedColor, setSelectedColor] = useState("#5929F5");
    const [selectedFont, setSelectedFont] = useState("Geist");

    // Creator profile data
    const [creatorProfile, setCreatorProfile] = useState({
        firstName: "",
        lastName: "",
        username: "",
        profileImage: ""
    });

    // Load creator profile from localStorage
    useEffect(() => {
        const savedProfile = storage.get("creatorProfile", null);

        if (savedProfile) {
            setCreatorProfile(savedProfile);
        }
    }, []);

    // Dynamic profile values
    const creatorName = [
        creatorProfile.firstName,
        creatorProfile.lastName
    ].filter(Boolean).join(" ") || "Your Name";

    const creatorUsername =
        creatorProfile.username || "username";

    const creatorImage =
        creatorProfile.profileImage || "/assets/User.svg";

    // Complete website setup
    const handleComplete = () => {
        // Save website customization
        storage.set("creatorWebsiteSettings", {
            color: selectedColor,
            font: selectedFont
        });

        navigate("/bookings");
    };

    return (
        <div
            className="website-setup-page"
            style={{
                "--creator-color": selectedColor,
                "--creator-font": selectedFont,
            }}
        >

            <header className="setup-heading">
                <h2>Here's your website</h2>

                <p>
                    Preview and customize the look — you can always change this later.
                </p>
            </header>

            <main className="setup-content">

                {/* LEFT: Website Preview */}
                <section className="website-preview-section">

                    <div className="browser-preview">

                        <div className="browser-topbar">

                            <div className="browser-dots">
                                <span></span>
                                <span></span>
                                <span></span>
                            </div>

                            <div className="browser-url">
                                creators.app/{creatorUsername}
                            </div>

                        </div>

                        <div className="preview-website">

                            <nav className="preview-navbar">

                                <strong>Home</strong>
                                <span>Exclusive</span>

                                <div className="preview-nav-right">
                                    <span>Log In</span>
                                    <button>Join</button>
                                </div>

                            </nav>

                            <div className="container mt-3">

                                <div className="row">

                                    {/* LEFT COLUMN - 3 */}
                                    <div className="creator-left-column col-lg-4">

                                        <div className="creator-profile-card">

                                            <div className="creator-cover">

                                                <img
                                                    src={creatorImage}
                                                    alt="Creator cover"
                                                />

                                                <div className="creator-avatar">
                                                    <img
                                                        src={creatorProfile.profileImage || "/assets/User.svg"}
                                                        alt={`${creatorProfile.firstName} ${creatorProfile.lastName}`}
                                                        onError={(e) => {
                                                            e.currentTarget.src = "/assets/User.svg";
                                                        }}
                                                    />
                                                </div>

                                            </div>

                                            <div className="creator-info">

                                                <h3>
                                                    {creatorName}
                                                    <i className="bi bi-patch-check-fill"></i>
                                                </h3>

                                                <p>
                                                    Yoga teacher & wellness coach, slow living advocate.
                                                    Sharing what's helped me build a life that feels good,
                                                    one mindful step at a time
                                                    <span> see more</span>
                                                </p>

                                                <div className="creator-actions">

                                                    <button className="preview-primary-btn">
                                                        Send Enquiry
                                                    </button>

                                                    <button className="preview-secondary-btn">
                                                        Connect
                                                        <img
                                                            src="/assets/CaretDown.svg"
                                                            alt=""
                                                        />
                                                    </button>

                                                </div>

                                            </div>

                                            <div className="creator-highlights">

                                                <h4>Highlights</h4>

                                                <div className="highlight-list">

                                                    {[
                                                        "Yoga",
                                                        "Recipes",
                                                        "Studio",
                                                        "Q&A",
                                                        "Travel"
                                                    ].map((item) => (
                                                        <div
                                                            className="highlight-item"
                                                            key={item}
                                                        >

                                                            <div className="highlight-circle">
                                                                <img
                                                                    src="/assets/BtnShare.svg"
                                                                    alt=""
                                                                />
                                                            </div>

                                                            <span>{item}</span>

                                                        </div>
                                                    ))}

                                                </div>

                                            </div>

                                        </div>

                                    </div>

                                    {/* CENTER COLUMN - 6 */}
                                    <div className="creator-center-column col-lg-5">

                                        <div className="content-filters">

                                            <button className="filter-active">
                                                All
                                            </button>

                                            <button>
                                                Members Only
                                            </button>

                                            <button>
                                                Public
                                            </button>

                                        </div>

                                        <div className="recent-heading">

                                            <h4>Recent</h4>

                                            <span>
                                                <img
                                                    src="/assets/Pinned.svg"
                                                    alt=""
                                                />
                                                Pinned · 1h ago
                                            </span>

                                        </div>

                                        <div className="featured-gallery">

                                            <div className="gallery-main">
                                                <img
                                                    src="/assets/Image.svg"
                                                    alt=""
                                                />
                                            </div>

                                            <div className="gallery-side">

                                                <div>
                                                    <img
                                                        src="/assets/Image.svg"
                                                        alt=""
                                                    />
                                                </div>

                                                <div>
                                                    <img
                                                        src="/assets/Image.svg"
                                                        alt=""
                                                    />
                                                </div>

                                                <div>
                                                    <img
                                                        src="/assets/Image.svg"
                                                        alt=""
                                                    />
                                                </div>

                                                <div className="gallery-more">
                                                    +3
                                                </div>

                                            </div>

                                        </div>

                                        <p className="post-caption">
                                            Sunday market haul + what's in my studio bag this week
                                        </p>

                                        <div className="text-post">

                                            <span>2h ago</span>

                                            <p>
                                                Three things I wish someone told me before my first year
                                                of teaching yoga: your body will not look like your
                                                students' bodies, rest is a practice not a reward,
                                                and the...
                                            </p>

                                        </div>

                                        <div className="text-post">

                                            <span>5h ago</span>

                                            <p>
                                                A little reminder that consistency is not about
                                                perfection. Keep showing up for yourself.
                                            </p>

                                        </div>

                                        <div className="bottom-gallery">

                                            <div className="bottom-gallery-large">
                                                <img
                                                    src="/assets/Image.svg"
                                                    alt=""
                                                />
                                            </div>

                                            <div className="bottom-gallery-small">

                                                <div>
                                                    <img
                                                        src="/assets/Image.svg"
                                                        alt=""
                                                    />
                                                </div>

                                                <div>
                                                    <img
                                                        src="/assets/Image.svg"
                                                        alt=""
                                                    />
                                                </div>

                                            </div>

                                        </div>

                                        <div className="text-post">
                                            <span>5h ago</span>
                                        </div>

                                    </div>

                                    {/* RIGHT COLUMN - 4 */}
                                    <div className="creator-right-column col-lg-3">

                                        <div className="upcoming-event-card">

                                            <div className="event-label">

                                                <img
                                                    src="/assets/Ellipse.svg"
                                                    alt=""
                                                />

                                                UPCOMING EVENT

                                            </div>

                                            <div className="event-content">

                                                <h4>
                                                    Live Q&A: Building a Slow Morning Routine
                                                </h4>

                                                <button>
                                                    Set Reminder
                                                </button>

                                            </div>

                                        </div>

                                        <div className="subscription-heading">

                                            <h4>Subscriptions</h4>
                                            <span>View all</span>

                                        </div>

                                        <div className="subscription-card">

                                            <div className="subscription-plan">

                                                <h5>Community</h5>

                                                <h3>
                                                    ₹199 <small>/mo</small>
                                                </h3>

                                                <p>
                                                    Community posts & lives
                                                </p>

                                                <button>
                                                    Subscribe
                                                </button>

                                            </div>

                                        </div>

                                        <div className="subscription-card">

                                            <div className="subscription-plan">

                                                <h5>Inner Circle</h5>

                                                <h3>
                                                    ₹599 <small>/mo</small>
                                                </h3>

                                                <p>
                                                    Everything + 1:1 access
                                                </p>

                                                <button>
                                                    Subscribe
                                                </button>

                                            </div>

                                        </div>

                                    </div>

                                </div>

                            </div>

                        </div>

                    </div>

                </section>

                {/* RIGHT: Customization Panel */}
                <section className="customize-section">

                    <div className="customize-card">

                        <h3>Make it yours</h3>

                        <p>
                            Pick a look for your site. You can change this anytime.
                        </p>

                        {/* Color Selection */}
                        <div className="customize-group">

                            <label>Color</label>

                            <div className="color-options">

                                {themes.map((theme) => (
                                    <button
                                        key={theme.name}
                                        className={`color-option ${selectedColor === theme.color
                                                ? "active"
                                                : ""
                                            }`}
                                        onClick={() =>
                                            setSelectedColor(theme.color)
                                        }
                                        title={theme.name}
                                        type="button"
                                    >

                                        <span
                                            style={{
                                                backgroundColor: theme.color
                                            }}
                                        ></span>

                                        <small>{theme.name}</small>

                                    </button>
                                ))}

                            </div>

                        </div>

                        {/* Font Selection */}
                        <div className="customize-group font-group">

                            <label>Font</label>

                            <div className="font-options">

                                {fonts.map((font) => (
                                    <button
                                        key={font}
                                        type="button"
                                        className={`font-option ${selectedFont === font
                                                ? "active"
                                                : ""
                                            }`}
                                        onClick={() =>
                                            setSelectedFont(font)
                                        }
                                    >

                                        <span className="font-icon">
                                            Aa
                                        </span>

                                        <span>{font}</span>

                                    </button>
                                ))}

                            </div>

                        </div>

                    </div>

                    <div className="customize-info-card">

                        <p>
                            <img
                                src="/assets/Image.svg"
                                alt=""
                            />
                            Post exclusive content for your subscribers
                        </p>

                        <p>
                            <img
                                src="/assets/Card.svg"
                                alt=""
                            />
                            Sell memberships & one-off content
                        </p>

                        <p>
                            <img
                                src="/assets/Link.svg"
                                alt=""
                            />
                            Replace every other bio link with this one
                        </p>

                    </div>

                </section>

            </main>

            {/* Footer */}
            <footer className="setup-footer">

                <button
                    className="complete-setup-btn"
                    onClick={handleComplete}
                >
                    Complete Building the Website
                </button>

                <button
                    className="skip-setup-btn"
                    onClick={handleComplete}
                >
                    Skip to Dashboard
                </button>

            </footer>

        </div>
    );
}

export default WebsiteSetup;
