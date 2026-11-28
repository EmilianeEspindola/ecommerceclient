import { Card } from "primereact/card";
import { Button } from "primereact/button";
import { Link } from "react-router-dom";
import type { IProduct } from "@/commons/types";
import { useCart } from "@/context/CartContext";

interface ProductCardProps {
    product: IProduct;
}

export function ProductCard({ product }: ProductCardProps) {

    const { addToCart } = useCart();

    const formatPrice = (price: number) => {
        return Number(price).toLocaleString("pt-BR", {
            style: "currency",
            currency: "BRL"
        });
    };

    const image = (
        <Link
            to={`/product/${product.id}`}
            className="no-underline"
        >
            <div
                className="flex justify-content-center align-items-center surface-100"
                style={{ height: "200px" }}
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

    const title = (
        <Link
            to={`/product/${product.id}`}
            className="no-underline text-color"
        >
            {product.name}
        </Link>
    );

    return (
        <Card
            title={title}
            subTitle={product.category.name}
            header={image}
            className="h-full"
        >
            <div className="flex flex-column gap-3">

                <p className="text-600 m-0">
                    {product.description}
                </p>

                <span className="text-xl font-bold">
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
                    />
                </Link>

                <Button
                    label="Adicionar ao carrinho"
                    icon="pi pi-shopping-cart"
                    onClick={() => addToCart(product)}
                />

            </div>
        </Card>
    );
}