// components/Tooltip.jsx
import React from "react";
// import "../assets/css/tooltip.css";

export default function Tooltip({ text, children }) {
  return (
    <span className="tooltip-container">
      {children}
      <span className="tooltip-text">{text}</span>
    </span>
  )
};