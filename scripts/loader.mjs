// Loader de módulos para rodar testes de fumaça direto no Node (fora do Next).
// Resolve os mesmos imports que o bundler resolve: extensões omitidas e os
// shims do próprio Next (server-only vazio, subcaminhos "next/x" -> "next/x.js").
import { existsSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import path from "node:path";

const NEXT_SHIM = path.resolve("node_modules/next/dist/compiled/server-only/empty.js");

export async function resolve(specifier, context, nextResolve) {
  // "server-only" só existe dentro do Next; usa o shim vazio dele.
  if (specifier === "server-only" || specifier === "#server-only") {
    return { url: pathToFileURL(NEXT_SHIM).href, shortCircuit: true };
  }

  const base = context.parentURL ? fileURLToPath(context.parentURL) : process.cwd();
  const dir = path.dirname(base);

  // imports relativos sem extensão (.ts/.tsx/.js)
  if (specifier.startsWith(".") || specifier.startsWith("/")) {
    const alvo = path.resolve(dir, specifier);
    if (!existsSync(alvo)) {
      for (const ext of [".ts", ".tsx", ".js", "/index.ts", "/index.js"]) {
        if (existsSync(alvo + ext)) {
          return nextResolve(pathToFileURL(alvo + ext).href, context);
        }
      }
    }
  }

  // subcaminhos do Next exportados como "next/x.js"
  if (specifier.startsWith("next/") && !specifier.includes(".", specifier.indexOf("/") + 1)) {
    try {
      return await nextResolve(`${specifier}.js`, context);
    } catch {
      /* segue para a resolução padrão */
    }
  }

  return nextResolve(specifier, context);
}
