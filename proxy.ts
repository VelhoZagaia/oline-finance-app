import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Checagem otimista: sem o cookie de sessão, manda para /login antes mesmo de
// renderizar. A validação de verdade (sessão no banco) fica em lib/dal.ts.
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const temSessao = request.cookies.has("session");

  if (pathname === "/login") {
    if (temSessao) return NextResponse.redirect(new URL("/saldos", request.url));
    return NextResponse.next();
  }

  if (!temSessao) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  return NextResponse.next();
}

export const config = {
  // Protege páginas; ignora assets, ícones e rotas internas do Next.
  matcher: ["/((?!_next/static|_next/image|icons|favicon.ico|manifest\\.webmanifest|.*\\.webp$|.*\\.png$|.*\\.ico$|api).*)"],
};
