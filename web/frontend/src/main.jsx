/* Punto de entrada (Equipo 6): montamos <App /> dentro de index.html.
   Vite compila este archivo y Vercel publica el resultado como web
   estática en aci211-diseno-mezclas.vercel.app. */
import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import "./styles.css";

createRoot(document.getElementById("root")).render(<App />);

/* Instalamos el service worker solo en producción: guarda la interfaz
   en caché para abrirla en obra sin conexión. Nunca toca la API. */
if ("serviceWorker" in navigator && import.meta.env.PROD) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").catch(() => {});
  });
}
