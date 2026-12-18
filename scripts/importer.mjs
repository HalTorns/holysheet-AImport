/** Crée dans le monde ouvert ce que décrit un fichier déjà vérifié par parsePack. */
import { itemSystem, slugify, toHtml } from "./pack.mjs";

export const MODULE_ID = "holysheet-aimport";
const THEATER = "holysheet-theater";
const localize = (key) => game.i18n.localize(`HSA.${key}`);

export const theaterActive = () => Boolean(game.modules.get(THEATER)?.active);

export function imageFile({ type, extension, base64 }, name) {
  const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
  return new File([bytes], `${name}.${extension}`, { type });
}

async function ensureDir(FilePicker, dir) {
  let current = "";
  for (const part of dir.split("/")) {
    const parent = current;
    current = current ? `${current}/${part}` : part;
    const { dirs } = await FilePicker.browse("data", parent);
    if (!dirs.some((d) => decodeURIComponent(d) === current)) await FilePicker.createDirectory("data", current);
  }
}

async function uploadAll(pack) {
  const images = { image: pack.image, token: pack.token, ...pack.theater };
  const wanted = Object.entries(images).filter(([id, image]) => image && (theaterActive() || !(id in (pack.theater ?? {}))));
  if (!wanted.length) return {};

  const FilePicker = foundry.applications.apps.FilePicker.implementation;
  // Un dossier par import : rien n'est jamais remplacé.
  const dir = `worlds/${game.world.id}/${MODULE_ID}/${slugify(pack.name)}-${Date.now().toString(36)}`;
  await ensureDir(FilePicker, dir);
  const paths = {};
  for (const [id, image] of wanted) {
    const response = await FilePicker.upload("data", dir, imageFile(image, id), {}, { notify: false });
    if (!response?.path) throw new Error(`${localize("Error.Upload")} (${id})`);
    paths[id] = response.path;
  }
  return paths;
}

async function importFolder(type) {
  const name = localize("Folder");
  return game.folders.find((f) => f.type === type && f.name === name) ?? Folder.implementation.create({ name, type });
}

/** Les images partent d'abord : un envoi raté ne laisse aucune fiche incomplète. */
export async function importPack(pack) {
  const { image, token, ...expressions } = await uploadAll(pack);
  const documentName = pack.type === "actor" ? "Actor" : "Item";
  const data = { name: pack.name, folder: (await importFolder(documentName)).id };
  if (image) data.img = image;

  if (pack.type === "item") {
    const read = (key) => game.settings.get("holysheet", key);
    data.type = "equipment";
    data.system = itemSystem(pack, { currencies: read("currencies"), itemCategories: read("itemCategories") });
    return Item.implementation.create(data);
  }

  data.type = pack.kind;
  data.system = { description: toHtml(pack.description) };
  if (token) data.prototypeToken = { texture: { src: token } };
  if (expressions.neutral) data.flags = { [THEATER]: { set: { images: expressions } } };
  return Actor.implementation.create(data);
}
