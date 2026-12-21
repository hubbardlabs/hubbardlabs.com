# matchgpt-rs

Pure-Rust port of [wbsg-uni-mannheim/MatchGPT](https://github.com/wbsg-uni-mannheim/MatchGPT) — structured LLM prompt templates, entity-pair serialization, decision parsing, and F1 benchmark evaluation for duplicate detection and conflict checks.

Zero Python runtime required.

## Workspace Crates

| Crate | Purpose |
| :--- | :--- |
| `matchgpt-core` | `EntityRecord` / `EntityPair`, `PromptConfig` (`General` vs `Domain`, `Simple` vs `Complex`, `ForceYesNo` vs `FreeForm`, few-shot rules), `PairMatcher`, `parse_match_decision`, and `evaluate_predictions` |
| `matchgpt-cli` | `matchgpt` CLI (`demo`) |

## Quickstart

```bash
cargo test --workspace
cargo run -p matchgpt-cli -- demo
```
