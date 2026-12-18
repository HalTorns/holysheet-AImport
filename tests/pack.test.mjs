import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import sharp from "sharp";
import { itemSystem, parsePack, slugify, toHtml } from "../scripts/pack.mjs";

const PNG = "data:image/png;base64,iVBORw0KGgo=";
const pack = (data) => parsePack(JSON.stringify({ format: "holysheet-aimport", version: 1, name: "Élia", ...data }));
const actor = (data) => pack({ type: "actor", kind: "npc", ...data });
const fails = (action, key) => assert.throws(action, (error) => error.key === key, key);

test("refuse les fichiers invalides", () => {
  fails(() => parsePack("pas du json"), "Error.NotPack");
  fails(() => parsePack("null"), "Error.NotPack");
  fails(() => parsePack('{"name":"x"}'), "Error.NotPack");
  fails(() => actor({ version: 2 }), "Error.Version");
  fails(() => actor({ name: " " }), "Error.Field");
  fails(() => actor({ kind: "autre" }), "Error.Field");
  fails(() => pack({ type: "autre" }), "Error.Field");
  fails(() => actor({ description: { toString: 1 } }), "Error.Field");
  fails(() => actor({ image: "https://exemple.fr/a.png" }), "Error.Image");
  fails(() => actor({ image: "data:image/svg+xml;base64,AAAA" }), "Error.Image");
  fails(() => actor({ theater: { angry: PNG } }), "Error.Neutral");
  fails(() => pack({ type: "item", quantity: -1 }), "Error.Field");
  fails(() => pack({ type: "item", price: { Or: "5" } }), "Error.Field");
});

test("lit un personnage et ignore les expressions inconnues", () => {
  const { theater, image, token } = actor({ image: PNG, theater: { neutral: PNG, angry: PNG, bidon: PNG } });
  assert.deepEqual(Object.keys(theater), ["neutral", "angry"]);
  assert.equal(image.extension, "png");
  assert.equal(token, null);
});

test("une scène demande une image, et une battlemap ses cases", () => {
  const scene = (data) => pack({ type: "scene", kind: "battlemap", image: PNG, columns: 24, rows: 16, ...data });
  assert.equal(scene({}).columns, 24);
  assert.equal(scene({ kind: "illustration" }).columns, undefined);
  fails(() => scene({ kind: "autre" }), "Error.Field");
  fails(() => scene({ image: null }), "Error.Image");
  fails(() => scene({ rows: undefined }), "Error.Field");
  fails(() => scene({ columns: 5000 }), "Error.Field");
});

test("les textes ne deviennent jamais du HTML", () => {
  assert.equal(toHtml('<img src=x onerror="a">\nb\n\nc'), "<p>&#60;img src=x onerror=&#34;a&#34;&#62;<br>b</p><p>c</p>");
  assert.equal(slugify("../Élia d'Or !"), "elia-dor");
  assert.equal(slugify("龍"), "import");
});

test("retrouve les monnaies et catégories du monde", () => {
  const world = { currencies: [{ key: "credits", label: "Or" }], itemCategories: ["Potion"] };
  const item = (price) => itemSystem(pack({ type: "item", category: "potion", price }), world);
  assert.equal(item({}).category, "Potion");
  assert.deepEqual(item({ or: 5 }).prices, { credits: { amount: 5 } });
  assert.equal(item({ Or: 5, Rubis: 2 }).price, "5 Or, 2 Rubis");
  assert.equal(item({ Or: 5, Rubis: 2 }).prices, undefined);
});

test("creer-fichier.mjs produit un fichier importable", async () => {
  const dir = mkdtempSync(join(tmpdir(), "aimport-"));
  try {
    mkdirSync(join(dir, "body"));
    const image = sharp({ create: { width: 8, height: 12, channels: 4, background: "#0000" } }).png();
    for (const file of ["illustration.png", "token.png", "body/neutral.png"]) await image.clone().toFile(join(dir, file));
    writeFileSync(join(dir, "fiche.json"), JSON.stringify({ type: "actor", kind: "character", name: "Élia", description: "Bourrue" }));
    execFileSync(process.execPath, [join(import.meta.dirname, "../outils/creer-fichier.mjs"), dir]);
    const made = parsePack(readFileSync(join(dir, "elia.holysheet.json"), "utf8"));
    assert.equal(made.kind, "character");
    assert.equal(made.image.type, "image/webp");
    assert.deepEqual(Object.keys(made.theater), ["neutral"]);
  } finally {
    rmSync(dir, { recursive: true });
  }
});
