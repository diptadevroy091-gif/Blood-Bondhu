
"use client";

import { useEffect } from "react";

export default function Toast({ message, type = "success", onClose }) {
  useEffect(() => {
    if (!message) return;

    const timer = setTimeout(onClose, 3500);

    return () => clearTimeout(timer);
  }, [message, onClose]);

  if (!message) return null;

  const icons = {
    success: "✓",
    error: "✕",
    warning: "⚠",
  };

  return (
    <div className={`toast-message toast-${type}`}>
      <span className="toast-icon">{icons[type] || "✓"}</span>
      <span>{message}</span>
      <button onClick={onClose} aria-label="Close notification">
        ×
      </button>
    </div>
  );
}
