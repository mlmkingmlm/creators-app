
import { useState, useEffect } from "react";
import "../../public/styles/BookingRequests.css";

const defaultRequests = [
    {
        id: 1,
        name: "Priya Sharma",
        username: "@priya.wellness",
        type: "Video",
        duration: "30 min",
        price: "₹1,500",
        date: "Thu, Oct 8",
        time: "4:00 – 4:30 PM",
        response: "Respond in 22h",
        message: "Excited to chat about my wellness routine — first time booking! I’d love tips on building a morning habit.",
        initial: "P",
        bookingCount: 1
    },
    {
        id: 2,
        name: "Rohan Mehta",
        username: "@rohan.lifts",
        type: "Voice",
        duration: "15 min",
        price: "₹800",
        date: "Fri, Oct 9",
        time: "11:00 – 11:15 AM",
        response: "Respond in 40h",
        message: "Quick fitness Q&A, following up on your last reel.",
        initial: "R",
        bookingCount: 1
    }
];

const defaultUpcoming = [
    {
        id: 101,
        name: "Kabir Singh",
        date: "5",
        day: "TODAY",
        time: "4:00 – 4:30 PM",
        type: "Video",
        duration: "30 min",
        price: "₹1,500",
        status: "Starts in 8 min",
        initial: "K"
    },
    {
        id: 102,
        name: "Ananya Rao",
        date: "7",
        day: "WED",
        time: "6:00 – 6:15 PM",
        type: "Voice",
        duration: "15 min",
        price: "₹800",
        initial: "A"
    },
    {
        id: 103,
        name: "Meera Iyer",
        date: "10",
        day: "SAT",
        time: "12:00 – 12:30 PM",
        type: "Video",
        duration: "30 min",
        price: "₹1,500",
        initial: "M"
    }
];

const readStorage = (key, fallback) => {
    try {
        const saved = localStorage.getItem(key);
        return saved ? JSON.parse(saved) : fallback;
    } catch {
        return fallback;
    }
};

function BookingRequests({ onManageAvailability }) {

    const [requests, setRequests] = useState(() =>
        readStorage("bookingRequests", defaultRequests)
    );

    const [upcoming, setUpcoming] = useState(() =>
        readStorage("upcomingBookings", defaultUpcoming)
    );

    const [activeCall, setActiveCall] = useState(null);
    const [notification, setNotification] = useState("");
    const [lastAction, setLastAction] = useState(null);

    const [declineCall, setDeclineCall] = useState(null);
    const [declineReason, setDeclineReason] = useState(
        "I'm not available then"
    );
    const [declineMessage, setDeclineMessage] = useState("");
    const [sendBookingLink, setSendBookingLink] = useState(true);

    const handleAccept = (request) => {
        const confirmedBooking = {
            ...request,
            id: Date.now(),
            day: request.date.split(",")[0].toUpperCase(),
            date: request.date.split(",")[1]?.trim() || request.date,
            status: "Confirmed",
            acceptedAt: new Date().toISOString()
        };

        setLastAction({
            type: "accept",
            request: request,
            booking: confirmedBooking
        });

        setRequests(prev =>
            prev.filter(item => item.id !== request.id)
        );

        setUpcoming(prev => [
            confirmedBooking,
            ...prev
        ]);

        setActiveCall(null);

        setNotification(`${request.name}'s booking accepted`);
    };

    // Open decline modal
    const openDeclineModal = (request) => {
        setDeclineCall(request);
        setDeclineReason("I'm not available then");
        setDeclineMessage("");
        setSendBookingLink(true);
    };

    // Confirm decline
    const handleConfirmDecline = () => {
        if (!declineCall) return;

        const request = declineCall;

        setLastAction({
            type: "decline",
            request
        });

        setRequests(prev =>
            prev.filter(item => item.id !== request.id)
        );

        console.log("Decline details:", {
            request,
            reason: declineReason,
            message: declineMessage,
            sendBookingLink
        });

        setNotification(`${request.name}'s request declined`);

        setDeclineCall(null);
        setActiveCall(null);
    };

    const handleUndo = () => {
        if (!lastAction) return;

        if (lastAction.type === "accept") {
            setUpcoming(prev =>
                prev.filter(item => item.id !== lastAction.booking.id)
            );

            setRequests(prev => [
                lastAction.request,
                ...prev
            ]);
        }

        if (lastAction.type === "decline") {
            setRequests(prev => [
                lastAction.request,
                ...prev
            ]);
        }

        setLastAction(null);
        setNotification("Last action undone");
    };

    useEffect(() => {
        localStorage.setItem(
            "bookingRequests",
            JSON.stringify(requests)
        );
    }, [requests]);

    useEffect(() => {
        localStorage.setItem(
            "upcomingBookings",
            JSON.stringify(upcoming)
        );
    }, [upcoming]);

    const allBookings = [...requests, ...upcoming];

    const statItems = [
        ["Pending requests", requests.length],
        [
            "Total video calls",
            allBookings.filter(item => item.type === "Video").length
        ],
        [
            "Total audio calls",
            allBookings.filter(item => item.type === "Voice").length
        ],
        ["Total bookings", allBookings.length]
    ];

    return (
        <div className="booking-requests">

            {/* Header */}
            <div className="booking-dashboard-header">
                <div>
                    <h2>Bookings</h2>
                    <p>
                        Manage 1:1 call requests from fans and brands,
                        and your upcoming calls.
                    </p>
                </div>

                <button
                    className="manage-availability-btn"
                    onClick={onManageAvailability}
                >
                    <i className="bi bi-calendar3"></i>
                    Manage availability & Pricing
                </button>
            </div>

            {/* Statistics */}
            <div className="booking-stats">
                {statItems.map((item, index) => (
                    <div className="booking-stat-card" key={index}>
                        <div className="stat-inner">
                            <img
                                src="/assets/Broadcast.svg"
                                className="mt-1"
                                alt=""
                            />

                            <div>
                                <p>{item[0]}</p>
                                <h3>{item[1]}</h3>
                            </div>
                        </div>

                        <div className="stat-growth d-flex gap-2">
                            <img src="/assets/TrendUp.svg" alt="" />
                            <strong>+12</strong> from last week
                        </div>
                    </div>
                ))}
            </div>

            <div className="booking-dashboard-divider"></div>

            {/* Main Content */}
            <div className="booking-content-grid">

                <div className="booking-left-content">

                    <div className="d-flex justify-content-end w-100">
                        <p className="calls">
                            Past calls
                            <img src="/assets/CaretRight.svg" alt="" />
                        </p>
                    </div>

                    {/* Needs Response */}
                    <div className="section-heading">
                        <h6>
                            NEEDS YOUR RESPONSE
                            <span>{requests.length}</span>
                        </h6>

                        <small>
                            Unanswered requests expire after 48h,
                            or 2h before the call
                        </small>
                    </div>

                    <div className="request-list">
                        {requests.length > 0 ? (
                            requests.map(request => (
                                <div className="request-card" key={request.id}>

                                    <div className="request-top">
                                        <div className="request-user">
                                            <div className="user-initial">
                                                {request.initial}
                                            </div>

                                            <div>
                                                <h5>{request.name}</h5>
                                                <small>
                                                    {request.username} · First-time booking
                                                </small>
                                            </div>
                                        </div>

                                        <div className="request-price">
                                            <strong>{request.price}</strong>

                                            <span>
                                                <i className="bi bi-clock"></i>
                                                {request.response}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="request-date">
                                        <i className="bi bi-calendar3"></i>
                                        {request.date} · {request.time}
                                        <span>
                                            · {request.type} · {request.duration}
                                        </span>
                                    </div>

                                    <div className="request-actions">
                                        <button
                                            className="view-details-btn"
                                            onClick={() => setActiveCall(request)}
                                        >
                                            View details
                                            <i className="bi bi-chevron-right"></i>
                                        </button>

                                        <div>
                                            <button
                                                className="decline-btn"
                                                onClick={() => openDeclineModal(request)}
                                            >
                                                Decline
                                            </button>

                                            <button
                                                className="accept-btn"
                                                onClick={() => handleAccept(request)}
                                            >
                                                Accept
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="empty-requests">
                                No pending booking requests.
                            </div>
                        )}
                    </div>

                    {/* Upcoming */}
                    <div className="section-heading upcoming-heading">
                        <h6>
                            UPCOMING <span>{upcoming.length}</span>
                        </h6>
                    </div>

                    <div className="upcoming-list">
                        {upcoming.map(call => (
                            <div className="upcoming-row" key={call.id}>

                                <div className={`upcoming-date ${call.day === "TODAY" ? "today" : ""}`}>
                                    <small>{call.day}</small>
                                    <strong>{call.date}</strong>
                                </div>

                                <div className="upcoming-user">
                                    <div className="user-initial">
                                        {call.initial}
                                    </div>

                                    <div>
                                        <h5>{call.name}</h5>

                                        <p>
                                            <i className={`bi ${call.type === "Video" ? "bi-camera-video" : "bi-telephone"}`}></i>
                                            {call.time} · {call.type} · {call.duration} · {call.price}
                                        </p>
                                    </div>
                                </div>

                                <div className="upcoming-actions">
                                    {call.status ? (
                                        <>
                                            <span className="starts-status">
                                                <i className="bi bi-clock"></i>
                                                {call.status}
                                            </span>

                                            <button
                                                className="join-call-btn"
                                                onClick={() => setActiveCall(call)}
                                            >
                                                <i className="bi bi-camera-video"></i>
                                                Join
                                            </button>
                                        </>
                                    ) : (
                                        <button
                                            className="details-btn"
                                            onClick={() => setActiveCall(call)}
                                        >
                                            Details
                                        </button>
                                    )}

                                    <button
                                        className="more-btn"
                                        onClick={() => setActiveCall(call)}
                                    >
                                        ···
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Right Side */}
                <aside className="booking-right-content">

                    <div className="next-call-card">
                        <div className="next-call-top">
                            <span>Next call</span>
                            <small>in 8 min</small>
                        </div>

                        <div className="next-call-user">
                            <div className="next-call-avatar">K</div>

                            <div>
                                <h5>Kabir Singh</h5>
                                <p>Today · 4:00 PM · Video · 30 min</p>
                            </div>
                        </div>

                        <button onClick={() => setActiveCall(upcoming[0])}>
                            Join call
                        </button>

                        <small>
                            Check your camera and mic in the lobby before Kabir joins.
                        </small>
                    </div>

                    <div className="ai-agent-card">
                        <i className="bi bi-stars"></i>

                        <p>
                            Your AI agent spoke with 2 brands — Zomato and Lenskart
                        </p>

                        <button>
                            View all <i className="bi bi-chevron-right"></i>
                        </button>
                    </div>

                </aside>
            </div>

            {/* Details Panel */}
            {activeCall && (
                <div
                    className="booking-details-overlay"
                    onClick={() => setActiveCall(null)}
                >
                    <div
                        className="booking-details-panel"
                        onClick={e => e.stopPropagation()}
                    >

                        {/* Header */}
                        <div className="details-header">
                            <div className="details-user">
                                <div className="details-avatar">
                                    {activeCall.initial}
                                </div>

                                <div className="details-user-info">
                                    <h3>{activeCall.name}</h3>

                                    <p>
                                        {activeCall.username || "@creator"} · Fan since Aug 2026
                                    </p>

                                    <div className="details-badges">
                                        <span>First-time booking</span>

                                        <span className="response-badge">
                                            <i className="bi bi-clock"></i>
                                            {activeCall.response || "Upcoming booking"}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <button
                                className="details-close"
                                onClick={() => setActiveCall(null)}
                                aria-label="Close details"
                            >
                                <i className="bi bi-x-lg"></i>
                            </button>
                        </div>

                        <div className="details-divider"></div>

                        {/* Booking Information */}
                        <div className="details-content">

                            <div className="details-info-row">
                                <div className="details-info-icon">
                                    <i className="bi bi-camera-video"></i>
                                </div>

                                <div>
                                    <p>Call</p>
                                    <strong>
                                        {activeCall.type} call · {activeCall.duration}
                                    </strong>
                                </div>
                            </div>

                            <div className="details-info-row">
                                <div className="details-info-icon">
                                    <i className="bi bi-calendar3"></i>
                                </div>

                                <div>
                                    <p>When</p>

                                    <strong>
                                        {activeCall.date || activeCall.day} · {activeCall.time} IST
                                    </strong>

                                    {requests.some(item => item.id === activeCall.id) && (
                                        <small>
                                            1 other request for this time — the first one you accept gets the slot
                                        </small>
                                    )}
                                </div>
                            </div>

                            <div className="details-info-row">
                                <div className="details-info-icon">
                                    <i className="bi bi-wallet2"></i>
                                </div>

                                <div>
                                    <p>Payment</p>

                                    <strong>
                                        {activeCall.price || "Booking confirmed"} paid
                                    </strong>

                                    <small>
                                        Held safely until you accept. Refunded automatically if you decline.
                                    </small>
                                </div>
                            </div>

                            {/* Message */}
                            <div className="details-message">
                                <strong>
                                    Message from {activeCall.name?.split(" ")[0]}
                                </strong>

                                <p>
                                    {activeCall.message ||
                                        "Excited to chat with you! Looking forward to our first call."}
                                </p>
                            </div>
                        </div>

                        {/* Bottom Actions */}
                        {requests.some(item => item.id === activeCall.id) && (
                            <div className="details-footer">

                                <button
                                    className="decline-btn"
                                    onClick={() => {
                                        openDeclineModal(activeCall);
                                        setActiveCall(null);
                                    }}
                                >
                                    Decline
                                </button>

                                <button
                                    className="accept-btn"
                                    onClick={() => {
                                        handleAccept(activeCall);
                                        setActiveCall(null);
                                    }}
                                >
                                    Accept
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Decline Confirmation Modal */}
            {declineCall && (
                <div
                    className="decline-modal-overlay"
                    onClick={() => setDeclineCall(null)}
                >
                    <div
                        className="decline-modal"
                        onClick={e => e.stopPropagation()}
                    >

                        <button
                            className="decline-modal-close"
                            onClick={() => setDeclineCall(null)}
                        >
                            <i className="bi bi-x-lg"></i>
                        </button>

                        <h2>
                            Decline {declineCall.name.split(" ")[0]}'s request?
                        </h2>

                        <p className="decline-subtitle">
                            {declineCall.date} · {declineCall.time}
                            {" · "}{declineCall.type}
                            {" · "}{declineCall.duration}
                            {" · "}{declineCall.price}
                        </p>

                        {/* Reason */}
                        <div className="decline-section">
                            <label>Reason</label>

                            <div className="decline-reasons">
                                {[
                                    "I'm not available then",
                                    "Not something I offer",
                                    "Fully booked this week",
                                    "Other"
                                ].map(reason => (
                                    <button
                                        key={reason}
                                        type="button"
                                        className={`reason-chip ${declineReason === reason ? "selected" : ""
                                            }`}
                                        onClick={() => setDeclineReason(reason)}
                                    >
                                        {reason}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Message */}
                        <div className="decline-section">
                            <label>
                                Message for {declineCall.name.split(" ")[0]}
                                <span> (optional)</span>
                            </label>

                            <p className="decline-help">
                                They will see this. A short note on why helps.
                            </p>

                            <div className="decline-textarea-wrapper">
                                <textarea
                                    maxLength={300}
                                    value={declineMessage}
                                    onChange={e => setDeclineMessage(e.target.value)}
                                    placeholder="e.g. “So sorry, I'm travelling that day — would love to chat another time!”"
                                />

                                <small>
                                    {declineMessage.length} / 300
                                </small>
                            </div>
                        </div>

                        {/* Booking Link Checkbox */}
                        <label className="send-link-option">
                            <input
                                type="checkbox"
                                checked={sendBookingLink}
                                onChange={e => setSendBookingLink(e.target.checked)}
                            />

                            <span>
                                <strong>
                                    Send my booking link so {declineCall.name.split(" ")[0]} can pick another time
                                </strong>

                                <small>
                                    They'll see your open times for the next 30 days.
                                </small>
                            </span>
                        </label>

                        {/* Refund Notice */}
                        <div className="refund-notice">
                            <i className="bi bi-calendar-event"></i>

                            <span>
                                {declineCall.name.split(" ")[0]} gets their{" "}
                                {declineCall.price} back automatically.
                                The slot opens up for others.
                            </span>
                        </div>

                        {/* Modal Footer */}
                        <div className="decline-modal-footer">
                            <button
                                className="cancel-decline-btn"
                                onClick={() => setDeclineCall(null)}
                            >
                                Cancel
                            </button>

                            <button
                                className="confirm-decline-btn"
                                onClick={handleConfirmDecline}
                            >
                                Decline request
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Notification */}
            {notification && (
                <div className="booking-toast">
                    <i className="bi bi-check-circle"></i>

                    {notification}

                    {lastAction && (
                        <button onClick={handleUndo}>
                            Undo
                        </button>
                    )}

                    <button
                        onClick={() => {
                            setNotification("");
                            setLastAction(null);
                        }}
                        aria-label="Close notification"
                    >
                        ×
                    </button>
                </div>
            )}

        </div>
    );
}

export default BookingRequests;
