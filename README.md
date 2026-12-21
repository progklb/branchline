# Branchline

A content roadmap shaped like a tree. A film-strip timeline runs down the page, goals branch off it at their due dates, and subtasks grow out of goals. Built for planning photography and adventure content.

- **Backlog:** park every idea without a date, rank it by dragging or by score, and schedule it when you're ready.
- **Roadmap:** scheduled goals on a timeline, with nested subtasks, priorities, notes, links and reference images.
- **Templates:** start a hike, portrait shoot, zine or photo book from a ready-made plan, or save your own.
- **Pillars and pipeline:** sort work into your own pillars (e.g. Client work, Adventure, Personal) with a target share of posts each, and move each post through Idea → Shot → Edited → Captioned → Scheduled → Posted.
- **Formats:** mark each piece as a Photo, Carousel, Reel, Story or Print. Stories and prints are tracked without using a weekly slot.
- **This week:** pick 1 to 3 posts a week, with scored suggestions and a weekly review.

| Backlog | This week |
| --- | --- |
| ![Backlog](docs/screenshots/backlog.png) | ![This week](docs/screenshots/this-week.png) |

## Installing

Download the latest version from the [Releases page](https://github.com/progklb/branchline/releases/latest).

| Your computer | File |
| --- | --- |
| Mac with Apple Silicon (M1 or later) | `Branchline-<version>-mac-arm64.dmg` |
| Mac with an Intel chip | `Branchline-<version>-mac-x64.dmg` |
| Windows 10 or 11 | `Branchline-<version>-windows-setup.exe` |
| Linux (64-bit) | `Branchline-<version>-linux-x86_64.AppImage` |

The app isn't signed with a paid certificate, so you'll see a warning the first time:

- **Mac:** open it once, then go to **System Settings → Privacy & Security** and click **Open Anyway**.
- **Windows:** on the SmartScreen warning, click **More info** → **Run anyway**.
- **Linux:** `chmod +x` the AppImage, then run it.

## Moving to another computer

Use **Export** in the footer to save a `.branchline` backup. It holds your tasks, pillars, templates and settings, plus every attached image. On the other computer, choose **Import a backup** on the welcome screen (or **Import** in the footer). Importing replaces everything in the app, after asking first.

## Developing

```sh
npm install
npm start              # run the app
npm test               # run the tests
npm run screenshots    # refresh docs/screenshots (uses invented sample data only)
npm run dist:mac       # build a .dmg into dist/ (also dist:win, dist:linux)
```

On a headless Linux machine, wrap Electron commands with `xvfb-run -a`.

## How to release

1. Write the notes in `docs/releases/vX.Y.md` and bump the version with `npm version X.Y.0 --no-git-tag-version`.
2. Commit, create an annotated tag `vX.Y`, and push `main` with its tags (in Fork: tick **Push all tags**).
3. The [Release workflow](.github/workflows/release.yml) publishes the GitHub release with those notes, builds the Mac, Windows and Linux apps on GitHub's machines, and attaches them.
