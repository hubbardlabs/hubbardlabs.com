# thunderkittens-rs

Pure-Rust port of [HazyResearch/ThunderKittens](https://github.com/HazyResearch/ThunderKittens) — `16x16` tile primitives (`RegisterTile`, `SharedTile`, `GlobalLayout`, `RegisterVec`), warp MMA/reduction ops, tiled FlashAttention-2, and WGSL/CUDA kernel codegen.

Zero Python or CUDA runtime required.

## Workspace Crates

| Crate | Purpose |
| :--- | :--- |
| `kittens-core` | Tile primitives (`RegisterTile`, `SharedTile`, `GlobalLayout`), `mma_ab` / `mma_abt` / `row_max` / `row_sum`, tiled `flash_attn_forward`, and WGSL/CUDA codegen |
| `kittens-cli` | `thunderkittens` CLI (`flash-attn`, `emit`) |

## Quickstart

```bash
cargo test --workspace
cargo run -p kittens-cli -- flash-attn --seq-len 64 --head-dim 32
cargo run -p kittens-cli -- emit --target wgsl
```
