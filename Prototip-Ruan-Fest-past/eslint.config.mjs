import js from "@eslint/js";
import globals from "globals";
import { defineConfig, globalIgnores } from "eslint/config";

// Variáveis globais compartilhadas entre os scripts do frontend
// (api.js e ui.js as criam; as demais páginas apenas usam).
const globaisDoFrontend = { Auth: "readonly", Api: "readonly", UI: "readonly", ErroApi: "readonly", API_URL: "readonly" };

export default defineConfig([
  globalIgnores(["**/node_modules/**", "**/reports/**", "frontend/prototipo-etapa1/**"]),
  js.configs.recommended,

  // Backend (Node.js / CommonJS) e testes Cucumber
  {
    files: ["api/**/*.js"],
    languageOptions: { sourceType: "commonjs", globals: globals.node }
  },

  // Frontend: scripts comuns a todas as páginas
  {
    files: ["frontend/js/*.js"],
    ignores: ["frontend/js/api.js", "frontend/js/ui.js"],
    languageOptions: { sourceType: "script", globals: { ...globals.browser, ...globaisDoFrontend } }
  },

  // api.js e ui.js é que DEFINEM esses globais (ui.js usa o Auth, definido em api.js)
  {
    files: ["frontend/js/api.js"],
    languageOptions: { sourceType: "script", globals: globals.browser },
    rules: { "no-unused-vars": "off" }
  },
  {
    files: ["frontend/js/ui.js"],
    languageOptions: { sourceType: "script", globals: { ...globals.browser, Auth: "readonly" } },
    rules: { "no-unused-vars": "off" }
  }
]);
