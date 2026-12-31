# PotashBack

Take the straw. Leave the potash.

Rice straw carries potash, a costly fertiliser, off the field. This project studies a simple way to bring it back: soak the straw in used water, then in clean water, and pour the used water on the field.

This is a student research project. The method has not been tested on a farm yet.

## Open the website

Open `index.html` in a browser. Nothing needs installing.

To put it online with GitHub Pages: open **Settings**, then **Pages**, choose **Deploy from a branch**, pick `main` and `/ (root)`, and save.

## What is in here

| Path | What it is |
|---|---|
| `index.html` | The page |
| `css/styles.css` | The design |
| `js/main.js` | The soaking formula, charts and calculators |
| `js/data.js` | Straw and rain figures for 48 districts, 1990 to 2015 |
| `images/` | Pictures made in Blender for this project |
| `fonts/` | Gabarito, under the SIL Open Font License |

## The formula

If drained straw holds H litres of water per kg, and it gets W litres of clean water per kg:

- one tub leaves H/W of the dissolved potash behind
- two tubs, used water first, leave (H/W)²

It assumes the straw soaks long enough. For 5-minute washes of wheat straw it predicts far more removal than was measured.

## Main sources

- Potash in rice straw: [review of soil potassium in India](https://link.springer.com/article/10.1007/s13593-021-00728-6)
- Water held by soaked straw: [Li and others 2014](https://doi.org/10.1371/journal.pone.0090440)
- Check of the formula: [Yu and others 2014](https://doi.org/10.1016/j.fuproc.2014.06.030)
- Washing in steps with reused water: [Singhal and others 2021](https://doi.org/10.1016/j.biortech.2021.125753)
- Rain on straw in the field: [Bakker and Jenkins 2003](https://doi.org/10.1016/S0961-9534%2803%2900053-9)
- Potash in cattle urine: [Marumo and others 2024](https://doi.org/10.3168/jdsc.2023-0440)
- District farm and rain data: ICRISAT District Level Data
