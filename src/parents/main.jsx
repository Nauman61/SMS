import React from "react";
import ReactDOM from "react-dom/client";
import ParentApp from "./ParentApp.jsx";

ReactDOM.createRoot(document.getElementById("root")).render(<ParentApp />);

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/parents/sw.js", { scope: "/parents/" }).catch(() => {});
  });
}
