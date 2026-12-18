/**
 * Lecture d'un fichier .holysheet.json. Sans dépendance à Foundry : sert aussi à outils/creer-fichier.mjs.
 * Le fichier peut venir de n'importe où : tout est vérifié, et les textes sont du texte brut, jamais du HTML.
 */
export const FORMAT = "holysheet-aimport";
export const EXPRESSIONS = ["neutral", "smiling", "sad", "angry", "shocked", "scared", "pensive", "asleep"];

const IMAGE = /^data:image\/(webp|png|jpeg);base64,([A-Za-z0-9+/]+={0,2})$/;

/** Erreur destinée à l'utilisateur : `key` est une clé de traduction. */
export class PackError extends Error {
  constructor(key, data = {}) {
    super(`${key} ${JSON.stringify(data)}`);
    this.key = key;
    this.data = data;
  }
}

function text(value, field, max) {
  if (value === undefined || value === null) return "";
  if (typeof value !== "string" || value.length > max) throw new PackError("Error.Field", { field });
  return value.trim();
}

function integer(value, field, fallback) {
  if (value === undefined || value === null) return fallback;
  if (!Number.isInteger(value) || value < 0) throw new PackError("Error.Field", { field });
  return value;
}

function image(value, field) {
  if (value === undefined || value === null) return null;
  const [, type, base64] = (typeof value === "string" && value.match(IMAGE)) || [];
  if (!type) throw new PackError("Error.Image", { field });
  return { type: `image/${type}`, extension: type === "jpeg" ? "jpg" : type, base64 };
}

function object(value, field) {
  if (value === undefined || value === null) return {};
  if (typeof value !== "object" || Array.isArray(value)) throw new PackError("Error.Field", { field });
  return value;
}

export function parsePack(source) {
  let raw;
  try {
    raw = JSON.parse(source);
  } catch {
    throw new PackError("Error.NotPack");
  }
  if (raw?.format !== FORMAT) throw new PackError("Error.NotPack");
  if (raw.version !== 1) throw new PackError("Error.Version");

  const pack = {
    type: raw.type,
    name: text(raw.name, "name", 200),
    description: text(raw.description, "description", 50_000),
    image: image(raw.image, "image")
  };
  if (!pack.name) throw new PackError("Error.Field", { field: "name" });

  if (raw.type === "actor") {
    if (!["npc", "character"].includes(raw.kind)) throw new PackError("Error.Field", { field: "kind" });
    pack.kind = raw.kind;
    pack.token = image(raw.token, "token");
    const theater = object(raw.theater, "theater");
    pack.theater = Object.fromEntries(
      EXPRESSIONS.filter((id) => theater[id]).map((id) => [id, image(theater[id], `theater.${id}`)])
    );
    if (Object.keys(pack.theater).length && !pack.theater.neutral) throw new PackError("Error.Neutral");
    return pack;
  }

  if (raw.type === "item") {
    pack.category = text(raw.category, "category", 100);
    pack.quantity = integer(raw.quantity, "quantity", 1);
    pack.armor = integer(raw.armor, "armor", 0);
    pack.equipable = raw.equipable === true;
    pack.price = Object.entries(object(raw.price, "price")).map(([currency, amount]) => ({
      currency: text(currency, "price", 100),
      amount: integer(amount, "price", 0)
    }));
    return pack;
  }

  if (raw.type === "scene") {
    if (!["battlemap", "illustration"].includes(raw.kind)) throw new PackError("Error.Field", { field: "kind" });
    if (!pack.image) throw new PackError("Error.Image", { field: "image" });
    pack.kind = raw.kind;
    if (raw.kind === "battlemap") {
      for (const field of ["columns", "rows"]) {
        pack[field] = integer(raw[field], field, 0);
        if (pack[field] < 1 || pack[field] > 100) throw new PackError("Error.Field", { field });
      }
    }
    return pack;
  }
  throw new PackError("Error.Field", { field: "type" });
}

const escapeHtml = (value) => value.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export const toHtml = (value) =>
  value ? value.split(/\n{2,}/).map((p) => `<p>${escapeHtml(p).replace(/\n/g, "<br>")}</p>`).join("") : "";

/** Nom de dossier sûr, tiré du nom du personnage ou de l'objet. */
export const slugify = (name) =>
  name.normalize("NFD").replace(/[^a-zA-Z0-9 -]/g, "").trim().replace(/[ -]+/g, "-").toLowerCase() || "import";

/** Les monnaies et catégories sont propres à chaque monde : on les retrouve par leur nom affiché. */
export function itemSystem(pack, { currencies = [], itemCategories = [] } = {}) {
  const same = (a, b) => a.localeCompare(b, undefined, { sensitivity: "base" }) === 0;
  const system = {
    description: toHtml(pack.description),
    quantity: pack.quantity,
    equipable: pack.equipable,
    armorValue: pack.armor
  };
  if (pack.category) system.category = itemCategories.find((c) => same(c, pack.category)) ?? pack.category;

  const found = pack.price.map(({ currency, amount }) => [currencies.find((c) => same(c.label, currency))?.key, { amount }]);
  if (found.every(([key]) => key)) system.prices = Object.fromEntries(found);
  // Monnaie absente de ce monde : le prix reste lisible en texte.
  else system.price = pack.price.map(({ currency, amount }) => `${amount} ${currency}`).join(", ");
  return system;
}
