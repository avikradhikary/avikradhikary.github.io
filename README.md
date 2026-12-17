# Avik Ranjan Adhikary

This website uses plain HTML, CSS and JavaScript. It runs on GitHub Pages without a build step. Open index.html for the homepage or Matrix_Analysis_2026.html for the course.

## Updating the existing GitHub Pages site

1. Extract the website archive.
2. In the avikradhikary.github.io repository, open the main branch. Upload index.html, Matrix_Analysis_2026.html, portfolio-details.html and the assets folder to the root. Keep the folder paths intact. The two existing photographs are unchanged.
3. Keep the existing slides and assignments folders. The archive includes identical copies for offline use or a fresh installation.
4. Commit the upload. After GitHub Pages finishes building, check the homepage and the Matrix Analysis link. No change to the Pages settings is needed for the existing site.

For a fresh installation, copy all extracted files and folders to the root. The old sample portfolio URL goes to the research section.

## Maintaining the website

- The biography, academic links, appointments, research interests and publication entries are in index.html.
- To add a publication, duplicate a complete list item with class "paper" inside the "papers" list. Set data-type to "journal" or "conference". Update data-year, the visible year, title, link, authors, journal or conference details, and the copy button's accessible label. Place the entry in the desired order. The filters, search, counts and citation text use the list automatically. Update the fallback counts in the HTML for readers with JavaScript disabled.
- The campus photograph and portrait use the original assets/img/back5.jpg and assets/img/A3.jpg files. The layout, colours, typography, initials and decorative waves are in assets/profile.
- To add lecture notes or assignments, upload the PDF and duplicate a document row in Matrix_Analysis_2026.html. Check capitalization and spaces in each filename. Retain existing paths so that bookmarks keep working.
- The current assignment is controlled in Matrix_Analysis_2026.html. Find CURRENT SUBMISSION. Move that button to the new assignment row and set data-assignment to the number in the row and data-deadline to the closing date and time including the +08:00 offset. Leave only one active button in the assignments list. The notice, submission form and upload folder follow those settings. Only extend a deadline if the submission service also allows it. After the deadline the row shows Submissions closed.
- The publication links and course materials are those in the original public website. Conference entries include accepted work. Citation counts and venue metadata do not update from external services.

## Credits

The site reuses the portrait and autumn campus photograph from the original repository. Manrope, Source Sans 3 and Academicons are bundled locally. Font licensing and acknowledgements are in assets/profile/fonts.
