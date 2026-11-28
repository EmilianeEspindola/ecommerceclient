import type { ICepResponse } from "@/commons/types";
import { api } from "@/lib/axios";

const findByZipCode = async (
    zipCode: string
): Promise<ICepResponse> => {
    const response = await api.get<ICepResponse>(`/cep/${zipCode}`);
    return response.data;
};

const CepService = {
    findByZipCode
};

export default CepService;