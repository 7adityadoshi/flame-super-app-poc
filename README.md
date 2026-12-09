# Campus One

A proof of concept for a FLAME University campus super app, designed and built by **Aditya Doshi** (MBA, FLAME University). Campus One pulls the things a student needs (parcels, cafe orders, laundry, classes, grades, club updates) into one calm feed instead of making them hunt across portals. The idea: push, not pull.

Everything runs in the browser with demo data. There is no backend, no real sign-in and no real payments. All people other than Aditya Doshi are placeholders.

## Try it

| Version | What it is | Live demo |
| --- | --- | --- |
| V1 | The original prototype, as first published on Google Sites | [Original Google Site](https://sites.google.com/view/campus-one/home) plus archived copy at [/v1/](https://7adityadoshi.github.io/flame-super-app-poc/v1/) |
| V2 | Single-file build on GitHub Pages, with real name and fixes | [/v2/](https://7adityadoshi.github.io/flame-super-app-poc/v2/) |
| V3 | Multi-page responsive build: phone and PC layouts, student and admin views | [/v3/](https://7adityadoshi.github.io/flame-super-app-poc/v3/) |
| V4 | Fresh rebuild (React + TypeScript): same Campus One identity, new layout system, admin parity, same-page student/admin switch | [/v4/](https://7adityadoshi.github.io/flame-super-app-poc/v4/) |

All versions in one place: [versions index](https://7adityadoshi.github.io/flame-super-app-poc/versions/). Each version is a static folder in this repo, so you can see how far the app has come.

To demo: open a link, tap Sign In, choose "Continue as Aditya Doshi" for the student view, or "Continue as Admin" for the admin console. Use the Student / Admin toggle at the top to switch views. Reset demo data from Profile.


## Screenshots

**V1: the original Google Site** ([open it](https://sites.google.com/view/campus-one/home)), as seen on a desktop browser and on a phone.

| Desktop | Phone |
| --- | --- |
| ![V1 Google Site, desktop](docs/v1-googlesite-desktop.png) | ![V1 Google Site, phone](docs/v1-googlesite-mobile.png) |

**All versions, home screen**

| V1: archived copy | V2: single-file build | V3: multi-page build |
| --- | --- | --- |
| ![V1 archived home](docs/v1-home.png) | ![V2 home](docs/v2-home.png) | ![V3 home](docs/v3-home.png) |

## What the app does

Student view
- Home feed with a "next best action" card, deadlines and club updates
- Services: parcels, laundry, alterations, tickets, warden desk, clubs, WhatsApp notices
- Cafe ordering and a wallet
- Gyaan, an AI study assistant (answers are demo content)
- MyFLAME and Moodle style views for classes and grades
- Profile, privacy settings and connected AI toggles
- Guided tour on first sign-in

Admin view
- A desk console for parcels, alterations, laundry, assist, warden, WhatsApp and clubs
- Student and admin views share one demo data store, so an action in one shows up in the other

## Repo layout

```
/          V2 single-file build (served at the Pages root)
/v1/       V1, original Google Sites build
/v2/       V2, copy of the root build
/v3/       V3, multi-page build (index, feed, services, gyaan, profile, plus service pages)
/versions/ Version library index page
```

There is no build step. Every version is plain HTML, CSS and JavaScript, served by GitHub Pages from `main`.

## Run locally

Clone the repo and open any `index.html` in a browser, or run `python3 -m http.server` in the repo folder and visit `http://localhost:8000/v3/`.

## Roadmap

- V4: a full redesign of the look and feel, with an admin provision for every student feature
- A Student / Admin switch that keeps you on the equivalent page in the other view
- Separate demo storage per version
- Installable PWA with offline support
- Connect to real campus data (replace the demo store with an API)

## Notes

Demo data only. Not affiliated with or endorsed by FLAME University.
