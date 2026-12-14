import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { usuarioDaSessao, type UsuarioPublico } from "./auth";

// Data Access Layer: toda leitura/escrita no banco passa por aqui para saber
// de quem são os dados. Sem sessão válida, manda para /login.
export const requireUser = cache(async (): Promise<UsuarioPublico> => {
  const user = await usuarioDaSessao();
  if (!user) redirect("/login");
  return user;
});

export const getUsuario = cache(async (): Promise<UsuarioPublico | null> => {
  return usuarioDaSessao();
});
