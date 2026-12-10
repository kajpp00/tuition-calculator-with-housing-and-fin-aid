import { createRoot } from "react-dom/client";
import TuitionCalculator from "./App.jsx";
// import TuitionCalculator from "./App-updated-with-room-and-board-new.jsx";
// import TuitionCalculator from "./App-with-room-board.jsx";

class TuitionCalculatorElement extends HTMLElement {
  connectedCallback() {
    const container = document.createElement("div");
    this.appendChild(container);
    const root = createRoot(container);
    root.render(<TuitionCalculator />);
  }
}

customElements.define("tuition-calculator", TuitionCalculatorElement);