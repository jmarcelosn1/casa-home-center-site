// Procura chaves e tokens no que vai para o navegador (src, public, index.html) e no build.
// O site não usa segredo nenhum: qualquer ocorrência é erro.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { extname, join } from "node:path";

const ROOTS = ["src", "public", "index.html", "dist"];
const TEXT = new Set([".ts", ".tsx", ".js", ".mjs", ".css", ".html", ".json", ".txt", ".svg", ".md", ""]);
const PATTERNS = [
  ["chave privada", /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
  ["AWS", /AKIA[0-9A-Z]{16}/],
  ["Google API", /AIza[0-9A-Za-z_-]{35}/],
  ["GitHub", /gh[pousr]_[0-9A-Za-z]{36}/],
  ["Slack", /xox[abpors]-[0-9A-Za-z-]{10,}/],
  ["Stripe", /(?:sk|rk)_live_[0-9A-Za-z]{20,}/],
  ["OpenAI/Anthropic", /sk-(?:ant-|proj-)?[0-9A-Za-z_-]{24,}/],
  ["Cloudflare", /(?:CF_API_TOKEN|CLOUDFLARE_API_TOKEN)\s*[=:]\s*\S+/],
  ["JWT", /eyJ[0-9A-Za-z_-]{10,}\.eyJ[0-9A-Za-z_-]{10,}\.[0-9A-Za-z_-]{10,}/],
  ["atribuição de segredo", /(?:api[_-]?key|secret|password|token)\s*[:=]\s*["'][^"'\s]{12,}["']/i],
];

function* files(path) {
  let stat;
  try {
    stat = statSync(path);
  } catch {
    return;
  }
  if (stat.isDirectory()) {
    for (const entry of readdirSync(path)) yield* files(join(path, entry));
  } else if (TEXT.has(extname(path))) {
    yield path;
  }
}

const findings = [];
let scanned = 0;
for (const root of ROOTS) {
  for (const file of files(root)) {
    scanned++;
    const content = readFileSync(file, "utf8");
    for (const [name, pattern] of PATTERNS) {
      const match = content.match(pattern);
      if (match) findings.push(`${file}: ${name} (${match[0].slice(0, 12)}…)`);
    }
  }
}

if (findings.length) {
  console.error(`Possíveis segredos encontrados:\n${findings.join("\n")}`);
  process.exit(1);
}
console.log(`Nenhum segredo encontrado em ${scanned} arquivos.`);
