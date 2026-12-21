# storm-rs

Pure-Rust port of [stanford-oval/storm](https://github.com/stanford-oval/storm) — multi-agent knowledge curation, simulated multi-perspective interviews, hierarchical outline generation, and cited Markdown report synthesis.

Zero Python runtime required.

## Workspace Crates

| Crate | Purpose |
| :--- | :--- |
| `storm-core` | `discover_personas`, `run_interview`, `InformationTable` citation deduplication, `generate_outline`, `generate_and_polish_article`, and `StormRunner` |
| `storm-cli` | `storm` CLI (`demo`) |

## Quickstart

```bash
cargo test --workspace
cargo run -p storm-cli -- demo --topic "2-Bit LLM Quantization"
```
