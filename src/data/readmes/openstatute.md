# OpenStatute (`openstatute`)

[![Rust 2021](https://img.shields.io/badge/rust-2021_edition-000000?style=flat-square&logo=rust)](https://github.com/bhubbard/openstatute)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue?style=flat-square)](./LICENSE)

**Free, open-source, self-hosted US Code, eCFR, and 50-state statutory lookup engine in pure Rust — served from one memory-mapped `.pack` file.**

Inspired by [OpenGeocode](https://opengeocode.com/), `openstatute` compiles the entire United States Code (54 Titles), Electronic Code of Federal Regulations (eCFR), and all 50 State Statutory Codes into a compact, read-only `.pack` file (`~75 MB` for the full US Code; `~140 MB` for all 29 California Codes; `~1.6 GB` for all 50 States + US Code). Retrieve verbatim statutory text, effective dates, and cross-references in `<0.3 ms` over HTTP or **Model Context Protocol (MCP)**.

---

## Why OpenStatute?

- **Zero Hallucinated Statutes for AI Agents:** Connect `openstatute serve --mcp` to Claude, Cursor, or Antigravity so legal drafting and compliance agents (`calljacob-content`, SB 37 auditors, demand letter generators) pull exact, current statutory subsections (`Cal. Bus. & Prof. Code § 6157`, `Cal. Veh. Code § 21453(a)`, `42 U.S.C. § 1983`) in sub-millisecond time.
- **One Binary, One File (`mmap`):** No Postgres, no vector database cluster, no commercial legal API subscription.
- **Hierarchical Tree + Cross-Reference Graph:** Navigate parent Title/Division/Chapter/Article headers and jump directly to cross-referenced statutory sections.

---

## Disk & Memory Footprint

| Region Pack | Codes / Titles | Statutory Sections | Core `.pack` (FST + BM25 + Verbatim Text) | + eCFR / Historical Diffs | Resident RAM (`mmap`) |
| :--- | ---: | ---: | ---: | ---: | ---: |
| **`us-federal`** *(US Code)* | 54 Titles | ~65,000 | **~75 MB** | **~1.8 GB** *(+ 50 eCFR Titles)* | `~30 MB` |
| **`us-california`** *(29 Codes)* | 29 Codes | ~168,000 | **~140 MB** | **~290 MB** | `~45 MB` |
| **`us-all`** *(US Code + 50 States)* | ~950 Codes | ~4,500,000 | **~1.6 GB** | **~4.2 GB** | `~100 MB` |

---

## Quickstart

```bash
# 1. Install the binary
cargo install --path crates/openstatute-cli

# 2. Build a Pack
openstatute build --region us/california

# 3. Parse & retrieve a statute section
openstatute get "Cal. Veh. Code § 21453(a)"

# 4. Serve the HTTP + MCP API
openstatute serve us-california.pack --bind 127.0.0.1:8084 --mcp

# 5. Enrich or audit a CSV of statutory citations
openstatute batch cited_statutes.csv
```

---

## Workspace Architecture

| Crate | Description |
| :--- | :--- |
| [`crates/openstatute-pack`](./crates/openstatute-pack) | Binary `.pack` file specification (`OSTA` magic), FST/BM25 section directory, and `mmap` reader/writer. |
| [`crates/openstatute-core`](./crates/openstatute-core) | Federal and state statutory citation parser, hierarchical code tree model, and cross-reference resolver. |
| [`crates/openstatute-cli`](./crates/openstatute-cli) | `openstatute` CLI binary (`build`, `get`, `search`, `serve`, `batch`, `info`). |

---

## Roadmap & Engineering Checklist

See [**TODO.md**](./TODO.md) for the complete phase-by-phase implementation plan.

## License

MIT License — see [LICENSE](./LICENSE).
