import { readDb } from "@/lib/db";
import { occurrencesOf, saldoAtualCaixinha, todayISO, toISO } from "@/lib/calc";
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
  const mesCorrente = hojeISO.slice(0, 7);
  const diasNoMes = new Date(ano, mes0 + 1, 0).getDate();
  const diaHoje = Number(hojeISO.slice(8, 10));
  // no mês vigente o rendimento é proporcional aos dias corridos
  const proporcaoDias = mesSel === mesCorrente ? Math.min(diaHoje, diasNoMes) / diasNoMes : 1;

  const cards: CaixinhaCard[] = db.caixinhas.map((c) => {
    const saldoAtual = saldoAtualCaixinha(db, c.id, hojeISO);
    // saldo acumulado até o fim do mês selecionado: cada mês mostra o efeito
    // das ocorrências recorrentes (aportes/resgates) daquele período.
    // mais o rendimento do próprio mês: ele é creditado no fechamento.
    const rendimentoGravado = c.rendimentos?.[mesSel];
    const taxa = c.taxaMensal ?? 0;
    const temTaxa = taxa > 0 && mesSel >= (c.rendimentoInicio ?? mesSel);
    // meses entre o mês corrente e o selecionado (0 = corrente, >0 = futuro)
    const [anoCor, mesCor0] = mesCorrente.split("-").map(Number);
    const mesesAdiante = Math.max(0, ano * 12 + mes0 - (anoCor * 12 + (mesCor0 - 1)));
    // base da projeção = saldo no fechamento do mês anterior ao corrente
    // (já inclui o rendimento daquele mês, creditado na virada)
    const mesAntCor = mesCor0 === 1 ? 12 : mesCor0 - 1;
    const anoAntCor = mesCor0 === 1 ? anoCor - 1 : anoCor;
    const fimMesAnteriorCorrente = toISO(new Date(anoAntCor, mesAntCor, 0));
    const saldoBaseProjecao =
      saldoAtualCaixinha(db, c.id, fimMesAnteriorCorrente) +
      (c.rendimentos?.[`${anoAntCor}-${String(mesAntCor).padStart(2, "0")}`] ?? 0);
    // juros sobre juros: saldo composto por `mesesAdiante` meses × taxa do mês.
    // no mês vigente, proporcional aos dias corridos já transcorridos.
    const fator = Math.pow(1 + taxa / 100, mesesAdiante);
    const rendimentoProjetado = temTaxa
      ? Math.round(saldoBaseProjecao * fator * (taxa / 100) * proporcaoDias * 100) / 100
      : 0;
    // consolidado (mês fechado) > "pode render" (vigente) > projeção (futuro)
    const rendimentoStatus: "consolidado" | "vigente" | "futuro" | null =
      mesSel < mesCorrente && rendimentoGravado !== undefined
        ? "consolidado"
        : temTaxa && mesSel === mesCorrente
          ? "vigente"
          : temTaxa && mesSel > mesCorrente
            ? "futuro"
            : null;
    const rendimentoMes =
      rendimentoStatus === "consolidado"
        ? rendimentoGravado!
        : rendimentoStatus
          ? rendimentoProjetado
          : 0;
    // o rendimento só entra no saldo quando o mês fecha (consolidado).
    // no vigente/futuro ele é apenas projeção e NÃO soma no saldo exibido.
    const saldoNoMes =
      saldoAtualCaixinha(db, c.id, fimISO) + (rendimentoStatus === "consolidado" ? rendimentoMes : 0);
    // movimento líquido dentro do mês selecionado (aportes/resgates + rendimento
    // apenas se o mês já fechou: antes disso o rendimento é só projeção)
    let netNoMes = rendimentoStatus === "consolidado" ? rendimentoMes : 0;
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
      // só mês fechado pode editar; vigente/futuro são apenas projeção
      rendimentoEditavel: rendimentoStatus === "consolidado",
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
