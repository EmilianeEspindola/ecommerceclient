
import { Link } from "react-router-dom";
import { Button } from "primereact/button";
import { Badge } from "primereact/badge";
import { useCart } from "@/context/CartContext";

export function Header() {

    const { cartCount } = useCart();

    return (
        <header className="surface-card shadow-1">
            <div className="flex align-items-center justify-content-between flex-wrap gap-3 p-3">

                <Link
                    to="/"
                    className="text-2xl font-bold no-underline text-900"
                >
                    Minha Loja
                </Link>

                <div className="flex align-items-center gap-2">

                    <Link to="/login">
                        <Button
                            label="Entrar"
                            icon="pi pi-user"
                            outlined
                        />
                    </Link>

                    <Link to="/cart" className="no-underline">
                        <Button
                            icon="pi pi-shopping-cart"
                            label="Carrinho"
                            badge={cartCount > 0 ? String(cartCount) : undefined}
                        />
                    </Link>

                </div>

            </div>
        </header>
    );
}
