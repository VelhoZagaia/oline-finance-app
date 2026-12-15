// Metadados dos tipos de lançamento usados pelos filtros da versão mobile.
// Sem imports de Node: pode ser usado no client e no server.

import type { TipoLancamento } from "@/lib/types";

export interface TipoFiltro {
  tipo: TipoLancamento;
  cor: string;
  campo: "entradas" | "saidas" | "diarios" | "economias" | "cartao";
  rotulo: string;
}

export const TIPOS_FILTRO: TipoFiltro[] = [
  { tipo: "entrada", cor: "#69A84F", campo: "entradas", rotulo: "entradas" },
  { tipo: "saida", cor: "#D34817", campo: "saidas", rotulo: "saídas" },
  { tipo: "diario", cor: "#D82B7E", campo: "diarios", rotulo: "diários" },
  { tipo: "economia", cor: "#8ED02E", campo: "economias", rotulo: "economias" },
  { tipo: "cartao", cor: "#7E3AF2", campo: "cartao", rotulo: "cartões" },
];

// lista vazia = "todos" (mesma convenção do estado `filtro`)
export const todosTipos = (f: TipoLancamento[]) =>
  f.length === 0 || f.length === TIPOS_FILTRO.length;

export const alternarTipo = (f: TipoLancamento[], t: TipoLancamento) =>
  f.includes(t) ? f.filter((x) => x !== t) : [...f, t];

export const rotuloFiltro = (f: TipoLancamento[]) =>
  todosTipos(f)
    ? "todos"
    : f.map((t) => TIPOS_FILTRO.find((x) => x.tipo === t)?.rotulo ?? t).join(", ");
