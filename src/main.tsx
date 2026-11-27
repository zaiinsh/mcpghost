import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@zeej/ui/style.css";
import "@zeej/ui/theme/tokens.css";
import App from "./App";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
