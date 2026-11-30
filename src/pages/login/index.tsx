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
        <main className="flex flex-grow-1 justify-content-center align-items-center surface-ground p-3 md:p-5">

            <Toast ref={toast} />

            <Card
                className="w-full shadow-2 border-round-xl"
                style={{ maxWidth: "440px" }}
            >

                {/* Identidade visual */}
                <div className="text-center mb-4">

                    <Link to="/" className="no-underline">
                        <img
                            src="/logoAura.png"
                            alt="Aura Hair - Cosméticos Capilares"
                            style={{
                                width: "220px",
                                maxWidth: "100%",
                                height: "auto"
                            }}
                        />
                    </Link>

                    <h1 className="text-2xl font-semibold mt-3 mb-2">
                        Entrar na minha conta
                    </h1>

                    <p className="text-600 text-sm line-height-3 m-0">
                        Acesse sua conta para continuar suas compras.
                    </p>

                </div>

                <form
                    onSubmit={handleSubmit(onSubmit)}
                    className="flex flex-column gap-3"
                >

                    {/* E-mail */}
                    <div>

                        <label
                            htmlFor="email"
                            className="block font-medium text-sm mb-2"
                        >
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
                                    autoComplete="email"
                                    placeholder="Informe seu e-mail"
                                    className={
                                        errors.email
                                            ? "p-invalid w-full"
                                            : "w-full"
                                    }
                                />
                            )}
                        />

                        {errors.email && (
                            <small className="p-error block mt-1">
                                {errors.email.message}
                            </small>
                        )}

                    </div>

                    {/* Senha */}
                    <div>

                        <label
                            htmlFor="password"
                            className="block font-medium text-sm mb-2"
                        >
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
                                    inputId="password"
                                    {...field}
                                    toggleMask
                                    feedback={false}
                                    autoComplete="current-password"
                                    placeholder="Informe sua senha"
                                    className={
                                        errors.password
                                            ? "p-invalid password-full"
                                            : "password-full"
                                    }
                                />
                            )}
                        />

                        {errors.password && (
                            <small className="p-error block mt-1">
                                {errors.password.message}
                            </small>
                        )}

                    </div>

                    <Button
                        type="submit"
                        label="Entrar"
                        icon="pi pi-sign-in"
                        className="w-full mt-2"
                        loading={isSubmitting}
                        disabled={isSubmitting}
                    />

                </form>

                {/* Cadastro */}
                <div className="text-center mt-4">

                    <span className="text-600 text-sm">
                        Ainda não tem uma conta?{" "}

                        <Link
                            to="/register"
                            state={{ from: redirectTo }}
                            className="font-semibold no-underline hover:underline"
                            style={{ color: "#8064A2" }}
                        >
                            Criar conta
                        </Link>

                    </span>

                </div>

                {/* Retorno à loja */}
                <div className="text-center mt-4">

                    <Link
                        to="/"
                        className="no-underline text-sm"
                        style={{ color: "#8064A2" }}
                    >
                        <i className="pi pi-arrow-left mr-2" />
                        Voltar à loja
                    </Link>

                </div>

            </Card>

        </main>
    );
};