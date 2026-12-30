# simon-goldsmith.co.uk

The source code for Simon Goldsmith's personal website. An equipment rack opens and comes apart as
you scroll, with one layer for each stage of a career in enterprise IT.

It is built with Next.js, React, three.js (through React Three Fiber), GSAP and Tailwind CSS. The
blog is written in MDX.

## Run it

You need Node.js 22 or later.

```bash
npm install
npm run dev
```

Then open <http://localhost:3000>.

## Change the words

Every word on the site is in [`src/content/site.ts`](src/content/site.ts), apart from the blog posts,
which have a folder each. Edit the text there.

The site only downloads the letters that it needs. If you use one for the first time that isn't on
an English keyboard, such as é, add it to the typeface:

```bash
python3 -m venv .venv
.venv/bin/pip install -r execution/requirements.txt
.venv/bin/python execution/prepare_font.py
```

## Write a blog post

Each post is a folder in [`src/content/posts`](src/content/posts) with two files:

- `post.ts` holds its facts: the title, the summary, the topic, the date, the points for a reader in
  a hurry, and every source with the day it was checked.
- `body.mdx` holds its text, written in Markdown. `<Cite id="…" />` puts the number of a source in
  the text, `<Figure>` frames a figure and `<Aside>` sets a note apart.

Then add the post to the list in [`src/content/posts/index.ts`](src/content/posts/index.ts).

A post marked `draft: true` shows while you work on the site (`npm run dev`) and never on the live
site. To see drafts in a production build, set `SHOW_DRAFTS=1` for both `npm run build` and
`npm start`. Until the first post is published the blog has no pages, and nothing in the menu
leads to it. Once one is, the home page also names the newest post on a line above the contact
section.

A source named in the text that isn't in the post's list stops the site from building, so a number
can never point at nothing.

## Set up the contact form

The form emails you each message through [Resend](https://resend.com). Until it is set up, the page
offers LinkedIn instead.

1. Create a Resend account with the email address that should receive the messages.
2. Create an API key with sending access only.
3. In Vercel, open the project's settings and add the variables described in
   [`.env.example`](.env.example).
4. Deploy the site again, because Vercel only uses new settings in new deployments.

## Find your way around

| Folder | What it holds |
|---|---|
| `src/content/` | The words |
| `src/content/posts/` | The blog posts, one folder each |
| `src/app/` | The page, its styles for screens and paper, its icons and its typeface |
| `src/components/stack/` | The scroll animation, the captions and the still pictures |
| `src/components/stack/scene/` | The 3D rack |
| `src/components/sections/` | Everything below the rack |
| `src/components/cabling/` | The cables that run down the page and plug into each section |
| `src/components/tokens/` | The working figure about the cost of tokens |
| `src/components/print/` | What only appears on paper |
| `src/app/blog/` | The blog's pages, its styles and its RSS feed |
| `src/components/blog/` | What a post is built from: source numbers and their cards, figures, the list of contents |
| `src/contact/` | What happens to a message from the contact form |
| `public/images/` | The finished images |
| `execution/` | Python scripts that make the images, the icons and the typeface |

## Refresh the pictures of the rack

The page shows a still picture of the rack until the 3D version is ready, and keeps it for visitors
who prefer less motion. Another picture shows on LinkedIn and elsewhere with a link to the site.
Make new ones whenever the look of the rack or the headline changes. You need Google Chrome and
Python 3.

```bash
python3 -m venv .venv
.venv/bin/pip install -r execution/requirements.txt

npm run build && npm start                     # in one terminal
.venv/bin/python execution/render_stills.py    # in another
.venv/bin/python execution/prepare_photos.py
```

The last script also prepares the photos and the portrait on the rack door. It needs the originals in
`photos/`, which is private and isn't in this repository.

The icons for phones and older browsers all come from `src/app/icon.svg`. If you change that drawing,
run `.venv/bin/python execution/make_icons.py`.

## Check a change

```bash
npm run typecheck
npm run lint
npm run build
```

## Typeface

[Archivo](https://github.com/Omnibus-Type/Archivo) by Omnibus-Type, under the
[SIL Open Font License](src/app/fonts/OFL.txt).
