# ERA Academy website

Static website for ERA Academy. No build step.

## Pages
- `index.html` Home
- `about.html` Vision and founders
- `courses.html` Free and professional courses, careers for each, class timings
- `events.html` Weekly events and sessions
- `careers.html` Jobs board
- `global.html` International enrolment
- `privacy.html` Privacy notice
- `privacy.html` Privacy notice

## Weekly updates
See [HOW-TO-EDIT.md](HOW-TO-EDIT.md). Events, class timings and jobs live in the `data/` folder. Contact links and the language list live in `site-config.js`.

## Founder photos
`assets/founders/rehan-tahir.jpg` and `assets/founders/baig-muhammad.jpg` appear on the About page. To change one, replace the file with a square photo (at least 400 x 400 pixels) using the same name.

## Languages
A language menu sits in the top corner of every page. A visitor whose browser language is on the list is asked, in that language, whether to translate the site. Translation is done by Google Translate and starts only after they agree. Fonts are stored in `assets/fonts/`, so no request goes to Google Fonts. Change the list in `site-config.js` (`languages`).

## Hosting
GitHub Pages: Settings, Pages, deploy from branch `main`, folder `/ (root)`.
