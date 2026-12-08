# Firestore Queue Manager

A walk-in queue app for a front desk. Visitors add their name to the queue, and an administrator serves and completes each person. The queue updates live for everyone, and completed entries stay in the database as a record.

Built for CSC 561B NoSQL Databases at the University of Illinois Springfield, Fall 2026.

## Tech
Vue 2, Quasar 1, Firebase Authentication, Cloud Firestore

## What I built
All of the queue logic lives in [`src/pages/Index.vue`](src/pages/Index.vue):

- **Join the queue.** Visitors are signed in anonymously and add themselves with a server timestamp.
- **Live queue.** A Firestore `onSnapshot` listener keeps the list in order by check-in time, with no page refresh.
- **Admin sign-in.** Email and password login through Firebase Auth. A user only gets admin controls if they have a document in the `admins` collection with `role: 'admin'`.
- **Serve and Complete.** Admins move an entry from `waiting` to `serving` to `completed`. Completed entries drop off the screen but stay in Firestore.
- **Firestore security rules.** [`firestore.rules`](firestore.rules) enforces the same limits on the database side: visitors can only create their own entry as `waiting`, only admins can change an entry, the only field they can change is `status`, it can only move `waiting` to `serving` to `completed`, and only admins can delete.
- **Input checks and error handling.** Empty names are ignored, status changes are blocked for non-admins, and failed reads or writes show a message.

## What was provided
Dr. Tulio Llosa provided the Quasar project scaffold, layout, router and build config as starter code.

## Run it
1. `npm install`
2. Create a Firebase project with Email/Password and Anonymous sign-in turned on, and a Firestore database.
3. Copy `src/boot/firebase.example.js` to `src/boot/firebase.js` and add your project's config.
4. Add an `admins/<your-user-uid>` document with `role: "admin"`, and publish `firestore.rules` in the Firebase console (Firestore > Rules).
5. `npx quasar dev`

## Screenshots
_Add one or two screenshots of the queue and the admin view here._
