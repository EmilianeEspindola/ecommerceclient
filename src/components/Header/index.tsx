import { useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "primereact/button";
import { Menu } from "primereact/menu";
import type { MenuItem } from "primereact/menuitem";

import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";

export function Header() {

    const { cartCount } = useCart();
    const { user, isAuthenticated, logout } = useAuth();

    const navigate = useNavigate();
    const menu = useRef<Menu>(null);

    // Encerra a autenticação e retorna à loja
    const handleLogout = () => {
        logout();
        navigate("/");
    };

    // Opções do menu do usuário autenticado
    const menuItems: MenuItem[] = [
        {
            label: "Meus pedidos",
            icon: "pi pi-box",
            command: () => navigate("/orders")
        },
        {
            label: "Meus endereços",
            icon: "pi pi-map-marker",
            command: () => navigate("/addresses")
        },
        {
            separator: true
        },
        {
            label: "Sair",
            icon: "pi pi-sign-out",
            command: handleLogout
        }
    ];

    return (
        <header className="surface-card shadow-1">

            <div className="flex align-items-center justify-content-between flex-wrap gap-3 p-3">

                {/* Identidade da loja */}
                <Link
                    to="/"
                    className="flex flex-column no-underline"
                >
                    <span className="text-3xl font-semibold text-primary">
                        Aura Hair
                    </span>

                    <span className="text-xs text-600">
                        COSMÉTICOS CAPILARES
                    </span>
                </Link>

                <div className="flex align-items-center gap-2">

                    {/* Autenticação do usuário */}
                    {isAuthenticated && user ? (

                        <>
                            <Menu
                                model={menuItems}
                                popup
                                ref={menu}
                                id="user-menu"
                            />

                            <Button
                                label={`Olá, ${user.name.split(" ")[0]}`}
                                icon="pi pi-user"
                                outlined
                                onClick={(e) => menu.current?.toggle(e)}
                                aria-controls="user-menu"
                                aria-haspopup="true"
                            />
                        </>

                    ) : (

                        <Link to="/login" className="no-underline">
                            <Button
                                label="Entrar"
                                icon="pi pi-user"
                                outlined
                            />
                        </Link>

                    )}

                    {/* Carrinho de compras */}
                    <Link to="/cart" className="no-underline">
                        <Button
                            icon="pi pi-shopping-cart"
                            label="Carrinho"
                            badge={
                                cartCount > 0
                                    ? String(cartCount)
                                    : undefined
                            }
                        />
                    </Link>

                </div>

            </div>

        </header>
    );
}