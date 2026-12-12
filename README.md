# SectorCheck

An interactive consistency test for a d-wave pair correlation on a finite Hubbard lattice. Choose a positive correlation and a hypothetical excess energy. The chart shows whether those two numbers can satisfy a necessary bound under the specified model.

[Open the live notebook](https://lyjlcbhtq.github.io/sectorcheck/) · [See the solver and derivation](https://github.com/lyjlcbhtq/osc-hubbard-parity-calibration/tree/396038f12cc8620cdfb604286bf34edbafb6ac70)

![Energy consistency diagram for a periodic six by six Hubbard lattice](sectorcheck-cover.png)

## Try it

1. Leave the published value at 0.00283. A trial excess energy of 0.100 t falls below the certified minimum of 0.18147 t.
2. Move the energy to 0.200 t. It now passes this necessary energy check. This conclusion alone cannot establish that a state with both values exists.
3. Choose **Rounding floor** to try 0.002825, the lower edge under nearest five-place rounding. The bound becomes 0.18115 t. Statistical error would require separate data.
4. Read the sector audit to compare finite electron counts. The four-electron row reports only the energy calculated for this release.

## Reproduce

Run `python -m http.server 8000` in this directory and open `http://localhost:8000`. The web notebook uses static HTML, CSS, JavaScript and the included JSON. It has no external runtime dependencies. Run `node --test test.mjs` to check all 361,361 slider combinations against the exact rational coefficient. Near a boundary, extra decimal places keep a positive shortfall visible. For example, at P = 0.002885 and a trial of 0.185 t, the displayed minimum is 0.18500051 t. The cover figure can be rebuilt with Python and Pillow using `python make_figure.py`.

To reproduce the underlying calculation, download the pinned [16.9 KB offline solver archive](https://raw.githubusercontent.com/lyjlcbhtq/osc-hubbard-parity-calibration/396038f12cc8620cdfb604286bf34edbafb6ac70/osc-method-calibration.zip). It requires Python, NumPy, SciPy and threadpoolctl. Run `python -B reproduce.py` after extraction. ZIP SHA-256 is `d02a44eb5cefc963427121e3f5d3029338515a5e1fa1e72a5b4601bf163ade98`. The chart evaluates the archived coefficients without rerunning diagonalization in the browser.

## Scientific scope and attribution

All comparisons use a 6 × 6 periodic lattice with nearest-neighbor hopping, U/t = 8, R = (3,3) and the published site-averaged normalization. The inequalities apply to the one-up, one-down sector. The three-electron figures use a separate eigensystem. No experiment, critical temperature or bulk phase transition is inferred.

The material row and normalization come from [FINAL-Bench OSC](https://huggingface.co/datasets/FINAL-Bench/OSC-Superconductor). The underlying December 11 calibration used rational arithmetic, a numerical 1,296-state site-basis check, and an independent momentum-space implementation. Prior contributors established the two-electron ground-state zero and published reference energies. Their work is credited in the [source history](https://github.com/lyjlcbhtq/osc-hubbard-parity-calibration/blob/396038f12cc8620cdfb604286bf34edbafb6ac70/SOURCES.md). The original benchmark data retain their CC BY-NC 4.0 terms.

Both the calibration and this separate interactive notebook were developed on December 11, 2026. OpenAI Codex performed the calculations, implemented and tested the software, and produced the illustration and documentation for the submitting account. The solver was first released as an independent method package for consideration by the Open Superconductor Challenge. This project claims neither registration there nor an organizer-verified score.
