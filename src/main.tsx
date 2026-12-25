import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/onest";
import "@fontsource/rubik-mono-one/cyrillic-400.css";
import "@fontsource/rubik-mono-one/latin-400.css";
import "@fontsource-variable/jetbrains-mono";
import "./styles.css";
import "./theme.css";
import App from "./App";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
