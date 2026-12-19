
import { useState } from "react";
import "../../public/styles/UnavailableDaysModal.css";

const formatDate = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
};

const parseDate = (value) => {
    if (!value) return null;

    if (value instanceof Date) return value;

    // Handle old ISO date strings and YYYY-MM-DD values
    const date = new Date(value);

    return Number.isNaN(date.getTime()) ? null : date;
};

const formatDisplayDate = (value, options = {}) => {
    const date = parseDate(value);

    if (!date) return "—";

    return date.toLocaleDateString("en-US", options);
};

function UnavailableDaysModal({
    onClose,
    onSave,
    existingDates = []
}) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [currentDate, setCurrentDate] = useState(
        new Date(today.getFullYear(), today.getMonth(), 1)
    );

    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");
    const [note, setNote] = useState("");

    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    const monthName = currentDate.toLocaleString("en-US", {
        month: "long",
        year: "numeric"
    });

    // Monday-first calendar
    const firstDay = (new Date(year, month, 1).getDay() + 6) % 7;

    const daysInMonth = new Date(
        year,
        month + 1,
        0
    ).getDate();

    // Normalize existing unavailable dates
    const unavailableRanges = existingDates.map((item) => {
        const start = item.startDate || item.date;
        const end = item.endDate || start;

        return {
            start: formatDate(parseDate(start)),
            end: formatDate(parseDate(end))
        };
    }).filter(item => item.start && item.end);

    const isAlreadyUnavailable = (dateString) => {
        return unavailableRanges.some(range =>
            dateString >= range.start &&
            dateString <= range.end
        );
    };

    // Existing booked calls - demo data
    const bookedCalls = [
        {
            name: "Ananya Rao",
            date: "2026-12-21",
            time: "Mon, Dec 21 · 6:00 PM",
            type: "Voice"
        },
        {
            name: "Mamaearth",
            date: "2026-12-22",
            time: "Tue, Dec 22 · 2:00 PM",
            type: "Video"
        }
    ];

    const changeMonth = (value) => {
        setCurrentDate(
            new Date(year, month + value, 1)
        );

        setStartDate("");
        setEndDate("");
    };

    // Date selection
    const selectDate = (day) => {
        if (!day) return;

        const selected = new Date(year, month, day);
        selected.setHours(0, 0, 0, 0);

        if (selected < today) return;

        const selectedString = formatDate(selected);

        if (isAlreadyUnavailable(selectedString)) return;

        if (!startDate || endDate) {
            setStartDate(selectedString);
            setEndDate("");
            return;
        }

        if (selectedString < startDate) {
            setStartDate(selectedString);
            setEndDate("");
        } else {
            setEndDate(selectedString);
        }
    };

    const rangeStart = startDate;
    const rangeEnd = endDate || startDate;

    // Find existing booked calls in selected range
    const selectedCalls = bookedCalls.filter(call =>
        startDate &&
        call.date >= rangeStart &&
        call.date <= rangeEnd
    );

    // Check whether selected range overlaps existing unavailable dates
    const hasUnavailableOverlap = () => {
        if (!startDate) return false;

        return unavailableRanges.some(range =>
            startDate <= range.end &&
            rangeStartEnd() >= range.start
        );
    };

    const rangeStartEnd = () => endDate || startDate;

    const handleSave = () => {
        if (!startDate) return;

        const finalEndDate = endDate || startDate;

        // Prevent duplicate/overlapping dates
        if (hasUnavailableOverlap()) {
            alert("Selected dates overlap with existing unavailable days.");
            return;
        }

        onSave?.({
            id: `${startDate}_${finalEndDate}`,
            startDate,
            endDate: finalEndDate,
            date: startDate,
            month: formatDisplayDate(startDate, {
                month: "short"
            }).toUpperCase(),
            title: note.trim() || "Unavailable",
            note: note.trim()
        });

        onClose?.();
    };

    const calendarCells = [
        ...Array(firstDay).fill(null),
        ...Array.from(
            { length: daysInMonth },
            (_, index) => index + 1
        )
    ];

    const getSelectedRangeLabel = () => {
        if (!startDate) return "Select dates";

        const start = formatDisplayDate(startDate, {
            weekday: "short",
            month: "short",
            day: "numeric"
        });

        const end = formatDisplayDate(rangeEnd, {
            weekday: "short",
            month: "short",
            day: "numeric"
        });

        const startObj = parseDate(startDate);
        const endObj = parseDate(rangeEnd);

        const totalDays = Math.round(
            (endObj - startObj) / (1000 * 60 * 60 * 24)
        ) + 1;

        return `${start} – ${end} · ${totalDays} ${
            totalDays === 1 ? "day" : "days"
        } unavailable`;
    };

    return (
        <div
            className="unavailable-overlay"
            onClick={onClose}
        >
            <div
                className="unavailable-modal"
                onClick={(e) => e.stopPropagation()}
            >

                <div className="unavailable-header">

                    <div>
                        <h3>Add unavailable days</h3>

                        <p>
                            Pick the days you’re not available.
                            No one can book you on these days.
                        </p>
                    </div>

                    <button
                        className="unavailable-close"
                        onClick={onClose}
                        type="button"
                    >
                        ×
                    </button>

                </div>

                <div className="calendar-box">

                    <div className="calendar-heading">

                        <button
                            type="button"
                            onClick={() => changeMonth(-1)}
                            disabled={
                                year === today.getFullYear() &&
                                month <= today.getMonth()
                            }
                        >
                            ‹
                        </button>

                        <strong>{monthName}</strong>

                        <button
                            type="button"
                            onClick={() => changeMonth(1)}
                        >
                            ›
                        </button>

                    </div>

                    <div className="calendar-grid">

                        {["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map(
                            day => (
                                <div
                                    className="calendar-weekday"
                                    key={day}
                                >
                                    {day}
                                </div>
                            )
                        )}

                        {calendarCells.map((day, index) => {

                            if (!day) {
                                return (
                                    <div
                                        className="calendar-empty"
                                        key={`empty-${index}`}
                                    />
                                );
                            }

                            const date = new Date(year, month, day);
                            date.setHours(0, 0, 0, 0);

                            const dateString = formatDate(date);

                            const isPast = date < today;

                            const isUnavailable =
                                isAlreadyUnavailable(dateString);

                            const isSelected =
                                startDate &&
                                dateString >= rangeStart &&
                                dateString <= rangeEnd;

                            const isStart = dateString === startDate;
                            const isEnd = dateString === endDate;

                            return (
                                <button
                                    type="button"
                                    key={dateString}
                                    disabled={isPast || isUnavailable}
                                    className={[
                                        "calendar-day",
                                        isUnavailable
                                            ? "already-unavailable"
                                            : "",
                                        isPast ? "past-date" : "",
                                        isSelected ? "selected-date" : "",
                                        isStart ? "range-start" : "",
                                        isEnd ? "range-end" : ""
                                    ].join(" ")}
                                    onClick={() => selectDate(day)}
                                >
                                    {day}
                                </button>
                            );
                        })}

                    </div>

                    <div className="calendar-legend">
                        Already unavailable dates cannot be selected.
                    </div>

                </div>

                <div className="selected-range">
                    <span>▦</span>
                    {getSelectedRangeLabel()}
                </div>

                <label className="unavailable-note-label">
                    Note for yourself (optional)
                </label>

                <input
                    className="unavailable-note"
                    placeholder="e.g. Goa shoot"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    maxLength={100}
                />

                {selectedCalls.length > 0 && (
                    <div className="booked-calls-warning">

                        <strong>
                            ⚠ {selectedCalls.length} booked calls fall on these days
                        </strong>

                        {selectedCalls.map((call, index) => (
                            <div
                                className="booked-call"
                                key={`${call.name}-${index}`}
                            >
                                <strong>{call.name}</strong>

                                <span>
                                    {call.time} · {call.type}
                                </span>
                            </div>
                        ))}

                        <p>
                            These calls stay booked. If you can’t make one,
                            cancel it from Upcoming.
                        </p>

                    </div>
                )}

                <div className="unavailable-actions">

                    <button
                        className="unavailable-cancel"
                        onClick={onClose}
                        type="button"
                    >
                        Cancel
                    </button>

                    <button
                        className="unavailable-save"
                        disabled={!startDate}
                        onClick={handleSave}
                        type="button"
                    >
                        Add unavailable days
                    </button>

                </div>

            </div>
        </div>
    );
}

export default UnavailableDaysModal;
