# Oh You Dead! consumer template

Copy this repo, rename two strings, edit the contribution in `scripts/consumer.js`, install alongside [Oh You Dead!](https://github.com/FutureHax/oh-you-dead).

**Prerequisites:** Foundry v13+, Oh You Dead! 1.1.0+ (1.2.0+ for `location`), and any game system.

## Quick start

1. **Use this template** on GitHub ([`FutureHax/oh-you-dead-example`](https://github.com/FutureHax/oh-you-dead-example)).
2. **Rename** in `module.json`: `id`, `title`, and the manifest URLs you publish from.
3. **Edit** `scripts/consumer.js`: `MODULE_ID`, the section body, and the buttons you need.
4. **Install** Oh You Dead! + your module in `Data/modules/`, enable both, kill an NPC in combat, confirm your section on the death card.

Registration is already wired in `scripts/consumer.js`:

```javascript
Hooks.once("init", () => {
  Hooks.on("oh-you-dead.death", submitSection);
  Hooks.on("oh-you-dead.revival", submitSection);
  Hooks.on("oh-you-dead.attribution", submitSection);
});
```

Inside `submitSection(event)`:

```javascript
api.compileDeathAlertContent(event, {
  moduleId: "your-module-id",
  title: "Your Section",
  bodyHtml: "<p>Inner section content only.</p>",
  buttons: [{ action: "yourAction", label: "Do Thing", className: "your-button" }],
  flags: { actorUuid: event.actorUuid },
  // visibility: "gm",
  // order: 500,
});
```

Real consumers with richer sections: [Death Ledger](https://github.com/FutureHax/death-ledger), [Death Effect Reminder](https://github.com/FutureHax/Death-Effect-Reminder), [Kill Ledger](https://github.com/FutureHax/kill-ledger).

## One card, one writer

Oh You Dead! posts exactly one chat message per death episode and compiles every consumer section into it. Two rules follow from that:

- Never call `ChatMessage.create` or `ChatMessage#update` for a death event. Submit a contribution instead.
- `bodyHtml` is inner content. Do not wrap it in a card shell or restyle the frame.

`compileDeathAlertContent` is safe to call from every client. It returns `null` on clients that are not the elected writer, and it debounces same-turn calls from all consumers into a single update. Buttons are rendered by Oh You Dead!, so wire click handlers on `renderChatMessageHTML` and read your own data back from `flags["oh-you-dead"].contributions[MODULE_ID].flags`.

## Contribution keys

| Key | Purpose |
|-----|---------|
| `moduleId` | Your module id; also the contribution key and default section title |
| `title` | Section heading on the card |
| `bodyHtml` | Trusted inner HTML for your section (escape your own interpolations) |
| `buttons` | `{ action, label, icon, className, data, variant }[]` |
| `flags` | Arbitrary data stored on the message under your module id |
| `visibility` | `"gm"` makes the whole card a GM whisper; default `"inherit"` |
| `order` | Sort weight; known consumers default to 100–400, unknown ids to 1000 |

## Event shape

| Field | Notes |
|-------|-------|
| `id` / `episodeId` | Event id, and the episode shared by a death and its revival |
| `type` | `"death"` or `"revival"` |
| `actorUuid` / `actorName` | The subject |
| `actorKind` | `"pc"` when a non-GM user owns the actor, else `"npc"` |
| `attributedActorUuid` / `attributedActorName` | Credited PC, or `null` |
| `attributionMethod` | `"active-turn"`, `"manual"`, or `null` |
| `chatMessageUuid` / `messageId` | The canonical card for the episode |
| `location` | Optional `{ tokenUuid, sceneId, x, y }`; omitted as a unit when unavailable |

## API reference

On `game.modules.get("oh-you-dead").api`:

- `compileDeathAlertContent(event, contribution)`
- `listEvents()` / `getEvent(id)`
- `classifyActor(actor)`
- `attributeDeath(eventId, actorUuid)`
- `subscribe(listener)`
- `isElectedWriter()`

Full contract: [Oh You Dead! SPEC](https://github.com/FutureHax/oh-you-dead/blob/main/docs/SPEC.md).

## Test

1. Enable Oh You Dead! and your module.
2. Add an NPC to combat and start a PC's turn.
3. Drop the NPC to 0 HP and you should get one death card with your section and an attributed killer.
4. Heal it above 0 and the same card updates instead of posting a second one.

## License

MIT
