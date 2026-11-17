
import { useEffect, useState } from "react";
import { InputText } from "primereact/inputtext";
import { Button } from "primereact/button";
import { ProgressSpinner } from "primereact/progressspinner";

import type { IProduct, ICategory } from "@/commons/types";
import ProductService from "@/services/product-service";
import CategoryService from "@/services/category-service";

import { Header } from "@/components/Header";
import { ProductCard } from "@/components/ProductCard";

import { IconField } from "primereact/iconfield";
import { InputIcon } from "primereact/inputicon";

export function HomePage() {

    const [products, setProducts] = useState<IProduct[]>([]);
    const [categories, setCategories] = useState<ICategory[]>([]);

    const [search, setSearch] = useState("");
    const [selectedCategory, setSelectedCategory] = useState<number | null>(null);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const loadData = async () => {
            try {
                setLoading(true);

                const [productsData, categoriesData] = await Promise.all([
                    ProductService.findAll(),
                    CategoryService.findAll()
                ]);

                setProducts(productsData);
                setCategories(categoriesData);

            } catch (error) {
                console.error(error);
                setError("Erro ao carregar produtos.");

            } finally {
                setLoading(false);
            }
        };

        loadData();
    }, []);

    const filteredProducts = products.filter((product) => {

        const matchesSearch = product.name
            .toLowerCase()
            .includes(search.toLowerCase());

        const matchesCategory =
            selectedCategory === null ||
            product.category.id === selectedCategory;

        return matchesSearch && matchesCategory;
    });

    return (
        <>
            <Header />

            <main className="surface-ground min-h-screen p-4">

                <div className="mx-auto" style={{ maxWidth: "1200px" }}>

                    <section className="mb-5 mt-4">
                        <h1 className="text-3xl font-semibold mb-2">
                            Bem-vindo à nossa loja!
                        </h1>

                        <p className="text-600 mt-0">
                            Confira nossos produtos disponíveis.
                        </p>
                    </section>

                    <section className="mb-5">

                        <h2 className="text-xl">
                            Categorias
                        </h2>
                      <div className="flex flex-wrap gap-2">

                          <Button
                              label="Todas"
                              className="category-button"
                              outlined={selectedCategory !== null}
                              onClick={() => setSelectedCategory(null)}
                          />

                          {categories.map((category) => (
                              <Button
                                  key={category.id}
                                  label={category.name}
                                  className="category-button"
                                  outlined={selectedCategory !== category.id}
                                  onClick={() => setSelectedCategory(category.id)}
                              />
                          ))}

                      </div>

                    </section>

                    <section>

                        <div className="flex justify-content-between align-items-center flex-wrap gap-3 mb-4">

                            <h2 className="text-xl m-0">
                                Produtos
                            </h2>

                            <IconField iconPosition="left">
                              <InputIcon className="pi pi-search" />

                              <InputText
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Buscar produtos..."
                              />
                            </IconField>

                        </div>

                        {loading ? (
                            <div className="flex justify-content-center p-5">
                                <ProgressSpinner />
                            </div>
                        ) : error ? (
                            <p className="text-red-500">{error}</p>
                        ) : filteredProducts.length === 0 ? (
                            <p>Nenhum produto encontrado.</p>
                        ) : (
                            <div className="grid">

                                {filteredProducts.map((product) => (
                                    <div
                                        key={product.id}
                                        className="col-12 sm:col-6 lg:col-4 xl:col-3"
                                    >
                                        <ProductCard product={product} />
                                    </div>
                                ))}

                            </div>
                        )}

                    </section>

                </div>

            </main>
        </>
    );
}
