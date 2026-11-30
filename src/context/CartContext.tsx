import {
    createContext,
    useContext,
    useEffect,
    useState,
    type ReactNode
} from "react";

import type { IProduct } from "@/commons/types";

export interface CartItem {
    product: IProduct;
    quantity: number;
}

interface CartContextType {
    items: CartItem[];
    addToCart: (product: IProduct, quantity?: number) => void;
    removeFromCart: (productId: number) => void;
    updateQuantity: (productId: number, quantity: number) => void;
    clearCart: () => void;

    zipCode: string;
    freight: number | null;
    setZipCode: (zipCode: string) => void;
    setFreight: (freight: number | null) => void;

    cartCount: number;
    cartSubtotal: number;
    cartTotal: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const STORAGE_KEY = "ecommerce-cart";

export function CartProvider({ children }: { children: ReactNode }) {

    const [items, setItems] = useState<CartItem[]>(() => {
        try {
            const savedCart = localStorage.getItem(STORAGE_KEY);
            return savedCart ? JSON.parse(savedCart) as CartItem[] : [];
        } catch {
            return [];
        }
    });

    // CEP informado e valor do frete
    const [zipCode, setZipCodeValue] = useState("");
    const [freight, setFreight] = useState<number | null>(null);

    // Salva o carrinho sempre que os itens forem alterados
    useEffect(() => {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(items));

        // Limpa o CEP e o frete quando o carrinho fica vazio
        if (items.length === 0) {
            setZipCodeValue("");
            setFreight(null);
        }
    }, [items]);

    // Atualiza o CEP e invalida o frete anterior
    const setZipCode = (value: string) => {
        setZipCodeValue(value);
        setFreight(null);
    };

    // Adiciona um produto ou aumenta sua quantidade
    const addToCart = (product: IProduct, quantity: number = 1) => {
        if (!Number.isInteger(quantity) || quantity < 1) {
            return;
        }
        setItems((currentItems) => {
            const existingItem = currentItems.find(
                (item) => item.product.id === product.id
            );
            if (existingItem) {
                return currentItems.map((item) =>
                    item.product.id === product.id
                        ? {
                            ...item,
                            quantity: item.quantity + quantity
                        }
                        : item
                );
            }
            return [
                ...currentItems,
                {
                    product,
                    quantity
                }
            ];
        });
    };

    // Remove um produto do carrinho
    const removeFromCart = (productId: number) => {
        setItems((currentItems) =>
            currentItems.filter(
                (item) => item.product.id !== productId
            )
        );
    };

    // Atualiza a quantidade de determinado produto
    const updateQuantity = (productId: number, quantity: number) => {
        if (!Number.isInteger(quantity) || quantity < 1) {
            return;
        }
        setItems((currentItems) =>
            currentItems.map((item) =>
                item.product.id === productId
                    ? { ...item, quantity }
                    : item
            )
        );
    };

    // Esvazia o carrinho
    const clearCart = () => {
        setItems([]);
        setZipCodeValue("");
        setFreight(null);
    };

    // Quantidade total de unidades
    const cartCount = items.reduce(
        (total, item) => total + item.quantity,
        0
    );

    // Valor dos produtos sem considerar o frete
    const cartSubtotal = items.reduce(
        (total, item) =>
            total + Number(item.product.price) * item.quantity,
        0
    );

    // Valor total da compra, incluindo o frete
    const cartTotal = cartSubtotal + (freight ?? 0);

    return (
        <CartContext.Provider
            value={{
                items,
                addToCart,
                removeFromCart,
                updateQuantity,
                clearCart,
                zipCode,
                freight,
                setZipCode,
                setFreight,
                cartCount,
                cartSubtotal,
                cartTotal
            }}
        >
            {children}
        </CartContext.Provider>
    );
}

export function useCart() {
    const context = useContext(CartContext);

    if (!context) {
        throw new Error("useCart deve ser utilizado dentro de CartProvider");
    }
    return context;
}