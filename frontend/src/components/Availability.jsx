
import { useState, useEffect } from "react";
import "../../public/styles/Availability.css";
import UnavailableDaysModal from "./UnavailableDaysModal";
import CopyHoursPopover from "./CopyHoursPopover";

const STORAGE_KEY = "creatorAvailability";

const initialDays = [
    { day: "Monday", enabled: true, slots: ["10:00 AM – 1:00 PM", "3:00 – 6:00 PM"] },
    { day: "Tuesday", enabled: true, slots: ["10:00 AM – 1:00 PM", "2:00 – 6:00 PM"] },
    { day: "Wednesday", enabled: true, slots: ["10:00 AM – 6:00 PM"] },
    { day: "Thursday", enabled: true, slots: ["11:00 AM – 1:00 PM", "2:00 – 6:00 PM"] },
    { day: "Friday", enabled: true, slots: ["10:00 AM – 4:00 PM"] },
    { day: "Saturday", enabled: true, slots: ["11:00 AM – 2:00 PM"] },
    { day: "Sunday", enabled: false, slots: [] }
];

// Read saved data
const getSavedAvailability = () => {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        return saved ? JSON.parse(saved) : null;
    } catch (error) {
        console.error("Availability read error:", error);
        return null;
    }
};

// Generate 30-minute time options for the entire day
const generateTimeOptions = () => {
    const options = [];

    for (let hour = 0; hour < 24; hour++) {
        for (const minute of [0, 30]) {
            const period = hour >= 12 ? "PM" : "AM";
            const displayHour = hour % 12 || 12;

            const label = `${displayHour}:${String(minute).padStart(2, "0")} ${period}`;

            options.push({
                label,
                value: hour * 60 + minute
            });
        }
    }

    return options;
};

const timeOptions = generateTimeOptions();

// Convert 12-hour time to minutes
const convertToMinutes = (time) => {
    const match = time.match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i);

    if (!match) return null;

    let hours = Number(match[1]);
    const minutes = Number(match[2]);
    const period = match[3].toUpperCase();

    if (hours === 12) hours = 0;
    if (period === "PM") hours += 12;

    return hours * 60 + minutes;
};

// Parse existing slot strings
const getSlotMinutes = (slot) => {
    const [start, end] = slot.split("–").map(value => value.trim());

    const endPeriod = end.match(/AM|PM/i)?.[0];

    const normalizedStart = /(AM|PM)/i.test(start)
        ? start
        : `${start} ${endPeriod}`;

    return {
        start: convertToMinutes(normalizedStart),
        end: convertToMinutes(end)
    };
};

function Availability({ onBack, onSave }) {

    // Read the latest saved data whenever component mounts
    const [initialData] = useState(() => {
        const saved = getSavedAvailability();

        return {
            days: saved?.days || initialDays,
            timezone: saved?.timezone || "Asia/Kolkata (IST)",
            breakTime: saved?.breakTime || "15 min",
            notice: saved?.notice || "24 hours",
            bookAhead: saved?.bookAhead || "30 days ahead",
            unavailableDays: saved?.unavailableDays || []
        };
    });

    // Availability states
    const [days, setDays] = useState(initialData.days);
    const [timezone, setTimezone] = useState(initialData.timezone);
    const [breakTime, setBreakTime] = useState(initialData.breakTime);
    const [notice, setNotice] = useState(initialData.notice);
    const [bookAhead, setBookAhead] = useState(initialData.bookAhead);
    const [unavailableDays, setUnavailableDays] = useState(
        initialData.unavailableDays
    );

    // Compare current data with saved initial data
    const initialAvailability = JSON.stringify(initialData);

    const currentAvailability = JSON.stringify({
        days,
        timezone,
        breakTime,
        notice,
        bookAhead,
        unavailableDays
    });

    const hasChanges = currentAvailability !== initialAvailability;

    // UI states
    const [saved, setSaved] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [addingSlot, setAddingSlot] = useState(null);
    const [startTime, setStartTime] = useState("7:00 PM");
    const [endTime, setEndTime] = useState("9:00 PM");
    const [showUnavailableModal, setShowUnavailableModal] = useState(false);
    const [activeCopyDay, setActiveCopyDay] = useState(null);
    const [showLeaveModal, setShowLeaveModal] = useState(false);

    // Get existing occupied time intervals
    const getOccupiedSlots = (dayIndex) => {
        return days[dayIndex].slots
            .map(getSlotMinutes)
            .filter(slot => slot.start !== null && slot.end !== null);
    };

    // Check if a new slot overlaps an existing slot
    const hasTimeOverlap = (start, end, occupiedSlots) => {
        return occupiedSlots.some(slot =>
            start < slot.end && end > slot.start
        );
    };

    // Toggle availability of a day
    const toggleDay = (index) => {
        setDays(current =>
            current.map((item, i) =>
                i === index
                    ? { ...item, enabled: !item.enabled }
                    : item
            )
        );

        setSaved(false);
    };

    // Open add slot editor
    const addSlot = (index) => {
        setAddingSlot(index);
        setStartTime("7:00 PM");
        setEndTime("9:00 PM");
    };

    // Save a new time slot
    const saveSlot = (index) => {
        const newStart = convertToMinutes(startTime);
        const newEnd = convertToMinutes(endTime);

        if (
            newStart === null ||
            newEnd === null ||
            newEnd <= newStart
        ) {
            alert("End time must be after start time.");
            return;
        }

        const occupiedSlots = getOccupiedSlots(index);

        if (hasTimeOverlap(newStart, newEnd, occupiedSlots)) {
            alert("This time slot overlaps with an existing slot.");
            return;
        }

        setDays(current =>
            current.map((item, i) =>
                i === index
                    ? {
                        ...item,
                        slots: [
                            ...item.slots,
                            `${startTime} – ${endTime}`
                        ]
                    }
                    : item
            )
        );

        setAddingSlot(null);
        setSaved(false);
    };

    // Cancel new slot
    const cancelSlot = () => {
        setAddingSlot(null);
    };

    // Remove a time slot
    const removeSlot = (dayIndex, slotIndex) => {
        setDays(current =>
            current.map((item, i) =>
                i === dayIndex
                    ? {
                        ...item,
                        slots: item.slots.filter((_, j) => j !== slotIndex)
                    }
                    : item
            )
        );

        setSaved(false);
    };

    // Copy hours from one day to selected days
    const handleCopyHours = (sourceDay, targetDays) => {
        setDays(current => {
            const source = current.find(item => item.day === sourceDay);

            if (!source || !source.enabled || !source.slots.length) {
                return current;
            }

            return current.map(item =>
                targetDays.includes(item.day)
                    ? {
                        ...item,
                        enabled: true,
                        slots: [...source.slots]
                    }
                    : item
            );
        });

        setActiveCopyDay(null);
        setSaved(false);
    };

    // Save availability
    const saveAvailability = () => {
        if (!hasChanges || isSaving) return;

        setIsSaving(true);

        const availabilityData = {
            days,
            timezone,
            breakTime,
            notice,
            bookAhead,
            unavailableDays
        };

        try {
            localStorage.setItem(
                STORAGE_KEY,
                JSON.stringify(availabilityData)
            );

            setSaved(true);
            setShowLeaveModal(false);

            setTimeout(() => {
                setIsSaving(false);
                onSave?.();
            }, 1200);

        } catch (error) {
            console.error("Availability save failed:", error);
            setIsSaving(false);
            alert("Unable to save availability. Please try again.");
        }
    };

    // Handle back navigation
    const handleBack = () => {
        if (hasChanges) {
            setShowLeaveModal(true);
        } else {
            onBack?.();
        }
    };

    // Discard unsaved changes
    const handleDiscard = () => {
        setShowLeaveModal(false);
        onBack?.();
    };

    // Save changes and leave
    const handleSaveAndLeave = () => {
        saveAvailability();
    };

    useEffect(() => {
        const handleBeforeUnload = (event) => {
            if (!hasChanges) return;

            event.preventDefault();
            event.returnValue = "";
        };

        window.addEventListener("beforeunload", handleBeforeUnload);

        return () => {
            window.removeEventListener("beforeunload", handleBeforeUnload);
        };
    }, [hasChanges]);

    return (
        <>
            <section className="availability-page">

                {/* Header */}
                <div className="availability-header">

                    <div>
                        <button
                            className="availability-back"
                            onClick={handleBack}
                        >
                            <img src="/assets/LeftArrow.svg" alt="" />
                            Bookings
                        </button>

                        <h2>Availability</h2>

                        <p>
                            Set when people can book you, and what your calls cost.
                        </p>
                    </div>

                    <div className="availability-actions">

                        <select
                            value={timezone}
                            onChange={e => setTimezone(e.target.value)}
                            className="timezone-select"
                        >
                            <option value="Asia/Kolkata (IST)">Asia/Kolkata (IST)</option>
                            <option value="Asia/Dubai (GST)">Asia/Dubai (GST)</option>
                            <option value="Europe/London (GMT)">Europe/London (GMT)</option>
                            <option value="America/New_York (EST)">America/New_York (EST)</option>
                        </select>

                        <button
                            className="save-availability-btn"
                            onClick={saveAvailability}
                            disabled={!hasChanges || isSaving}
                        >
                            {isSaving ? "Saving..." : "Save availability"}
                        </button>

                    </div>
                </div>

                {/* Main Grid */}
                <div className="availability-grid">

                    {/* Weekly Hours */}
                    <div className="weekly-hours-card">

                        <div className="availability-card-heading">
                            <h3>Weekly hours</h3>

                            <p>
                                Set when you’re free. Fans and brands book from these hours —
                                you approve every request. Brand calls follow your AI agent’s
                                hours while it’s on.
                            </p>
                        </div>

                        <div className="weekly-days">

                            {days.map((item, index) => (
                                <div className="weekly-day-row" key={item.day}>

                                    <label className="day-checkbox">

                                        <input
                                            type="checkbox"
                                            checked={item.enabled}
                                            onChange={() => toggleDay(index)}
                                        />

                                        <span className="custom-check"></span>

                                    </label>

                                    <strong className={!item.enabled ? "disabled-day" : ""}>
                                        {item.day}
                                    </strong>

                                    <div className="day-slots">

                                        {item.enabled ? (
                                            <>

                                                {/* Existing Slots */}
                                                {item.slots.map((slot, slotIndex) => (
                                                    <div className="time-slot" key={slotIndex}>

                                                        <span>{slot}</span>

                                                        <button
                                                            type="button"
                                                            className="remove-slot"
                                                            onClick={() => removeSlot(index, slotIndex)}
                                                            aria-label="Remove time slot"
                                                        >
                                                            ×
                                                        </button>

                                                    </div>
                                                ))}

                                                {/* New Slot Editor */}
                                                {addingSlot === index && (
                                                    <div className="new-slot-editor">

                                                        {/* Start Time */}
                                                        <select
                                                            value={startTime}
                                                            onChange={e => {
                                                                const value = e.target.value;
                                                                setStartTime(value);

                                                                const selectedMinutes = convertToMinutes(value);
                                                                const occupied = getOccupiedSlots(index);

                                                                const nextEnd = timeOptions.find(option =>
                                                                    option.value > selectedMinutes &&
                                                                    !hasTimeOverlap(
                                                                        selectedMinutes,
                                                                        option.value,
                                                                        occupied
                                                                    )
                                                                );

                                                                if (nextEnd) {
                                                                    setEndTime(nextEnd.label);
                                                                }
                                                            }}
                                                        >

                                                            {timeOptions.map(option => {
                                                                const occupied = getOccupiedSlots(index).some(slot =>
                                                                    option.value >= slot.start &&
                                                                    option.value < slot.end
                                                                );

                                                                return (
                                                                    <option
                                                                        key={option.value}
                                                                        value={option.label}
                                                                        disabled={occupied}
                                                                    >
                                                                        {option.label}
                                                                    </option>
                                                                );
                                                            })}

                                                        </select>

                                                        <span>–</span>

                                                        {/* End Time */}
                                                        <select
                                                            value={endTime}
                                                            onChange={e => setEndTime(e.target.value)}
                                                        >

                                                            {timeOptions.map(option => {
                                                                const start = convertToMinutes(startTime);
                                                                const occupied = hasTimeOverlap(
                                                                    start,
                                                                    option.value,
                                                                    getOccupiedSlots(index)
                                                                );

                                                                return (
                                                                    <option
                                                                        key={option.value}
                                                                        value={option.label}
                                                                        disabled={
                                                                            option.value <= start ||
                                                                            occupied
                                                                        }
                                                                    >
                                                                        {option.label}
                                                                    </option>
                                                                );
                                                            })}

                                                        </select>

                                                        <button
                                                            type="button"
                                                            className="save-slot-btn"
                                                            onClick={() => saveSlot(index)}
                                                        >
                                                            ✓
                                                        </button>

                                                        <button
                                                            type="button"
                                                            className="cancel-slot-btn"
                                                            onClick={cancelSlot}
                                                        >
                                                            ×
                                                        </button>

                                                    </div>
                                                )}

                                                {/* Add Slot */}
                                                <button
                                                    type="button"
                                                    className="add-slot-btn"
                                                    onClick={() => addSlot(index)}
                                                    aria-label={`Add time slot for ${item.day}`}
                                                >
                                                    +
                                                </button>

                                            </>
                                        ) : (
                                            <span className="unavailable-text">
                                                Unavailable
                                            </span>
                                        )}

                                    </div>

                                    {/* Copy Hours */}
                                    <div className="copy-action-wrapper">

                                        <button
                                            type="button"
                                            className="copy-hours-trigger"
                                            onClick={() =>
                                                setActiveCopyDay(
                                                    activeCopyDay === item.day
                                                        ? null
                                                        : item.day
                                                )
                                            }
                                        >
                                            Copy
                                        </button>

                                        {activeCopyDay === item.day && (
                                            <CopyHoursPopover
                                                sourceDay={item.day}
                                                weeklyHours={days}
                                                onCancel={() => setActiveCopyDay(null)}
                                                onCopy={handleCopyHours}
                                            />
                                        )}

                                    </div>

                                </div>
                            ))}

                        </div>

                        <div className="availability-note">
                            <span>♧</span>

                            <p>
                                Changes to your hours only apply to new bookings — calls
                                already booked won’t change. Every request needs your approval,
                                and unanswered requests expire after 48h or 2h before the call.
                            </p>
                        </div>

                    </div>

                    {/* Right Side */}
                    <aside className="availability-right">

                        {/* Unavailable Days */}
                        <div className="availability-side-card">

                            <h3>Unavailable days</h3>

                            <p>
                                No one can book you on these days. If your AI agent is on,
                                it still takes brand calls.
                            </p>

                            {unavailableDays.map((item) => {

                                const start = new Date(
                                    `${item.startDate || item.date}T00:00:00`
                                );

                                const end = new Date(
                                    `${item.endDate || item.startDate || item.date}T00:00:00`
                                );

                                const dateLabel = start.toLocaleDateString("en-US", {
                                    month: "short"
                                }).toUpperCase();

                                const dateText =
                                    start.getTime() === end.getTime()
                                        ? start.getDate()
                                        : `${start.getDate()}–${end.getDate()}`;

                                return (
                                    <div
                                        className="unavailable-date"
                                        key={item.id || `${item.startDate}-${item.endDate}`}
                                    >

                                        <div>
                                            <small>{dateLabel}</small>
                                            <strong>{dateText}</strong>
                                        </div>

                                        <div className="unavailable-date-info">
                                            <strong>
                                                {item.title || item.note || "Unavailable"}
                                            </strong>

                                            <span>
                                                Unavailable all day
                                            </span>
                                        </div>

                                        <button
                                            type="button"
                                            aria-label="Remove unavailable dates"
                                            onClick={() => {
                                                setUnavailableDays((current) =>
                                                    current.filter((date) => date !== item)
                                                );

                                                setSaved(false);
                                            }}
                                        >
                                            ×
                                        </button>

                                    </div>
                                );
                            })}

                            <button
                                className="add-unavailable-btn"
                                onClick={() => setShowUnavailableModal(true)}
                            >
                                Add unavailable days
                            </button>

                        </div>

                        {/* Booking Rules */}
                        <div className="availability-side-card booking-rules-card">

                            <h3>Booking rules</h3>

                            <p>Recommended settings — most creators keep these.</p>

                            <div className="booking-rule-row">
                                <span>Break between calls</span>

                                <select
                                    value={breakTime}
                                    onChange={e => setBreakTime(e.target.value)}
                                >
                                    <option>0 min</option>
                                    <option>5 min</option>
                                    <option>10 min</option>
                                    <option>15 min</option>
                                    <option>30 min</option>
                                    <option>60 min</option>
                                </select>
                            </div>

                            <div className="booking-rule-row">
                                <span>Notice before a booking</span>

                                <select
                                    value={notice}
                                    onChange={e => setNotice(e.target.value)}
                                >
                                    <option>1 hour</option>
                                    <option>6 hours</option>
                                    <option>12 hours</option>
                                    <option>24 hours</option>
                                    <option>48 hours</option>
                                </select>
                            </div>

                            <div className="booking-rule-row">
                                <span>Book up to</span>

                                <select
                                    value={bookAhead}
                                    onChange={e => setBookAhead(e.target.value)}
                                >
                                    <option>7 days ahead</option>
                                    <option>14 days ahead</option>
                                    <option>30 days ahead</option>
                                    <option>60 days ahead</option>
                                    <option>90 days ahead</option>
                                </select>
                            </div>

                            <button
                                className="reset-rules-btn"
                                onClick={() => {
                                    setBreakTime("15 min");
                                    setNotice("24 hours");
                                    setBookAhead("30 days ahead");
                                }}
                            >
                                Reset to recommended
                            </button>

                        </div>

                        {/* Barter Collaborations */}
                        <div className="availability-side-card barter-card">

                            <h3>Barter collaborations</h3>

                            <p>
                                Whether brands can offer you a product-exchange deal instead
                                of a paid one — based on your Instagram follower count.
                            </p>

                            <strong>
                                ● Available to you — under 10,000 Instagram followers
                            </strong>

                            <p>
                                AI never takes a barter call, even if your AI agent is on.
                                You’ll handle those yourself.
                            </p>

                        </div>

                    </aside>

                </div>

                {/* Success Toast */}
                {saved && (
                    <div className="availability-toast">
                        ✓ &nbsp; Availability saved · Your booked calls stay as they are
                    </div>
                )}

            </section>

            {/* Unavailable Days Modal */}
            {showUnavailableModal && (
                <UnavailableDaysModal
                    existingDates={unavailableDays}
                    onClose={() => setShowUnavailableModal(false)}
                    onSave={(data) => {
                        setUnavailableDays((prev) => [
                            ...prev,
                            data
                        ]);

                        setSaved(false);
                        setShowUnavailableModal(false);
                    }}
                />
            )}

            {showLeaveModal && (
                <div className="unsaved-modal-overlay">
                    <div className="unsaved-modal">

                        <h3>Save changes to availability?</h3>

                        <p>
                            You changed your weekly hours. If you leave now,
                            these changes won't be saved.
                        </p>

                        <div className="unsaved-modal-actions">

                            <button
                                className="discard-btn"
                                onClick={handleDiscard}
                            >
                                Discard
                            </button>

                            <button
                                className="save-leave-btn"
                                onClick={handleSaveAndLeave}
                                disabled={isSaving}
                            >
                                {isSaving ? "Saving..." : "Save and leave"}
                            </button>

                        </div>

                        <button
                            className="keep-editing-btn"
                            onClick={() => setShowLeaveModal(false)}
                        >
                            Keep editing
                        </button>

                    </div>
                </div>
            )}

        </>
    );
}

export default Availability;
