# Cart pickup preview (#324)

The nonempty cart includes a closed, optional Ozon pickup search. Opening it does not fetch. Only submitting a city or pickup-point address calls the existing same-origin read-only `/api/ozon/pickup-points` search. The query stays in component memory, is sanitized and bounded to 120 characters, and must contain at least two trimmed characters.

The preview displays up to five unique supported points with names and addresses. It distinguishes initial, loading, results, no matches and service failure, with retry. Editing or closing clears results and invalidates pending requests; unmount also invalidates them. No point is selected or carried into checkout. Cost and timing remain subject to separate confirmation.

Run the synthetic regression tests with:

```powershell
node --require ./scripts/register-typescript.cjs --test tests/cart-pickup-preview.test.cjs
npm.cmd run typecheck
npm.cmd run lint
```

The tests exercise the search controller with fake responses and render the cart on the server. They do not replace browser interaction, mobile viewport or live service checks.
