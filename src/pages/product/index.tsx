import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";

import { Button } from "primereact/button";
import { Card } from "primereact/card";
import { InputNumber } from "primereact/inputnumber";
import { ProgressSpinner } from "primereact/progressspinner";
import { Toast } from "primereact/toast";
import { Divider } from "primereact/divider";

import { Header } from "@/components/Header";
import { useCart } from "@/context/CartContext";

import type { IProduct } from "@/commons/types";

import ProductService from "@/services/product-service";

export function ProductPage() {

    const { id } = useParams();

    const { addToCart } = useCart();

    const toast = useRef<Toast>(null);

    const [product, setProduct] = useState<IProduct>();
    const [quantity, setQuantity] = useState(1);
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState(false);

    // Formata os valores monetários
    const formatPrice = (price: number) => {
        return Number(price).toLocaleString("pt-BR", {
            style: "currency",
            currency: "BRL"
        });
    };

    // Busca o produto pelo ID presente na URL
    useEffect(() => {

        const loadProduct = async () => {

            setLoading(true);
            setLoadError(false);
            setProduct(undefined);
            setQuantity(1);

            try {

                const productId = Number(id);

                if (!Number.isInteger(productId) || productId <= 0) {
                    setLoadError(true);
                    return;
                }

                const data = await ProductService.findById(productId);

                setProduct(data);

            } catch {

                setLoadError(true);

            } finally {

                setLoading(false);

            }
        };

        loadProduct();

    }, [id]);

    // Adiciona o produto ao carrinho
    const handleAddToCart = () => {

        if (!product) {
            return;
        }

        addToCart(product, quantity);

        toast.current?.show({
            severity: "success",
            summary: "Produto adicionado",
            detail: `${quantity} unidade(s) de ${product.name} adicionada(s) ao carrinho.`,
            life: 3000
        });
    };

    return (
        <>
            <Header />

            <Toast ref={toast} />

            <main className="surface-ground min-h-screen p-4">

                <div
                    className="mx-auto"
                    style={{ maxWidth: "1100px" }}
                >

                    {/* Retorno ao catálogo */}
                    <Link to="/" className="no-underline">

                        <Button
                            label="Voltar aos produtos"
                            icon="pi pi-arrow-left"
                            text
                            className="mb-3"
                        />

                    </Link>

                    {loading ? (

                        <div className="flex justify-content-center p-5">

                            <ProgressSpinner />

                        </div>

                    ) : loadError || !product ? (

                        <Card className="text-center">

                            <i className="pi pi-exclamation-circle text-5xl text-400 mb-3" />

                            <h2>Produto indisponível</h2>

                            <p className="text-600">
                                Não foi possível localizar ou carregar o produto solicitado.
                            </p>

                            <Link to="/">

                                <Button label="Ver produtos" />

                            </Link>

                        </Card>

                    ) : (

                        <Card>

                            <div className="grid">

                                {/* Imagem do produto */}
                                <div className="col-12 md:col-6">

                                    <img
                                        src={product.imageUrl}
                                        alt={product.name}
                                        className="w-full border-round"
                                        style={{
                                            height: "400px",
                                            objectFit: "contain"
                                        }}
                                    />

                                </div>

                                {/* Informações do produto */}
                                <div className="col-12 md:col-6 p-4">

                                    <span className="text-primary font-medium">

                                        {product.category.name}

                                    </span>

                                    <h1 className="mt-2 mb-3">

                                        {product.name}

                                    </h1>

                                    <h2 className="text-primary text-4xl">

                                        {formatPrice(product.price)}

                                    </h2>

                                    <Divider />

                                    <h3>Descrição</h3>

                                    <p className="text-700 line-height-3">

                                        {product.description}

                                    </p>

                                    <Divider />

                                    {/* Quantidade */}
                                    <div className="flex flex-column gap-2 mb-4">

                                        <label
                                            htmlFor="quantity"
                                            className="font-medium"
                                        >

                                            Quantidade

                                        </label>

                                        <InputNumber
                                            inputId="quantity"
                                            value={quantity}
                                            min={1}
                                            max={999}
                                            showButtons
                                            buttonLayout="horizontal"
                                            incrementButtonIcon="pi pi-plus"
                                            decrementButtonIcon="pi pi-minus"
                                            useGrouping={false}
                                            onValueChange={(e) =>
                                                setQuantity(
                                                    Math.max(
                                                        1,
                                                        Math.trunc(e.value ?? 1)
                                                    )
                                                )
                                            }
                                            inputStyle={{
                                                width: "70px",
                                                textAlign: "center"
                                            }}
                                        />

                                    </div>

                                    {/* Subtotal */}
                                    <div className="flex justify-content-between align-items-center mb-4">

                                        <span className="text-600">

                                            Subtotal

                                        </span>

                                        <strong className="text-xl">

                                            {formatPrice(
                                                product.price * quantity
                                            )}

                                        </strong>

                                    </div>

                                    {/* Ações */}
                                    <div className="flex flex-column gap-3">

                                        <Button
                                            label="Adicionar ao carrinho"
                                            icon="pi pi-shopping-cart"
                                            className="w-full"
                                            onClick={handleAddToCart}
                                        />

                                        <Link
                                            to="/cart"
                                            className="no-underline"
                                        >

                                            <Button
                                                label="Ver carrinho"
                                                icon="pi pi-arrow-right"
                                                outlined
                                                className="w-full"
                                            />

                                        </Link>

                                    </div>

                                </div>

                            </div>

                        </Card>

                    )}

                </div>

            </main>

        </>
    );
}