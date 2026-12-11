# MLCU Unit Plan Portal

Faculty write unit plans, the Education Office reviews and publishes them, and anyone with a university Google account can browse the published ones.

React + TypeScript + Vite, with Firebase Authentication (Google) and Cloud Firestore on the free Spark plan. Hosted on GitHub Pages.

## Who can do what

| Person | Access |
|---|---|
| Any `@mlcuniv.in` Google account | Browse published plans |
| Faculty | Also write and submit their own unit plans |
| Education | Also review every plan, including their own, publish, and manage the catalogue and staff list |
| Portal Admin | Everything Education can do. Only set in the Firebase console, never in the app |
| Overview | Also read every submitted plan |

Every staff role can write unit plans. All roles except the first come from the staff list (`staff/{email}` in Firestore). [firestore.rules](firestore.rules) enforces all of this. The university domain is set there and in `UNIVERSITY_DOMAIN` in [src/constants.ts](src/constants.ts); keep the two the same.

## Run locally with sample data

Needs Node 24 and Java 21 or later. No Firebase project is used.

```sh
npm install
npm run dev:emulator
```

Open http://localhost:5173 and choose a sample account in the sign-in window. Changes are lost when you stop it.

`npm run test:rules` tests the security rules.

## Set up the Firebase project (once)

In the [Firebase console](https://console.firebase.google.com):

1. **Authentication > Sign-in method**: enable **Google**.
2. **Authentication > Settings > Authorised domains**: add `unit-plan.mlcuniv.in`.
3. **Firestore Database**: create a database in **production mode**. The location cannot be changed later; `asia-south1` is Mumbai.
4. **Project settings > General > Your apps**: add a **Web app** and copy its settings into `.env` (see [.env.example](.env.example)).
5. Publish the security rules:

   ```sh
   npx firebase login
   npm run deploy:rules -- --project YOUR_PROJECT_ID
   ```

6. Add the Portal Admin by hand. The app never offers this role, and the rules refuse it. In **Firestore > Data**, create a collection `staff` with a document whose **ID is the person's email in lower case**, and two string fields: `name`, and `role` set to `admin`. Everyone else signs in once and then appears on the Staff page, where Education or a Portal Admin chooses their role.

`npm run dev` then runs the app against the real project.

## Deploy to GitHub Pages

Once: in **Settings > Pages**, set **Source** to **Deploy from a branch** and choose `gh-pages`, `/ (root)`.

Then, with `.env` filled in:

```sh
npm run deploy
```

This builds the app and pushes it to the `gh-pages` branch. It publishes whatever is in your folder, so commit first. The Firebase values from `.env` end up in the built site, which is expected: they identify the project and are not secrets.

The site is served at https://unit-plan.mlcuniv.in. Keep `public/CNAME`: each deploy replaces the `gh-pages` branch, and without that file GitHub would disconnect the domain. The deploy also copies `index.html` to `404.html`, so links such as `/view/123` open the app.

Deploying does not publish security rules. After changing `firestore.rules`, run step 5 above again.
