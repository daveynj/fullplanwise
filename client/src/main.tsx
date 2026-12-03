import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
import { captureFirstTouch } from "./lib/signup-source";
import { capturePrerenderHubIntro } from "./lib/prerender-hub-intro";

captureFirstTouch();
capturePrerenderHubIntro();

createRoot(document.getElementById("root")!).render(<App />);
