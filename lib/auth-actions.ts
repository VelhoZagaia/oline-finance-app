"use server";

import { redirect } from "next/navigation";
import { criarSessao, criarUsuario, encerrarSessao, verificarCredenciais } from "./auth";
import type { AuthState } from "./auth-types";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function lerCampos(formData: FormData) {
  return {
    nome: String(formData.get("nome") ?? "").trim(),
    email: String(formData.get("email") ?? "").trim(),
    senha: String(formData.get("senha") ?? ""),
  };
}

export async function login(_state: AuthState | undefined, formData: FormData): Promise<AuthState> {
  const { email, senha } = lerCampos(formData);
  if (!EMAIL.test(email)) return { erro: "Informe um e-mail válido.", campo: "email" };
  if (!senha) return { erro: "Informe sua senha.", campo: "senha" };

  let user;
  try {
    user = await verificarCredenciais(email, senha);
  } catch (e) {
    return { erro: e instanceof Error ? e.message : "Erro ao acessar o banco." };
  }
  if (!user) return { erro: "E-mail ou senha incorretos.", campo: "senha" };

  await criarSessao(user.id);
  redirect("/saldos");
}

export async function cadastrar(_state: AuthState | undefined, formData: FormData): Promise<AuthState> {
  const { nome, email, senha } = lerCampos(formData);
  if (nome.length < 2) return { erro: "Informe seu nome.", campo: "nome" };
  if (!EMAIL.test(email)) return { erro: "Informe um e-mail válido.", campo: "email" };
  if (senha.length < 8) return { erro: "A senha precisa ter ao menos 8 caracteres.", campo: "senha" };

  let user;
  try {
    user = await criarUsuario(nome, email, senha);
  } catch (e) {
    return { erro: e instanceof Error ? e.message : "Erro ao criar a conta.", campo: "email" };
  }

  await criarSessao(user.id);
  redirect("/saldos");
}

export async function logout(): Promise<void> {
  await encerrarSessao();
  redirect("/login");
}
