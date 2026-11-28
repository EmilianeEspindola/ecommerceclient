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