# MLCU Unit Plan Portal

Faculty write unit plans, the Education Office reviews and publishes them, and anyone with a university Google account can browse the published ones.

React + TypeScript + Vite, with Firebase Authentication (Google) and Cloud Firestore on the free Spark plan. Hosted on GitHub Pages.

## Who can do what

| Person | Access |
|---|---|
| Any `@mlcuniv.in` Google account | Browse published plans |
| Faculty | Also create, edit and submit their own plans |
| Education | Also review, publish, and manage the catalogue and staff list |
| Overview | Also read every submitted plan |

The last three roles come from the staff list (`staff/{email}` in Firestore). [firestore.rules](firestore.rules) enforces all of this. The university domain is set there and in `UNIVERSITY_DOMAIN` in [src/constants.ts](src/constants.ts); keep the two the same.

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
2. **Authentication > Settings > Authorised domains**: add `xlement-lab.github.io`.
3. **Firestore Database**: create a database in **production mode**. The location cannot be changed later; `asia-south1` is Mumbai.
4. **Project settings > General > Your apps**: add a **Web app** and copy its settings into `.env` (see [.env.example](.env.example)).
5. Publish the security rules:

   ```sh
   npx firebase login
   npm run deploy:rules -- --project YOUR_PROJECT_ID
   ```

6. Add the first Education account by hand, because only Education can add staff. In **Firestore > Data**, create a collection `staff` with a document whose **ID is the person's email in lower case**, and two string fields: `name`, and `role` set to `education`. That person can add everyone else on the Staff page.

`npm run dev` then runs the app against the real project.

## Deploy to GitHub Pages

1. **Settings > Pages**: set **Source** to **GitHub Actions**.
2. **Settings > Secrets and variables > Actions > Variables**: add the four `VITE_FIREBASE_...` values from `.env`. They identify the project and are visible in any Firebase web app, so they are not secrets.
3. Push to `main`. [The workflow](.github/workflows/deploy.yml) builds and publishes the site.

The workflow does not publish security rules. After changing `firestore.rules`, run step 5 above again.
