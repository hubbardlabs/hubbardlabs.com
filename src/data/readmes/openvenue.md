# OpenVenue (`openvenue`)

[![Rust 2021](https://img.shields.io/badge/rust-2021_edition-000000?style=flat-square&logo=rust)](https://github.com/bhubbard/openvenue)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue?style=flat-square)](./LICENSE)

**Free, open-source, self-hosted legal venue, courthouse division, and Statute of Limitations (SOL) engine in pure Rust — served from one memory-mapped `.pack` file.**

Standard geocoders map an address to `(lat, lon)`. Legal intake pipelines and litigators need to map an **incident location, ZIP code, or coordinate** to the **exact State Superior/Circuit Court filing courthouse, Federal Judicial District & Division, jury pool demographics, and statutory filing deadlines** — offline, in `<0.2 ms`, with zero client PII leaving your network.

---

## Why OpenVenue?

- **One Binary, One File (`mmap`):** `openvenue build` compiles US Census TIGER/Line county boundaries, 94 Federal Judicial Districts + Divisions, State Trial Court branch polygons/ZIP tables (e.g., LASC Central – Stanley Mosk vs. Van Nuys vs. Chatsworth), and 50-state Statute of Limitations matrices into one `.pack` file (`~320 MB` for the entire US, `~45 MB` for California).
- **Sub-Millisecond Point-in-Polygon & ZIP Routing:** Flat packed R-tree + H3 cell index resolves `(lat, lon)` or ZIP to exact state and federal filing venues in microseconds.
- **Statute of Limitations & Government Tort Claim Calculator:** Computes exact filing deadlines, tolling rules (minors, discovery rule), court holiday roll-forwards, and 6-month Government Tort Claim administrative notice traps (`Cal. Gov. Code § 911.2`).
- **Batch Intake Enrichment:** Enrich 100,000 personal injury or litigation leads (`CSV` in -> `CSV` out with courthouse, division, distance, and SOL expiration date) in seconds.

---

## Disk & Memory Footprint

| Region Pack | Courthouses & Divisions | Boundary Polygons | Core `.pack` (Polygons + Courts + SOL) | With Street Geocoder | Resident RAM (`mmap`) |
| :--- | ---: | ---: | ---: | ---: | ---: |
| **`us-california`** | ~450 | ~58 counties + branch districts | **~45 MB** | **~1.9 GB** | `~35 MB` |
| **`us-all`** *(All 50 States + Federal)* | ~10,400 | ~3,243 counties + 94 Fed districts | **~320 MB** | **~11.0 GB** | `~60 MB` |

---

## Quickstart

```bash
# 1. Install the binary
cargo install --path crates/openvenue-cli

# 2. Build a Pack
openvenue build --region us/california

# 3. Resolve venue for coordinates
openvenue venue --lat 34.0549 --lon -118.2426

# 4. Check Statute of Limitations & Government Claim rules
openvenue deadline --state CA

# 5. Serve the HTTP + MCP API
openvenue serve us-california.pack --bind 127.0.0.1:8081 --mcp
```

---

## Workspace Architecture

| Crate | Description |
| :--- | :--- |
| [`crates/openvenue-pack`](./crates/openvenue-pack) | Binary `.pack` file specification (`OVEN` magic), spatial R-tree section table, and `mmap` loader. |
| [`crates/openvenue-core`](./crates/openvenue-core) | Point-in-polygon venue resolver, courthouse assignment engine, and Statute of Limitations / court holiday calculator. |
| [`crates/openvenue-cli`](./crates/openvenue-cli) | `openvenue` CLI binary (`build`, `venue`, `deadline`, `serve`, `batch`, `info`). |

---

## Roadmap & Engineering Checklist

See [**TODO.md**](./TODO.md) for the complete phase-by-phase implementation plan.

## License

MIT License — see [LICENSE](./LICENSE).
