# Hold to Light

**Sprint · Code Olympics Winter Championship 2026**

Print a small deck of two-sided study cards from a spreadsheet. A single test sheet helps correct a repeatable shift between the two sides of a duplex printer. All layout runs locally.

## Try it in a minute

1. Open [index.html](index.html) in a current desktop browser from disk. From a GitHub file page, choose **Download raw file** and open the downloaded HTML. No server, package installation, sign-in or external network access is needed.
2. Keep the eight sample pairs. Change **Per sheet** to **6**, then go to the second sheet. On the front, pairs 7 and 8 occupy the top row. Choose **Back**. With a long-edge flip, 8 is on the left and 7 is on the right. A short-edge flip puts them on the bottom row, 7 on the left.
3. Select **Through**. It simulates light passing through paper, so the reverse text looks mirrored. Check the small matching numbers on each face. Change X to +2 and Y to −1 in **Calibrate my printer**. The backs move right 2 mm and up 1 mm as seen from the front. This preview represents the adjustment being sent to the printer. The app cannot observe your printer's physical error.
4. Reset both adjustments to zero before testing a new printer. Paste two spreadsheet columns, or type a pair such as `rio | river` on each line.

## On paper

- Use A4 or US Letter portrait. In the print dialog choose two-sided printing on the same edge shown in the app, actual size (100%), zero added margins and no header or footer. If the system scales to fit, the measurement will be wrong.
- Choose **Print test sheet**. Use thin paper and a bright window. The dot from the back should appear in the ring on the front. If the dot is on the opposite corner, check the flip setting. Verify the 50 mm bar with a ruler.
- For X, look for the vertical strokes that line up most closely. For Y, use the horizontal strokes. Type their signed numbers in the matching fields without changing the signs. Values run from −4 to +4 mm in half-millimetre steps. **See test** always shows an unadjusted test sheet.
- Choose **Print cards** and check one sheet before making many copies. Cut along the dashed lines on the front. If a measured error exceeds the scale or changes every sheet, correct the printer first.

## Why it works

One face uses a two-column grid with 13 mm margins. The back reflects each card's centre about the paper's vertical or horizontal centre line. Applying correction in front-view millimetres *before* reflection gives both duplex modes the same control directions. It also preserves empty cells on partial sheets.

Each back test mark is offset by its own label d. Through the front, a printer error e leaves a displacement of e + d. The pair that lines up gives the correction directly. With a repeatable translation and an exact reading, a half-millimetre scale limits the residual on each axis to a quarter of a millimetre inside the scale. Paper skew, scaling, rotation, variable feed and printer driver behaviour are outside that model.

The preview clones the same page elements used for print. The programme inserts text as text, chooses the largest of six tested type sizes that fits and rejects overflow. The browser's print dialog handles paper output or PDF export. The software has been tested in a browser and with geometric simulations. Printer hardware and physical output remain unverified.

## Input and limits

Each nonblank row needs exactly two nonempty trimmed fields. Tabs take precedence over the vertical bar. Multiline quoted CSV cells are unsupported. Paste up to 96 pairs with 140 Unicode code points per side and at most 65,536 UTF-16 code units in the whole input. Fit depends on installed fonts. Data does not get saved when you close the page. For privacy, avoid putting sensitive personal information into a shared print queue.

## Reproduce the checks

From the repository root, with Node.js 20 or later, run

```sh
node --test tests/geometry.test.cjs
```

The tests execute the geometry script directly from the HTML. They check page positions, both flip directions, both sizes, 6/8/10-card layouts, all 289 pairs of half-step corrections, intermediate drift, invalid inputs, Unicode and the absence of imports or external storage. Browser layout and printer drivers need a separate visual check. The [official Sprint counter](https://codeolympics.com/winter-2026/brief/) reports 297 counted lines with no runtime dependency beyond browser Web APIs.

## AI tools

OpenAI Codex designed and implemented the layout, calibration scales, preview, input checks, test suite and documentation. It also exercised the page in a browser and ran the tests locally. The build was created during the competition window. No application library, template or external artwork is included.
