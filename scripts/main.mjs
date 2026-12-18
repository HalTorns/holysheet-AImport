/** HolySheet AImport — bouton d'import, aperçu, puis création. */
import { PackError, parsePack } from "./pack.mjs";
import { imageFile, importPack, MODULE_ID, theaterActive } from "./importer.mjs";

const localize = (key, data = {}) => game.i18n.format(`HSA.${key}`, data);

function chooseFile() {
  const input = document.createElement("input");
  input.type = "file";
  input.accept = ".json,application/json";
  input.addEventListener("change", () => input.files[0] && start(input.files[0]));
  input.click();
}

async function start(file) {
  try {
    const pack = parsePack(await file.text());
    if (!(await preview(pack))) return;
    ui.notifications.info(localize("Importing", { name: pack.name }));
    const created = await importPack(pack);
    ui.notifications.info(localize("Done", { name: created.name }));
    // Une scène s'affiche chez le MJ seulement : elle n'est pas activée pour les joueurs.
    if (pack.type === "scene") await created.view();
    else created.sheet.render({ force: true });
  } catch (error) {
    console.error(`${MODULE_ID} |`, error);
    ui.notifications.error(error instanceof PackError ? localize(error.key, error.data) : error.message, { permanent: true });
  }
}

/** Montre ce qui sera créé. Renvoie true si l'utilisateur valide. */
async function preview(pack) {
  const urls = [];
  const url = (image, name) => {
    if (!image) return null;
    urls.push(URL.createObjectURL(imageFile(image, name)));
    return urls.at(-1);
  };
  const details = [
    pack.columns && { label: "Grid", value: localize("GridSize", { columns: pack.columns, rows: pack.rows }) },
    pack.category && { label: "Category", value: pack.category },
    pack.type === "item" && { label: "Quantity", value: pack.quantity },
    pack.price?.length && { label: "Price", value: pack.price.map((p) => `${p.amount} ${p.currency}`).join(", ") },
    pack.armor && { label: "Armor", value: pack.armor },
    pack.equipable && { label: "Equipable", value: localize("Yes") }
  ].filter(Boolean);
  const existing = { actor: game.actors, item: game.items, scene: game.scenes }[pack.type];
  const expressions = Object.entries(pack.theater ?? {});

  // DialogV2 n'accepte qu'un <div> sans attribut : la classe est dans le gabarit.
  const content = document.createElement("div");
  content.innerHTML = await foundry.applications.handlebars.renderTemplate(`modules/${MODULE_ID}/templates/preview.hbs`, {
    name: pack.name,
    type: localize(`Type.${pack.kind ?? pack.type}`),
    wide: pack.type === "scene",
    description: pack.description,
    details,
    image: url(pack.image, "image"),
    token: url(pack.token, "token"),
    expressions: expressions.map(([id, image]) => ({ src: url(image, id), label: localize(`Expression.${id}`) })),
    duplicate: existing.some((d) => d.name.toLowerCase() === pack.name.toLowerCase()),
    noTheater: expressions.length > 0 && !theaterActive()
  });
  try {
    return await foundry.applications.api.DialogV2.wait({
      classes: ["holysheet", MODULE_ID],
      window: { title: localize("Title"), icon: "fa-solid fa-file-import" },
      position: { width: 560 },
      content,
      buttons: [
        { action: "import", label: localize("Import"), icon: "fa-solid fa-check", default: true, callback: () => true },
        { action: "cancel", label: localize("Cancel"), icon: "fa-solid fa-xmark", callback: () => false }
      ]
    });
  } finally {
    for (const item of urls) URL.revokeObjectURL(item);
  }
}

function addButton(_app, element) {
  if (!game.user.isGM || game.system.id !== "holysheet") return;
  const actions = element.querySelector(".header-actions");
  if (!actions || actions.querySelector(".hsa-import")) return;
  const button = document.createElement("button");
  button.type = "button";
  button.className = "hsa-import";
  button.innerHTML = '<i class="fa-solid fa-file-import" inert></i><span></span>';
  button.querySelector("span").textContent = localize("Button");
  button.addEventListener("click", chooseFile);
  actions.append(button);
}

Hooks.on("renderActorDirectory", addButton);
Hooks.on("renderItemDirectory", addButton);
Hooks.on("renderSceneDirectory", addButton);
