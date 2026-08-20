# COLDCARD seed path

A static reading of how a COLDCARD seed is made on firmware **5.6.1** (Mk4/Mk5) and **1.5.1Q** (Q): RNG, secure elements, required human entropy, and the nine source files COLDCARD published. Origin of this reading — including [Juan Galt’s original ask](https://x.com/JuanSGalt/status/2090467330459332934) and [COLDCARD’s implementation post](https://x.com/COLDCARDwallet/status/2090482288765157596) — is on [about.html](about.html).

This is **not** Libre Census / libre-index. It is not Coinkite’s product docs. Pinned commits, not `main`.

- Firmware: [`Coldcard/firmware@e33ef922`](https://github.com/Coldcard/firmware/tree/e33ef9228b023a1df43eb4b41bff768234b08e65)
- libngu: [`switck/libngu@4d9af842`](https://github.com/switck/libngu/tree/4d9af8424ac9183cb3cbb546978c4d05190231e9)
- Advisory: [Coinkite 5.6.1 / 1.5.1Q](https://blog.coinkite.com/coldcard-security-update-5.6.1-1.5.1q/)

## Preview locally

```bash
python3 -m http.server 4174
```

Open <http://127.0.0.1:4174/>.

```bash
deno test --allow-read js/*.test.mjs
```

## GitHub Pages (free)

Pure static HTML/CSS/JS. Relative URLs. `.nojekyll` so GitHub does not run Jekyll.

After this directory is a **new** GitHub repo named `coldcard-rng-review` (never `libre-index`):

1. Settings → Pages → Source: **GitHub Actions**
2. The included workflow publishes `main`
3. The site will be `https://<user>.github.io/coldcard-rng-review/`

Do not enable Pages on `realjuangalt/libre-index` for this page.
