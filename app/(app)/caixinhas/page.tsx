import { readDb } from "@/lib/db";
import {
  occurrencesOf,
  rendimentoDoMes,
  saldoAtualCaixinha,
  saldoExibicaoMes,
  todayISO,
  toISO,
} from "@/lib/calc";
import { MESES_FULL } from "@/lib/data";
import CaixinhasView, { type CaixinhaCard } from "@/components/CaixinhasView";
import type { CardData } from "@/components/LaunchDrawer";

export const dynamic = "force-dynamic";

const YM = /^\d{4}-(0[1-9]|1[0-2])$/;

export default async function CaixinhasPage({
  searchParams,
}: {
  searchParams: Promise<{ mes?: string }>;
}) {
  const sp = await searchParams;
  const hoje = new Date();

  let ano = hoje.getFullYear();
  let mes0 = hoje.getMonth();
  if (sp.mes && YM.test(sp.mes)) {
    const [a, m] = sp.mes.split("-").map(Number);
    ano = a;
    mes0 = m - 1;
  }

  const db = await readDb();
  const hojeISO = todayISO();
  const inicioISO = toISO(new Date(ano, mes0, 1));
  const fimISO = toISO(new Date(ano, mes0 + 1, 0));

  const mesSel = `${ano}-${String(mes0 + 1).padStart(2, "0")}`;

  const cards: CaixinhaCard[] = db.caixinhas.map((c) => {
    const saldoAtual = saldoAtualCaixinha(db, c.id, hojeISO);
    // saldo acumulado até o fim do mês selecionado: cada mês mostra o efeito
    // das ocorrências recorrentes (aportes/resgates) daquele período.
    // rendimento: manual em mês fechado; projeção no vigente/futuro.
    const { valor: rendimentoMes, status: rendimentoStatus } = rendimentoDoMes(db, c, mesSel, hojeISO);
    // saldo exibido: montante + rendimentos creditados. Passado/vigente já
    // carregam os manuais em saldoAtualCaixinha; futuro acumula as projeções.
    const saldoNoMes = saldoExibicaoMes(db, c, mesSel, hojeISO);
    // movimento líquido dentro do mês selecionado (aportes/resgates + rendimento
    // apenas quando manual: antes disso o rendimento é só projeção)
    let netNoMes = rendimentoStatus === "manual" ? rendimentoMes : 0;
    for (const entry of db.entries) {
      if (entry.tipo !== "economia" || entry.caixinhaId !== c.id) continue;
      for (const oc of occurrencesOf(entry, inicioISO, fimISO)) {
        netNoMes += oc.sentido === "resgate" ? -oc.valor : oc.valor;
      }
    }
    // soma dos aportes recorrentes mensais (indicador "mensal")
    let aporteRecorrente = 0;
    for (const entry of db.entries) {
      if (entry.tipo !== "economia" || entry.caixinhaId !== c.id) continue;
      if (entry.sentido === "resgate") continue;
      if (entry.recorrencia.tipo === "unica") continue;
      aporteRecorrente += entry.valor;
    }
    return {
      id: c.id,
      nome: c.nome,
      meta: c.meta,
      dataAlvo: c.dataAlvo,
      valorInicial: c.valorInicial,
      taxaMensal: c.taxaMensal,
      taxaAnual: c.taxaAnual,
      saldoAtual,
      saldoNoMes,
      netNoMes,
      aporteRecorrente,
      rendimentoMes,
      rendimentoStatus,
      // só mês fechado pode editar (inclusive quando ainda "pendente")
      rendimentoEditavel: rendimentoStatus === "manual" || rendimentoStatus === "pendente",
    };
  });

  // movimentações de economia (aportes/resgates) do mês selecionado
  const economiasNoMes: CardData[] = [];
  for (const entry of db.entries) {
    if (entry.tipo !== "economia") continue;
    for (const oc of occurrencesOf(entry, inicioISO, fimISO)) {
      economiasNoMes.push({
        id: entry.id,
        data: oc.data,
        tipo: "economia",
        descricao: entry.descricao,
        valor: entry.valor,
        tag: entry.tag,
        caixinhaId: entry.caixinhaId,
        sentido: entry.sentido,
        recorrencia: entry.recorrencia,
      });
    }
  }
  economiasNoMes.sort((a, b) => a.data.localeCompare(b.data));

  const totalGuardado = cards.reduce((a, c) => a + c.saldoNoMes, 0);
  const somaMetas = db.caixinhas.reduce((a, c) => a + (c.meta ?? 0), 0);
  const guardadoNoMes = cards.reduce((a, c) => a + c.netNoMes, 0);

  return (
    <CaixinhasView
      caixinhas={cards}
      economiasNoMes={economiasNoMes}
      resumo={{ totalGuardado, somaMetas, guardadoNoMes }}
      mesLabel={`${MESES_FULL[mes0]}/${ano}`}
      mesAtual={`${ano}-${String(mes0 + 1).padStart(2, "0")}`}
      hojeISO={hojeISO}
    />
  );
}
