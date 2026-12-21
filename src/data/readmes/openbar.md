# OpenBar (`openbar`)

[![Rust 2021](https://img.shields.io/badge/rust-2021_edition-000000?style=flat-square&logo=rust)](https://github.com/bhubbard/openbar)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue?style=flat-square)](./LICENSE)

**Free, open-source, self-hosted US attorney & state bar license verification engine in pure Rust — served from one memory-mapped `.pack` file.**

Inspired by [OpenGeocode](https://opengeocode.com/), `openbar` compiles ~2.1M active and historical US attorney bar records, admission dates, law firm affiliations, and public disciplinary flags into a single **~420 MB** `.pack` file (`~65 MB` for California). Verify bar numbers, audit legal advertising compliance (e.g., California SB 37), vet referral partners, or enrich legal directories offline in `<0.3 ms`.

---

## Why OpenBar?

- **One Binary, One File (`mmap`):** No scraping fragile state bar portals at runtime, no rate limits, and no external database. `openbar build` produces one portable `.pack` file.
- **Instant Referral & Co-Counsel Vetting:** Verify active standing and zero disciplinary actions across an entire referral network (`openbar batch partners.csv`) in milliseconds.
- **Legal Advertising Compliance (SB 37):** Automatically verify that every attorney or firm named on a landing page or advertisement holds an active, eligible license in the advertised jurisdiction.
- **Law Firm Entity Resolution:** Group individual bar records by normalized firm name, office address, and web domain to estimate firm headcount and geographic footprint.

---

## Disk & Memory Footprint

| Region Pack | Attorneys Indexed | Deduplicated Firms | Core `.pack` | + Disciplinary Summaries | Resident RAM (`mmap`) |
| :--- | ---: | ---: | ---: | ---: | ---: |
| **`us-california`** | ~295,000 | ~42,000 | **~65 MB** | **~140 MB** | `~25 MB` |
| **`us-new-york`** | ~340,000 | ~48,000 | **~75 MB** | **~160 MB** | `~30 MB` |
| **`us-all`** *(All 50 States + DC)* | ~2,100,000 | ~280,000 | **~420 MB** | **~1.1 GB** | `~80 MB` |

---

## Quickstart

```bash
# 1. Install the binary
cargo install --path crates/openbar-cli

# 2. Build a state or national Pack
openbar build --region us/california

# 3. Verify a bar number
openbar verify --state CA 182151

# 4. Serve the HTTP + MCP API
openbar serve us-california.pack --bind 127.0.0.1:8082 --mcp

# 5. Batch-verify a CSV of referral attorneys
openbar batch referral_network.csv
```

---

## Workspace Architecture

| Crate | Description |
| :--- | :--- |
| [`crates/openbar-pack`](./crates/openbar-pack) | Binary `.pack` file specification (`OBAR` magic), FST index layout, and `mmap` reader/writer. |
| [`crates/openbar-core`](./crates/openbar-core) | Bar license validation, standing status rules, firm entity clustering, and SB 37 compliance checks. |
| [`crates/openbar-cli`](./crates/openbar-cli) | `openbar` CLI binary (`build`, `verify`, `search`, `serve`, `batch`, `info`). |

---

## Roadmap & Engineering Checklist

See [**TODO.md**](./TODO.md) for the complete phase-by-phase implementation plan.

## License

MIT License — see [LICENSE](./LICENSE).
