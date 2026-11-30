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
            <div className="flex flex-column md:flex-row align-items-center justify-content-between gap-2 md:gap-3 px-3 md:px-4 py-2">
                {/* Logo da loja */}
                <Link
                    to="/"
                    className="flex align-items-center no-underline"
                >
                    <img
                        src="/logoAura.png"
                        alt="Aura Hair - Cosméticos Capilares"
                        style={{
                            width: "210px",
                            height: "auto"
                        }}
                    />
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
                                outlined
                                onClick={(e) => menu.current?.toggle(e)}
                                aria-controls="user-menu"
                                aria-haspopup="true"
                                className="header-action-button flex align-items-center justify-content-center gap-2"
                            >
                                <i className="pi pi-user" />
                                <span className="hidden md:inline font-medium">
                                    Olá, {user.name.split(" ")[0]}
                                </span>
                                <span className="inline md:hidden font-medium">
                                    Minha conta
                                </span>
                                <i className="pi pi-angle-down text-sm" />
                            </Button>
                        </>
                    ) : (
                        <Link to="/login" className="no-underline">
                            <Button className="header-action-button"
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
                            className="header-action-button"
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