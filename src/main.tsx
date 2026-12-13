import { createRoot } from "react-dom/client";
import { App } from "./features/listeners/App";

import "./style.css";
createRoot(document.getElementById("root")!).render(<App />);
