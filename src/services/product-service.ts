import type { IProduct, IPage } from "@/commons/types";
import { api } from "@/lib/axios";

const findAll = async (): Promise<IProduct[]> => {
    const response = await api.get<IProduct[]>("/products");
    return response.data;
};

const findById = async (id: number): Promise<IProduct> => {
    const response = await api.get<IProduct>(`/products/${id}`);
    return response.data;
};

const findByCategoryId = async (categoryId: number): Promise<IProduct[]> => {
    const response = await api.get<IProduct[]>(`/products/category/${categoryId}`);
    return response.data;
};

// Consulta paginada com filtros opcionais
const findPage = async (
    page: number,
    size: number,
    categoryId: number | null = null,
    search: string = ""
): Promise<IPage<IProduct>> => {

    const response = await api.get<IPage<IProduct>>(
        "/products/page",
        {
            params: {
                page,
                size,
                categoryId: categoryId ?? undefined,
                search: search.trim() || undefined
            }
        }
    );

    return response.data;
};

const ProductService = {
    findAll,
    findById,
    findByCategoryId,
    findPage
};

export default ProductService;