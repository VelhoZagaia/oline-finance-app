// Erros de domínio compartilháveis entre server e client (sem imports de Node).

// Lançado quando uma operação no banco acontece sem sessão válida.
export class UnauthorizedError extends Error {
  constructor() {
    super("Não autenticado");
    this.name = "UnauthorizedError";
  }
}
