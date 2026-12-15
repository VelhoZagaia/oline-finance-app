"use client";

import { useEffect } from "react";
import { useSearchParams } from "next/navigation";

// Rola a página de saldos até a linha do dia atual.
// A tabela (PC) e a lista (mobile) coexistem no DOM; rola a que está visível.
// Reexecuta quando a URL pede "hoje" (ex.: clicar de novo no botão do calendário).
export default function ScrollHoje() {
  const search = useSearchParams();
  const pedido = search.get("hoje");

  useEffect(() => {
    if (pedido !== "1") return;
    const alvos = Array.from(document.querySelectorAll<HTMLElement>("#dia-hoje"));
    const visivel = alvos.find((el) => el.offsetParent !== null) ?? alvos[0];
    visivel?.scrollIntoView({ block: "center", behavior: "auto" });
  }, [pedido]);

  return null;
}
