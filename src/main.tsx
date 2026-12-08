import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import ErrorBoundary from "./components/ErrorBoundary";
import { registerServiceWorker } from "./utils/pwa";
import "./index.css";

const container = document.getElementById("root");

if (!container) {
  throw new Error("EcoLens AI: #root element is missing from index.html");
}

createRoot(container).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>,
);

// Enables offline use and the installable-app experience in production.
registerServiceWorker();
