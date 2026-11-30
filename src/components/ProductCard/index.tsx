import { Card } from "primereact/card";
import { Button } from "primereact/button";
import { Link } from "react-router-dom";
import type { IProduct } from "@/commons/types";
import { useCart } from "@/context/CartContext";

interface ProductCardProps {
    product: IProduct;
    onAddToCart: (product: IProduct) => void;
}

export function ProductCard({ product, onAddToCart }: ProductCardProps) {

    const { addToCart } = useCart();

    const formatPrice = (price: number) => {
        return Number(price).toLocaleString("pt-BR", {
            style: "currency",
            currency: "BRL"
        });
    };

    // Adiciona o produto e exibe a confirmação
    const handleAddToCart = () => {

        addToCart(product);
        onAddToCart(product);
    };

    const image = (
        <Link
            to={`/product/${product.id}`}
            className="no-underline"
        >
            <div
                className="flex justify-content-center align-items-center bg-white border-round-top overflow-hidden p-2"
                style={{ height: "250px" }}
            >
                {product.imageUrl ? (
                    <img
                        src={product.imageUrl}
                        alt={product.name}
                        style={{
                            width: "100%",
                            height: "100%",
                            objectFit: "contain"
                        }}
                    />
                ) : (
                    <i className="pi pi-image text-5xl text-400"></i>
                )}
            </div>
        </Link>
    );

    return (
        <Card
            header={image}
            className="h-full flex flex-column overflow-hidden"
            pt={{
                body: {
                    className: "flex flex-column flex-grow-1 p-3"
                },
                content: {
                    className: "flex flex-column flex-grow-1 p-0"
                }
            }}
        >
            <div className="flex flex-column flex-grow-1 gap-3">

                {/* Nome e categoria */}
                <div>
                    <Link
                        to={`/product/${product.id}`}
                        className="no-underline text-color"
                    >
                        <h3
                            className="text-lg font-semibold line-height-3 m-0"
                            style={{ minHeight: "54px" }}
                        >
                            {product.name}
                        </h3>
                    </Link>

                    <span className="text-sm text-500">
                        {product.category.name}
                    </span>
                </div>

                {/* Descrição do produto */}
                <p className="text-sm text-600 line-height-3 m-0">
                    {product.description}
                </p>

                {/* Preço e ações */}
                <div className="flex flex-column gap-2 mt-auto pt-2">

                    <span className="text-xl font-bold text-primary">
                        {formatPrice(product.price)}
                    </span>

                    <Link
                        to={`/product/${product.id}`}
                        className="no-underline"
                    >
                        <Button
                            label="Ver detalhes"
                            icon="pi pi-eye"
                            outlined
                            className="w-full"
                            size="small"
                        />
                    </Link>

                    <Button
                        label="Adicionar ao carrinho"
                        icon="pi pi-shopping-cart"
                        className="w-full"
                        size="small"
                        onClick={handleAddToCart}
                    />

                </div>

            </div>
        </Card>
    );
}