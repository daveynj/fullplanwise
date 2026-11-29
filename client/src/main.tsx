import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
import { captureFirstTouch } from "./lib/signup-source";

captureFirstTouch();

createRoot(document.getElementById("root")!).render(<App />);
