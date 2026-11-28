import { useEffect, useState } from "react";
import { InputText } from "primereact/inputtext";
import { Button } from "primereact/button";
import { ProgressSpinner } from "primereact/progressspinner";
import { Paginator } from "primereact/paginator";
import { IconField } from "primereact/iconfield";
import { InputIcon } from "primereact/inputicon";

import type { IProduct, ICategory } from "@/commons/types";
import ProductService from "@/services/product-service";
import CategoryService from "@/services/category-service";

import { Header } from "@/components/Header";
import { ProductCard } from "@/components/ProductCard";

export function HomePage() {

    const [products, setProducts] = useState<IProduct[]>([]);
    const [categories, setCategories] = useState<ICategory[]>([]);

    const [search, setSearch] = useState("");
    const [selectedCategory, setSelectedCategory] =
        useState<number | null>(null);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Controle da paginação
    const [first, setFirst] = useState(0);
    const [rows, setRows] = useState(8);
    const [totalRecords, setTotalRecords] = useState(0);

    // Carrega as categorias
    useEffect(() => {

        const loadCategories = async () => {

            try {

                const data = await CategoryService.findAll();

                setCategories(data);

            } catch (error) {

                console.error(error);
            }
        };

        loadCategories();

    }, []);

    // Carrega os produtos conforme a paginação e os filtros
    useEffect(() => {

        let active = true;

        const loadProducts = async () => {

            try {

                setLoading(true);
                setError("");

                const page = Math.floor(first / rows) + 1;

                const data = await ProductService.findPage(
                    page,
                    rows,
                    selectedCategory,
                    search
                );

                if (active) {
                    setProducts(data.content);
                    setTotalRecords(data.totalElements);
                }

            } catch (error) {

                if (active) {
                    console.error(error);
                    setError("Erro ao carregar produtos.");
                }

            } finally {

                if (active) {
                    setLoading(false);
                }
            }
        };

        loadProducts();

        return () => {
            active = false;
        };

    }, [first, rows, selectedCategory, search]);

    // Seleciona uma categoria e retorna à primeira página
    const handleCategoryChange = (categoryId: number | null) => {

        setSelectedCategory(categoryId);
        setFirst(0);
    };

    // Altera a busca e retorna à primeira página
    const handleSearchChange = (value: string) => {

        setSearch(value);
        setFirst(0);
    };

    return (
        <>
            <Header />

            <main className="surface-ground min-h-screen p-4">

                <div className="mx-auto" style={{ maxWidth: "1200px" }}>

                    {/* Apresentação da loja */}
                    <section className="surface-card border-round-xl p-5 mb-5 mt-4 text-center">

                        <span className="text-primary text-sm font-medium">
                            BEM-VINDO À AURA HAIR
                        </span>

                        <h1 className="text-4xl font-semibold mt-3 mb-3">
                            Cuidado em cada fio!
                        </h1>

                        <p className="text-600 line-height-3 m-0">
                            Descubra produtos de diferentes marcas
                            para sua rotina de cuidados capilares.
                        </p>

                    </section>

                    {/* Categorias */}
                    <section className="mb-5">

                        <h2 className="text-xl">
                            Explore por categoria
                        </h2>

                        <div className="flex flex-wrap gap-2">

                            <Button
                                label="Todas"
                                className="category-button"
                                outlined={selectedCategory !== null}
                                onClick={() => handleCategoryChange(null)}
                            />

                            {categories.map((category) => (

                                <Button
                                    key={category.id}
                                    label={category.name}
                                    className="category-button"
                                    outlined={selectedCategory !== category.id}
                                    onClick={() => handleCategoryChange(category.id)}
                                />

                            ))}

                        </div>

                    </section>

                    {/* Produtos */}
                    <section>

                        <div className="flex justify-content-between align-items-center flex-wrap gap-3 mb-4">

                            <h2 className="text-xl m-0">
                                Nossos produtos
                            </h2>

                            <IconField iconPosition="left">

                                <InputIcon className="pi pi-search" />

                                <InputText
                                    value={search}
                                    onChange={(e) => handleSearchChange(e.target.value)}
                                    placeholder="Buscar produtos ou marcas..."
                                />

                            </IconField>

                        </div>

                        {loading ? (

                            <div className="flex justify-content-center p-5">
                                <ProgressSpinner />
                            </div>

                        ) : error ? (

                            <p className="text-red-500">
                                {error}
                            </p>

                        ) : products.length === 0 ? (

                            <p>Nenhum produto encontrado.</p>

                        ) : (

                            <>

                                <p className="text-600 text-sm mb-3">
                                    {totalRecords}
                                    {totalRecords === 1
                                        ? " produto encontrado"
                                        : " produtos encontrados"}
                                </p>

                                <div className="grid">

                                    {products.map((product) => (

                                        <div
                                            key={product.id}
                                            className="col-12 sm:col-6 lg:col-4 xl:col-3"
                                        >

                                            <ProductCard product={product} />

                                        </div>

                                    ))}

                                </div>

                            </>

                        )}

                        {/* Paginação */}
                        {!error && totalRecords > 0 && (

                            <Paginator
                                first={first}
                                rows={rows}
                                totalRecords={totalRecords}
                                rowsPerPageOptions={[4, 8, 12]}
                                onPageChange={(e) => {
                                    setFirst(e.rows !== rows ? 0 : e.first);
                                    setRows(e.rows);
                                }}
                                template="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink RowsPerPageDropdown CurrentPageReport"
                                currentPageReportTemplate="{first} a {last} de {totalRecords}"
                                className="mt-4 border-round"
                            />

                        )}

                    </section>

                </div>

            </main>
        </>
    );
}