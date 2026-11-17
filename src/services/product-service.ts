import type { IProduct } from "@/commons/types";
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

const ProductService = {
    findAll,
    findById,
    findByCategoryId
};

export default ProductService;