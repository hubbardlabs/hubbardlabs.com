# OpenCite (`opencite`)

[![Rust 2021](https://img.shields.io/badge/rust-2021_edition-000000?style=flat-square&logo=rust)](https://github.com/bhubbard/opencite)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue?style=flat-square)](./LICENSE)

**Free, open-source, self-hosted legal citation verifier, Bluebook parser, and case law citation graph in pure Rust — served from one memory-mapped `.pack` file.**

Inspired by [OpenGeocode](https://opengeocode.com/), `opencite` eliminates external database clusters (PostgreSQL, Elasticsearch, Neo4j) and per-lookup commercial legal API fees. Build a single `.pack` file from open case law (Harvard Caselaw Access Project + Free Law Project / CourtListener), memory-map it via the OS page cache, and verify citations, catch LLM-hallucinated cases, or traverse the citation network in `<0.5 ms`.

---

## Why OpenCite?

- **One Binary, One File (`mmap`):** `opencite build` compiles 8.5M+ US federal and state opinions and 85M+ directed citation edges into a single, read-only `.pack` file. Updating case law is an atomic file swap.
- **Instant AI Hallucination Firewall:** Verify every case citation in a brief or LLM response in sub-millisecond time without sending privileged legal drafts to a third-party API.
- **Open Shepard's / Citation Graph:** Traverse citing and cited cases in microsecond latency using a zero-copy Compressed Sparse Row (CSR) graph with treatment flags (`Cited`, `Followed`, `Distinguished`, `Questioned`, `Overruled`).
- **Built-in HTTP + MCP Server:** Expose `/verify`, `/parse`, `/graph`, and `/autocomplete` over stateless HTTP or as a local **Model Context Protocol (MCP)** server for AI legal agents.

---

## Disk & Memory Footprint

| Region Pack | Opinions | Citation Edges | Core `.pack` (Index + Graph + Headnotes) | Full-Text `.pack` (+ Opinion Bodies) | Resident RAM (`mmap`) |
| :--- | ---: | ---: | ---: | ---: | ---: |
| **`us-california`** | ~620k | ~7.4M | **~180 MB** | **~2.4 GB** | `~60 MB` |
| **`us-federal`** | ~2.1M | ~28M | **~540 MB** | **~9.2 GB** | `~90 MB` |
| **`us-all`** *(Planet/National)* | ~8.5M | ~85M | **~1.8 GB** | **~28 – 35 GB** | `~150 MB` |

---

## Quickstart

```bash
# 1. Install the binary
cargo install --path crates/opencite-cli

# 2. Build a regional or national Pack
opencite build --region us/california

# 3. Verify and normalize a citation
opencite verify "54 Cal. 4th 903"

# 4. Serve the HTTP + MCP API
opencite serve us-california.pack --bind 127.0.0.1:8080 --mcp

# 5. Audit a CSV/JSONL batch of citations
opencite batch brief_citations.csv
```

---

## Workspace Architecture

| Crate | Description |
| :--- | :--- |
| [`crates/opencite-pack`](./crates/opencite-pack) | Binary `.pack` file specification (`OCIT` magic), 64-byte aligned section directory, and `mmap` reader/writer. |
| [`crates/opencite-core`](./crates/opencite-core) | Bluebook reporter parser, citation normalizer, FST lookup, CSR citation graph traversal, and hallucination verifier. |
| [`crates/opencite-cli`](./crates/opencite-cli) | `opencite` CLI binary (`build`, `verify`, `graph`, `serve`, `batch`, `info`). |

---

## Roadmap & Engineering Checklist

See [**TODO.md**](./TODO.md) for the complete phase-by-phase implementation plan.

## License

MIT License — see [LICENSE](./LICENSE).
