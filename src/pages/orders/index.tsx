import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";

import { Accordion, AccordionTab } from "primereact/accordion";
import { Button } from "primereact/button";
import { Card } from "primereact/card";
import { Divider } from "primereact/divider";
import { Toast } from "primereact/toast";
import { ProgressSpinner } from "primereact/progressspinner";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";

import { Header } from "@/components/Header";

import type {
    IOrderResponse,
    IOrderItemResponse,
    PaymentMethod
} from "@/commons/types";

import OrderService from "@/services/order-service";

export function OrdersPage() {

    const toast = useRef<Toast>(null);

    const [orders, setOrders] = useState<IOrderResponse[]>([]);
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState(false);

    // Formata os valores monetários
    const formatPrice = (price: number) => {
        return Number(price).toLocaleString("pt-BR", {
            style: "currency",
            currency: "BRL"
        });
    };

    // Formata a data do pedido
    const formatDate = (date: string) => {
        return new Date(date).toLocaleString("pt-BR");
    };

    // Define os nomes dos métodos de pagamento
    const paymentLabels: Record<PaymentMethod, string> = {
        PIX: "Pix",
        CREDIT_CARD: "Cartão de crédito",
        DEBIT_CARD: "Cartão de débito"
    };

    // Carrega os pedidos do usuário autenticado
    const loadOrders = async () => {

        setLoading(true);
        setLoadError(false);

        try {

            const data = await OrderService.findAll();

            // Ordena do pedido mais recente para o mais antigo
            const sortedOrders = [...data].sort(
                (a, b) =>
                    new Date(b.date).getTime() -
                    new Date(a.date).getTime()
            );

            setOrders(sortedOrders);

        } catch {

            setLoadError(true);

            toast.current?.show({
                severity: "error",
                summary: "Erro",
                detail: "Não foi possível carregar os pedidos.",
                life: 3000
            });

        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadOrders();
    }, []);

    return (
        <>
            <Header />

            <Toast ref={toast} />

            <main className="surface-ground p-3 md:p-4">

                <div
                    className="mx-auto"
                    style={{ maxWidth: "1200px" }}
                >

                    {/* Cabeçalho */}
                    <div className="flex justify-content-between align-items-center flex-wrap gap-3 mb-4">

                        <div>
                            <h1 className="text-3xl font-semibold mt-2 mb-2">Meus pedidos</h1>
                            <p className="text-600 text-sm m-0">Acompanhe o histórico das suas compras.</p>
                        </div>

                        <Link to="/" className="no-underline">
                            <Button
                                label="Continuar comprando"
                                icon="pi pi-shopping-bag"
                                outlined
                            />
                        </Link>

                    </div>

                    {loading ? (

                        <div className="flex justify-content-center p-5">
                            <ProgressSpinner />
                        </div>

                    ) : loadError ? (

                        <Card className="text-center border-round-xl">

                            <i className="pi pi-exclamation-circle text-5xl text-400 mb-3" />

                            <h2 className="text-xl font-semibold">Não foi possível carregar os pedidos</h2>

                            <Button
                                label="Tentar novamente"
                                icon="pi pi-refresh"
                                onClick={loadOrders}
                            />

                        </Card>

                    ) : orders.length === 0 ? (

                        <Card className="text-center border-round-xl">

                            <i className="pi pi-shopping-bag text-5xl text-400 mb-3" />

                            <h2 className="text-xl font-semibold">Você ainda não possui pedidos</h2>

                            <p className="text-600">
                                Seus pedidos aparecerão aqui após a finalização de uma compra.
                            </p>

                            <Link to="/" className="no-underline">
                                <Button
                                    label="Ver produtos"
                                    icon="pi pi-shopping-bag"
                                />
                            </Link>

                        </Card>

                    ) : (

                        <>

                            <p className="text-600 mb-3">
                                {orders.length}
                                {orders.length === 1
                                    ? " pedido encontrado"
                                    : " pedidos encontrados"}
                            </p>

                            <Accordion
                                multiple
                                activeIndex={[0]}
                            >

                                {orders.map((order) => (

                                    <AccordionTab
                                        key={order.id}
                                        header={

                                            <div className="flex justify-content-between align-items-center flex-wrap gap-3 w-full">

                                                <div>

                                                    <div className="font-bold mb-2">
                                                        Pedido #{order.id}
                                                    </div>

                                                    <div className="text-sm text-600 font-normal">
                                                        {formatDate(order.date)}
                                                    </div>

                                                </div>

                                                <span className="text-primary font-bold">
                                                    {formatPrice(order.total)}
                                                </span>

                                            </div>

                                        }
                                    >

                                        {/* Produtos do pedido */}
                                        <h3 className="text-lg font-semibold">Produtos</h3>

                                        <DataTable
                                            value={order.items}
                                            stripedRows
                                            size="small"
                                            emptyMessage="Nenhum produto encontrado."
                                            scrollable
                                            tableStyle={{ minWidth: "450px" }}
                                        >

                                            <Column
                                                field="productName"
                                                header="Produto"
                                            />

                                            <Column
                                                field="quantity"
                                                header="Quantidade"
                                            />

                                            <Column
                                                header="Preço unitário"
                                                body={(item: IOrderItemResponse) =>
                                                    formatPrice(item.price)
                                                }
                                            />

                                            <Column
                                                header="Subtotal"
                                                body={(item: IOrderItemResponse) =>
                                                    formatPrice(item.subtotal)
                                                }
                                            />

                                        </DataTable>

                                        <Divider />

                                        <div className="grid">

                                            {/* Endereço de entrega */}
                                            <div className="col-12 md:col-6">

                                                <h3 className="flex align-items-center gap-2 text-lg font-semibold">

                                                    <i className="pi pi-map-marker text-primary" />

                                                    Endereço de entrega

                                                </h3>

                                                <p className="my-2">
                                                    {order.address.street}, {order.address.number}
                                                </p>

                                                {order.address.complement && (

                                                    <p className="my-2">
                                                        {order.address.complement}
                                                    </p>

                                                )}

                                                <p className="my-2">
                                                    {order.address.neighborhood}
                                                </p>

                                                <p className="my-2">
                                                    {order.address.city} - {order.address.state}
                                                </p>

                                                <p className="my-2">
                                                    CEP: {order.address.zipCode}
                                                </p>

                                                {/* Método de pagamento */}
                                                <h3 className="flex align-items-center gap-2 mt-4 text-lg font-semibold">

                                                    <i className="pi pi-credit-card text-primary" />

                                                    Método de pagamento

                                                </h3>

                                                <p>
                                                    {paymentLabels[order.paymentMethod]}
                                                </p>

                                            </div>

                                            {/* Valores do pedido */}
                                            <div className="col-12 md:col-6">

                                                <div className="surface-ground border-round-xl p-3">

                                                    <h3 className="text-lg font-semibold mt-0">
                                                        Resumo do pedido
                                                    </h3>

                                                    <div className="flex justify-content-between gap-2 mb-3">

                                                        <span>Subtotal</span>

                                                        <strong>
                                                            {formatPrice(order.subtotal)}
                                                        </strong>

                                                    </div>

                                                    <div className="flex justify-content-between gap-2 mb-3">

                                                        <span>Frete</span>

                                                        <strong>
                                                            {formatPrice(order.freight)}
                                                        </strong>

                                                    </div>

                                                    <Divider />

                                                    <div className="flex justify-content-between flex-wrap gap-2 font-bold text-xl">

                                                        <span>Total</span>

                                                        <span className="text-primary">
                                                            {formatPrice(order.total)}
                                                        </span>

                                                    </div>

                                                </div>

                                            </div>

                                        </div>

                                    </AccordionTab>

                                ))}

                            </Accordion>

                        </>

                    )}

                </div>

            </main>

        </>
    );
}