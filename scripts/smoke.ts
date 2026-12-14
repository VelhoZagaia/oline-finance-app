// Teste de fumaça temporário: exercita Turso + auth sem passar pelo Next RPC.
// Roda com: node --experimental-strip-types --env-file=.env.smoke scripts/smoke.ts
import assert from "node:assert";
import { criarUsuario, verificarCredenciais } from "../lib/auth.ts";
import { ensureSchema, getClient } from "../lib/turso.ts";
import { readDb, writeDb } from "../lib/db.ts";

const email = `smoke_${Date.now()}@teste.dev`;

// 1) cria usuário
const user = await criarUsuario("Teste", email, "senha12345");
assert.ok(user.id.startsWith("usr_"), "id do usuário");
console.log("ok: usuário criado", user.id);

// 2) credencial correta e incorreta
assert.ok(await verificarCredenciais(email, "senha12345"), "login correto");
assert.equal(await verificarCredenciais(email, "errada"), null, "senha errada rejeitada");
assert.equal(String((await verificarCredenciais(email.toUpperCase(), "senha12345"))?.id), String(user.id), "email case-insensitive");
console.log("ok: credenciais validadas");

// 3) e-mail duplicado
let duplicou = false;
try {
  await criarUsuario("Outro", email, "outrasenha1");
} catch {
  duplicou = true;
}
assert.ok(duplicou, "e-mail duplicado deve falhar");
console.log("ok: duplicidade bloqueada");

// 4) isolamento por usuário (simula sessão monkeypatchando createClient? não:
// aqui chamamos o nível baixo via SQL para garantir que as linhas separam).
await ensureSchema();
const client = getClient();
const s = await client.batch([
  {
    sql: `INSERT INTO settings (user_id, saldo_inicial, data_referencia, font_size, limite_amarelo, dias_previsao)
          VALUES (?, 4000, '2026-01-01', 14, 600, 30)`,
    args: [user.id],
  },
  {
    sql: "INSERT INTO entries (user_id, id, ord, descricao, valor, tipo, recorrencia) VALUES (?, 'e1', 0, 'x', 10, 'entrada', '{}')",
    args: [user.id],
  },
], "write");
assert.equal(s.length, 2);

const outras = await client.execute({ sql: "SELECT COUNT(*) AS n FROM entries WHERE user_id = ?", args: ["ninguem"] });
assert.equal(Number((outras.rows[0] as any).n), 0, "outro usuário vê zero");
const minhas = await client.execute({ sql: "SELECT COUNT(*) AS n FROM entries WHERE user_id = ?", args: [user.id] });
assert.equal(Number((minhas.rows[0] as any).n), 1, "usuário vê só o proprio");
console.log("ok: isolamento por user_id");

// 5) readDb/writeDb exigem sessão: sem cookie deve lançar UnauthorizedError.
let semSessao = false;
try {
  await readDb();
} catch (e) {
  semSessao = (e as Error).name === "UnauthorizedError";
}
assert.ok(semSessao, "readDb sem sessão deve lançar UnauthorizedError");
console.log("ok: readDb protegido");

console.log("\nTODOS OS TESTES PASSARAM");
