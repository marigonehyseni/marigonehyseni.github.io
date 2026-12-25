# Kupë

A guide to specialty coffee and matcha in Prishtina, in English and Albanian. Plain HTML, CSS and JavaScript, with no build step.

Run it locally with `npx http-server kupe` from the repository root, then open the address it prints.

- `data.js`: cafés, hours, drinks, quiz and stories. Edit this file to change a café.
- `art.js`: the drawings and icons.
- `sun.js`: when the sun reaches each café. Building outlines © OpenStreetMap contributors (ODbL) and Microsoft, through Overture Maps.
- `scene.js`: the 3D cups in the hero, drawn with three.js (`three.min.js`, MIT licence).
- `app.js`, `store.js`, `app.css`: screens, saved data and styles.

Visits, plans and notes are saved in the visitor's own browser. The suggestion form has no server on this site, so it offers the text to copy instead.

Only add a café photo with the owner's permission. The format is explained at the top of `CAFES` in `data.js`.
