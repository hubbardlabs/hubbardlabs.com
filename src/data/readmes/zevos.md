# `zevos`

**3-Tier Intent Routing & Escalation Runtime in Safe Rust (`#![forbid(unsafe_code)]`).**

`zevos` routes agent prompts across a calibrated 3-tier cascade — whole-word/symbolic routing (**Tier 0**), spherical `e-means` IVF-kNN semantic memory (**Tier 1**), and optional sub-1-bit / open-weight language model fallback (**Tier 2**) — with explicit out-of-scope (`OOS`) abstention, negation guardrails, and lossless state snapshot codecs.

## Architecture & Implementation Status

| Layer | Crate | Default Build (`cargo build`) | Optional Upstream Feature | What Runs at Runtime |
|---|---|---|---|---|
| **Tier 0 — Lexical & Safety Guardrails** | `zevos-kernel` | `DeterministicRouter` (whole-word/phrase matcher + negation veto) | `--features zev` (`ZevZeroTokenRouter` via [`zev-rs`](https://github.com/bhubbard/zev-rs)) | Zero neural compute (`~17–240 µs`). Multi-keyword hits resolve immediately; 1-keyword hits require Tier 1 agreement; negated routes (`"do not deploy"`) are vetoed across all tiers. |
| **Tier 1 — IVF-kNN Semantic Memory** | `zevos-memory` | `ClusterMemory<HashedEmbedder>` (1,024-d unigram+bigram hashing + [`e-means-rs`](https://github.com/bhubbard/e-means-rs) spherical IVF-kNN + `.zidx` binary persistence & online `learn`) | `--features bge` (`BAAI/bge-small-en-v1.5` on `candle`, pinned commit `5c38ec7`) or `--features mlx-embeddings` | Zero *LLM* tokens. `.zidx` binary indices reload in `~100 µs` without re-embedding, and `learn()` / `register_route_and_learn()` incorporate online feedback incrementally. |
| **Tier 2 — Cross-Encoder & Generative Fallback** | `zevos-kernel` | `StubSubBitFallback` (`0` tokens, labeled `T2(stub-pass)` in benchmarks) | `--features reranker` (`CrossEncoderFallback` batched `candle` `ms-marco-MiniLM-L-6-v2` + Tier 1 prior fusion, `0` LLM tokens) or `--features littlebit` (`LittleBitRouterFallback` via [`littlebit-rs`](https://github.com/bhubbard/littlebit-rs)) | Batched `[N, seq_len]` cross-attention scoring (`~8 ms` e2e `p50` on Metal) or single-prefill KV-cached LLM classification with `ChatML` sanitization and Tier 1 prior blending. |
| **State Codec** | `zevos-memory` | `DeflateCodec` (`flate2` zlib lossless compression, `~3.8x` in `~75 µs`) | `--features tufazip` (`TufazipCodec` online Transformer arithmetic coder via [`tufazip-rs`](https://github.com/bhubbard/tufazip-rs)) | Compresses and restores `SwarmSnapshot` state (blackboard, health, pending queue, and dead letters) losslessly via `SnapshotCodec`. |
| **Swarm Runtime & HTTP Daemon** | `zevos-swarm` / `zevos-cli` | Bounded multi-hop event loop (`SwarmCoordinator`), scoped OS worker pool, circuit breakers (`1 µs` fast-fail), loop guard, OOS dead-letter queue, 3 adapters (`Builtin`, `Subprocess`, `Http`), TOML/JSON `SwarmManifest`, and `zevos serve` HTTP/1.1 daemon | — | Scales `7.7x` across `8` worker threads (`4,209 steps/s` mixed workload) inside `~8–27 MiB` live OS RSS, with persistent warm `/route` and `/swarm/run` endpoints via `zevos serve`. |

## Build & Feature Matrix

All git dependencies in [`Cargo.toml`](Cargo.toml) are pinned to exact commit SHAs — no sibling checkout is required.

| Feature Flag | Enables | Platform Notes |
|---|---|---|
| *(default)* | `DeterministicRouter` + `HashedEmbedder` IVF-kNN + `StubSubBitFallback` + `DeflateCodec` | Pure Rust, compiles anywhere (Linux/macOS/Windows) with zero ML weights |
| `zev` | `ZevZeroTokenRouter` (`bhubbard/zev-rs`) | Portable pure Rust |
| `bge` | `BgeEmbedder` (`BAAI/bge-small-en-v1.5` on `candle`) | CPU everywhere; combine with `metal` on macOS |
| `reranker` | `CrossEncoderFallback` (`cross-encoder/ms-marco-MiniLM-L-6-v2` on `candle`) | Batched Tier 2 cross-encoder (`0` LLM tokens); combine with `metal` on macOS |
| `littlebit` | `LittleBitRouterFallback` (`bhubbard/littlebit-rs`, dense or sub-1-bit ITQ) | Requires `--tier2-model <hf-repo>` for trained accuracy |
| `tufazip` | `TufazipCodec` (`bhubbard/tufazip-rs` neural lossless `SnapshotCodec`) | Portable CPU (`CodecConfig::tiny(257)`) |
| `full` | `zev` + `bge` + `reranker` + `littlebit` + `tufazip` | Portable cross-platform full build |
| `metal` | Apple Metal GPU acceleration for `candle` (`bge` and `littlebit`) | macOS (Apple Silicon) + Xcode Metal Toolchain |
| `mlx-embeddings` | `MlxEmbedder` (`bhubbard/mlx-embeddings-rs`) | macOS (Apple Silicon) only |

## Quickstart & Verification

```bash
# Lint & test both default and full feature sets
cargo fmt --all -- --check
cargo clippy --workspace --all-targets -- -D warnings
cargo clippy --workspace --all-targets --features full -- -D warnings
cargo test --workspace --locked
cargo test --workspace --locked --features full

# Inspect active layers and measured heap footprint
cargo run -p zevos-cli --release -- info

# Route prompts (including OOS and negation safety checks)
cargo run -p zevos-cli --release -- run "deploy worker to cloudflare edge"
cargo run -p zevos-cli --release -- run "what is the weather"
cargo run -p zevos-cli --release -- run "please do not deploy the worker"

# Evaluate on the 20-item authored adversarial set (unique-item Wilson CIs)
cargo run -p zevos-cli --release -- bench

# Execute multi-hop micro-agent workflows with checkpoint hibernation & inspection
cargo run -p zevos-cli --release -- swarm run \
  "deploy worker to cloudflare edge" \
  "verify bluebook statute" \
  "what is the weather" \
  --max-tasks 2 --checkpoint swarm.zsnap
cargo run -p zevos-cli --release -- swarm inspect --checkpoint swarm.zsnap
cargo run -p zevos-cli --release -- swarm resume --checkpoint swarm.zsnap

# Build a disk-cached .zidx memory index (~100 µs reload) and teach new utterances online
cargo run -p zevos-cli --release -- memory build --output routes.zidx
cargo run -p zevos-cli --release -- memory learn --index routes.zidx \
  --route edge.deploy --text "push the edge bundle to workers"
cargo run -p zevos-cli --release -- memory query --index routes.zidx "push the edge bundle to workers"

# Run the persistent HTTP/1.1 daemon (warm routing at POST /route, execution at POST /swarm/run)
cargo run -p zevos-cli --release -- serve --bind 127.0.0.1:8787

# Benchmark concurrent worker scaling, supervision guards, codecs, and live OS RSS
cargo run -p zevos-cli --release -- bench-swarm
```

## Reproducible Benchmarks

Third-party datasets are downloaded on demand and ignored by Git; see [`datasets/README.md`](datasets/README.md) for sources and licenses.

```bash
# Fetch CLINC150 (CC BY 3.0) once
curl -sSL -o datasets/clinc150_raw.json \
  https://raw.githubusercontent.com/clinc/oos-eval/master/data/data_full.json

# 1. Default build (zero external weights, 1,024-d HashedEmbedder, all 4,500 test queries)
cargo run -p zevos-cli --release -- bench-clinc --limit 0
cargo run -p zevos-cli --release -- ablate-clinc --limit 4500 --oos-limit 1000

# 2. Full + Metal build (BAAI/bge-small-en-v1.5 + zev-rs + Qwen2.5-0.5B-Instruct)
cargo build -p zevos-cli --release --features "full,metal"
./target/release/zevos bench --bge --tier2-model Qwen/Qwen2.5-0.5B-Instruct
./target/release/zevos bench-clinc --limit 0 --bge --train-per-class 0
./target/release/zevos ablate-clinc --limit 4500 --oos-limit 1000 --bge \
  --tier2-model Qwen/Qwen2.5-0.5B-Instruct --tier2-limit 200
./target/release/zevos bench-jevbench --bge --tier2-model Qwen/Qwen2.5-0.5B-Instruct
```

### Verified Results (Apple Silicon Metal, Release Build)

#### 1. CLINC150 Full In-Domain Test Split (`15,000` train, `4,500` unseen test, `150` classes)

| Configuration | Accuracy (95% Wilson CI) | End-to-End `p50` | Index-Only `p50` | Tier Precision Breakdown |
|---|---|---|---|---|
| `baseline: hashed kNN (k=5)` *(default build)* | `77.1%` `[75.8–78.3]` | `14.3 ms` | `6.05 ms` | Exact brute-force scan |
| **`zevos T0+T1`** *(default build, stub T2)* | **`76.3%`** `[75.0–77.5]` | **`5.1 ms`** (`2.8x` faster) | **`2.27 ms`** | `T0: 330/343` (`96.2%`), `T1: 2,306/2,501` (`92.2%`), `T2(stub-pass): 798/1,656` |
| `baseline: bge kNN (k=5)` *(`--features full,metal`)* | `92.9%` `[92.1–93.6]` | `10.2 ms` | `3.99 ms` | Exact brute-force scan |
| **`zevos T0+T1`** *(`--features full,metal`, stub T2)* | **`92.9%`** `[92.1–93.6]` | `11.5 ms` | **`1.27 ms`** (`3.1x` faster) | `T0: 724/733` (`98.8%`), `T1: 2,676/2,718` (`98.5%`), `T2(stub-pass): 779/1,049` |

#### 2. CLINC150 Validation-Calibrated Out-of-Scope (`OOS`) & Ablations (`4,500` ID + `1,000` OOS test)

Thresholds (`abstain = 0.80`, `sem = 0.83`, `margin = 0.01` on `BGE`) are selected strictly on `val` (`600` ID + `100` OOS) with zero test leakage:

- **`T1-IVF-kNN` (`nprobe = 32, k = 5`, BGE):** `92.9%` ID accuracy (`==` exact brute-force kNN `92.9%`), `OOS AUROC = 0.9647`, `10-bin ECE = 0.021` (down from `0.061` on 1-centroid/class), `1.27 ms` index `p50` (`3.99 ms` brute-force).
- **End-to-End `EscalationKernel` + OOS Gate (`BGE`):** `84.5%` ID accuracy + `79.9%` OOS recall (`H = 82.2%`, `ECE = 0.053`, `7.39 ms` end-to-end `p50` including BGE embedding).
- **Tier 2 Cross-Encoder vs `0.5B` LLM:**
  - **`CrossEncoderFallback` (`--tier2-model reranker` / `cross-encoder/ms-marco-MiniLM-L-6-v2`):** Scores all shortlisted `(query, candidate + retrieved_example)` pairs in a single batched `[N, seq_len]` pass (`0` LLM tokens). Hits **`100.0%` `[83.9–100.0]`** on `datasets/adversarial_routes.jsonl` (`p50 = 7.2 ms`), and **lifts supervised 150-class `CLINC150`** (`500` ID + `200` OOS slice) from `89.0%` (`T0+T1`) to **`89.2%`** (`H = 81.5%`, `8.3 ms` e2e `p50`).
  - **`LittleBitRouterFallback` (`Qwen/Qwen2.5-0.5B-Instruct`):** Hits **`100.0%`** on cold-start routes (`datasets/adversarial_routes.jsonl`), while prior-score fusion (`0.60 * tier1 + 0.40 * llm`) prevents noisy `0.5B` flips against strong supervised Tier 1 neighbors.
- **`zevos bench-swarm` Concurrency & Memory (`128` mixed steps: `80` in-proc/handoffs + `24` CLI subprocesses + `24` HTTP `POST`s):**
  - Scales **`7.71x`** from `1` worker (`545.9 steps/s`, `234.5 ms`) to `8` workers (**`4,209.1 steps/s`**, `30.4 ms`) inside **`10.5–12.3 MiB` live OS RSS** (`100%` `8/8` loop/negation/OOS/circuit-breaker guard matrix; tripped circuit breakers reject probes in **`1 µs`**).

## License

MIT — see [`LICENSE`](LICENSE). Third-party dataset attributions are listed in [`datasets/README.md`](datasets/README.md).
