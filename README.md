# 3D PrintHaus — Binary STL Mesh Writer & Modular Organizer Specs

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

Zero-dependency TypeScript binary `.STL` serializer, signed-volume estimator, and machine-readable dimensional tolerances for the four major open-source 3D-printed workshop organizer ecosystems:

- **Gridfinity** (42.0 mm pitch, 7.0 mm height unit, 41.5 mm nominal bin clearance, 6×2 mm magnet sockets)
- **IKEA Skadis** (40.0 mm horizontal pitch, 20.0 mm staggered vertical rows, 5×15 mm peg slots)
- **Multiboard** (25.0 mm Multi-Unit pitch, 21.4 mm across-flats octagonal Multiholes)
- **Honeycomb Storage Wall / HSW** (20.0 mm across-flats hex cells, 23.6 mm cell pitch, 40.88 mm staggered pair pitch)

Extracted from the browser-side parametric geometry stack powering **[3D PrintHaus](https://3dprinthaus.com)** — a free, zero-signup suite of 50+ browser-native `.STL` generators.

## What's Included

1. [`src/binary-stl-writer.ts`](src/binary-stl-writer.ts) — Lightweight, dependency-free `BinaryStlMesh` class that generates watertight little-endian binary `.STL` buffers directly in Node.js or the browser, computes signed tetrahedral volume (`cm³`) and PLA mass estimates, and strips the forbidden `"solid"` prefix from 80-byte binary STL headers so slicers (Bambu Studio, OrcaSlicer, PrusaSlicer, Cura) never misclassify binary meshes as ASCII.
2. [`specs/modular-organizer-tolerances.json`](specs/modular-organizer-tolerances.json) — Verified nominal dimensions, FDM 0.4 mm nozzle clearance tiers (`0.15 mm` press fit, `0.25 mm` snug slide, `0.40 mm` drop-in), build-plate presets, and filament densities.

## Example Usage

```ts
import { BinaryStlMesh } from "./src/binary-stl-writer";

const mesh = new BinaryStlMesh();
// 1x1 Gridfinity nominal footprint (41.5mm x 41.5mm x 21mm)
mesh.addBox(0, 0, 0, 41.5, 41.5, 21.0);

console.log(mesh.getStats());
const stlBytes: Uint8Array = mesh.toBinarySTL("Gridfinity 1x1 Block");
```

## Live Browser-Native Parametric Generators

All tolerances in this repository are tested live in browser-based parametric `.STL` studios at **[3dprinthaus.com](https://3dprinthaus.com)** (instant client-side export, royalty-free physical print license):

- [Gridfinity Bin Generator](https://3dprinthaus.com/gridfinity-bin-generator.html) & [Baseplate Generator](https://3dprinthaus.com/gridfinity-baseplate-generator.html)
- [IKEA Skadis Holder](https://3dprinthaus.com/skadis-holder-generator.html), [Hook](https://3dprinthaus.com/skadis-hook-generator.html), [Cup](https://3dprinthaus.com/skadis-cup-generator.html) & [Rack Generators](https://3dprinthaus.com/skadis-rack-generator.html)
- [Multiboard Tile](https://3dprinthaus.com/multiboard-tile-generator.html) & [Holder Generators](https://3dprinthaus.com/multiboard-holder-generator.html)
- [Honeycomb Storage Wall (HSW) Generators](https://3dprinthaus.com/hsw-holder-generator.html)
- [Snap-Fit Electronics Box Generator](https://3dprinthaus.com/snap-fit-box-generator.html) & [Cable Channel Generator](https://3dprinthaus.com/cable-channel-generator.html)

## Open Engineering Benchmarks

- [Wall Organizer Comparison: Skadis vs. HSW vs. Multiboard](https://3dprinthaus.com/wall-organizer-comparison-guide.html)
- [FDM Tolerance & Clearance Benchmark (0.4 mm Nozzle)](https://3dprinthaus.com/tolerance-clearance-benchmark-guide.html)
- [Infill Pattern vs. Wall Loops Strength Benchmark](https://3dprinthaus.com/infill-wall-strength-benchmark-guide.html)
- [3D Print Filament Cost per Gram & Waste Benchmark](https://3dprinthaus.com/3d-print-filament-cost-per-gram-waste-benchmark-guide.html)

## License

MIT
