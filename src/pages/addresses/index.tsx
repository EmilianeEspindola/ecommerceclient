import { useEffect, useRef, useState } from "react";
import { Button } from "primereact/button";
import { Card } from "primereact/card";
import { Dialog } from "primereact/dialog";
import { Toast } from "primereact/toast";
import { ProgressSpinner } from "primereact/progressspinner";
import { ConfirmDialog, confirmDialog } from "primereact/confirmdialog";

import { Header } from "@/components/Header";
import { AddressForm } from "@/components/AddressForm/index";
import type { IAddress } from "@/commons/types";
import AddressService from "@/services/address-service";

export function AddressPage() {

    const [addresses, setAddresses] = useState<IAddress[]>([]);
    const [loading, setLoading] = useState(true);

    // Controle do formulário de endereço
    const [dialogVisible, setDialogVisible] = useState(false);
    const [selectedAddress, setSelectedAddress] = useState<IAddress>();

    const toast = useRef<Toast>(null);

    // Busca os endereços do usuário autenticado
    const loadAddresses = async () => {

        setLoading(true);

        try {

            const data = await AddressService.findAll();
            setAddresses(data);

        } catch {

            toast.current?.show({
                severity: "error",
                summary: "Erro",
                detail: "Não foi possível carregar os endereços.",
                life: 3000
            });

        } finally {
            setLoading(false);
        }
    };

    // Carrega os endereços ao acessar a página
    useEffect(() => {
        loadAddresses();
    }, []);

    // Abre o formulário para cadastrar um endereço
    const openNewAddress = () => {
        setSelectedAddress(undefined);
        setDialogVisible(true);
    };

    // Abre o formulário para editar um endereço
    const openEditAddress = (address: IAddress) => {
        setSelectedAddress(address);
        setDialogVisible(true);
    };

    // Fecha o formulário
    const closeDialog = () => {
        setDialogVisible(false);
        setSelectedAddress(undefined);
    };

    // Cadastra ou atualiza um endereço
    const saveAddress = async (address: IAddress) => {

        if (selectedAddress?.id !== undefined) {

            await AddressService.update(
                selectedAddress.id,
                address
            );

        } else {

            await AddressService.save(address);
        }

        toast.current?.show({
            severity: "success",
            summary: "Sucesso",
            detail: selectedAddress
                ? "Endereço atualizado com sucesso."
                : "Endereço cadastrado com sucesso.",
            life: 3000
        });

        closeDialog();
        await loadAddresses();
    };

    // Exclui um endereço
    const removeAddress = async (id: number) => {

        try {

            await AddressService.remove(id);

            toast.current?.show({
                severity: "success",
                summary: "Sucesso",
                detail: "Endereço excluído com sucesso.",
                life: 3000
            });

            await loadAddresses();

        } catch {

            toast.current?.show({
                severity: "error",
                summary: "Erro",
                detail: "Não foi possível excluir o endereço.",
                life: 3000
            });
        }
    };

    // Solicita confirmação antes de excluir
    const confirmRemove = (id: number) => {

        confirmDialog({
            message: "Deseja realmente excluir este endereço?",
            header: "Confirmar exclusão",
            icon: "pi pi-exclamation-triangle",
            acceptLabel: "Excluir",
            rejectLabel: "Cancelar",
            accept: () => removeAddress(id)
        });
    };

    return (
        <>
            <Header />

            <Toast ref={toast} />

            <ConfirmDialog />

            <main className="surface-ground p-3 md:p-4">

                <div
                    className="mx-auto"
                    style={{ maxWidth: "1200px" }}
                >

                    {/* Cabeçalho da página */}
                    <div className="flex justify-content-between align-items-center flex-wrap gap-3 mb-4">

                        <div>

                            <h1 className="text-3xl font-semibold mt-2 mb-2">
                                Meus endereços
                            </h1>

                            <p className="text-600 text-sm m-0">
                                Gerencie seus endereços de entrega.
                            </p>

                        </div>

                        <Button
                            label="Novo endereço"
                            icon="pi pi-plus"
                            onClick={openNewAddress}
                        />

                    </div>

                    {loading ? (

                        <div className="flex justify-content-center p-5">
                            <ProgressSpinner />
                        </div>

                    ) : addresses.length === 0 ? (

                        <Card className="text-center border-round-xl">

                            <div className="py-5">

                                <i className="pi pi-map-marker text-5xl text-primary mb-3" />

                                <h2 className="text-2xl font-semibold">
                                    Nenhum endereço cadastrado
                                </h2>

                                <p className="text-600">
                                    Cadastre um endereço para receber suas compras.
                                </p>

                                <Button
                                    label="Cadastrar endereço"
                                    icon="pi pi-plus"
                                    onClick={openNewAddress}
                                />

                            </div>

                        </Card>

                    ) : (

                        <div className="grid">

                            {/* Lista de endereços */}
                            {addresses.map((address) => (

                                <div
                                    key={address.id}
                                    className="col-12 md:col-6"
                                >

                                    <Card
                                        className="h-full border-round-xl flex flex-column"
                                        pt={{
                                            body: {
                                                className: "flex flex-column flex-grow-1 p-4"
                                            },
                                            content: {
                                                className: "flex flex-column flex-grow-1 p-0"
                                            }
                                        }}
                                    >

                                        {/* Informações do endereço */}
                                        <div className="flex align-items-start gap-3 mb-4">

                                            <div
                                                className="border-circle flex align-items-center justify-content-center flex-shrink-0"
                                                style={{
                                                    width: "44px",
                                                    height: "44px",
                                                    backgroundColor: "#F0E8F7",
                                                    color: "var(--app-primary)"
                                                }}
                                            >
                                                <i className="pi pi-map-marker text-xl" />
                                            </div>

                                            <div className="flex-1" style={{ minWidth: 0 }}>

                                                <h3
                                                    className="text-lg font-semibold mt-2 mb-3"
                                                    style={{ overflowWrap: "anywhere" }}
                                                >
                                                    {address.street}, {address.number}
                                                </h3>

                                                <div className="text-600 text-sm line-height-3">

                                                    {address.complement && (
                                                        <p className="my-2">
                                                            {address.complement}
                                                        </p>
                                                    )}

                                                    <p className="my-2">
                                                        {address.neighborhood}
                                                    </p>

                                                    <p className="my-2">
                                                        {address.city} - {address.state}
                                                    </p>

                                                    <p className="my-2">
                                                        CEP: {address.zipCode}
                                                    </p>

                                                </div>

                                            </div>

                                        </div>

                                        {/* Ações do endereço */}
                                        <div
                                            className="flex justify-content-end flex-wrap gap-2 mt-auto pt-3"
                                            style={{
                                                borderTop: "1px solid var(--app-border)"
                                            }}
                                        >

                                            <Button
                                                label="Editar"
                                                icon="pi pi-pencil"
                                                size="small"
                                                onClick={() => openEditAddress(address)}
                                            />

                                            <Button
                                                label="Excluir"
                                                icon="pi pi-trash"
                                                className="address-remove-button"
                                                outlined
                                                size="small"
                                                onClick={() => {
                                                    if (address.id !== undefined) {
                                                        confirmRemove(address.id);
                                                    }
                                                }}
                                            />

                                        </div>

                                    </Card>

                                </div>

                            ))}

                        </div>

                    )}

                </div>

            </main>

            {/* Formulário de cadastro e edição */}
            <Dialog
                header={
                    selectedAddress
                        ? "Editar endereço"
                        : "Novo endereço"
                }
                visible={dialogVisible}
                onHide={closeDialog}
                style={{ width: "550px" }}
                breakpoints={{ "640px": "95vw" }}
                modal
                draggable={false}
            >

                {dialogVisible && (

                    <AddressForm
                        address={selectedAddress}
                        onSave={saveAddress}
                        onCancel={closeDialog}
                    />

                )}

            </Dialog>

        </>
    );
}