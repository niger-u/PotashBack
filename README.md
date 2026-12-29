# PotashBack

**Take the straw. Leave the potash.**

![A block of rice field with straw on top and pink potash crystals in the soil](images/preview.jpg)

Rice straw carries potash, a fertiliser, off the field. PotashBack studies how little water it takes to wash that potash back into the soil before the straw is collected.

This is a student research project. **The advice has not been tested in a field, so please don't use it on a real crop yet.**

## What's in the site

- A scroll story on a 3D block of paddy field: wet, dry, take
- A water slider, driven by an early washing model
- Rain history for 48 districts in Odisha and West Bengal, 1990 to 2015
- A voice call demo in Odia, Bengali, Hindi and English
- What is known, what is estimated and what still needs testing

## Run it

There is nothing to install or build. From this folder:

```
python3 -m http.server 8000
```

Then open http://localhost:8000. Opening `index.html` directly also works, except for the voice call sound.

To put it online, go to **Settings > Pages**, choose **Deploy from a branch**, then `main` and `/ (root)`.

## Presenting

Page Down and Page Up move one step at a time, so most presentation clickers work. Drag the field to turn it.

## Files

| File | What it does |
|---|---|
| `index.html` | The page and its text |
| `css/styles.css` | Layout, colours and type |
| `js/field.js` | The 3D field |
| `js/main.js` | Scroll story, washing model, charts and questions |
| `js/data.js` | Rain and straw estimates |
| `call.html` | The voice call demo |
| `audio/` | Placeholder computer voices, one file per language |

## After the lab test

The washing model is at the top of `js/main.js`. Replace the numbers in `mid`, `low` and `high` with values fitted to the lab results.

## Sources and limits

- District data: ICRISAT District Level Database, 1990 to 2015. Balances are estimates, not soil tests.
- Rain data is monthly, so some rain may have fallen before harvest.
- Potassium in rice straw: [review of soil potassium in India](https://link.springer.com/article/10.1007/s13593-021-00728-6)
- Washing rice straw: [UC Davis study](https://agronomy-rice.ucdavis.edu/sites/g/files/dgvnsk11966/files/media/documents/On%20the%20properties%20of%20washed%20straw.pdf)
- The translations still need checking by native speakers.

Uses [three.js](https://threejs.org) (MIT) and the [Anek](https://github.com/EkType/Anek) typefaces (SIL Open Font License). Their licences are in `vendor/` and `fonts/`.
