import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import "./assets/css/aid-estimator.css"
import "./assets/css/tabs.css"
import "./assets/css/payment-plan-calculator.css"
import "./assets/css/TuitionCalculator.css"

class TuitionCalculatorElement extends HTMLElement {
  connectedCallback() {
    const container = document.createElement("div");
    this.appendChild(container);
    const root = createRoot(container);
    root.render(<App />);
  }
}

customElements.define("tuition-calculator", TuitionCalculatorElement);