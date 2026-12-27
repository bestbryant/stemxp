# STEM XP website

The code for stemxp.org. It is plain HTML and CSS, so there is nothing to install or build.

| File | What it is |
| --- | --- |
| `index.html` | Home page and next workshop details |
| `about.html` | About us |
| `classes.html` | Class list |
| `thermodynamics.html` | Thermodynamics course: notes, homework and recordings |
| `math.html` | Competition math class: recordings and slides |
| `leaders.html` | Leader photos and bios |
| `contact.html` | Contact info and common questions |
| `404.html` | Shown when a page doesn't exist |
| `leaders.js` | Opens and closes the bios on the leaders page |
| `recordings.js` | Shows and hides the class recordings |
| `pendulum.js` | The pendulum experiment on the home page |
| `models.js` | The 3D models and their colors |
| `3d.js` | Draws the 3D models on the page |
| `vendor/` | three.js, the 3D library (MIT license) |
| `styles.css` | Colors, fonts and layout for every page |
| `images/` | Pictures |
| `files/` | Notes, slides and homework PDFs |
| `videos/` | Thermodynamics recordings, with students' faces blurred (the math ones are on YouTube) |

## Editing

- To preview the site with 3D, run `python3 -m http.server` in this folder and open http://localhost:8000. If you double-click an `.html` file instead, you'll see still pictures.
- To show a 3D model, use `<canvas data-scene="flask"></canvas>` inside `<div class="art">`. The names are listed at the bottom of `models.js`.
- Page colors are at the top of `styles.css`, and 3D colors are at the top of `models.js`.
- Search the project for `EDIT:` to find every spot that still needs your details. Each note explains what to put there.
- `images/share.png` is the preview picture shown when someone shares the link.
- The header and footer are repeated in every page. If you change a menu link, change it in all of them.

## Publishing

Import this repository in Vercel with the framework preset set to "Other" and no build command. After that, every push to `main` updates the site.
