# The Exile
An original browser-based feline visual novel, set a hundred winters after humans left a flooded city.

## Run
Open `index.html` in a modern browser. No installation, packages, server or internet required. A local HTTP server is also supported:
```sh
python3 -m http.server 8000
```
Then visit http://localhost:8000. The project uses relative paths, vanilla HTML, CSS and JavaScript.

## Upload to GitHub Pages
1. Unzip this archive. Open the `the-exile` folder and upload **its contents** (not the outer folder) to the root of your GitHub repository.
2. In the repository's **Settings → Pages**, choose to deploy from a branch, then choose `main` and `/ (root)`.
3. Open the URL GitHub provides after deployment. The game works on a repository subpath.
No build command, npm dependencies, API keys or backend are needed.

## Replace the scenery artwork
Each filename below is already present in `assets/backgrounds/` as a 1×1 placeholder JPG. The game automatically hides placeholder images and uses a colour gradient. Replace the existing files with your own JPGs under the exact same names (case-sensitive). A landscape aspect ratio of around 16:9 or wider, ~1600×900 or larger, works well. The scene crops images to fit the window, so keep important features away from the extreme edges.

| Filename | Scene |
| --- | --- |
| title-city.jpg | City panorama, reclaimed by plants |
| city-limits.jpg | Cracked road into town |
| conservatory.jpg | Glassclan camp and glasshouse |
| growing-beds.jpg | Overgrown garden beds |
| school.jpg | Flood-damaged human school |
| rail-station.jpg | Underground rail station |
| rooftops.jpg | Towerclan apartment roofs |
| scrapyard.jpg | Rustclan industrial yard |
| sluice.jpg | Old waterworks and gates |
| canteen.jpg | Glassclan sheltered sleeping area |
| east-road.jpg | Road to the eastern basin |

The seven supplied cat pictures are in `assets/cats/`. Although the source archive used uppercase PNG extensions, all seven were JPEG-encoded; their bytes are unchanged and the filenames now end in `.jpg` so the extension matches the image format. Portraits are framed as paper illustrations, keeping the original white backgrounds intact.

## Play
Read each scene and make decisions. During free time, spend up to two outings each day on unique encounters or camp tasks. Hunger increases with activity; health is affected by very high hunger. Camp rations sustain everyone overnight. Relationships, reputation, the key and the route map affect the options and epilogue. The journal records artifacts and decisions. You may end a day early. There is no combat or movement minigame.
- Click Continue, or press Space when focus is not on a button.
- Click a choice, or press its displayed number.
- Progress automatically saves in localStorage on the current site and browser. Some browsers restrict local file storage; running from a local server or GitHub Pages is recommended for reliable saves. New story replaces the current save after confirmation.
- Four endings, including a conditional negotiated option, are reachable.
- No protagonist sprite required.

## Customize
- `story.js`: all original scenes, dialogue, characters, locations, artifacts, and endings.
- `game.js`: game state, rules, save/restore, UI and keyboard controls.
- `style.css`: responsive visual design.
- `index.html`: entry point.

A scene consists of a background place ID, a list of narration and spoken lines, followed by choices or a single next scene. A choice can apply stat changes, relationships, flags and artifacts. New characters should have a corresponding portrait and an entry in `cats`; new scenes should use existing IDs or define new places.

## Test
With Node.js installed (only required for tests):
```sh
node tests/story.test.js
```
This checks scene targets, branching, action limits, save-state structure and every ending.
