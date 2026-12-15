import { createRoot } from "react-dom/client";
import App from "./App.jsx";

class TuitionCalculatorElement extends HTMLElement {
  connectedCallback() {
    const container = document.createElement("div");
    this.appendChild(container);
    const root = createRoot(container);
    root.render(<App />);
  }
}

customElements.define("tuition-calculator", TuitionCalculatorElement);