# simon-goldsmith.co.uk

The source code for Simon Goldsmith's personal website. An equipment rack opens and comes apart as
you scroll, with one layer for each stage of a career in enterprise IT.

It is built with Next.js, React, three.js (through React Three Fiber), GSAP and Tailwind CSS.

## Run it

You need Node.js 22 or later.

```bash
npm install
npm run dev
```

Then open <http://localhost:3000>.

## Change the words

Every word on the site is in [`src/content/site.ts`](src/content/site.ts). Edit the text there.

## Find your way around

| Folder | What it holds |
|---|---|
| `src/content/` | The words |
| `src/app/` | The page, its styles and its icon |
| `src/components/stack/` | The scroll animation, the captions and the still pictures |
| `src/components/stack/scene/` | The 3D rack |
| `public/images/` | The finished images |
| `execution/` | Python scripts that make those images |

## Refresh the still pictures

The page shows a still picture of the rack until the 3D version is ready, and keeps it for visitors
who prefer less motion. Make new pictures whenever the look of the rack changes. You need Google
Chrome and Python 3.

```bash
python3 -m venv .venv
.venv/bin/pip install -r execution/requirements.txt

npm run build && npm start                     # in one terminal
.venv/bin/python execution/render_stills.py    # in another
.venv/bin/python execution/prepare_photos.py
```

The last script also makes the portrait on the rack door. It needs the original photo in `photos/`,
which is private and isn't in this repository.

## Check a change

```bash
npm run typecheck
npm run lint
npm run build
```
