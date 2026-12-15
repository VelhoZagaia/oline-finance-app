"use client";

import { useState } from "react";
import { brl, saldoClass } from "@/lib/data";
import type { TipoLancamento } from "@/lib/types";
import { useAddModal } from "./AddModalProvider";
import LaunchDrawer, { type CardData } from "./LaunchDrawer";
import type { GrupoData } from "./SaldosTable";

const CIRCLES: {
  tipo: TipoLancamento;
  label: string;
  cor: string;
  campo: "entradas" | "saidas" | "diarios" | "economias" | "cartao";
}[] = [
  { tipo: "entrada", label: "E", cor: "#69A84F", campo: "entradas" },
  { tipo: "saida", label: "S", cor: "#D34817", campo: "saidas" },
  { tipo: "diario", label: "D", cor: "#D82B7E", campo: "diarios" },
  { tipo: "economia", label: "Ec", cor: "#8ED02E", campo: "economias" },
  { tipo: "cartao", label: "C", cor: "#7E3AF2", campo: "cartao" },
];

const chave = (iso: string, tipo: TipoLancamento) => `${iso}|${tipo}`;

export default function MobileSaldos({
  grupo,
  detalhes,
  limite,
  previsaoDiaria,
  hojeISO,
}: {
  grupo: GrupoData;
  detalhes: Record<string, CardData[]>;
  limite: number;
  previsaoDiaria: number;
  hojeISO: string;
}) {
  const { openAdd } = useAddModal();
  const [celula, setCelula] = useState<{ iso: string; tipo: TipoLancamento } | null>(null);

  const cards = celula ? detalhes[chave(celula.iso, celula.tipo)] ?? [] : [];
  const totalCelula = cards.reduce((a, c) => a + c.valor, 0);
  const tipoRotulo = celula
    ? CIRCLES.find((c) => c.tipo === celula.tipo)?.label ?? celula.tipo
    : "";

  const previsaoNoDia = (iso: string, diarios: number) =>
    !diarios && iso > hojeISO && previsaoDiaria > 0;

  return (
    <>
      <section className="mob-month">
        <div className="mob-month-head">
          <span className="mob-month-label">{grupo.mesLabel}</span>
          <span className="mob-month-saldo">{brl(grupo.total.saldo)}</span>
        </div>
        <div className="mob-ledger">
          {grupo.rows.map((r) => {
            const temPrevisao = previsaoNoDia(r.iso, r.diarios);
            const resgate = r.resgateEconomias > 0;
            return (
              <div className="mob-row" key={r.iso}>
                <div className={`mob-day${r.iso === hojeISO ? " today" : ""}`}>{r.dia}</div>
                <div className="mob-movs">
                  {CIRCLES.map((c) => {
                    const valor = r[c.campo];
                    const temValor = valor > 0;
                    const ehPrevisao = c.tipo === "diario" && temPrevisao;
                    if (!temValor && !ehPrevisao) return null;
                    return (
                      <button
                        key={c.tipo}
                        type="button"
                        className={`mob-badge${resgate && c.tipo === "economia" ? " resgate" : ""}${
                          ehPrevisao ? " previsto" : ""
                        }`}
                        style={{ background: c.tipo !== "diario" || !ehPrevisao ? c.cor : undefined }}
                        onClick={() => setCelula({ iso: r.iso, tipo: c.tipo })}
                        title={brl(valor)}
                      >
                        {c.label}
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    className="mob-plus"
                    onClick={() => openAdd({ iso: r.iso })}
                    aria-label={`adicionar lançamento em ${r.iso}`}
                  >
                    +
                  </button>
                </div>
                <div className={`mob-saldo ${saldoClass(r.saldo, limite)}`}>{brl(r.saldo)}</div>
              </div>
            );
          })}
        </div>
      </section>

      <LaunchDrawer
        aberto={celula !== null}
        iso={celula?.iso ?? ""}
        tipo={celula?.tipo ?? "entrada"}
        tipoRotulo={tipoRotulo}
        total={totalCelula}
        cards={cards}
        previsao={
          celula !== null &&
          celula.tipo === "diario" &&
          previsaoDiaria > 0 &&
          celula.iso > hojeISO &&
          (detalhes[chave(celula.iso, "diario")] ?? []).length === 0
        }
        valorPrevisao={previsaoDiaria}
        onFechar={() => setCelula(null)}
      />
    </>
  );
}
