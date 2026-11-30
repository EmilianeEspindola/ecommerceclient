import { Link } from "react-router-dom";

export function Footer() {
    return (
        <footer
            className="surface-card mt-auto"
            style={{ borderTop: "1px solid #e8deef" }}
        >
            <div
                className="mx-auto px-4 py-5"
                style={{ maxWidth: "1200px" }}
            >
                <div className="grid">
                    <div className="col-12 md:col-4">
                        <img
                            src="/logoAura.png"
                            alt="Aura Hair"
                            style={{ height: "38px", marginBottom: "12px" }}
                        />
                        <p className="text-600 line-height-3 m-0">
                            Produtos de cuidados capilares para sua rotina de
                            beleza, tratamento e finalização dos fios.
                        </p>
                    </div>

                    <div className="col-12 md:col-4">
                        <h4 className="mt-0 mb-3">Navegação</h4>
                        <div className="flex flex-column gap-2">
                            <Link to="/" className="no-underline text-600">Início</Link>
                            <Link to="/cart" className="no-underline text-600">Carrinho</Link>
                            <Link to="/orders" className="no-underline text-600">Meus pedidos</Link>
                            <Link to="/addresses" className="no-underline text-600">Meus endereços</Link>
                        </div>
                    </div>

                    <div className="col-12 md:col-4">
                        <h4 className="mt-0 mb-3">Atendimento</h4>
                        <div className="flex flex-column gap-2 text-600">
                            <span>Instagram: @aurahair</span>
                            <span>WhatsApp: (46) 99999-9999</span>
                            <span>E-mail: contato@aurahair.com</span>
                            <span>Seg a Sex • 09h às 18h</span>
                        </div>
                    </div>
                </div>

                <div
                    className="mt-4 pt-3 text-center text-600 text-sm footer-divider"
                >
                    © {new Date().getFullYear()} Aura Hair • Cosméticos capilares
                </div>
            </div>
        </footer>
    );
}