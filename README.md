# My Notes - Project Documentation

My Notes is a private, mobile-first notes and todo application built with React and Vite. It supports mobile installation through PWA metadata, stores notes and tasks locally in the browser, and includes filtered report downloads.

## Project Purpose

The goal of this project is to provide a simple but production-style personal notes and todo app that can be used on mobile like an installed app. Notes and tasks are stored in browser localStorage, so the app works without a backend.

## Main Features

- Mobile-first notes interface.
- Opening splash screen with welcome message.
- Add, edit, delete, pin, and archive notes.
- Search notes by title, body, priority, or tag.
- Filter notes by all, pinned, active, and archived.
- Filter notes by tags.
- Filter reports by month.
- Download text reports based on current filters.
- Light and dark theme toggle.
- LocalStorage persistence for notes and tasks.
- PWA setup for Android install from Netlify.
- Custom app logo and installed app name: My Notes.

## Technology Stack

- React 19 for UI rendering.
- Vite 8 for development and production builds.
- Tailwind CSS 4 for styling support.
- Lucide React for icons.
- Browser localStorage for note and task persistence.
- Service worker and web manifest for PWA installation.
- Netlify for static hosting.

## Folder Structure

```text
13-Note-App/
  public/
    favicon.svg
    icons.svg
    manifest.webmanifest
    my-notes-logo.svg
    my-notes-logo-maskable.svg
    service-worker.js
  src/
    App.jsx
    index.css
    main.jsx
  dist/
    production build output
  index.html
  package.json
  vite.config.js
  eslint.config.js
  README.md
  project-guide.html
```

## Important Files

### src/App.jsx

This is the main application file. It contains the complete app behavior:

- Note state management.
- LocalStorage loading and saving for notes and tasks.
- Splash screen state.
- Theme state.
- Sidebar state.
- Editor bottom sheet state.
- Filtering and searching.
- Monthly report generation.
- Note creation, editing, deleting, pinning, and archiving.
- Todo creation, editing, deleting, projects, due dates, checklist progress, and completion.

### src/index.css

This file contains the full visual design:

- Splash screen design.
- Mobile app shell.
- Header, hero card, search, filters, notes list.
- Sidebar menu.
- Bottom editor sheet.
- Light/dark themes.
- Responsive mobile sizing.

### src/main.jsx

This file mounts the React app and registers the service worker in production builds.

### public/manifest.webmanifest

This file controls the installable app behavior on Android:

- App name.
- App short name.
- Icon paths.
- Theme color.
- Display mode set to standalone.
- Start URL.
- Portrait orientation.

### public/service-worker.js

This file enables basic offline shell caching for the PWA. It caches the app shell and serves the app when opened as an installed mobile app.

### index.html

This file contains app metadata used by browsers and mobile devices:

- Page title.
- App description.
- Manifest link.
- Mobile app capability tags.
- Theme color.

## How Data Storage Works

Notes and tasks are stored locally using these keys:

```js
notevault.local.notes.v1
notevault.local.todos.v1
```

The app loads data from localStorage when it starts. Whenever notes or tasks change, React updates the state and saves the latest data back into localStorage.

Important behavior:

- Notes and tasks stay saved on the same browser/device.
- Data remains until the user deletes it or clears browser/app data.
- No backend database is currently required.
- If the app is installed on another phone, notes do not automatically sync.

## Note Data Shape

Each note is stored with this structure:

```js
{
  id: string,
  title: string,
  body: string,
  tags: string[],
  priority: "low" | "medium" | "high",
  color: "stone" | "amber" | "mint" | "sky" | "rose" | "ink",
  pinned: boolean,
  archived: boolean,
  createdAt: ISODateString,
  updatedAt: ISODateString
}
```

## App Flow

1. User opens the app.
2. Splash screen appears for about 3.4 seconds.
3. Main notes screen opens.
4. Notes and tasks load from localStorage.
5. User can create a note using the center plus button.
6. The note editor opens as a bottom sheet.
7. On save, the note is added to state and persisted to localStorage.
8. User can search, filter, pin, archive, edit, or delete notes.
9. User can switch to the Todo workspace from the sidebar.
10. User can create tasks with projects, due dates, priorities, statuses, tags, and checklists.
11. User can open the sidebar to view filters, tags/projects, reports, and theme toggle.
10. User can download a filtered monthly report.

## Report Download System

The report system does not export a backup file. It creates a readable text report based on current filters.

Report filters include:

- Selected month.
- Current note status filter.
- Selected tag.
- Current search query.

The report file name uses this format:

```text
my-notes-report-YYYY-MM.txt
```

For all months:

```text
my-notes-report-all-months.txt
```

## PWA Installation

The app is configured as a PWA. When deployed on HTTPS through Netlify, Android Chrome can install it to the home screen.

PWA behavior:

- Installed name is My Notes.
- Uses custom My Notes logo.
- Opens in standalone mode without browser address bar.
- Shows Android launch screen before the app UI.
- Opens to the app welcome screen after launch.

## Netlify Deployment

Build the app first:

```bash
npm run build
```

Then upload the `dist` folder to Netlify Drop:

```text
https://app.netlify.com/drop
```

Only upload the `dist` folder, not the full source project.

After Netlify gives a link, open that link on Motorola Android Chrome and install it from the browser menu.

## Mobile Install Steps

1. Open the Netlify link in Chrome on Android.
2. Tap the three-dot menu.
3. Tap Add to Home screen or Install app.
4. Confirm the install.
5. Open My Notes from the home screen.
6. The app should open without browser UI.

## Local Development Commands

Install dependencies:

```bash
npm install
```

Run development server:

```bash
npm run dev
```

Run lint check:

```bash
npm run lint
```

Create production build:

```bash
npm run build
```

Preview production build:

```bash
npm run preview
```

## Current Limitations

- Data is device-local only.
- Clearing browser/app data will delete notes.
- There is no cloud sync yet.
- There is no login system yet.
- The current report format is plain text.
- Installed PWA behavior depends on Android Chrome and HTTPS hosting.

## Future Upgrade Ideas

- Add IndexedDB for larger storage.
- Add encrypted backup export/import.
- Add cloud sync with authentication.
- Add reminders and notifications.
- Convert to a native APK using Capacitor.
- Add PDF report downloads.
- Add password or biometric lock.
- Add note folders.

## Production Checklist

- Run `npm run lint`.
- Run `npm run build`.
- Upload `dist` to Netlify.
- Open Netlify link on Android Chrome.
- Install app to home screen.
- Create a test note.
- Close and reopen the installed app.
- Confirm note persists.
- Download a monthly report.
- Test light and dark mode.
