/**
 * Consumer template for Oh You Dead!
 *
 * Copy this file, replace `oh-you-dead-example`, and edit the contribution
 * built in `submitSection`. Oh You Dead! owns the death card: consumers
 * submit sections and never create or update the message themselves.
 *
 * See the Oh You Dead! SPEC section "Public hooks and API" for the full
 * event and contribution shapes.
 */

const MODULE_ID = "oh-you-dead-example";
const NOTE_ACTION = "ohYouDeadExampleNote";
const NOTE_CLASS = "oh-you-dead-example-note";

const HTML_ESCAPES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
const escapeHtml = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => HTML_ESCAPES[char]);

// Prefer a side-by-side `-dev` core install when one is active.
function coreApi() {
  const dev = game.modules.get("oh-you-dead-dev");
  return (dev?.active ? dev : game.modules.get("oh-you-dead"))?.api ?? null;
}

/**
 * Safe to call on every client: Oh You Dead! ignores callers that are not the
 * elected writer, and debounces same-turn calls into one card update.
 */
function submitSection(event) {
  const api = coreApi();
  if (!api) return null;

  const credit = event.attributedActorName ? `, credited to ${event.attributedActorName}` : "";
  const summary =
    event.type === "revival"
      ? `${event.actorName} is back on their feet.`
      : `${event.actorName} died (${event.actorKind})${credit}.`;

  return api.compileDeathAlertContent(event, {
    moduleId: MODULE_ID,
    title: "Example Consumer",
    // Inner section content only. Do not add another card shell.
    bodyHtml: `<p>${escapeHtml(summary)}</p>`,
    buttons: [
      {
        action: NOTE_ACTION,
        label: "Log Event",
        icon: "fa-solid fa-scroll",
        className: NOTE_CLASS,
      },
    ],
    flags: { actorUuid: event.actorUuid ?? null, episodeId: event.episodeId },
    // visibility: "gm",  // turns the whole card into a GM whisper
    // order: 500,        // lower numbers sort earlier on the card
  });
}

// Oh You Dead! renders the buttons, so read flags back and wire clicks here.
function wireButtons(message, html) {
  const core = message.flags?.["oh-you-dead"] ?? message.flags?.["oh-you-dead-dev"];
  const flags = core?.contributions?.[MODULE_ID]?.flags;
  if (!flags) return;

  const root = html?.querySelector ? html : html?.[0];
  for (const button of root?.querySelectorAll?.(`.${NOTE_CLASS}`) ?? []) {
    if (button.dataset.exampleWired === "1") continue;
    button.dataset.exampleWired = "1";
    button.addEventListener("click", () => console.log(MODULE_ID, "|", flags.episodeId, flags.actorUuid));
  }
}

Hooks.once("init", () => {
  Hooks.on("oh-you-dead.death", submitSection);
  Hooks.on("oh-you-dead.revival", submitSection);
  Hooks.on("oh-you-dead.attribution", submitSection);
  Hooks.on("renderChatMessageHTML", wireButtons);
});

Hooks.once("ready", () => {
  // Events are persisted, so catch up on anything missed while disabled.
  console.log(MODULE_ID, "| stored events:", coreApi()?.listEvents().length ?? 0);
});
