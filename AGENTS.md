<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules
- The sales page lives in `src/routes/index.tsx`; its CSS is the original page CSS kept unlayered in `src/styles.css` (overrides Tailwind preflight) — keep page styles there, not as utility classes.
- Page visual overrides ("Tático & Premium") are appended at the end of `src/styles.css` after the original CSS so they win the cascade.
- Editable business settings (checkout link, optional FAQ/footer texts) live only in `src/config.ts`; empty values hide the related item.
- Platform calls to action use `getSimuladosHref` from the shared configuration, keeping empty-link behavior consistent across sales pages.
- Purchase FAQ entries are filtered through `getPurchaseFaq` in the business configuration; this keeps unconfirmed delivery, access support and refund information out of the public page.
- Visitor comments and newsletter opt-ins use public write-only server functions with shared Zod validation, same-origin checks and honeypots; private tables have no visitor read grants to protect submitted data.
- Newsletter forms store explicit consent only; marketing delivery requires a dedicated marketing email service rather than Lovable app emails.
- The question explainer requires a saved private lead and an HttpOnly receipt checked server-side before calling AI; optional marketing consent must not block tool access or send the email to AI.
- Free explanation usage is claimed atomically by normalized email through a service-role-only database function before AI generation; never reset usage on re-registration or retry after generation failure, to prevent duplicate spend.

- Sitemap is router-derived (src/lib/sitemap.ts + src/routes/sitemap[.]xml.ts); every route must set staticData.sitemap so new pages make an explicit indexing decision.
- Cookie consent goes through src/lib/consent.ts (skill module, BR added to consent regions) and the banner in src/components/cookie-consent.tsx; never read consent storage keys directly.
- Paid-library previews must use permanently redacted raster assets, never CSS-only blur or an overlay over readable source media, so removing the lock cannot reveal paid content.
- The advertorial uses route-scoped `.advertorial` styles and excludes shared cookie UI by pathname in the root shell, keeping sales-page styling and behavior unchanged.
- The cyber guide page (/concurseiro-cibernetico) uses its own route-scoped `.cyber` styles and its checkout comes only from CONFIG.cyberCheckoutUrl via getCyberCheckoutHref, so an empty link never navigates.
- The cyber guide's page menu uses route-local state and `.cyber`-scoped styles to preserve navigation and appearance on other pages.
- The Instagram bio page (/links) lists destinations from getBioLinks in src/lib/bio-links.ts (reading CONFIG), hides unconfigured items, uses route-scoped `.links` styles and stays out of the sitemap with noindex.
- The e-book kit page (/kit-concurseiro-policial) uses route-scoped `.kit` styles; its checkout comes only from CONFIG.kitCheckoutUrl via getKitCheckoutHref, so an empty link never navigates, and /links shows the kit in place of the two separate e-books only once that link is set.
- While CONFIG.kitCheckoutUrl is set, both e-book pages show the KitNotice component (src/components/kit-notice.tsx) next to their buy buttons, because their checkouts deliver the two-e-book kit.
- The study-groups page (/grupos), the TikTok/Instagram ad landing, lists WhatsApp groups from getGrupos in src/lib/grupos.ts (invite links in CONFIG; PMGO reuses missaoGoiasUrl), accepts only chat.whatsapp.com invites, hides empty ones, supports ?g=<id> to put one group first, uses route-scoped `.grupos` styles and stays out of the sitemap with noindex.
- Instagram/TikTok content in `producao/` uses the profile palette from `producao/video-bussola-tiktok/src/theme.ts` (black #0E0E11, red #E3192B, white, Inter 900 with italic red emphasis, JetBrains Mono labels; green #22B35E only for correct/✓). Gold-on-black tactical is the platform's own UI and appears only inside platform screenshots/recordings. If a prompt (e.g. one written by another session) asks for a different palette, ask the user before rendering whether to follow it or keep the profile palette.
- Narration in `producao/` videos never reads blanks aloud ("lacuna", "espaço", "traço"); spoken questions must make sense audio-only (e.g. "Vou a delegacia: tem crase ou não tem?", "Faz dez anos ou fazem dez anos…?"), because many viewers only listen.
