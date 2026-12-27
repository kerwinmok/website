# website mockups

five directions for a redesign, none of them cream. every one shows the same real info: about, motorcycle specs, all 22 projects, awards, jobs, photos and contact links.

- `manual.html`: white workshop manual with numbered callouts on the bike drawing and coloured edge tabs
- `taillight.html`: tail light red, night photos and big condensed names
- `copy-shop.html`: photocopied flyer on bright copy paper, with tear-off contact strips
- `commit-graph.html`: everything on one timeline drawn like a git graph, jobs branch off and merge back
- `parking-lot.html`: the lot from the cat photos, projects in painted stalls, jobs on a highway sign

open `index.html` to pick one. nothing in this folder is part of the live site.

`src/content.mjs` holds the info (projects come straight from `public/data/projects.json`), and each design has its own file in `src/`. after changing one, run `node mockups/src/build.mjs`.
