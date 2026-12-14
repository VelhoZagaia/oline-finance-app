// Tipos compartilhados do fluxo de autenticação (client e server).

export interface AuthState {
  erro?: string;
  campo?: "nome" | "email" | "senha";
}
