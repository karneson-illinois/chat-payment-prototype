# Chat Payment & Usage prototype

Throwaway HTML prototype of the iCloudBiofoundry "Chat Payment & Usage" page, plus a
streamlined reviewer version for async review on GitHub Pages. Not production code.
Owner: Kate (UX, NCSA). Plain, direct language in all UI copy and replies.

## Files

| Path | What it is |
|---|---|
| `prototype.html` | **Source of truth.** Full prototype (all scenarios, credit purchasing toggle, project chat preview). Edit this file. |
| `build_review.py` | Builds `docs/index.html` (reviewer version) from `prototype.html`. Run after every edit. |
| `docs/index.html` | Reviewer version served by GitHub Pages. Generated; don't edit by hand. |
| `docs/.nojekyll` | Tells Pages to serve files as-is. |
| `intro-images/` | Images for the "About the prototype" pages: `s1` page, `s2` settings bar, `how.webp` animation, `s4` feedback form. |
| `capture_intro_images.js` | Playwright script that retakes those images from `docs/index.html`. |
| `apps-script/feedback.gs` | Google Apps Script web app that receives feedback, appends to the sheet, emails Kate. |

## Keeping the two versions in sync

There is one source file. The reviewer version is `prototype.html` with `window.REVIEW_MODE = true`
injected, which swaps the bottom bar for the reviewer "Prototype settings" bar (Mode + Scenario +
Share feedback + About), adds the 4-page About modal and the feedback form. Everything else is shared.

After any change that affects how the page looks, retake the intro images, then rebuild:

```bash
python3 build_review.py                      # build once so the capture uses the latest page
npm i -D playwright && npx playwright install chromium   # first time only
mkdir -p intro-images/frames && rm -f intro-images/frames/*
node capture_intro_images.js                 # writes intro-images/s1.png, s2.png, s4.png, frames/*.png
cd intro-images
ffmpeg -y -framerate 12 -i frames/f%03d.png -vf "scale=880:-1:flags=lanczos" -loop 0 -c:v libwebp_anim -quality 70 how.webp
for f in s1 s4; do ffmpeg -y -i $f.png -vf "scale=880:-1:flags=lanczos" -quality 84 $f.webp; done
ffmpeg -y -i s2.png -quality 92 s2.webp
cd .. && FEEDBACK_URL="$FEEDBACK_URL" python3 build_review.py
```

Note: Homebrew's plain `ffmpeg` can't write WebP. Either `brew install ffmpeg-full`, or for a still
image use `cwebp` (from `brew install webp`): `sips -Z 880 s4.png --out /tmp/s4.png && cwebp -q 84 /tmp/s4.png -o s4.webp`.
The capture script fills in the feedback form but never sends it.

Check the result in a browser before pushing. The intro images and the `frames/` folder don't need committing
except the four `.webp` files.

## Deploying (GitHub Pages)

- Repo: `chat-payment-prototype` on Kate's **personal** GitHub account, public. Do not use the
  biofoundry repo or any other repo.
- Pages: deploy from branch `main`, folder `/docs`.
- To update: rebuild, commit, push. The version stamp in the feedback form changes on every build.

## Feedback form

- Form fields: Feedback (required), Name (optional). It also sends Mode, Scenario, Tab, Modal
  (including walkthrough step), Version, Browser.
- Sheet: "Chat Payment & Usage Prototype Feedback",
  https://docs.google.com/spreadsheets/d/14KsjkDu0cKBx-6wWB5CTfEcOqNA9Zr_fNxLvdESs8i8/edit
  Tab `Responses`, columns: Submitted, Name, Feedback, Mode, Scenario, Tab, Modal, Version, Browser, Status, Notes.
  Status is a dropdown (New, Reviewed, Action item, Won't do). Time zone America/Chicago.
- Connect it: paste `apps-script/feedback.gs` into the sheet (Extensions > Apps Script),
  Deploy > New deployment > Web app, Execute as: Me, Who has access: Anyone. Kate approves the
  permissions herself. Then rebuild with `FEEDBACK_URL=<web app /exec URL>`.
- With no URL the form is a mockup and says "Mockup only". With a URL it POSTs (no-cors) to the script.
- "Before you go": if the reviewer hasn't sent feedback, the form opens once when the pointer leaves
  the top of the window, and the browser's standard leave prompt shows on tab close.

## Reviewer flow (reviewer version)

1. About modal on load, 4 pages: Chat Payment & Usage Page, Prototype Settings, What to Review, Sharing Feedback.
2. First "Start exploring" switches to Free credit + own key mode, First visit scenario, and starts the walkthrough overview.
3. Reopening About from the (i) button shows "Close" and keeps the current mode/scenario.
4. Walkthrough returns to the view it started from; the automatic first-visit walkthrough ends on the Payment tab.

Modes and scenarios are defined in `RV` inside `prototype.html`.

## Related design work

- Figma file `mKr5ISJvmoer7nvtzz0LXq` (Cloud-Biofoundry), page "💵 Usage/Billing" (3208:81672).
  December wireframes in section 3208:157628. Built from copies of existing frames using
  PrimeOne-2022 for iBioFoundry components and Lara color styles. Never edit original frames.
- Earlier artifact versions on claude.ai ("Chat Payment & Usage" full prototype and "Chat Payment Review")
  will not update from here; this folder replaces them.
- Open questions for the research team are the yellow notes in the "How it works" modal.
