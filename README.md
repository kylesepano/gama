# TaskFlow

TaskFlow is a collaborative Kanban task manager built with React, Vite, TailwindCSS, Zustand, Firebase Authentication, Cloud Firestore, and Firebase Hosting.

## Features

- Email/password registration, login, forgot password, Google login, logout, protected routes, and profile updates.
- Dashboard with boards, favorites, member counts, task counts, and last updated metadata.
- Realtime Firestore listeners for boards, columns, tasks, notifications, comments, checklist state, and activity.
- Kanban board with default columns, custom columns, column rename/delete/reorder, task drag-and-drop, search, filter, and sort.
- Task modal with description, priority, labels, due date, assignments, estimated time, checklist progress, comments, archive/restore, duplicate, delete, and activity timeline.
- Board management for rename, delete, favorite, visibility, background data, and email-based member invitations.
- Light, dark, and system themes persisted in local storage.
- Responsive SaaS dashboard UI with collapsing sidebar and mobile-friendly full-screen task modal.

## Setup

1. Install dependencies.

```bash
npm install
```

2. Create a Firebase project and enable:

- Authentication: Email/Password and Google providers
- Cloud Firestore
- Firebase Hosting

3. Copy the environment template.

```bash
cp .env.example .env
```

4. Fill `.env` with your Firebase web app credentials.

5. Run locally.

```bash
npm run dev
```

## Firebase Deployment

Install Firebase CLI, sign in, and connect the project.

```bash
npm install -g firebase-tools
firebase login
firebase use --add
firebase deploy --only firestore:rules,hosting
```

## Firestore Collections

- `users`: profile, email, avatar, notification settings.
- `boards`: title, description, owner, members map, `memberEmails`, favorite, visibility, background, task count.
- `columns`: board ID, title, display order.
- `tasks`: board ID, column ID, title, description, priority, labels, assignments, due date, checklist, comments, activity, estimate, status.
- `notifications`: user ID, type, message, read state, creation timestamp.

## Notes

Invitations are stored by email in `memberEmails`, so an invited user can see a board after signing in with that email. Role management is represented in the board `members` map; production teams often expand this with Cloud Functions for stronger invitation and notification workflows.
