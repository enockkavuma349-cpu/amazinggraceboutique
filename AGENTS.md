<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Use the bright-surface foreground token for dark-mode text on hero and patterned page banners; keep it separate from image/overlay tokens so text corrections never recolor backgrounds.
- Store the public catalogue in products; keep buying costs and sale-cost snapshots in private service-only tables to prevent financial data leaking through shopper queries.
- Catalogue mutations, uploads and financial reads verify the existing admin account on the server; public pages share the products query and never use browser inventory overrides.
- Snapshot buying costs when an order is placed; report missing costs separately and exclude delivery from gross profit to avoid presenting unknown costs as zero.
