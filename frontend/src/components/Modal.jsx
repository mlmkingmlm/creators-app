
import "../../public/styles/Modal.css";

function Modal({
  children,
  size = "normal",
  className = "",
  overlay = true,
}) {
  return (
    <div
      className={`custom-modal-overlay ${
        overlay ? "modal-overlay-bg" : ""
      }`}
    >
      <div
        className={`custom-modal ${size} ${className}`}
        role="dialog"
        aria-modal="true"
      >
        {children}
      </div>
    </div>
  );
}

export default Modal;
