import type {
    IUserRegister,
    IUserLogin,
    IResponse,
    AuthenticationResponse
} from "@/commons/types";

import { api } from "@/lib/axios";
import axios from "axios";

/**
 * Função para cadastrar um novo usuário
 * Recebe nome, e-mail e senha
 */
const signup = async (
    user: IUserRegister
): Promise<IResponse> => {

    try {
        const response = await api.post("/users", user);

        return {
            status: response.status,
            success: true,
            message: "Usuário cadastrado com sucesso"
        };

    } catch (error: unknown) {

        return {
            status: axios.isAxiosError(error)
                ? error.response?.status
                : undefined,
            success: false,
            message: "Usuário não pôde ser cadastrado"
        };
    }
};

/**
 * Função para realizar a autenticação do usuário
 * Recebe e-mail e senha e retorna o token JWT
 * e os dados do usuário autenticado
 */
const login = async (
    user: IUserLogin
): Promise<IResponse<AuthenticationResponse>> => {

    try {
        const response = await api.post<AuthenticationResponse>(
            "/login",
            user
        );

        return {
            status: response.status,
            success: true,
            message: "Login bem-sucedido",
            data: response.data
        };

    } catch (error: unknown) {

        return {
            status: axios.isAxiosError(error)
                ? error.response?.status
                : undefined,
            success: false,
            message: "Não foi possível efetuar o login"
        };
    }
};

const AuthService = {
    signup,
    login
};

export default AuthService;