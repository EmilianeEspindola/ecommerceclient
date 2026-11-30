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

            <main className="surface-ground p-3 md:p-4">

                <div className="mx-auto" style={{ maxWidth: "1200px" }}>

                    {/* Título da página */}
                    <div className="flex justify-content-between align-items-center flex-wrap gap-3 mb-4">

                        <div>

                            <h1 className="text-3xl font-semibold mt-2 mb-2">
                                Meu carrinho
                            </h1>

                            <p className="text-600 text-sm m-0">
                                Confira os produtos selecionados para sua compra.
                            </p>

                        </div>

                        <Link to="/" className="no-underline">
                            <Button
                                label="Continuar comprando"
                                icon="pi pi-arrow-left"
                                outlined
                            />
                        </Link>

                    </div>

                    {items.length === 0 ? (

                        <Card className="text-center border-round-xl">

                            <div className="py-5">

                                <i className="pi pi-shopping-cart text-5xl text-primary mb-3"></i>

                                <h2 className="text-2xl font-semibold">
                                    Seu carrinho está vazio
                                </h2>

                                <p className="text-600">
                                    Explore nosso catálogo e encontre seus produtos favoritos.
                                </p>

                                <Link to="/" className="no-underline">
                                    <Button
                                        label="Ver produtos"
                                        icon="pi pi-shopping-bag"
                                        className="mt-2"
                                    />
                                </Link>

                            </div>

                        </Card>

                    ) : (

                        <div className="grid">

                            {/* Produtos do carrinho */}
                            <div className="col-12 lg:col-8">

                                {items.map((item) => (

                                    <Card
                                        key={item.product.id}
                                        className="mb-3 border-round-xl"
                                    >

                                        <div className="flex flex-column sm:flex-row gap-3 align-items-center">

                                            <div
                                                className="bg-white border-round flex align-items-center justify-content-center p-2"
                                                style={{
                                                    width: "140px",
                                                    height: "140px",
                                                    flexShrink: 0
                                                }}
                                            >

                                                {item.product.imageUrl ? (

                                                    <img
                                                        src={item.product.imageUrl}
                                                        alt={item.product.name}
                                                        style={{
                                                            width: "100%",
                                                            height: "100%",
                                                            objectFit: "contain"
                                                        }}
                                                        onError={(e) => {
                                                            e.currentTarget.style.visibility = "hidden";
                                                        }}
                                                    />

                                                ) : (

                                                    <i className="pi pi-image text-4xl text-400" />

                                                )}

                                            </div>

                                            <div
                                                className="flex-1 w-full"
                                                style={{ minWidth: 0 }}
                                            >

                                                <Link
                                                    to={`/product/${item.product.id}`}
                                                    className="no-underline text-color"
                                                >

                                                    <h3 className="text-lg font-semibold line-height-3 mt-0 mb-2">

                                                        {item.product.name}

                                                    </h3>

                                                </Link>

                                                <span className="text-500 text-sm">
                                                    {item.product.category.name}
                                                </span>

                                                <p className="text-600 text-sm mt-2 mb-3">

                                                    {formatPrice(Number(item.product.price))} por unidade

                                                </p>

                                                <div className="flex align-items-center flex-wrap gap-3">

                                                    <InputNumber
                                                        value={item.quantity}
                                                        onValueChange={(e) => {
                                                            if (e.value !== null && e.value !== undefined) {
                                                                updateQuantity(
                                                                    item.product.id,
                                                                    Math.min(999, Math.max(1, Math.trunc(e.value)))
                                                                );
                                                            }
                                                        }}
                                                        showButtons
                                                        buttonLayout="horizontal"
                                                        min={1}
                                                        max={999}
                                                        decrementButtonIcon="pi pi-minus"
                                                        incrementButtonIcon="pi pi-plus"
                                                        useGrouping={false}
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

                                                <p className="font-bold text-xl text-primary mt-3 mb-0">

                                                    {formatPrice(Number(item.product.price) * item.quantity)}

                                                </p>

                                            </div>

                                        </div>

                                    </Card>

                                ))}

                                <Button
                                    label="Esvaziar carrinho"
                                    icon="pi pi-trash"
                                    className="cart-remove-button"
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

                                <Card className="border-round-xl">

                                    <h2 className="text-xl font-semibold mt-0 mb-4">

                                        Resumo do pedido

                                    </h2>

                                    {/* Subtotal dos produtos */}
                                    <div className="flex justify-content-between gap-2">

                                        <span className="text-600">
                                            Subtotal
                                        </span>

                                        <strong>
                                            {formatPrice(cartSubtotal)}
                                        </strong>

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

                                        <div className="flex flex-column sm:flex-row gap-2">

                                            <InputMask
                                                id="zipCode"
                                                mask="99999-999"
                                                placeholder="00000-000"
                                                value={zipCode}
                                                disabled={loadingFreight}
                                                onChange={(e) => {
                                                    setZipCode(e.value ?? "");
                                                    setFreight(null);
                                                    setFreightError("");
                                                }}
                                                className="w-full"
                                                style={{ minWidth: 0 }}
                                            />

                                            <Button
                                                label="Calcular"
                                                outlined
                                                className="flex-shrink-0 px-3"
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
                                    <div className="flex justify-content-between gap-2 mt-4">

                                        <span className="text-600">
                                            Frete
                                        </span>

                                        <strong>
                                            {freight !== null
                                                ? formatPrice(freight)
                                                : "A calcular"}
                                        </strong>

                                    </div>

                                    <Divider />

                                    {/* Valor total da compra */}
                                    <div className="surface-ground border-round-lg p-3 flex justify-content-between align-items-center gap-2">

                                        <span className="font-semibold">
                                            Total
                                        </span>

                                        <strong className="text-xl text-primary">
                                            {formatPrice(cartTotal)}
                                        </strong>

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