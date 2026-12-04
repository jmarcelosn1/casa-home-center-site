import { fileURLToPath, URL } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv, type Plugin } from "vite";

/*
  Política de conteúdo (CSP) só no build: no dev o Vite injeta estilos e o HMR, que ela bloquearia.
  O site é todo servido por ele mesmo; os domínios do Google Analytics, da Meta e do webhook de
  orçamentos só entram quando a variável correspondente existe no .env.
  style-src precisa de 'unsafe-inline' porque o React pré-renderiza atributos style e o hero
  traz o próprio <style>.
*/
function politica(env: Record<string, string>) {
  const script = ["'self'"];
  const connect = ["'self'"];
  // blob: é a foto que a pessoa escolhe no "Achar cor pela foto" (fica só no aparelho dela)
  const img = ["'self'", "data:", "blob:"];
  if (env.VITE_GA_ID) {
    script.push("https://www.googletagmanager.com");
    connect.push("https://*.google-analytics.com", "https://*.analytics.google.com", "https://www.googletagmanager.com");
    img.push("https://*.google-analytics.com", "https://www.googletagmanager.com");
  }
  if (env.VITE_META_PIXEL_ID) {
    script.push("https://connect.facebook.net");
    connect.push("https://www.facebook.com", "https://connect.facebook.net");
    img.push("https://www.facebook.com");
  }
  if (env.VITE_LEADS_WEBHOOK) connect.push(new URL(env.VITE_LEADS_WEBHOOK).origin);
  return [
    "default-src 'self'",
    `script-src ${script.join(" ")}`,
    "style-src 'self' 'unsafe-inline'",
    `img-src ${img.join(" ")}`,
    "media-src 'self'",
    "font-src 'self'",
    `connect-src ${connect.join(" ")}`,
    "frame-src https://www.google.com https://maps.google.com",
    "base-uri 'self'",
    "form-action 'none'",
    "object-src 'none'",
  ].join("; ");
}

function contentSecurityPolicy(env: Record<string, string>): Plugin {
  return {
    name: "casa-csp",
    apply: "build",
    transformIndexHtml(html) {
      return html.replace("<!-- csp -->", `<meta http-equiv="Content-Security-Policy" content="${politica(env)}" />`);
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "VITE_");
  return {
    plugins: [react(), tailwindcss(), contentSecurityPolicy(env)],
    resolve: {
      alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
    },
    server: { port: 5197, strictPort: true },
    preview: { port: 4197, strictPort: true },
    build: {
      target: "es2022",
      assetsInlineLimit: 2048,
    },
  };
});
