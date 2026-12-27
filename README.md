# STEM XP website

The code for stemxp.org. It is plain HTML and CSS, so there is nothing to install or build.

| File | What it is |
| --- | --- |
| `index.html` | Home page and next workshop details |
| `about.html` | About us |
| `classes.html` | Class list |
| `leaders.html` | Leader photos and bios |
| `contact.html` | Contact info and common questions |
| `404.html` | Shown when a page doesn't exist |
| `styles.css` | Colors, fonts and layout for every page |
| `images/` | Pictures |

## Editing

- Open any `.html` file in a browser to preview it.
- Yellow text in [brackets] still needs to be filled in. Search the project for `class="todo"` to find it all. Replace the whole `<span class="todo">...</span>`, not only the words inside.
- The header and footer are repeated in every page. If you change a menu link, change it in all of them.

## Publishing

Import this repository in Vercel with the framework preset set to "Other" and no build command. After that, every push to `main` updates the site.
