import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "primereact/button";
import { Card } from "primereact/card";
import { Dialog } from "primereact/dialog";
import { RadioButton } from "primereact/radiobutton";
import { Divider } from "primereact/divider";
import { Toast } from "primereact/toast";
import { ProgressSpinner } from "primereact/progressspinner";
import { Message } from "primereact/message";

import { Header } from "@/components/Header";
import { AddressForm } from "@/components/AddressForm";
import { useCart } from "@/context/CartContext";

import type {
    IAddress,
    IOrderRequest,
    IOrderResponse,
    PaymentMethod
} from "@/commons/types";

import AddressService from "@/services/address-service";
import FreightService from "@/services/freight-service";
import OrderService from "@/services/order-service";

export function CheckoutPage() {

    const {
        items,
        cartSubtotal,
        clearCart
    } = useCart();

    const toast = useRef<Toast>(null);

    const [addresses, setAddresses] = useState<IAddress[]>([]);
    const [selectedAddress, setSelectedAddress] = useState<IAddress>();

    const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
    const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>();

    const [freight, setFreight] = useState<number | null>(null);

    const [loading, setLoading] = useState(true);
    const [loadingFreight, setLoadingFreight] = useState(false);
    const [freightError, setFreightError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const [dialogVisible, setDialogVisible] = useState(false);

    // Pedido confirmado pelo servidor
    const [completedOrder, setCompletedOrder] = useState<IOrderResponse>();

    // Formata os valores monetários
    const formatPrice = (price: number) => {
        return Number(price).toLocaleString("pt-BR", {
            style: "currency",
            currency: "BRL"
        });
    };

    // Carrega os endereços e métodos de pagamento
    const loadData = async () => {

        setLoading(true);

        try {

            const [addressData, paymentData] = await Promise.all([
                AddressService.findAll(),
                OrderService.findPaymentMethods()
            ]);

            setAddresses(addressData);
            setPaymentMethods(paymentData);

        } catch {

            toast.current?.show({
                severity: "error",
                summary: "Erro",
                detail: "Não foi possível carregar os dados da compra.",
                life: 3000
            });

        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    // Seleciona o endereço e consulta o frete
    const selectAddress = async (address: IAddress) => {

        setSelectedAddress(address);
        setFreight(null);
        setFreightError("");
        setLoadingFreight(true);

        try {

            const value = await FreightService.calculate(address.zipCode);

            setFreight(value);

        } catch {

            setFreightError(
                "Não foi possível calcular o frete para este endereço."
            );

        } finally {
            setLoadingFreight(false);
        }
    };

    // Cadastra um novo endereço durante a compra
    const saveAddress = async (address: IAddress) => {

        const savedAddress = await AddressService.save(address);

        setAddresses((currentAddresses) => [
            ...currentAddresses,
            savedAddress
        ]);

        setDialogVisible(false);

        toast.current?.show({
            severity: "success",
            summary: "Sucesso",
            detail: "Endereço cadastrado com sucesso.",
            life: 3000
        });

        await selectAddress(savedAddress);
    };

    // Define os nomes dos métodos de pagamento
    const paymentLabels: Record<PaymentMethod, string> = {
        PIX: "Pix",
        CREDIT_CARD: "Cartão de crédito",
        DEBIT_CARD: "Cartão de débito"
    };

    // Define os ícones dos métodos de pagamento
    const paymentIcons: Record<PaymentMethod, string> = {
        PIX: "pi pi-qrcode",
        CREDIT_CARD: "pi pi-credit-card",
        DEBIT_CARD: "pi pi-credit-card"
    };

    // Calcula o total conforme o endereço selecionado
    const total = cartSubtotal + (freight ?? 0);

    // Finaliza o pedido
    const finishOrder = async () => {

        if (
            submitting ||
            loadingFreight ||
            selectedAddress?.id === undefined ||
            !paymentMethod ||
            freight === null ||
            items.length === 0
        ) {
            return;
        }

        setSubmitting(true);

        try {

            // Monta os dados que serão enviados ao servidor
            const order: IOrderRequest = {
                addressId: selectedAddress.id,
                paymentMethod: paymentMethod,
                items: items.map((item) => ({
                    productId: item.product.id,
                    quantity: item.quantity
                }))
            };

            const savedOrder = await OrderService.save(order);

            // Armazena o pedido confirmado
            setCompletedOrder(savedOrder);

            // Esvazia o carrinho somente após salvar o pedido
            clearCart();

        } catch {

            toast.current?.show({
                severity: "error",
                summary: "Erro",
                detail: "Não foi possível finalizar a compra.",
                life: 3000
            });

        } finally {
            setSubmitting(false);
        }
    };

    return (
        <>
            <Header />
            <Toast ref={toast} />
            <main className="surface-ground p-3 md:p-4">
                <div
                    className="mx-auto"
                    style={{ maxWidth: "1200px" }}
                >
                    {/* Confirmação do pedido */}
                    {completedOrder ? (
                        <Card className="text-center border-round-xl">
                            <div className="flex flex-column align-items-center py-4 px-2">
                                {/* Ícone de confirmação */}
                                <div
                                    className="border-circle flex align-items-center justify-content-center mb-3"
                                    style={{
                                        width: "85px",
                                        height: "85px",
                                        backgroundColor: "#F0E8F7",
                                        color: "var(--app-primary)"
                                    }}
                                >
                                    <i className="pi pi-check-circle text-5xl" />
                                </div>
                                {/* Mensagem de confirmação */}
                                <h1
                                    className="text-3xl font-semibold mt-2 mb-3"
                                    style={{ color: "var(--app-primary)" }}
                                >
                                    Pedido realizado com sucesso!
                                </h1>
                                <p className="text-lg font-medium mt-0 mb-2">
                                    Obrigada por comprar na Aura Hair!
                                </p>
                                <p className="text-600 text-sm line-height-3 m-0">
                                    Você pode consultar os detalhes da sua compra
                                    na área Meus pedidos.
                                </p>
                                {/* Valor da compra */}
                                <div className="mt-4 mb-2">
                                    <span className="text-600 text-sm">
                                        Valor total da compra
                                    </span>
                                    <h2
                                        className="text-3xl font-semibold mt-2 mb-0"
                                        style={{ color: "var(--app-primary)" }}
                                    >
                                        {formatPrice(completedOrder.total)}
                                    </h2>
                                </div>
                                {/* Ações */}
                                <div className="flex justify-content-center flex-wrap gap-3 mt-4">
                                    <Link to="/orders" className="no-underline">
                                        <Button
                                            label="Meus pedidos"
                                            icon="pi pi-list"
                                        />
                                    </Link>
                                    <Link to="/" className="no-underline">
                                        <Button
                                            label="Continuar comprando"
                                            icon="pi pi-shopping-bag"
                                            outlined
                                        />
                                    </Link>
                                </div>
                            </div>
                        </Card>
                    ) : items.length === 0 ? (
                        <Card className="text-center border-round-xl">
                            <i className="pi pi-shopping-cart text-5xl text-400 mb-3" />
                            <h2 className="text-2xl font-semibold">Seu carrinho está vazio</h2>
                            <Link to="/">
                                <Button label="Ver produtos" />
                            </Link>
                        </Card>
                    ) : (
                        <>
                            {/* Cabeçalho */}
                            <div className="flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
                                <div>
                                    <h1 className="text-3xl font-semibold mt-2 mb-2">Finalizar compra</h1>
                                    <p className="text-600 text-sm m-0">Confira os dados de entrega e pagamento do seu pedido.</p>
                                </div>
                                <Link to="/cart" className="no-underline">
                                    <Button
                                        label="Voltar ao carrinho"
                                        icon="pi pi-arrow-left"
                                        outlined
                                        disabled={submitting}
                                    />
                                </Link>
                            </div>
                            {loading ? (
                                <div className="flex justify-content-center p-5">
                                    <ProgressSpinner />
                                </div>
                            ) : (
                                <div className="grid">
                                    <div className="col-12 lg:col-8">
                                        {/* Endereço de entrega */}
                                        <Card
                                            title={<span className="text-xl font-semibold">Endereço de entrega</span>}
                                            className="mb-3 border-round-xl"
                                        >
                                            {addresses.length === 0 && (
                                                <p className="text-600">
                                                    Você ainda não possui endereços cadastrados.
                                                </p>
                                            )}

                                            {addresses.map((address) => (
                                                <div
                                                    key={address.id}
                                                    className={`checkout-option p-3 mb-3 ${
                                                        selectedAddress?.id === address.id
                                                            ? "selected"
                                                            : ""
                                                    }`}
                                                >
                                                    <div className="flex align-items-start gap-3">
                                                        <div className="checkout-option-icon">
                                                            <i className="pi pi-map-marker text-xl" />
                                                        </div>
                                                        <label
                                                            htmlFor={`address-${address.id}`}
                                                            className="flex-1 cursor-pointer"
                                                            style={{
                                                                minWidth: 0,
                                                                overflowWrap: "anywhere"
                                                            }}
                                                        >
                                                            <strong className="text-base font-semibold">
                                                                {address.street}, {address.number}
                                                            </strong>
                                                            <div className="text-600 text-sm line-height-3 mt-2">

                                                                {address.complement && (
                                                                    <p className="my-1">
                                                                        {address.complement}
                                                                    </p>
                                                                )}
                                                                <p className="my-1">
                                                                    {address.neighborhood}
                                                                </p>
                                                                <p className="my-1">
                                                                    {address.city} - {address.state}
                                                                </p>
                                                                <p className="my-1">
                                                                    CEP: {address.zipCode}
                                                                </p>
                                                            </div>
                                                        </label>
                                                        <RadioButton
                                                            inputId={`address-${address.id}`}
                                                            name="address"
                                                            value={address.id}
                                                            checked={selectedAddress?.id === address.id}
                                                            disabled={loadingFreight || submitting}
                                                            onChange={() => selectAddress(address)}
                                                        />
                                                    </div>
                                                </div>
                                            ))}

                                            <Button
                                                label="Novo endereço"
                                                icon="pi pi-plus"
                                                outlined
                                                disabled={loadingFreight || submitting}
                                                onClick={() => setDialogVisible(true)}
                                            />

                                        </Card>

                                        {/* Método de pagamento */}
                                        <Card title={<span className="text-xl font-semibold">Método de pagamento</span>} className="border-round-xl mb-3">

                                            <div className="flex flex-column gap-3">
                                                {paymentMethods.map((method) => (
                                                <div
                                                    key={method}
                                                    className={`checkout-option p-3 ${
                                                        paymentMethod === method
                                                            ? "selected"
                                                            : ""
                                                    }`}
                                                >
                                                    <div className="flex align-items-center gap-3">
                                                        <div className="checkout-option-icon">
                                                            <i className={`${paymentIcons[method]} text-xl`} />
                                                        </div>
                                                        <label
                                                            htmlFor={method}
                                                            className="flex-1 cursor-pointer font-medium"
                                                        >
                                                            {paymentLabels[method]}
                                                        </label>
                                                        <RadioButton
                                                            inputId={method}
                                                            name="paymentMethod"
                                                            value={method}
                                                            checked={paymentMethod === method}
                                                            disabled={submitting}
                                                            onChange={() => setPaymentMethod(method)}
                                                        />
                                                    </div>
                                                </div>
                                            ))}

                                            </div>

                                        </Card>

                                    </div>

                                    {/* Resumo do pedido */}
                                    <div className="col-12 lg:col-4">

                                        <Card title={<span className="text-xl font-semibold">Resumo do pedido</span>} className="border-round-xl">

                                            {items.map((item) => (
                                                <div
                                                    key={item.product.id}
                                                    className="checkout-summary-item flex align-items-start gap-2 pb-3 mb-3"
                                                >
                                                    {item.product.imageUrl ? (
                                                        <img
                                                            src={item.product.imageUrl}
                                                            alt={item.product.name}
                                                            className="checkout-summary-image"
                                                        />
                                                    ) : (
                                                        <div className="checkout-summary-image flex align-items-center justify-content-center">
                                                            <i className="pi pi-image text-400" />
                                                        </div>
                                                    )}
                                                    <div className="flex-1" style={{ minWidth: 0 }}>
                                                        <span
                                                            className="text-sm font-semibold line-height-3"
                                                            style={{ overflowWrap: "anywhere" }}
                                                        >
                                                            {item.product.name}
                                                        </span>
                                                        <p className="text-600 text-xs mt-2 mb-2">
                                                            Quantidade: {item.quantity}
                                                        </p>
                                                        <div className="text-right">
                                                            <strong
                                                                className="text-sm"
                                                                style={{ color: "var(--app-primary)" }}
                                                            >
                                                                {formatPrice(
                                                                    Number(item.product.price) *
                                                                    item.quantity
                                                                )}
                                                            </strong>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                            <div className="flex justify-content-between gap-2 mb-3">
                                                <span>Subtotal</span>
                                                <strong>
                                                    {formatPrice(cartSubtotal)}
                                                </strong>
                                            </div>

                                            <div className="flex justify-content-between gap-2">

                                                <span>Frete</span>

                                                <strong>
                                                    {loadingFreight
                                                        ? "Calculando..."
                                                        : freight !== null
                                                            ? formatPrice(freight)
                                                            : "A calcular"}
                                                </strong>

                                            </div>

                                            {freightError && (
                                                <div className="mt-3">
                                                    <Message
                                                        severity="error"
                                                        text={freightError}
                                                        className="w-full"
                                                    />

                                                    {selectedAddress && (
                                                        <Button
                                                            label="Tentar novamente"
                                                            text
                                                            className="mt-2"
                                                            onClick={() =>
                                                                selectAddress(selectedAddress)
                                                            }
                                                        />
                                                    )}
                                                </div>
                                            )}

                                            <Divider />

                                            <div className="checkout-total p-3 flex justify-content-between align-items-center flex-wrap gap-2">
                                                <span className="font-semibold">
                                                    Total do pedido
                                                </span>
                                                <strong className="checkout-total-value text-xl">
                                                    {formatPrice(total)}
                                                </strong>
                                            </div>

                                            {!selectedAddress && (
                                                <div className="flex align-items-start gap-2 mt-3">
                                                    <i
                                                        className="pi pi-info-circle mt-1"
                                                        style={{ color: "var(--app-primary)" }}
                                                    />
                                                    <span className="text-600 text-sm line-height-3">
                                                        Selecione um endereço para calcular o valor da entrega.
                                                    </span>
                                                </div>
                                            )}

                                            <Button
                                                label="Confirmar pedido"
                                                icon="pi pi-check"
                                                className="w-full mt-4"
                                                loading={submitting}
                                                disabled={
                                                    !selectedAddress ||
                                                    !paymentMethod ||
                                                    freight === null ||
                                                    loadingFreight ||
                                                    submitting
                                                }
                                                onClick={finishOrder}
                                            />

                                        </Card>

                                    </div>

                                </div>

                            )}

                        </>

                    )}

                </div>

            </main>

            {/* Cadastro de endereço durante a compra */}
            <Dialog
                header="Novo endereço"
                visible={dialogVisible}
                onHide={() => setDialogVisible(false)}
                style={{ width: "550px" }}
                breakpoints={{ "640px": "95vw" }}
                modal
                draggable={false}
            >

                {dialogVisible && (

                    <AddressForm
                        onSave={saveAddress}
                        onCancel={() => setDialogVisible(false)}
                    />

                )}

            </Dialog>

        </>
    );
}