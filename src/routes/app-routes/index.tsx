import { Routes, Route, Navigate } from "react-router-dom";

import { HomePage } from "@/pages/home";
import { LoginPage } from "@/pages/login";
import { RegisterPage } from "@/pages/register";
import { CartPage } from "@/pages/cart";
import { AddressPage } from "@/pages/addresses";
import { CheckoutPage } from "@/pages/checkout";
import { OrdersPage } from "@/pages/orders";
import { ProductPage } from "@/pages/product";

import { RequireAuth } from "@/components/RequireAuth";

export function AppRoutes() {

    return (
        <Routes>

            {/* Rotas públicas */}
            <Route path="/" element={<HomePage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/cart" element={<CartPage />} />

            <Route
                path="/product/:id"
                element={<ProductPage />}
            />

            {/* Rotas protegidas */}
            <Route element={<RequireAuth />}>

                <Route
                    path="/addresses"
                    element={<AddressPage />}
                />

                <Route
                    path="/checkout"
                    element={<CheckoutPage />}
                />

                <Route
                    path="/orders"
                    element={<OrdersPage />}
                />

            </Route>

            {/* Redirecionamento para a página inicial */}
            <Route
                path="*"
                element={<Navigate to="/" replace />}
            />

        </Routes>
    );
}