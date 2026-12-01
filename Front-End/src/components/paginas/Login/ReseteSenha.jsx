import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import api from "../../../services/api";
import "./Login.css";

export default function ResetSenha() {
    const navigate = useNavigate();
    const location = useLocation();
    const [usuario, setUsuario] = useState(location.state?.usuario || "");
    const [senhaAtual, setSenhaAtual] = useState("");
    const [novaSenha, setNovaSenha] = useState("");
    const [confirmarSenha, setConfirmarSenha] = useState("");
    const [erro, setErro] = useState("");
    const [enviando, setEnviando] = useState(false);
    const [mostrar, setMostrar] = useState(false);

    async function alterar(event) {
        event.preventDefault();

        if (enviando) return;

        setErro("");

        if (!usuario.trim() || !senhaAtual) {
            setErro("Informe seu usuário e a senha atual.");
            return;
        }

        if (Array.from(novaSenha).length < 7) {
            setErro("A nova senha deve ter mais de 6 caracteres.");
            return;
        }

        if (new TextEncoder().encode(novaSenha).length > 72) {
            setErro("A senha deve ter no máximo 72 bytes.");
            return;
        }

        if (novaSenha !== confirmarSenha) {
            setErro("As senhas não coincidem.");
            return;
        }

        setEnviando(true);

        try {
            const { data } = await api.post("/login/mudar-senha", {
                usuario: usuario.trim(),
                senhaAtual,
                novaSenha,
                confirmarSenha,
            });

            sessionStorage.setItem("usuarioId", data.id);
            navigate("/home", { replace: true });
        } catch (error) {
            setErro(
                error.response?.data?.msg ||
                "Não foi possível alterar a senha. Tente novamente."
            );
        } finally {
            setEnviando(false);
        }
    }

    return (
        <div className="login-page">
            <div className="login-content">
                <div className="brand-area">
                    <h1 className="brand-title">
                        Infra <span>Vision</span>
                    </h1>
                    <p className="brand-subtitle">
                        MONITORE • ANALISE • OTIMIZE
                    </p>
                </div>

                <div className="login-card reset-card">
                    <h2 className="login-card-title">Mudar senha</h2>
                    <p className="reset-description">
                        Confirme sua senha atual e escolha uma nova senha.
                    </p>

                    {erro && (
                        <p className="error-message" role="alert">
                            {erro}
                        </p>
                    )}

                    <form className="login-form" onSubmit={alterar}>
                        <div className="input-group">
                            <label htmlFor="reset-usuario">Usuário ou e-mail</label>
                            <input
                                id="reset-usuario"
                                autoComplete="username"
                                value={usuario}
                                onChange={(event) => setUsuario(event.target.value)}
                                required
                                disabled={enviando}
                            />
                        </div>

                        <div className="input-group">
                            <label htmlFor="reset-atual">Senha atual</label>
                            <input
                                id="reset-atual"
                                type={mostrar ? "text" : "password"}
                                autoComplete="current-password"
                                value={senhaAtual}
                                onChange={(event) => setSenhaAtual(event.target.value)}
                                required
                                disabled={enviando}
                            />
                        </div>

                        <div className="input-group">
                            <label htmlFor="reset-nova">Nova senha</label>
                            <input
                                id="reset-nova"
                                type={mostrar ? "text" : "password"}
                                autoComplete="new-password"
                                value={novaSenha}
                                onChange={(event) => setNovaSenha(event.target.value)}
                                required
                                disabled={enviando}
                                aria-describedby="reset-hint"
                            />
                            <small id="reset-hint" className="reset-description">
                                Mínimo de 7 caracteres.
                            </small>
                        </div>

                        <div className="input-group">
                            <label htmlFor="reset-confirmar">Confirmar nova senha</label>
                            <input
                                id="reset-confirmar"
                                type={mostrar ? "text" : "password"}
                                autoComplete="new-password"
                                value={confirmarSenha}
                                onChange={(event) => setConfirmarSenha(event.target.value)}
                                required
                                disabled={enviando}
                            />
                        </div>

                        <label className="reset-show">
                            <input
                                type="checkbox"
                                checked={mostrar}
                                onChange={(event) => setMostrar(event.target.checked)}
                                disabled={enviando}
                            />
                            Mostrar senhas
                        </label>

                        <button
                            className="login-button"
                            type="submit"
                            disabled={enviando}
                        >
                            {enviando ? "Alterando..." : "Alterar senha"}
                        </button>

                        <Link className="login-change-link reset-back" to="/">
                            ← Voltar ao login
                        </Link>
                    </form>
                </div>
            </div>
        </div>
    );
}
