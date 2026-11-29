# How to update the website every week

You do not need to touch any page. Three small files hold everything that changes weekly.

| What you want to change | File to edit |
| --- | --- |
| Events, sessions and competitions | `data/events.js` |
| Class timings for each course | `data/schedule.js` |
| Jobs on the Careers page | `data/jobs.js` |
| Phone, WhatsApp, email, social links, enrolment date, language list | `site-config.js` |

## Edit a file on GitHub (no tools needed)
1. Open your repository on github.com and click the file, for example `data/events.js`.
2. Click the pencil icon (Edit this file).
3. Copy the example block at the top, paste it between the `[` and `]` near the bottom, and change the words inside the quotes. Remove the `/*` and `*/` around your copy so it is not a comment.
4. Click **Commit changes**. The website updates in a minute or two.

Each file has instructions and an example at the top. Past events, finished classes and expired jobs disappear on their own.

## Rules that stop the page breaking
- Keep every value inside straight quotes `"like this"`.
- Put a comma after every closing `}` except you may leave it off the last one.
- Dates look like `2027-01-09T19:00:00+05:00` (9 January 2027, 7:00 PM Pakistan time).
- If a page shows an error message where your list should be, there is a typo in that file. Undo your last change on GitHub (History, then Revert) and try again, or ask Claude to fix it.

## Easier option
Send Claude the week's events, timings or jobs in plain words and ask it to update the site.
