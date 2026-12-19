
import { useState } from "react";
import "../../public/styles/CopyHoursPopover.css";

function CopyHoursPopover({
    sourceDay,
    weeklyHours,
    onCancel,
    onCopy
}) {
    const source = weeklyHours.find(
        (day) => day.day === sourceDay
    );

    const targetDays = weeklyHours.filter(
        (day) => day.day !== sourceDay
    );

    const [selectedDays, setSelectedDays] = useState(
        targetDays
            .filter(
                (day) =>
                    day.enabled &&
                    JSON.stringify(day.slots) ===
                    JSON.stringify(source?.slots || [])
            )
            .map((day) => day.day)
    );

    const toggleDay = (day) => {
        setSelectedDays((prev) =>
            prev.includes(day)
                ? prev.filter((item) => item !== day)
                : [...prev, day]
        );
    };

    const handleCopy = () => {
        onCopy(sourceDay, selectedDays);
    };

    return (
        <div className="copy-hours-popover">
            <h6>Copy {sourceDay}’s hours to</h6>

            <p className="copy-source-hours">
                {source?.slots.length
                    ? source.slots.join(", ")
                    : "Unavailable"}
            </p>

            <div className="copy-days-list">
                {targetDays.map((day) => {
                    const sameHours =
                        day.enabled &&
                        JSON.stringify(day.slots) ===
                        JSON.stringify(source?.slots || []);

                    return (
                        <label
                            key={day.day}
                            className={`copy-day-option ${
                                sameHours ? "same-hours" : ""
                            }`}
                        >
                            <input
                                type="checkbox"
                                checked={selectedDays.includes(day.day)}
                                disabled={sameHours}
                                onChange={() => toggleDay(day.day)}
                            />

                            <span>{day.day}</span>

                            {sameHours && (
                                <small>Same hours</small>
                            )}

                            {!day.enabled && (
                                <small>Turns it on</small>
                            )}
                        </label>
                    );
                })}
            </div>

            <p className="copy-replace-note">
                Replaces the hours on the days you pick.
            </p>

            <div className="copy-popover-actions">
                <button
                    className="copy-cancel-btn"
                    onClick={onCancel}
                >
                    Cancel
                </button>

                <button
                    className="copy-confirm-btn"
                    disabled={selectedDays.length === 0}
                    onClick={handleCopy}
                >
                    Copy to {selectedDays.length}{" "}
                    {selectedDays.length === 1 ? "day" : "days"}
                </button>
            </div>
        </div>
    );
}

export default CopyHoursPopover;
