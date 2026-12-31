# Commodore

<img src="./thumbnail.png" style="width:100%; height:auto" />

The Commodore template for DevDojo.

A Commodore 64 love letter of a personal blog: a periwinkle screen frame, a booting READY. prompt with a blinking cursor, pixel-type headings, and BASIC-listing project pages on the classic blue.

Four pages: Home, Writings, Projects and Now.

It is written in the HTML syntax of
[DevDojo Framework](https://github.com/thedevdojo/framework).

## What is in it

```
public/              served as it is: images, js, favicon.svg, robots.txt
src/
  pages/             one file for each page
    post/[posts.slug].html          one page for each entry of posts
  components/
    layouts/main.html              the page frame: head, nav, footer
    layouts/post.html              another page frame
    sections/                      the sections pages are made of
    footer.html, nav.html          parts every page shares
  data/
    collections/*.json             posts, projects
  css/site.css       the theme: colours, type and motion
template.json        how DevDojo lists the template
thumbnail.png        the picture DevDojo shows for it
```

A section is a file in `src/components/sections/`. It names what it takes in
`<Props />`, and the `.yml` beside it says how DevDojo's editor shows those
fields.

## Running it

With the `devdojo` command from DevDojo Framework:

```bash
devdojo serve
```

serves the site at `http://localhost:8000` and reloads the page as you edit.

```bash
devdojo lint .
```

checks every page and prints anything that does not compile.
