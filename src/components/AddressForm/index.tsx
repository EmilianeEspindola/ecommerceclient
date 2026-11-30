import { useRef, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { InputText } from "primereact/inputtext";
import { InputMask } from "primereact/inputmask";
import { Button } from "primereact/button";
import { Toast } from "primereact/toast";
import axios from "axios";

import type { IAddress } from "@/commons/types";
import CepService from "@/services/cep-service";

interface AddressFormProps {
    address?: IAddress;
    onSave: (address: IAddress) => Promise<void>;
    onCancel: () => void;
}

export function AddressForm({
    address,
    onSave,
    onCancel
}: AddressFormProps) {

    const {
        control,
        handleSubmit,
        getValues,
        setValue,
        formState: { errors, isSubmitting }
    } = useForm<IAddress>({
        defaultValues: address ?? {
            street: "",
            number: "",
            complement: "",
            neighborhood: "",
            city: "",
            state: "",
            zipCode: ""
        }
    });

    const toast = useRef<Toast>(null);
    const [loadingCep, setLoadingCep] = useState(false);

    // Consulta os dados do endereço pelo CEP
    const searchCep = async () => {

        const zipCode = getValues("zipCode");

        if (!zipCode || !/^\d{5}-\d{3}$/.test(zipCode)) {

            toast.current?.show({
                severity: "warn",
                summary: "Atenção",
                detail: "Informe um CEP válido.",
                life: 3000
            });

            return;
        }

        setLoadingCep(true);

        try {

            const response = await CepService.findByZipCode(zipCode);

            // Preenche automaticamente os campos do formulário
            setValue("street", response.logradouro ?? "", {
                shouldValidate: true
            });

            setValue("neighborhood", response.bairro ?? "", {
                shouldValidate: true
            });

            setValue("city", response.localidade ?? "", {
                shouldValidate: true
            });

            setValue("state", response.uf ?? "", {
                shouldValidate: true
            });

        } catch (error: unknown) {

            const status = axios.isAxiosError(error)
                ? error.response?.status
                : undefined;

            toast.current?.show({
                severity: "error",
                summary: "Erro",
                detail: status === 404
                    ? "CEP não encontrado."
                    : "Não foi possível consultar o CEP.",
                life: 3000
            });

        } finally {
            setLoadingCep(false);
        }
    };

    // Envia os dados preenchidos para serem salvos
    const onSubmit = async (data: IAddress) => {

        try {

            await onSave(data);

        } catch {

            toast.current?.show({
                severity: "error",
                summary: "Erro",
                detail: "Não foi possível salvar o endereço.",
                life: 3000
            });
        }
    };

    return (
        <>
            <Toast ref={toast} />

            <form
                onSubmit={handleSubmit(onSubmit)}
                className="flex flex-column gap-3"
            >

                {/* CEP */}
                <div>

                    <label htmlFor="zipCode" className="block font-medium text-sm mb-2">
                        CEP
                    </label>

                    <div className="flex flex-column sm:flex-row gap-2">

                        <Controller
                            name="zipCode"
                            control={control}
                            rules={{
                                required: "Informe o CEP",
                                pattern: {
                                    value: /^\d{5}-\d{3}$/,
                                    message: "Informe um CEP válido"
                                }
                            }}
                            render={({ field }) => (
                                <InputMask
                                    id="zipCode"
                                    mask="99999-999"
                                    placeholder="00000-000"
                                    value={field.value}
                                    onChange={(e) =>
                                        field.onChange(e.value ?? "")
                                    }
                                    onBlur={field.onBlur}
                                    disabled={loadingCep || isSubmitting}
                                    className={
                                        errors.zipCode
                                            ? "p-invalid w-full"
                                            : "w-full"
                                    }
                                    style={{ minWidth: 0 }}
                                />
                            )}
                        />

                        <Button
                            type="button"
                            label="Buscar"
                            icon="pi pi-search"
                            outlined
                            className="flex-shrink-0 px-3"
                            loading={loadingCep}
                            disabled={loadingCep || isSubmitting}
                            onClick={searchCep}
                        />

                    </div>

                    {errors.zipCode && (
                        <small className="p-error block mt-1">
                            {errors.zipCode.message}
                        </small>
                    )}

                </div>

                {/* Logradouro */}
                <div>

                    <label htmlFor="street" className="block font-medium text-sm mb-2">
                        Logradouro
                    </label>

                    <Controller
                        name="street"
                        control={control}
                        rules={{
                            required: "Informe o logradouro"
                        }}
                        render={({ field }) => (
                            <InputText
                                id="street"
                                {...field}
                                disabled={loadingCep}
                                className={
                                    errors.street
                                        ? "p-invalid w-full"
                                        : "w-full"
                                }
                            />
                        )}
                    />

                    {errors.street && (
                        <small className="p-error block mt-1">
                            {errors.street.message}
                        </small>
                    )}

                </div>

                <div className="grid">

                    {/* Número */}
                    <div className="col-12 sm:col-4">

                        <label htmlFor="number" className="block font-medium text-sm mb-2">
                            Número
                        </label>

                        <Controller
                            name="number"
                            control={control}
                            rules={{
                                required: "Informe o número"
                            }}
                            render={({ field }) => (
                                <InputText
                                    id="number"
                                    {...field}
                                    placeholder="Ex: 123"
                                    className={
                                        errors.number
                                            ? "p-invalid w-full"
                                            : "w-full"
                                    }
                                />
                            )}
                        />

                        {errors.number && (
                            <small className="p-error block mt-1">
                                {errors.number.message}
                            </small>
                        )}

                    </div>

                    {/* Complemento */}
                    <div className="col-12 sm:col-8">

                        <label htmlFor="complement" className="block font-medium text-sm mb-2">
                            Complemento
                        </label>

                        <Controller
                            name="complement"
                            control={control}
                            render={({ field }) => (
                                <InputText
                                    id="complement"
                                    {...field}
                                    value={field.value ?? ""}
                                    placeholder="Opcional"
                                    className="w-full"
                                />
                            )}
                        />

                    </div>

                </div>

                {/* Bairro */}
                <div>

                    <label htmlFor="neighborhood" className="block font-medium text-sm mb-2">
                        Bairro
                    </label>

                    <Controller
                        name="neighborhood"
                        control={control}
                        rules={{
                            required: "Informe o bairro"
                        }}
                        render={({ field }) => (
                            <InputText
                                id="neighborhood"
                                {...field}
                                disabled={loadingCep}
                                className={
                                    errors.neighborhood
                                        ? "p-invalid w-full"
                                        : "w-full"
                                }
                            />
                        )}
                    />

                    {errors.neighborhood && (
                        <small className="p-error block mt-1">
                            {errors.neighborhood.message}
                        </small>
                    )}

                </div>

                <div className="grid">

                    {/* Cidade */}
                    <div className="col-12 sm:col-8">

                        <label htmlFor="city" className="block font-medium text-sm mb-2">
                            Cidade
                        </label>

                        <Controller
                            name="city"
                            control={control}
                            rules={{
                                required: "Informe a cidade"
                            }}
                            render={({ field }) => (
                                <InputText
                                    id="city"
                                    {...field}
                                    disabled={loadingCep}
                                    className={
                                        errors.city
                                            ? "p-invalid w-full"
                                            : "w-full"
                                    }
                                />
                            )}
                        />

                        {errors.city && (
                            <small className="p-error block mt-1">
                                {errors.city.message}
                            </small>
                        )}

                    </div>

                    {/* Estado */}
                    <div className="col-12 sm:col-4">

                        <label htmlFor="state" className="block font-medium text-sm mb-2">
                            Estado
                        </label>

                        <Controller
                            name="state"
                            control={control}
                            rules={{
                                required: "Informe a UF",
                                pattern: {
                                    value: /^[A-Z]{2}$/,
                                    message: "Informe uma UF válida"
                                }
                            }}
                            render={({ field }) => (
                                <InputText
                                    id="state"
                                    {...field}
                                    maxLength={2}
                                    placeholder="PR"
                                    disabled={loadingCep}
                                    onChange={(e) =>
                                        field.onChange(
                                            e.target.value.toUpperCase()
                                        )
                                    }
                                    className={
                                        errors.state
                                            ? "p-invalid w-full"
                                            : "w-full"
                                    }
                                />
                            )}
                        />

                        {errors.state && (
                            <small className="p-error block mt-1">
                                {errors.state.message}
                            </small>
                        )}

                    </div>

                </div>

                {/* Botões do formulário */}
                <div className="flex flex-column sm:flex-row justify-content-end gap-2 mt-3">

                    <Button
                        type="button"
                        label="Cancelar"
                        outlined
                        disabled={isSubmitting || loadingCep}
                        onClick={onCancel}
                    />

                    <Button
                        type="submit"
                        label="Salvar endereço"
                        icon="pi pi-check"
                        loading={isSubmitting}
                        disabled={isSubmitting || loadingCep}
                    />

                </div>

            </form>
        </>
    );
}