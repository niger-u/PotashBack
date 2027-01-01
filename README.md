# PotashBack

Don't pour the potash away.

Mushroom growers soak rice straw in water, then drain it. Much of the straw's potash, a fertiliser, goes into that water. This project studies how to save it: soak the straw in used water, then in clean water, and put the used water on a field.

This is a student research project. Nobody has tested the method on a mushroom farm yet.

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

That is the limit for a long soak. For shorter soaks, `js/main.js` adds time: a share `exp(-(minutes / 20.4)^0.451)` of the gap stays open after each soak. The two numbers come from 15 fresh-water washes of wheat straw in two papers. On three results it was not set with, the formula was within 7 points. Rice straw may be faster or slower.

## The salt meter

The meter tool turns a salt reading into grams of potash. It uses 0.28 g of potassium per litre for each 1 dS/m (500 ppm) above clean water, with a range of 0.24 to 0.31. That comes from one wheat straw study and one rice straw study, for soaks of at least 30 minutes. It will be replaced by our own rice straw result.

## Main sources

- Straw mushroom growing in Odisha: [review, 2025](https://www.researchgate.net/publication/391168344_A_Review_on_Paddy_Straw_Mushroom_Farming_Cultivation_Opportunities_and_Challenges_in_Odisha_India)
- Soaking time and mushroom yield: [thesis, Bhubaneswar, 2011](https://krishikosh.egranth.ac.in/server/api/core/bitstreams/9b71b58d-9f4b-4f26-aa67-ad5aff6d6431/content)
- Potash in rice straw: [review of soil potassium in India](https://link.springer.com/article/10.1007/s13593-021-00728-6)
- Water held by soaked straw: [Li and others 2014](https://doi.org/10.1371/journal.pone.0090440)
- Check of the formula: [Yu and others 2014](https://doi.org/10.1016/j.fuproc.2014.06.030)
- Washing in steps with reused water: [Singhal and others 2021](https://doi.org/10.1016/j.biortech.2021.125753)
- Soaking time and salt readings: [Singhal and others 2021, Part 1](https://doi.org/10.1016/j.fuel.2021.120206)
- Cost of washing rice straw at large scale: [Butt and others 2025](https://doi.org/10.1016/j.resconrec.2024.107952)
- Rain on straw in the field: [Bakker and Jenkins 2003](https://doi.org/10.1016/S0961-9534%2803%2900053-9)
- Rice straw soak water as fertiliser, suggested: [Zarei and others 2025](https://doi.org/10.1617/s11527-025-02616-x)
- Arsenic in West Bengal straw: [World Journal of Agricultural Sciences 2009](https://www.idosi.org/wjas/wjas5(4)/8.pdf)
- District farm and rain data: ICRISAT District Level Data
