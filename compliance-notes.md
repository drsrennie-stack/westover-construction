# Accessibility notes: Westover Land Improvement

Files: index.html, book.html, site.css, site.js, book.js. Date: December 29, 2026.
Status: draft. The logo is in place, but Brad's details are not in yet, so check again before launch.

## Target
WCAG 2.2 AA. Automated check with axe-core 4.10.2 (A, AA and AAA rules plus best practices), at 1360 and 390 pixels wide, including the booking form with errors showing: no violations on either page.

## Color contrast
| Pair | Text | Background | Ratio | Result |
|---|---|---|---|---|
| Body text on white | #232426 | #ffffff | 15.5:1 | Pass AAA |
| Headings on white | #14110e | #ffffff | 18.8:1 | Pass AAA |
| Black metal button, brightest streak | #ffffff | #3a3837 | 11.7:1 | Pass AAA |
| Error text | #9c1c0c | #ffffff | 8.1:1 | Pass AAA |
| Large numbers (3:1 needed) | #5f6266 | #ffffff | 6.1:1 | Pass |
| Text bubble | #14110e | #e8e9eb | 15.4:1 | Pass AAA |
| Field border (3:1 needed) | #5f6266 | #ffffff | 6.1:1 | Pass |

Axe can't measure text over a picture. The button row was worked out by hand against the lightest streak in the steel. Most of it is darker, so real contrast is higher.

## Keyboard
Tab order checked on both pages: skip link, logo, buttons, form fields, footer link. Arrow keys move through the service and time choices. In the calendar, arrow keys move by day and week, Home and End move within the week, Page Up and Page Down change the month, and Enter picks the day. Days that are not offered are skipped. After a complete form, focus moves to the Open Messenger link and the instructions are read out. Sending an empty form shows every error and moves focus to the first one.

Service cards: each one is a link to the booking page with that service already picked. They turn dark on keyboard focus as well as on hover. The lift turns off for people who ask for less motion.

Project carousel: it never moves by itself. The two arrow buttons and the left and right arrow keys both move it, and it was run end to end by keyboard at 1920, 1360, 390 and 320 pixels wide. Smooth scrolling turns off for people who ask for less motion. Every photo has a written description.

Top video: it has no sound and carries no information that isn't also in the photos and text. A labeled Pause button is always showing. It doesn't start by itself when a visitor's device asks for less motion.

## Screen reader
Not tested with a real screen reader yet. In the code: landmarks, one h1 per page, labels on every field, grouped choices with full dates read aloud, and a live message after sending.

## Known limits
- Opening the messages app has not been tested on a real phone, because Brad's number is not in yet.
- On a computer with no messages app, the visitor copies the text and sends it from a phone.
- Pages need JavaScript for the services, the form and Brad's details.

## Reviewer
Automated and keyboard checks: Claude. Person: not reviewed yet.


## Price estimator (2026-12-31)

- Job, acres and land inputs are real checkboxes and number fields with visible labels. The price and its explanation are in one status region, so screen readers hear changes.
- axe-core found no violations on either page at 1360 and 390 px. Not yet checked with a real screen reader.
- "What it costs" strip: orange #F59A60 on charcoal #242322 passes AAA (7:1 or better). Body text and the white card pass AAA. The arrow is decorative and hidden from screen readers.
