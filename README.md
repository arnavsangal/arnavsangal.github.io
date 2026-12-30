# Portfolio

My portfolio website, live at https://arnavsangal.github.io/

Plain HTML, CSS and JavaScript, with no build step. Push to `main` to update the live site.

## Updating it

Almost everything is in `content.js`:

- **Applying for a different role:** change `role`, `status` and `intro` at the top. Also change the title and description at the top of `index.html`, which search engines and link previews use.
- **New project:** copy a block in `projects`. Its `skills` decide which skill buttons it appears under. Add `featured: true` for a large card, and `image: 'my-app.png'` for a screenshot saved in this folder.
- **New job:** add a block at the top of `experience`. Use `to: 'now'` for a current job. The timeline adjusts itself.
- **New skill:** add it to a line in `skills`.

After a change, raise the `?v=` number next to the files in `index.html`, so returning visitors get the new version.

## Files

- `content.js`: the words
- `index.html`: the page structure and drawings
- `style.css`: the design, with all colours at the top
- `script.js`: builds the page from `content.js`
- `ball.js`: the rolling ball and the scroll animations
- `preview.png`: the image shown when the link is shared
