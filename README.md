<div align="center">

<img src="src-tauri/icons/128x128@2x.png" alt="VNMSim" width="112" height="112" />

# VNMSim

**See how a Von Neumann machine really works.**<br />
Write a few instructions and watch the CPU, the memory and the buses run them, one step at a time.

[![Tests](https://github.com/c2r0b/vnmsim/actions/workflows/test.yml/badge.svg)](https://github.com/c2r0b/vnmsim/actions/workflows/test.yml)
[![Release](https://github.com/c2r0b/vnmsim/actions/workflows/tauri.yml/badge.svg?branch=release)](https://github.com/c2r0b/vnmsim/actions/workflows/tauri.yml)
[![Latest release](https://img.shields.io/github/v/release/c2r0b/vnmsim?color=F9C55B&label=release)](https://github.com/c2r0b/vnmsim/releases/latest)
[![License: MIT](https://img.shields.io/badge/license-MIT-17150F)](LICENSE)
<br />
[![Next.js](https://img.shields.io/badge/Next.js-14-000000?logo=nextdotjs&logoColor=white)](package.json)
[![Rust](https://img.shields.io/badge/Rust-WebAssembly-DEA584?logo=rust&logoColor=white)](src-tauri/shared)
[![Tauri](https://img.shields.io/badge/Tauri-2-24C8DB?logo=tauri&logoColor=white)](src-tauri)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](tsconfig.json)
<br />
[![macOS](https://img.shields.io/badge/macOS-signed_·_notarized-17150F?logo=apple&logoColor=white)](https://github.com/c2r0b/vnmsim/releases/latest)
[![Windows](https://img.shields.io/badge/Windows-10_·_11-0078D4)](https://github.com/c2r0b/vnmsim/releases/latest)
[![Linux](https://img.shields.io/badge/Linux-AppImage_·_deb_·_rpm-FCC624?logo=linux&logoColor=black)](https://github.com/c2r0b/vnmsim/releases/latest)
[![No tracking](https://img.shields.io/badge/tracking-none-F9C55B)](PRIVACY.md)

[**Open the web app**](https://app.vnmsim.c2r0b.ovh) · [Website](https://vnmsim.c2r0b.ovh) · [Download](https://github.com/c2r0b/vnmsim/releases/latest) · [The instruction set](#the-instruction-set) · [Build it](#build-it) · [Translate](#translations)

<br />

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="site/images/app-dark.webp" />
  <img src="site/images/app-light.webp" alt="VNMSim running a program that adds two numbers: the code, the memory variables, the ALU, the accumulator and the buses." width="860" />
</picture>

</div>

---

The Von Neumann machine is easy to describe and hard to picture. **VNMSim shows every fetch, every register and every trip over the bus as it happens**, so a student can see why `LOD X`, `ADD Y`, `STO Z` ends with the answer in memory.

It is made for **students who are learning** and **teachers who are explaining**. It is free, open source, and needs no account.

<table>
<tr>
<td width="33%" valign="top">

### ✍️ Write
Ten simple instructions and your own variables. The editor flags mistakes as you type, and `// comments` work like you expect.

</td>
<td width="33%" valign="top">

### ▶️ Run
Run it all at once, or go one step at a time. The program counter, the instruction register, the ALU and the accumulator update as the data moves.

</td>
<td width="33%" valign="top">

### 📚 Learn
Start from a ready-made sample, count how many times each instruction ran, and save your work as a file to open again later.

</td>
</tr>
</table>

## Use it

| | |
|---|---|
| 🌐 **Web** | [app.vnmsim.c2r0b.ovh](https://app.vnmsim.c2r0b.ovh): any modern browser, nothing to install. |
| 🍎 **macOS** | Apple silicon and Intel in one signed and notarized `.dmg`, from the [latest release](https://github.com/c2r0b/vnmsim/releases/latest). |
| 🪟 **Windows** | Installer or `.msi`, from the [latest release](https://github.com/c2r0b/vnmsim/releases/latest). |
| 🐧 **Linux** | AppImage, `.deb` or `.rpm`, from the [latest release](https://github.com/c2r0b/vnmsim/releases/latest). |

The desktop apps work offline, and open your saved `.vnsp` files with a double click.

## The instruction set

Ten instructions, small enough to learn in a few minutes and enough for loops, conditions and even division by repeated subtraction.

| | | | |
|---|---|---|---|
| `LOD var` · `LOD #num` | load into the accumulator | `STO var` | store into a variable |
| `ADD var` · `ADD #num` | add to the accumulator | `SUB var` · `SUB #num` | subtract from it |
| `MUL var` · `MUL #num` | multiply it | `DIV var` · `DIV #num` | divide it |
| `JMZ cell` | jump if it is zero | `JMP cell` | jump to a cell |
| `NOP` | do nothing | `HLT` | stop the machine |

A program that adds two numbers:

```
// X + Y = Z
LOD X
ADD Y
STO Z
HLT
```

Samples: addition, subtraction, multiplication, division, power, square root, modulo, greater than, is even, is negative, and a "basics" program that picks the operation for you. Open **Help** in the app for the full guide.

## What's inside

- **Step by step or full speed**, with a speed slider and an instant mode.
- **Live memory**: the cells and your variables change as the program writes to them.
- **CPU and buses**: the ALU, the registers and the address and data buses, animated as they work.
- **Statistics**: how many times each instruction ran, to compare two ways of solving the same problem.
- **Save and share**: files keep the full machine state. Drag one in to continue where you stopped.
- **Light and dark themes**, and a **translated interface**.
- **Private by design**: no analytics, no accounts, and your programs stay on your computer. See [PRIVACY.md](PRIVACY.md).

## How it's built

```
        ┌──────────────────────────────┐
        │  Next.js + React + Redux     │   the interface: editor, memory, CPU
        │  Fluent UI · CodeMirror      │
        └──────────────┬───────────────┘
                       │ WebAssembly
        ┌──────────────▼───────────────┐
        │  Rust: src-tauri/shared      │   the parser and the machine itself
        └──────────────┬───────────────┘
                       │
        ┌──────────────▼───────────────┐
        │  Tauri 2                     │   the desktop apps: macOS, Windows, Linux
        └──────────────────────────────┘
```

The parser and the machine are written in Rust and compiled to WebAssembly, so the web app and the desktop apps run exactly the same code. The interface uses [Fluent UI](https://react.fluentui.dev) by Microsoft, and the code editor is [CodeMirror](https://codemirror.net).

| Folder | What's there |
|---|---|
| `src/` | The interface, the store and the editor |
| `src-tauri/shared/` | The Rust parser and machine, built to WebAssembly |
| `src-tauri/` | The Tauri desktop shell |
| `site/` | The landing page at [vnmsim.c2r0b.ovh](https://vnmsim.c2r0b.ovh), plain static files |
| `scripts/` | The macOS signing and notarization script |

## Build it

You need Node 20+, [pnpm](https://pnpm.io), [Rust](https://rustup.rs) with the `wasm32-unknown-unknown` target, and [wasm-pack](https://rustwasm.github.io/wasm-pack/).

```sh
pnpm install
pnpm dev          # builds the WebAssembly and starts the app at localhost:3000
pnpm test         # builds the WebAssembly for web and node, then runs the tests
pnpm tauri dev    # the desktop app
```

A pre-push hook runs the tests, and the same checks run on GitHub.

### Releasing

Windows and Linux builds come from GitHub Actions when `release` is pushed ([`tauri.yml`](.github/workflows/tauri.yml)).
The macOS build is signed with a Developer ID and notarized on the maintainer's Mac, so no certificate ever lives on GitHub:

```sh
cp scripts/release.env.example scripts/release.env   # once, then fill it in
scripts/release-mac.sh --publish                      # build, sign, notarize, attach to the release
```

The website is in `site/` (see [`site/README.md`](site/README.md)).

## Translations

VNMSim speaks more than one language, thanks to the community on Transifex.
Want your own? Translate it [here](https://www.transifex.com/lorenzo-ganni/vnmsim/).

## Contributing

Bugs and ideas are welcome in the [issues](https://github.com/c2r0b/vnmsim/issues). For a security problem, see [SECURITY.md](SECURITY.md).

## Other versions

### Zanichelli version

In 2015 a different simulator of the Von Neumann machine, inspired by this one, was developed for Zanichelli Editore S.p.A. as an extension of the work of Giorgio Meini and Fiorenzo Formichi: "Tecnologie e progettazione di sistemi informatici e di telecomunicazioni".
If you were looking for that simulator (available only in Italian), you can download it [here](http://goo.gl/hSwG4m).

## License

MIT, made by [Lorenzo Ganni](https://github.com/c2r0b). See [`LICENSE`](LICENSE).
