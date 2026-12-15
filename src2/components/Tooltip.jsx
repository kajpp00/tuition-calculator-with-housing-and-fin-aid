// components/Tooltip.jsx
import React from "react";
// import "../assets/css/tooltip.css";

const Tooltip = ({ text, children }) => (
  <span className="tooltip-container">
    {children}
    <span className="tooltip-text">{text}</span>
  </span>
);

export default Tooltip;