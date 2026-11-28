import { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "primereact/button";
import { Card } from "primereact/card";
import { InputNumber } from "primereact/inputnumber";
import { InputMask } from "primereact/inputmask";
import { Divider } from "primereact/divider";
import { Message } from "primereact/message";

import { Header } from "@/components/Header";
import { useCart } from "@/context/CartContext";
import FreightService from "@/services/freight-service";

export function CartPage() {

    const {
        items,
        removeFromCart,
        updateQuantity,
        clearCart,
        zipCode,
        freight,
        setZipCode,
        setFreight,
        cartSubtotal,
        cartTotal
    } = useCart();

    const [loadingFreight, setLoadingFreight] = useState(false);
    const [freightError, setFreightError] = useState("");

    // Formata os valores monetários
    const formatPrice = (price: number) => {
        return Number(price).toLocaleString("pt-BR", {
            style: "currency",
            currency: "BRL"
        });
    };

    // Consulta o valor do frete no servidor
    const calculateFreight = async () => {

        setFreightError("");
        setFreight(null);

        // Valida se o CEP possui oito dígitos
        if (zipCode.replace(/\D/g, "").length !== 8) {
            setFreightError("Informe um CEP válido.");
            return;
        }

        setLoadingFreight(true);

        try {
            const value = await FreightService.calculate(zipCode);
            setFreight(value);

        } catch (error: unknown) {

            const status = (
                error as { response?: { status?: number } }
            )?.response?.status;

            if (status === 400) {
                setFreightError("CEP inválido.");
            } else if (status === 404) {
                setFreightError("CEP não encontrado.");
            } else {
                setFreightError("Não foi possível calcular o frete.");
            }

        } finally {
            setLoadingFreight(false);
        }
    };

    return (
        <>
            <Header />

            <main className="surface-ground min-h-screen p-4">

                <div className="mx-auto" style={{ maxWidth: "1100px" }}>

                    <div className="flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
                        <h1>Meu carrinho</h1>

                        <Link to="/" className="no-underline">
                            <Button
                                label="Continuar comprando"
                                icon="pi pi-arrow-left"
                                outlined
                            />
                        </Link>
                    </div>

                    {items.length === 0 ? (

                        <Card className="text-center">
                            <i className="pi pi-shopping-cart text-5xl text-400 mb-3"></i>

                            <h2>Seu carrinho está vazio</h2>

                            <p className="text-600">
                                Adicione produtos para começar suas compras.
                            </p>

                            <Link to="/">
                                <Button label="Ver produtos" />
                            </Link>
                        </Card>

                    ) : (

                        <div className="grid">

                            {/* Produtos do carrinho */}
                            <div className="col-12 lg:col-8">

                                {items.map((item) => (

                                    <Card
                                        key={item.product.id}
                                        className="mb-3"
                                    >

                                        <div className="flex flex-column sm:flex-row gap-4 align-items-center">

                                            <div
                                                className="surface-100 border-round flex align-items-center justify-content-center"
                                                style={{
                                                    width: "120px",
                                                    height: "120px",
                                                    flexShrink: 0
                                                }}
                                            >
                                                {item.product.imageUrl && (
                                                    <img
                                                        src={item.product.imageUrl}
                                                        alt={item.product.name}
                                                        style={{
                                                            maxWidth: "100%",
                                                            maxHeight: "100%",
                                                            objectFit: "contain"
                                                        }}
                                                        onError={(e) => {
                                                            e.currentTarget.onerror = null;
                                                            e.currentTarget.src = "/placeholder.png";
                                                        }}
                                                    />
                                                )}
                                            </div>

                                            <div className="flex-1 w-full">

                                                <h3 className="mt-0">
                                                    {item.product.name}
                                                </h3>

                                                <p className="text-600">
                                                    {formatPrice(Number(item.product.price))} por unidade
                                                </p>

                                                <div className="flex align-items-center flex-wrap gap-3">

                                                    <InputNumber
                                                        value={item.quantity}
                                                        onValueChange={(e) => {
                                                            if (e.value !== null && e.value !== undefined) {
                                                                updateQuantity(item.product.id, e.value);
                                                            }
                                                        }}
                                                        showButtons
                                                        buttonLayout="horizontal"
                                                        min={1}
                                                        max={999}
                                                        decrementButtonIcon="pi pi-minus"
                                                        incrementButtonIcon="pi pi-plus"
                                                        inputStyle={{
                                                            width: "55px",
                                                            textAlign: "center"
                                                        }}
                                                    />

                                                    <Button
                                                        icon="pi pi-trash"
                                                        className="cart-remove-button"
                                                        text
                                                        rounded
                                                        aria-label={`Remover ${item.product.name}`}
                                                        disabled={loadingFreight}
                                                        onClick={() => removeFromCart(item.product.id)}
                                                    />

                                                </div>

                                                <p className="font-bold text-xl mt-3 mb-0">
                                                    {formatPrice(Number(item.product.price) * item.quantity)}
                                                </p>

                                            </div>

                                        </div>

                                    </Card>

                                ))}

                                <Button
                                    label="Esvaziar carrinho"
                                    icon="pi pi-trash"
                                    severity="danger"
                                    outlined
                                    disabled={loadingFreight}
                                    onClick={() => {
                                        clearCart();
                                        setFreightError("");
                                    }}
                                />

                            </div>

                            {/* Resumo */}
                            <div className="col-12 lg:col-4">

                                <Card title="Resumo do pedido">

                                    {/* Subtotal dos produtos */}
                                    <div className="flex justify-content-between">
                                        <span>Subtotal</span>
                                        <strong>{formatPrice(cartSubtotal)}</strong>
                                    </div>

                                    <Divider />

                                    {/* Cálculo do frete */}
                                    <div className="flex flex-column gap-2">

                                        <label
                                            htmlFor="zipCode"
                                            className="font-medium"
                                        >
                                            Calcular frete
                                        </label>

                                        <div className="flex gap-2">

                                            <InputMask
                                                id="zipCode"
                                                mask="99999-999"
                                                placeholder="00000-000"
                                                value={zipCode}
                                                disabled={loadingFreight}
                                                onChange={(e) => {
                                                    setZipCode(e.value ?? "");
                                                    setFreightError("");
                                                }}
                                                className="w-full"
                                                style={{ minWidth: 0 }}
                                            />

                                            <Button
                                                label="Calcular"
                                                outlined
                                                loading={loadingFreight}
                                                disabled={loadingFreight}
                                                onClick={calculateFreight}
                                            />

                                        </div>

                                        {freightError && (
                                            <Message
                                                severity="error"
                                                text={freightError}
                                                className="w-full"
                                            />
                                        )}

                                    </div>

                                    {/* Valor do frete */}
                                    <div className="flex justify-content-between mt-4">

                                        <span>Frete</span>

                                        <strong>
                                            {freight !== null
                                                ? formatPrice(freight)
                                                : "A calcular"}
                                        </strong>

                                    </div>

                                    <Divider />

                                    {/* Valor total da compra */}
                                    <div className="flex justify-content-between text-xl font-bold">
                                        <span>Total</span>
                                        <span>{formatPrice(cartTotal)}</span>
                                    </div>

                                    {freight === null && (
                                        <p className="text-600 text-sm">
                                            Informe seu CEP para calcular o valor da entrega.
                                        </p>
                                    )}

                                    <Link to="/checkout" className="no-underline">
                                        <Button
                                            label="Finalizar compra"
                                            icon="pi pi-check"
                                            className="w-full mt-3"
                                        />
                                    </Link>

                                </Card>

                            </div>

                        </div>

                    )}

                </div>

            </main>
        </>
    );
}