# bittker.org

The Bittker Family: a home page for Jimmy and Lori Bittker's family, with a family tree, histories, records and photographs. It is a plain static website with no build step and no server: GitHub Pages publishes the `main` branch as it is.

- `data/family.js` holds every person and photo, and the address that relatives email. This is the file to edit.
- `photos/` holds the pictures, and `records/` the scanned documents.
- `index.html`, `style.css` and `app.js` are the site itself.

This repository is public, so everything in it can be read by anyone, including older versions of a file.

## Add a person

Add a line to `people` in `data/family.js`:

```js
{ id: "ada", name: "Ada Sample", born: 1902, died: 1981, parents: ["id", "id"], partners: ["otto"], story: "..." },
```

`born` and `died` are text, so "17 July 1931" and "about 1870" both work. `facts` adds rows to the record, such as `facts: [["Born in", "Rochester"]]`.

`parents` and `partners` use other people's ids. List partners on both people. The tree works out children and siblings.

For anyone under 70, write `private: true` and leave out dates and facts. Add a portrait, story or links for a living person only if they are happy for it to be public. Without them the site shows only their name and how they are related.

Brothers, sisters and first cousins are worked out from `parents`, so a new relative only needs that. `story` is text for the person's page, and `links` adds web links to it: `links: [["Wedding album", "https://..."]]`.

## Add a photo

1. Shrink it to about 1600 pixels on the long side and save it as a JPEG without its hidden details (phones record where a photo was taken).
2. Put it in `photos/`.
3. Add a line to `photos` in `data/family.js`:

```js
{ id: "lake", src: "photos/lake.jpg", w: 1600, h: 1200, title: "A week at the lake", year: 1956, about: true, place: "...", people: ["walter"], from: "Ivy", caption: "..." },
```

`about: true` shows "about 1956", and `date: "August 1967"` shows that text instead of the year. Everything after `title` is optional. For a person's portrait, add `portrait: "photos/ada.jpg"` to their line.

`source` and `url` say where a picture came from and link to it.

## Add a record

Census pages, certificates and other documents go in `records/`, with a line in `records` that has the same fields as a photo.

## Add a family history

Add a line to `histories` with an `id`, a `title`, the `text` (a blank line starts a new paragraph) and the `people` it mentions.

## Change the home page

In `data/family.js`, `cover` is the large photograph at the top, `family` is the family shown below it, with its photographs, a link to each person in them, and the two families they come from, and `featured` lists the ids of the older photographs further down.

## Check it

`node tools/check.mjs` finds misspelled ids, missing pictures and private details about people under 70. To see the site, open `index.html` in a browser.
