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

            <main className="surface-ground min-h-screen p-4">

                <div
                    className="mx-auto"
                    style={{ maxWidth: "1100px" }}
                >

                    {/* Confirmação do pedido */}
                    {completedOrder ? (

                        <Card className="text-center">

                            <i className="pi pi-check-circle text-6xl text-primary mb-3" />

                            <h1>Pedido realizado com sucesso!</h1>

                            <p className="text-600">
                                Seu pedido nº {completedOrder.id} foi registrado.
                            </p>

                            <h2>
                                {formatPrice(completedOrder.total)}
                            </h2>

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

                        </Card>

                    ) : items.length === 0 ? (

                        <Card className="text-center">

                            <i className="pi pi-shopping-cart text-5xl text-400 mb-3" />

                            <h2>Seu carrinho está vazio</h2>

                            <Link to="/">
                                <Button label="Ver produtos" />
                            </Link>

                        </Card>

                    ) : (

                        <>

                            {/* Cabeçalho */}
                            <div className="flex justify-content-between align-items-center flex-wrap gap-3 mb-4">

                                <h1>Finalizar compra</h1>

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
                                            title="Endereço de entrega"
                                            className="mb-3"
                                        >

                                            {addresses.length === 0 && (

                                                <p className="text-600">
                                                    Você ainda não possui endereços cadastrados.
                                                </p>

                                            )}

                                            {addresses.map((address) => (

                                                <div
                                                    key={address.id}
                                                    className="border-1 surface-border border-round p-3 mb-3"
                                                >

                                                    <div className="flex align-items-start gap-3">

                                                        <RadioButton
                                                            inputId={`address-${address.id}`}
                                                            name="address"
                                                            value={address.id}
                                                            checked={
                                                                selectedAddress?.id === address.id
                                                            }
                                                            disabled={
                                                                loadingFreight || submitting
                                                            }
                                                            onChange={() =>
                                                                selectAddress(address)
                                                            }
                                                        />

                                                        <label
                                                            htmlFor={`address-${address.id}`}
                                                            className="flex-1 cursor-pointer"
                                                        >

                                                            <strong>
                                                                {address.street}, {address.number}
                                                            </strong>

                                                            {address.complement && (
                                                                <p className="text-600 my-2">
                                                                    {address.complement}
                                                                </p>
                                                            )}

                                                            <p className="text-600 my-2">
                                                                {address.neighborhood}
                                                            </p>

                                                            <p className="text-600 my-2">
                                                                {address.city} - {address.state}
                                                            </p>

                                                            <p className="text-600 my-2">
                                                                CEP: {address.zipCode}
                                                            </p>

                                                        </label>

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
                                        <Card title="Método de pagamento">

                                            <div className="flex flex-column gap-3">

                                                {paymentMethods.map((method) => (

                                                    <div
                                                        key={method}
                                                        className="flex align-items-center gap-3 border-1 surface-border border-round p-3"
                                                    >

                                                        <RadioButton
                                                            inputId={method}
                                                            name="paymentMethod"
                                                            value={method}
                                                            checked={paymentMethod === method}
                                                            disabled={submitting}
                                                            onChange={() =>
                                                                setPaymentMethod(method)
                                                            }
                                                        />

                                                        <label
                                                            htmlFor={method}
                                                            className="cursor-pointer"
                                                        >
                                                            {paymentLabels[method]}
                                                        </label>

                                                    </div>

                                                ))}

                                            </div>

                                        </Card>

                                    </div>

                                    {/* Resumo do pedido */}
                                    <div className="col-12 lg:col-4">

                                        <Card title="Resumo do pedido">

                                            {items.map((item) => (

                                                <div
                                                    key={item.product.id}
                                                    className="flex justify-content-between align-items-start gap-2 mb-3"
                                                >

                                                    <div>

                                                        <strong>
                                                            {item.product.name}
                                                        </strong>

                                                        <p className="text-600 text-sm mt-1 mb-0">
                                                            Quantidade: {item.quantity}
                                                        </p>

                                                    </div>

                                                    <span>
                                                        {formatPrice(
                                                            Number(item.product.price) *
                                                            item.quantity
                                                        )}
                                                    </span>

                                                </div>

                                            ))}

                                            <Divider />

                                            <div className="flex justify-content-between mb-3">
                                                <span>Subtotal</span>
                                                <strong>
                                                    {formatPrice(cartSubtotal)}
                                                </strong>
                                            </div>

                                            <div className="flex justify-content-between">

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

                                            <div className="flex justify-content-between font-bold text-xl">

                                                <span>Total</span>

                                                <span>
                                                    {formatPrice(total)}
                                                </span>

                                            </div>

                                            {!selectedAddress && (

                                                <p className="text-600 text-sm">
                                                    Selecione um endereço para calcular o frete.
                                                </p>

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