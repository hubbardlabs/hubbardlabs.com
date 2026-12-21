# shading-library-rs

Pure-Rust port of [Laika Studios' Production Shading Library](https://github.com/LaikaStudios/shading-library) (`prman_23`).

## Modules

- `constants` & `math`: Shading constants (`ikaConstants.h`), `bump_compensation`, `create_orthonormal_basis` (Duff et al. 2017), RGB/HSL transforms, and named coordinate spaces.
- `displacement`: 5-slot float and vector displacement evaluation (`v2_Displacement.h`), displacement-only material layering (`v2_Displacement.osl`), and `apply_set_p` (`ris/displace/SetP.cpp`).
- `material`: Full `v2_PxrSurface` Porter-Duff pre-multiplied material layering (`v2_PxrSurface.h`, `v2_PxrSurface.osl`) with enable-flag propagation.
- `modify`: Specular and diffuse color, exposure, gain, and roughness modifiers (`v2_PxrSurfaceModify.osl`).
- `adapter`: Adapts composited `MaterialLayer` state to `PxrSurface` BxDF lobes and `SetP` displaced positions (`v2_PxrSurfaceAdapter.h`, `v2_PxrSurfaceAdapter.osl`).
- `annotate`: Pure-Rust text annotation display filter (`ris/displayfilter/Annotate.cpp`) backed by `ab_glyph`.
- `katana`: Shading node menu filtering, highlight classification, and category color mapping (`katana/UIPlugins/ShadingNodeMenu.py`).

See [`PORTING.md`](PORTING.md) for the complete API mapping, deliberate differences, and preserved quirks.

## License

Dual-licensed under Apache-2.0 (`LICENSE-APACHE`) or MIT (`LICENSE-MIT`), matching the upstream Laika, LLC repository.
