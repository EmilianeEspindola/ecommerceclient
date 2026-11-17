import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.tsx";

import "primereact/resources/themes/lara-light-purple/theme.css";
import "primereact/resources/primereact.min.css"; // Core CSS
import 'primeicons/primeicons.css';
import 'primeflex/primeflex.css';

import { PrimeReactProvider } from "primereact/api";
import { BrowserRouter } from "react-router-dom";
import { CartProvider } from "./context/CartContext";


createRoot(document.getElementById("root")!).render(
    <StrictMode>
        <BrowserRouter>
            <PrimeReactProvider>
                <CartProvider>
                    <App />
                </CartProvider>
            </PrimeReactProvider>
        </BrowserRouter>
    </StrictMode>
);