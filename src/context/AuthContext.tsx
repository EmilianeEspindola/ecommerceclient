import {
    createContext,
    useContext,
    useState,
    useEffect,
    useCallback,
    type ReactNode
} from "react";

import type {
    AuthenticatedUser,
    AuthenticationResponse,
    IUserLogin,
    IResponse
} from "@/commons/types";

import AuthService from "@/services/auth-service";

interface AuthContextType {
    user: AuthenticatedUser | null;
    token: string | null;
    isAuthenticated: boolean;
    login: (credentials: IUserLogin) =>
        Promise<IResponse<AuthenticationResponse>>;
    logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const TOKEN_KEY = "ecommerce-token";
const USER_KEY = "ecommerce-user";

export function AuthProvider({ children }: { children: ReactNode }) {

    // Recupera o token armazenado
    const [token, setToken] = useState<string | null>(() => {
        return localStorage.getItem(TOKEN_KEY);
    });

    // Recupera os dados do usuário armazenado
    const [user, setUser] = useState<AuthenticatedUser | null>(() => {
        try {
            const savedUser = localStorage.getItem(USER_KEY);

            return savedUser
                ? JSON.parse(savedUser) as AuthenticatedUser
                : null;

        } catch {
            return null;
        }
    });

    // Realiza a autenticação do usuário
    const login = async (credentials: IUserLogin) => {

        const response = await AuthService.login(credentials);

        if (response.success && response.data) {

            const { token, user } = response.data;

            // Armazena os dados da autenticação
            localStorage.setItem(TOKEN_KEY, token);
            localStorage.setItem(USER_KEY, JSON.stringify(user));

            // Atualiza os estados do contexto
            setToken(token);
            setUser(user);
        }

        return response;
    };

    // Encerra a autenticação do usuário
    const logout = useCallback(() => {

        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(USER_KEY);

        setToken(null);
        setUser(null);

    }, []);

    // Encerra a sessão quando o servidor retorna erro de autenticação
    useEffect(() => {

        window.addEventListener("unauthorized", logout);

        return () => {
            window.removeEventListener("unauthorized", logout);
        };

    }, [logout]);

    // Verifica se existem usuário e token armazenados
    const isAuthenticated = token !== null && user !== null;

    return (
        <AuthContext.Provider
            value={{
                user,
                token,
                isAuthenticated,
                login,
                logout
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {

    const context = useContext(AuthContext);

    if (!context) {
        throw new Error(
            "useAuth deve ser utilizado dentro de AuthProvider"
        );
    }

    return context;
}