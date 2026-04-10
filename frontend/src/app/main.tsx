import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@/styles/index.css";
import "@/styles/home.css";
import "@/styles/exchange.css";
import "@/styles/exchange-detail.css";
import "@/styles/requests.css";
import "@/styles/reviews.css";
import "@/styles/chat-widget.css";
import { App } from "./App";

const root = document.getElementById("root");

if (!root) {
  throw new Error("Root element not found");
}

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>
);
