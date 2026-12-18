/** Crée dans le monde ouvert ce que décrit un fichier déjà vérifié par parsePack. */
import { itemSystem, PackError, slugify, toHtml } from "./pack.mjs";

export const MODULE_ID = "holysheet-aimport";
const THEATER = "holysheet-theater";
const DOCUMENTS = { actor: "Actor", item: "Item", scene: "Scene" };
const GRID_SIZE = 100;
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

/** Battlemap : l'image remplit exactement ses cases. Illustration : taille de l'image, sans grille ni marge. */
async function sceneData({ kind, columns, rows, image }) {
  // Tout le monde voit toute la scène : sans cela, un token sans vision donne un écran noir aux joueurs.
  const data = { tokenVision: false, navigation: false };
  if (kind === "battlemap") {
    // Grille invisible : elle sert seulement à l'échelle et aux déplacements.
    const grid = { type: CONST.GRID_TYPES.SQUARE, size: GRID_SIZE, alpha: 0 };
    return { ...data, width: columns * GRID_SIZE, height: rows * GRID_SIZE, grid };
  }
  const bitmap = await createImageBitmap(imageFile(image, "image")).catch(() => {
    throw new PackError("Error.Image", { field: "image" });
  });
  return { ...data, width: bitmap.width, height: bitmap.height, padding: 0, grid: { type: CONST.GRID_TYPES.GRIDLESS } };
}

/** Les images partent d'abord : un envoi raté ne laisse aucune fiche incomplète. */
export async function importPack(pack) {
  const scene = pack.type === "scene" && (await sceneData(pack));
  const { image, token, ...expressions } = await uploadAll(pack);
  const documentName = DOCUMENTS[pack.type];
  const data = { name: pack.name, folder: (await importFolder(documentName)).id };
  if (scene) {
    const _id = Scene.metadata.defaultLevelId;
    const levels = [{ _id, name: pack.name, background: { color: "#000000", src: image } }];
    return Scene.implementation.create({ ...data, ...scene, levels, initialLevel: _id });
  }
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
