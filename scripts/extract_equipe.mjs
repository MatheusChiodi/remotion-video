// Extrai os retratos da equipe do Chio para public/chio/equipe/<slug>.svg e src/Chio/equipe.ts.
//
// No equipe.json, o campo `svg` de cada membro é um caminho relativo à pasta do próprio JSON
// (ex.: "Main/Main.svg"). A origem é só leitura; a pasta de saída é recriada a cada execução.
//
// Uso: node scripts/extract_equipe.mjs [caminho/do/equipe.json]
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SRC = resolve(process.argv[2] ?? "D:/VibeCode/Chio/personagens/equipe.json");
const OUT_SVG = join(ROOT, "public", "chio", "equipe");
const OUT_TS = join(ROOT, "src", "Chio", "equipe.ts");

// Um <img> isolado precisa destes atributos na tag <svg> e não carrega nada de fora.
const REQUIRED = ["xmlns", "viewBox", "width", "height"];
const FORBIDDEN = /<script|<foreignObject|@import|\son\w+=|href="(?!#)|url\((?!['"]?#)/i;
// Não impede a geração, mas merece olhar: animação não segue o frame do Remotion e fonte pode faltar.
const SUSPECT = /<animate|<set\b|@keyframes|animation|<text\b|font-/i;

const portrait = ({ slug, svg }) => {
  if (!/^[\w-]+$/.test(slug)) throw new Error(`slug inválido para nome de arquivo: ${slug}`);
  const raw = readFileSync(join(dirname(SRC), svg), "utf8").trim();
  const open = raw.match(/^<svg\b[^>]*>/)?.[0] ?? "";
  const missing = REQUIRED.filter((a) => !open.includes(` ${a}="`));
  if (missing.length) throw new Error(`${slug}: falta ${missing.join(", ")} na tag <svg>`);
  if (FORBIDDEN.test(raw)) throw new Error(`${slug}: script ou referência externa no SVG`);
  if (SUSPECT.test(raw)) console.warn(`aviso: ${slug} usa animação ou fonte`);
  // Prefixa os ids com o slug para não colidirem se o SVG for embutido na página.
  return raw
    .replace(/(\sid=")([^"]+)/g, `$1${slug}-$2`)
    .replace(/(url\(['"]?#|href="#)/g, `$1${slug}-`);
};

const { membros } = JSON.parse(readFileSync(SRC, "utf8"));
// Compara sem caixa: no Windows, "Cam.svg" e "cam.svg" seriam o mesmo arquivo.
const unique = new Set(membros.map((m) => m.slug.toLowerCase()));
if (unique.size !== membros.length) throw new Error("há slugs repetidos no equipe.json");

// Monta tudo antes de apagar a saída: um SVG inválido não deixa a pasta pela metade.
const files = membros.map((m) => [m.slug, portrait(m)]);
rmSync(OUT_SVG, { recursive: true, force: true });
mkdirSync(OUT_SVG, { recursive: true });
for (const [slug, svg] of files) {
  writeFileSync(
    join(OUT_SVG, `${slug}.svg`),
    `<!-- Gerado por scripts/extract_equipe.mjs. Não editar à mão. -->\n${svg}\n`,
  );
}

const items = membros.map(
  ({ slug, nome, area, skill }) => `  ${JSON.stringify({ slug, nome, area, skill })},`,
);
writeFileSync(
  OUT_TS,
  [
    "// Gerado por scripts/extract_equipe.mjs a partir do equipe.json do Chio. Não editar à mão.",
    "// Retrato de cada membro: staticFile(`chio/equipe/${slug}.svg`).",
    "export const EQUIPE: { slug: string; nome: string; area: string; skill: string }[] = [",
    ...items,
    "];",
    "",
  ].join("\n"),
);
console.log(`${files.length} retratos -> public/chio/equipe, ${items.length} itens -> src/Chio/equipe.ts`);
