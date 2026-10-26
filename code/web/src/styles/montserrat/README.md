# Montserrat (self-hosted)

Self-hosted font files for `next/font/local`, used by `../fonts.ts`.

Previously the font was loaded via `next/font/google`, which fetches from
`fonts.gstatic.com` **at build time** — a production `next build` fails in an
offline / egress-restricted CI or image build. Self-hosting removes that network
dependency.

## Files

- `Montserrat-variable-latin.woff2` — normal, variable weight 100–900
- `Montserrat-variable-latin-italic.woff2` — italic, variable weight 100–900
- `OFL.txt` — license (see below)

Both are subset to the `latin` + `latin-ext` Unicode ranges, which cover the
app's locales (de/en/pl, incl. Polish diacritics). This matches what
`next/font/google` previously served — it subset to the same ranges.

## License

Montserrat by The Montserrat Project Authors
(https://github.com/JulietaUla/Montserrat), licensed under the
SIL Open Font License 1.1 — see `OFL.txt`. The name "Montserrat" is kept as the
prior `next/font/google` setup (and Google Fonts itself) did; subsetting for web
delivery is a format conversion, not a redesign.

## Regenerating

Source: the variable TTFs from Google's `google/fonts` repo
(`ofl/montserrat/Montserrat[wght].ttf` and `Montserrat-Italic[wght].ttf`) plus
its `OFL.txt`.

Subset to latin + latin-ext and convert to woff2 with `fonttools` (needs the
`brotli` extra). The two-step save — subset to a TTF, reload, then save as woff2 —
is deliberate: saving woff2 straight out of the subsetter skips the glyf
transform and produces a ~2× larger file.

```python
from fontTools.ttLib import TTFont
from fontTools.subset import Subsetter, Options

# latin + latin-ext, verbatim from the next/font-google generated @font-face
# (its `U+??` == the U+0000-00FF basic latin block).
UNI = ("0000-00FF 0131 0152-0153 02BB-02BC 02C6 02DA 02DC 0304 0308 0329 "
       "2000-206F 20AC 2122 2191 2193 2212 2215 FEFF FFFD 0100-02BA 02BD-02C5 "
       "02C7-02CC 02CE-02D7 02DD-02FF 1D00-1DBF 1E00-1E9F 1EF2-1EFF 2020 "
       "20A0-20AB 20AD-20C4 2113 2C60-2C7F A720-A7FF").split()
codes = []
for r in UNI:
    a, _, b = r.partition("-")
    codes += range(int(a, 16), int(b, 16) + 1) if b else [int(a, 16)]

def build(src_ttf, out_woff2):
    f = TTFont(src_ttf)
    s = Subsetter(options=Options())
    s.populate(unicodes=list(codes))
    s.subset(f)
    f.save("_tmp.ttf")              # step 1: subset -> TTF
    g = TTFont("_tmp.ttf")
    g.flavor = "woff2"
    g.save(out_woff2)              # step 2: clean woff2 save (applies glyf transform)

build("Montserrat[wght].ttf", "Montserrat-variable-latin.woff2")
build("Montserrat-Italic[wght].ttf", "Montserrat-variable-latin-italic.woff2")
```
