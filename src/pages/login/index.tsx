import { useRef } from "react";
import { Controller, useForm } from "react-hook-form";
import { InputText } from "primereact/inputtext";
import { Password } from "primereact/password";
import { Button } from "primereact/button";
import { Card } from "primereact/card";
import { Toast } from "primereact/toast";
import { Link, useNavigate, useLocation } from "react-router-dom";

import type { IUserLogin } from "@/commons/types";
import { useAuth } from "@/context/AuthContext";

export const LoginPage = () => {

    const {
        control,
        handleSubmit,
        formState: { errors, isSubmitting }
    } = useForm<IUserLogin>({
        defaultValues: {
            email: "",
            password: ""
        }
    });

    const navigate = useNavigate();
    const location = useLocation();
    const { login } = useAuth();
    const toast = useRef<Toast>(null);

    // Define para onde o usuário irá após o login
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

    const onSubmit = async (userLogin: IUserLogin) => {

        try {
            const response = await login(userLogin);

            if (response.success && response.data) {

                toast.current?.show({
                    severity: "success",
                    summary: "Sucesso",
                    detail: "Login efetuado com sucesso.",
                    life: 3000
                });

                navigate(redirectTo, { replace: true });

            } else {

                toast.current?.show({
                    severity: "error",
                    summary: "Erro",
                    detail: "E-mail ou senha inválidos.",
                    life: 3000
                });
            }

        } catch {

            toast.current?.show({
                severity: "error",
                summary: "Erro",
                detail: "Não foi possível efetuar o login.",
                life: 3000
            });
        }
    };

    return (
        <div className="flex justify-content-center align-items-center min-h-screen p-4 surface-ground">

            <Toast ref={toast} />

            <Card
                title="Entrar na minha conta"
                className="w-full shadow-2"
                style={{ maxWidth: "420px" }}
            >

                <form
                    onSubmit={handleSubmit(onSubmit)}
                    className="flex flex-column gap-3"
                >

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
                                required: "Informe sua senha"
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
                            <small className="p-error">
                                {errors.password.message}
                            </small>
                        )}

                    </div>

                    <Button
                        type="submit"
                        label="Entrar"
                        icon="pi pi-sign-in"
                        className="w-full"
                        loading={isSubmitting}
                        disabled={isSubmitting}
                    />

                </form>

                <div className="text-center mt-4">

                    <small>
                        Não tem uma conta?{" "}
                        <Link
                            to="/register"
                            state={{ from: redirectTo }}
                            className="text-primary"
                        >
                            Criar conta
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