"use client";

import { useActionState, useState } from "react";
import { login, cadastrar } from "@/lib/auth-actions";
import type { AuthState } from "@/lib/auth-types";

export default function LoginForm() {
  const [modo, setModo] = useState<"login" | "cadastro">("login");
  const [loginState, loginAction, loginPending] = useActionState<AuthState | undefined, FormData>(login, undefined);
  const [cadastroState, cadastroAction, cadastroPending] = useActionState<AuthState | undefined, FormData>(cadastrar, undefined);

  const ehLogin = modo === "login";
  const state = ehLogin ? loginState : cadastroState;
  const pending = ehLogin ? loginPending : cadastroPending;

  return (
    <form action={ehLogin ? loginAction : cadastroAction} className="auth-form">
      {!ehLogin && (
        <label className="auth-field">
          <span>nome</span>
          <input name="nome" type="text" autoComplete="name" required />
        </label>
      )}

      <label className="auth-field">
        <span>e-mail</span>
        <input name="email" type="email" autoComplete="email" required />
      </label>

      <label className="auth-field">
        <span>senha</span>
        <input
          name="senha"
          type="password"
          autoComplete={ehLogin ? "current-password" : "new-password"}
          required
          minLength={ehLogin ? undefined : 8}
        />
      </label>

      {state?.erro && <p className="auth-error">{state.erro}</p>}

      <button type="submit" className="btn-primary auth-submit" disabled={pending}>
        {pending ? "aguarde..." : ehLogin ? "entrar" : "criar conta"}
      </button>

      <button
        type="button"
        className="btn-link auth-switch"
        onClick={() => setModo(ehLogin ? "cadastro" : "login")}
      >
        {ehLogin ? "não tem conta? criar agora" : "já tenho conta? entrar"}
      </button>
    </form>
  );
}
