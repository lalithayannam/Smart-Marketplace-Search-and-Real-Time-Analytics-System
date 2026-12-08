# MarketLens — Smart Marketplace Search & Real-Time Analytics (CO1 + CO2)

This project extends the supplied CO1 MarketLens application with an integrated CO2 Advanced Data Structures lab. CO1 pages and starter catalogue remain in place; CO2 is available from the new **CO2 · Advanced structures** navigation item.

## Run the project
1. Extract the ZIP file.
2. Open the `smart-marketplace-search` folder.
3. Double-click `index.html`, or open it with VS Code Live Server.
4. Use Chrome or Edge. No Python, Node.js, backend, package installation, or API key is required.

## CO2 implementation (Sessions 7–12)
- **L7 — Range queries:** Fenwick tree point updates and inclusive range sums; lazy segment tree range-add/range-sum. Both are checked against a naive array.
- **L8 — Persistent snapshots:** path-copying persistent segment tree. Create versions from earlier roots and query historical versions without changing them.
- **L9 — Suffix array and LCP:** suffix ordering, Kasai-style LCP construction, and substring-position checks against direct scanning. The demo uses direct suffix sorting for clarity rather than DC3.
- **L10 — Suffix automaton:** states, transitions, suffix links and clones; substring membership is compared with `String.includes`.
- **L11 — Category tree:** heavy-light decomposition path-sum query with a Fenwick aggregate and a naive path oracle. A small forest validator checks cut/link operations and rejects cycle-forming links; it is not a full link-cut tree implementation.
- **L12 — Offline queries:** Mo's algorithm for range-distinct queries, with naive oracle and pointer-movement count; square-root block range sums are also shown.

## Important scope notes
The CO2 handout asks for guided implementation/traces and comparisons. This browser project includes working teaching implementations for the listed core operations. Some advanced topics are represented as guided validation rather than a production-grade implementation: DC3 is explained as an extension to the suffix-array lab, and dynamic-forest link/cut validation is not a complete link-cut tree. The suffix-array builder uses a straightforward suffix sort. These choices are labelled in the relevant outputs so complexity claims are not overstated.

## Reproducibility
Use the CO2 artifact checklist to track L07_T07 through L12_T12. The starter catalogue fixture remains shared with CO1. Experiments are local to the browser session; refresh resets in-memory updates and versions.
