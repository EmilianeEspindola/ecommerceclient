export interface IUserRegister {
    name: string;
    email: string;
    password: string;
}

export interface IResponse<T = object> {
    status?: number;
    success?: boolean;
    message?: string;
    data?: T;
}

export interface IUserLogin {
    email: string;
    password: string;
}

export interface AuthenticatedUser {
    id: number;
    name: string;
    email: string;
}

export interface AuthenticationResponse {
    token: string;
    user: AuthenticatedUser;
}

export interface ICategory {
    id: number;
    name: string;
}

export interface IProduct {
    id: number;
    name: string;
    description: string;
    price: number;
    imageUrl: string;
    category: ICategory;
}

export interface IAddress {
    id?: number;
    street: string;
    number: string;
    complement: string;
    neighborhood: string;
    city: string;
    state: string;
    zipCode: string;
}

export interface ICepResponse {
    cep: string;
    logradouro: string;
    bairro: string;
    localidade: string;
    uf: string;
    erro?: boolean;
}

// Métodos de pagamento disponíveis
export type PaymentMethod = "PIX" | "CREDIT_CARD" | "DEBIT_CARD";

// Item enviado na criação do pedido
export interface IOrderItemRequest {
    productId: number;
    quantity: number;
}

// Dados enviados para finalizar o pedido
export interface IOrderRequest {
    addressId: number;
    items: IOrderItemRequest[];
    paymentMethod: PaymentMethod;
}

// Item retornado pelo servidor
export interface IOrderItemResponse {
    productId: number;
    productName: string;
    price: number;
    quantity: number;
    subtotal: number;
}

// Pedido retornado pelo servidor
export interface IOrderResponse {
    id: number;
    date: string;
    address: IAddress;
    items: IOrderItemResponse[];
    paymentMethod: PaymentMethod;
    subtotal: number;
    freight: number;
    total: number;
}

// Resposta de uma consulta paginada
export interface IPage<T> {
    content: T[];
    totalElements: number;
    totalPages: number;
    size: number;
    number: number;
    first: boolean;
    last: boolean;
}