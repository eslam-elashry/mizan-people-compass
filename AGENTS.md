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

## Employee workspace
- The root employee screen is public SSR with client-side authentication; live records use the authenticated workspace provider, while fictional records appear only after an explicit demo choice.
- Keep demo employee validation and filtering in the browser-safe employee-demo utility so the shared form and focused rule tests use the same logic.
- Employee creation and editing remain owner/admin operations; manager and employee screens are read-only to match database policies.
- Logout must cancel pending reads, remove company selection and private caches, and write null to the existing auth query rather than clearing its observer; otherwise the public root can retain a stale signed-in screen.
- Recovery intent is transient and paired with provider-validated getUser(); the provider consumes recovery fragments before the reset screen mounts.
- Password-update failures are classified by provider error code (weak, same, session, provider) in auth-state and shown as distinct messages; a rejected password must never be reported as a bad link.
