import { CalculatorProvider } from "./context/CalculatorContext";
import TuitionCalculator from "./components/TuitionCalculator";
import "./assets/css/TuitionCalculator.css"; // Your main styles

function App() {
  return (
    <CalculatorProvider>
      <TuitionCalculator />
    </CalculatorProvider>
  );
}

export default App;