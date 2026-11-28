import { api } from "@/lib/axios";

const calculate = async (zipCode: string): Promise<number> => {
    const response = await api.get<number>(`/freight/${zipCode}`);
    return response.data;
};

const FreightService = {
    calculate
};

export default FreightService;