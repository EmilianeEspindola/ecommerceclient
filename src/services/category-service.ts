import type { ICategory } from "@/commons/types";
import { api } from "@/lib/axios";

const findAll = async (): Promise<ICategory[]> => {
    const response = await api.get<ICategory[]>("/categories");
    return response.data;
};

const CategoryService = {
    findAll
};

export default CategoryService;