import type {
    IOrderRequest,
    IOrderResponse,
    PaymentMethod
} from "@/commons/types";

import { api } from "@/lib/axios";

// Finaliza um novo pedido
const save = async (
    order: IOrderRequest
): Promise<IOrderResponse> => {
    const response = await api.post<IOrderResponse>(
        "/orders",
        order
    );

    return response.data;
};

// Lista os pedidos do usuário autenticado
const findAll = async (): Promise<IOrderResponse[]> => {
    const response = await api.get<IOrderResponse[]>("/orders");
    return response.data;
};

// Busca um pedido específico
const findById = async (
    id: number
): Promise<IOrderResponse> => {
    const response = await api.get<IOrderResponse>(
        `/orders/${id}`
    );

    return response.data;
};

// Lista os métodos de pagamento disponíveis
const findPaymentMethods = async (): Promise<PaymentMethod[]> => {
    const response = await api.get<PaymentMethod[]>(
        "/orders/payment-methods"
    );

    return response.data;
};

const OrderService = {
    save,
    findAll,
    findById,
    findPaymentMethods
};

export default OrderService;