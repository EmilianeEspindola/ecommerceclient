import type { IAddress } from "@/commons/types";
import { api } from "@/lib/axios";

// Lista os endereços do usuário autenticado
const findAll = async (): Promise<IAddress[]> => {
    const response = await api.get<IAddress[]>("/addresses");
    return response.data;
};

// Cadastra um novo endereço
const save = async (address: IAddress): Promise<IAddress> => {
    const response = await api.post<IAddress>("/addresses", address);
    return response.data;
};

// Atualiza um endereço existente
const update = async (
    id: number,
    address: IAddress
): Promise<IAddress> => {
    const response = await api.put<IAddress>(
        `/addresses/${id}`,
        address
    );
    return response.data;
};

// Exclui um endereço
const remove = async (id: number): Promise<void> => {
    await api.delete(`/addresses/${id}`);
};

const AddressService = {
    findAll,
    save,
    update,
    remove
};

export default AddressService;