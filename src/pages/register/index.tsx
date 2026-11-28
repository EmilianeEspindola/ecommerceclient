import { useRef } from "react";
import { useForm, Controller } from "react-hook-form";
import { InputText } from "primereact/inputtext";
import { Password } from "primereact/password";
import { Button } from "primereact/button";
import { Card } from "primereact/card";
import { Toast } from "primereact/toast";
import { Link, useNavigate, useLocation } from "react-router-dom";

import type { IUserRegister } from "@/commons/types";
import AuthService from "@/services/auth-service";

export const RegisterPage = () => {

    const {
        control,
        handleSubmit,
        formState: { errors, isSubmitting }
    } = useForm<IUserRegister>({
        defaultValues: {
            name: "",
            email: "",
            password: ""
        }
    });

    const navigate = useNavigate();
    const location = useLocation();
    const toast = useRef<Toast>(null);

    const { signup } = AuthService;

    const from = location.state?.from;

    const redirectTo =
        typeof from === "string" &&
        (
            from === "/checkout" ||
            from === "/addresses" ||
            from === "/orders" ||
            /^\/orders\/\d+$/.test(from)
        )
            ? from
            : "/";

    const onSubmit = async (data: IUserRegister) => {

        try {

            const response = await signup(data);

            if (response.success) {

                toast.current?.show({
                    severity: "success",
                    summary: "Sucesso",
                    detail: "Usuário cadastrado com sucesso.",
                    life: 3000
                });

                navigate("/login", {
                    state: { from: redirectTo },
                    replace: true
                });

            } else {

                toast.current?.show({
                    severity: "error",
                    summary: "Erro",
                    detail: response.status === 409
                        ? "Este e-mail já está cadastrado."
                        : "Não foi possível cadastrar o usuário. Confira os dados informados.",
                    life: 3000
                });
            }

        } catch {

            toast.current?.show({
                severity: "error",
                summary: "Erro",
                detail: "Falha ao cadastrar usuário.",
                life: 3000
            });
        }
    };

    return (
        <div className="flex justify-content-center align-items-center min-h-screen p-4 surface-ground">

            <Toast ref={toast} />

            <Card
                title="Criar minha conta"
                className="w-full shadow-2"
                style={{ maxWidth: "420px" }}
            >

                <form
                    onSubmit={handleSubmit(onSubmit)}
                    className="flex flex-column gap-3"
                >

                    {/* Nome */}
                    <div>

                        <label htmlFor="name" className="block mb-2">
                            Nome completo
                        </label>

                        <Controller
                            name="name"
                            control={control}
                            rules={{
                                required: "Informe seu nome",
                                minLength: {
                                    value: 2,
                                    message: "Informe pelo menos 2 caracteres"
                                },
                                maxLength: {
                                    value: 100,
                                    message: "Máximo de 100 caracteres"
                                }
                            }}
                            render={({ field }) => (
                                <InputText
                                    id="name"
                                    {...field}
                                    placeholder="Seu nome"
                                    className={
                                        errors.name
                                            ? "p-invalid w-full"
                                            : "w-full"
                                    }
                                />
                            )}
                        />

                        {errors.name && (
                            <small className="p-error">
                                {errors.name.message}
                            </small>
                        )}

                    </div>

                    {/* E-mail */}
                    <div>

                        <label htmlFor="email" className="block mb-2">
                            E-mail
                        </label>

                        <Controller
                            name="email"
                            control={control}
                            rules={{
                                required: "Informe seu e-mail",
                                pattern: {
                                    value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                                    message: "Informe um e-mail válido"
                                }
                            }}
                            render={({ field }) => (
                                <InputText
                                    id="email"
                                    {...field}
                                    type="email"
                                    placeholder="seu@email.com"
                                    className={
                                        errors.email
                                            ? "p-invalid w-full"
                                            : "w-full"
                                    }
                                />
                            )}
                        />

                        {errors.email && (
                            <small className="p-error">
                                {errors.email.message}
                            </small>
                        )}

                    </div>

                    {/* Senha */}
                    <div>

                        <label htmlFor="password" className="block mb-2">
                            Senha
                        </label>

                        <Controller
                            name="password"
                            control={control}
                            rules={{
                                required: "Informe uma senha",
                                minLength: {
                                    value: 6,
                                    message: "Mínimo de 6 caracteres"
                                },
                                pattern: {
                                    value: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).+$/,
                                    message: "A senha deve conter letras maiúsculas, minúsculas e números"
                                }
                            }}
                            render={({ field }) => (
                                <Password
                                    id="password"
                                    {...field}
                                    toggleMask
                                    feedback={false}
                                    className={
                                        errors.password
                                            ? "p-invalid w-full"
                                            : "w-full"
                                    }
                                    inputClassName="w-full"
                                />
                            )}
                        />

                        {errors.password && (
                            <small className="p-error block mt-1">
                                {errors.password.message}
                            </small>
                        )}

                        <small className="text-600 block mt-2">
                            Utilize pelo menos 6 caracteres, incluindo
                            letras maiúsculas, minúsculas e números.
                        </small>

                    </div>

                    <Button
                        type="submit"
                        label="Criar conta"
                        icon="pi pi-user-plus"
                        className="w-full mt-2"
                        loading={isSubmitting}
                        disabled={isSubmitting}
                    />

                </form>

                <div className="text-center mt-4">

                    <small>
                        Já tem uma conta?{" "}
                        <Link
                            to="/login"
                            state={{ from: redirectTo }}
                            className="text-primary"
                        >
                            Fazer login
                        </Link>
                    </small>

                </div>

                <div className="text-center mt-4">

                    <Link to="/" className="no-underline text-600">
                        <i className="pi pi-arrow-left mr-2" />
                        Voltar à loja
                    </Link>

                </div>

            </Card>

        </div>
    );
};