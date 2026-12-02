# Issue #310: eight additional exact redirects

Result: DONE_CANDIDATE. Base HEAD: `abad063ca964a4f7366eaf7c37fe31b15c093d7d`. Candidate only; no commit, push or deployment.

Adds only the eight owner-specified legacy mappings to the two released mappings in `proxy.ts`. All ten use GET/HEAD-only 301 responses to the fixed trusted HTTPS origin `https://vozdooh27.ru`, discard all queries and set `Referrer-Policy: no-referrer`. Each exact source accepts one optional final slash. The literal Proxy matcher list and slash-normalization exclusions cover the same ten sources, avoiding an initial 308 on these slash variants. No wildcard redirect is added. Other routes retain the existing slash-removal rule and catalog pagination code.

The supplied source/target verification and stock evidence are owner-provided; no live validation was performed in this task. No commerce, indexing, sitemap, YML, catalog data, 1C, price, stock or payment implementation is changed. Unsafe-method tests construct local request objects only; they never submit checkout or HTTP POST requests.

## Exact changed files

- `proxy.ts`: eight mappings, exact matchers, trusted canonical origin for all ten redirects.
- `next.config.ts`: eight additional exact slash-normalization exclusions.
- `tests/legacy-redirects.test.cjs`: all ten mappings, both slash forms and GET/HEAD; hostile host/query, exact matchers, unsafe methods, suffix/case negatives and destination loops.
- `tests/catalog-index-policy.test.cjs`: matcher assertion accommodates the expanded scope; existing pagination checks retained.
- `tests/legacy-slash-policy.test.cjs`: dependency-free check of the actual configured slash-rule expression, legacy exceptions, negative paths and commerce paths.
- `docs/legacy-redirects-310-eight-candidate.md`: this handoff. Earlier release evidence in `legacy-redirects-310.md` is historical, not verification of this candidate.

## Local verification (Windows, 2 December 2026)

- HEAD matched the requested base and the initial working tree was clean.
- `node --test tests/legacy-slash-policy.test.cjs`: passed, 1 test.
- `node --check` for the modified CommonJS tests: passed.
- `git diff --check`: passed.
- `npm.cmd run verify`: attempted; stopped at test preload with `MODULE_NOT_FOUND: typescript`. No application tests, typecheck, lint or build completed. Both `next` and `typescript` are unavailable locally; the required installed Next guide is consequently unavailable. No dependencies were installed and no network was used.

## Orchestrator QA remaining

Run full verify with available dependencies and inspect the installed Next guide. On an isolated runtime, verify both methods and slash variants for all ten sources return a single absolute 301 with dropped queries and no-referrer, and targets return 200. Check compiled matcher exactness, negative paths and existing commerce slash/method behavior without performing actual checkout/POST. Confirm catalog pagination and robots/canonical/sitemap/YML invariance with the same fixtures. No runtime or full-CI success is claimed here.
