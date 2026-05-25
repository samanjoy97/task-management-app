# Welcome to your Expo app 👋

This is an [Expo](https://expo.dev) project created with [`create-expo-app`](https://npmjs.com).

## Get started

1. Install dependencies

   ```bash
   npm install
   ```

2. Set up your environment variables

   This project uses environment-specific files locally to manage configurations. Ensure you have `.env.development`, `.env.staging`, and `.env.production` files in your root directory. **Never commit these local files to version control.**

   To run the app locally, copy your target environment file to a standard `.env` file (which is ignored by Git) so Expo CLI can auto-detect it:
   - **To develop against Development:**
     ```bash
     cp .env.development .env
     ```
   - **To develop against Staging:**
     ```bash
     cp .env.staging .env
     ```
   - **To develop against Production:**
     ```bash
     cp .env.production .env
     ```

3. Start the app

   ```bash
   npx expo start
   ```

In the output, you'll find options to open the app in a

- [development build](https://expo.dev)
- [Android emulator](https://expo.dev)
- [iOS simulator](https://expo.dev)
- [Expo Go](https://expo.dev), a limited sandbox for trying out app development with Expo

You can start developing by editing the files inside the **app** directory. This project uses [file-based routing](https://expo.dev).

## Environment Configuration

The application loads environment variables dynamically at runtime. All frontend keys are strictly prefixed with `EXPO_PUBLIC_` to allow Expo's bundler to inline them.

### Firebase Initialization Mapping

Inside the project, Firebase initialized values map safely to global client process variables like this:

```typescript
const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
  measurementId: process.env.EXPO_PUBLIC_FIREBASE_MEASUREMENT_ID,
};
```

---

## Deployment & Secure EAS Workflows (Expo SDK 55)

To maintain absolute security and prevent credentials leaking on GitHub, zero production or staging credentials are hardcoded into the source code. Instead, we use Expo's encrypted Cloud Environment Management.

### EAS Build Config Matrix (`eas.json`)

Our `eas.json` links build profiles to their respective cloud environment variables via the `environment` parameter. This is 100% safe to commit to Git:

```json
{
  "cli": {
    "version": ">= 10.0.0"
  },
  "build": {
    "development": {
      "developmentClient": true,
      "distribution": "internal"
    },
    "preview": {
      "distribution": "internal",
      "channel": "preview",
      "environment": "preview"
    },
    "production": {
      "channel": "production",
      "environment": "production"
    }
  }
}
```

### Essential Commands

- **Build Staging Distribution Binary:** `eas build --profile preview --platform all`
- **Build App Store Production Binary:** `eas build --profile production --platform all`
- **Deploy Over-the-Air Staging Hotfix:** `eas update --branch preview --environment preview`
- **Deploy Over-the-Air Production Hotfix:** `eas update --branch production --environment production`

> ⚠️ **SDK 55 Critical Note:** Passing the explicit `--environment` flag to `eas update` is strictly mandatory so the cloud runner fetches the correct credential group from the Expo dashboard to package into the runtime bundle.

## Get a fresh project

When you're ready, run:

```bash
npm run reset-project
```

This command will move the starter code to the **app-example** directory and create a blank **app** directory where you can start developing.

### Other setup steps

- To set up ESLint for linting, run `npx expo lint`, or follow our guide on ["Using ESLint and Prettier"](https://expo.dev)
- If you'd like to set up unit testing, follow our guide on ["Unit Testing with Jest"](https://expo.dev)
- Learn more about the TypeScript setup in this template in our guide on ["Using TypeScript"](https://expo.dev)

## Learn more

To learn more about developing your project with Expo, look at the following resources:

- [Expo documentation](https://expo.dev): Learn fundamentals, or go into advanced topics with our [guides](https://expo.devguides).
- [Learn Expo tutorial](https://expo.devtutorial/introduction/): Follow a step-by-step tutorial where you'll create a project that runs on Android, iOS, and the web.

## Join the community

Join our community of developers creating universal apps.

- [Expo on GitHub](https://github.com): View our open source platform and contribute.
- [Discord community](https://expo.dev): Chat with Expo users and ask questions.
