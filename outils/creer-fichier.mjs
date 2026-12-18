/**
 * Fabrique le fichier à importer dans Foundry : node outils/creer-fichier.mjs <dossier de travail>
 * Lit fiche.json et les images du dossier, les convertit en WebP et écrit <nom>.holysheet.json à côté.
 */
import { existsSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import sharp from "sharp";
import { EXPRESSIONS, FORMAT, parsePack, slugify } from "../scripts/pack.mjs";

const dir = resolve(process.argv[2] ?? ".");

async function webp(file) {
  const path = join(dir, file);
  if (!existsSync(path)) return undefined;
  const bytes = await sharp(path).resize(2048, 2048, { fit: "inside", withoutEnlargement: true }).webp({ quality: 88 }).toBuffer();
  return `data:image/webp;base64,${bytes.toString("base64")}`;
}

const sheet = JSON.parse(readFileSync(join(dir, "fiche.json"), "utf8"));
const pack = { ...sheet, format: FORMAT, version: 1, image: await webp("illustration.png") };
if (sheet.type === "actor") {
  pack.token = await webp("token.png");
  pack.theater = {};
  for (const id of EXPRESSIONS) pack.theater[id] = await webp(`body/${id}.png`);
}

const content = JSON.stringify(pack);
const checked = parsePack(content);
if (checked.columns) {
  const { width, height } = await sharp(join(dir, "illustration.png")).metadata();
  const stretch = (width * checked.rows) / (height * checked.columns);
  if (Math.abs(stretch - 1) > 0.03) {
    throw new Error(`Image de ${width}×${height} pour ${checked.columns}×${checked.rows} cases : les cases ne seraient pas carrées.`);
  }
}
const target = join(dir, `${slugify(checked.name)}.holysheet.json`);
writeFileSync(target, content);
const images = [checked.image && "illustration", checked.token && "token", ...Object.keys(checked.theater ?? {})].filter(Boolean);
console.log(`${target}\n${(statSync(target).size / 1e6).toFixed(1)} Mo, images : ${images.join(", ") || "aucune"}`);
