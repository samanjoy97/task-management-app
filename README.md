# Welcome to your Expo app 👋

This is an [Expo](https://expo.dev) project created with [`create-expo-app`](https://npmjs.com).

## Get started

1. Install dependencies

   ```bash
   npm install
   ```

2. Set up your environment variables

   This project requires specific environment variables to run, especially for Firebase configuration.
   - Create a file named `.env` in the root directory of your project (this file is automatically ignored by Git).
   - Copy the following environment template into your `.env` file and update the values if necessary:

     ```env
     ENVIRONMENT=development
     EXPO_PUBLIC_FIREBASE_API_KEY=AIzaSyD9nNqjanzQKiXMXaH4p5IDojkcWkCPr8E
     EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=://firebaseapp.com
     EXPO_PUBLIC_FIREBASE_PROJECT_ID=task-management-app-4396c
     EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=task-management-app-4396c.firebasestorage.app
     EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=868201927692
     EXPO_PUBLIC_FIREBASE_APP_ID=1:868201927692:web:4063da59cb0a04c6f34a29
     EXPO_PUBLIC_FIREBASE_MEASUREMENT_ID=G-CQ340Q18PD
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

## Deployment & Environments

Environments are handled via a split setup using your local configuration and EAS pipelines:

- **Local Development**: Driven entirely by your local `.env` variables mapped above. Expo CLI automatically injects keys prefixed with `EXPO_PUBLIC_` into your frontend code bundle.
- **Production / Staging Builds**: Configured securely via build profiles inside `eas.json`. Keys are injected into the build binary by the EAS cloud servers during compilation.

### EAS Environment Mapping (`eas.json`)

To ensure cloud builds have access to variables without committing a physical `.env` file to production, map them directly into your `eas.json` profiles:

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
      "env": {
        "ENVIRONMENT": "staging",
        "EXPO_PUBLIC_FIREBASE_API_KEY": "YOUR_STAGING_API_KEY",
        "EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN": "://firebaseapp.com",
        "EXPO_PUBLIC_FIREBASE_PROJECT_ID": "your-staging-app",
        "EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET": "your-staging-app.firebasestorage.app",
        "EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID": "YOUR_STAGING_SENDER_ID",
        "EXPO_PUBLIC_FIREBASE_APP_ID": "1:YOUR_STAGING_APP_ID",
        "EXPO_PUBLIC_FIREBASE_MEASUREMENT_ID": "G-STAGING_ID"
      }
    },
    "production": {
      "channel": "production",
      "env": {
        "ENVIRONMENT": "production",
        "EXPO_PUBLIC_FIREBASE_API_KEY": "AIzaSyD9nNqjanzQKiXMXaH4p5IDojkcWkCPr8E",
        "EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN": "://firebaseapp.com",
        "EXPO_PUBLIC_FIREBASE_PROJECT_ID": "task-management-app-4396c",
        "EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET": "task-management-app-4396c.firebasestorage.app",
        "EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID": "868201927692",
        "EXPO_PUBLIC_FIREBASE_APP_ID": "1:868201927692:web:4063da59cb0a04c6f34a29",
        "EXPO_PUBLIC_FIREBASE_MEASUREMENT_ID": "G-CQ340Q18PD"
      }
    }
  }
}
```

> 💡 **Tip for EAS Updates**: When pushing over-the-air updates, make sure to pass your target profile flag (e.g., `eas update --branch preview --profile preview`) so EAS packs the correct variables into the update runtime bundle.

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
