import axios from "axios";

export const api = axios.create({
    baseURL: "http://localhost:8080",
});

// Adiciona o token JWT às requisições
api.interceptors.request.use((config) => {

    const token = localStorage.getItem("ecommerce-token");

    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
});

// Trata respostas de autenticação inválida
api.interceptors.response.use(

    (response) => response,

    (error) => {

        const token = localStorage.getItem("ecommerce-token");

        if (
            error.response?.status === 401 &&
            token &&
            error.config?.headers?.Authorization === `Bearer ${token}` &&
            error.config?.url !== "/login"
        ) {
            window.dispatchEvent(new Event("unauthorized"));
        }

        return Promise.reject(error);
    }
);