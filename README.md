# Welcome to your Expo app 👋

This is an [Expo](https://expo.dev) project created with [`create-expo-app`](https://npmjs.com).

## Get started

1. Install dependencies

   ```bash
   npm install
   ```

2. Link your local environment variables

   This project leverages the modern Expo SDK 55 environment system. Instead of tracking multiple local `.env` files, environment keys are safely stored in the Expo Dashboard and pulled down as needed.
   - To set up your local development environment (automatically creates a git-ignored `.env.local` file):
     ```bash
     eas env:pull --environment development
     ```
   - _Optional:_ If you ever need to locally test against the staging/preview database:
     ```bash
     eas env:pull --environment preview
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

Environments are cleanly managed by linking build pipelines directly to the Expo cloud environment configurations.

### Production & Staging Setup (`eas.json`)

Our `eas.json` is configured to automatically download and bake the correct `EXPO_PUBLIC_` keys during compilation. No local `.env` files are needed on build servers or CI/CD pipelines.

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

- **Build Staging App:** `eas build --profile preview --platform all`
- **Build Production App:** `eas build --profile production --platform all`
- **Deploy Staging Update:** `eas update --branch preview --environment preview`
- **Deploy Production Update:** `eas update --branch production --environment production`

> ⚠️ **Important for Expo SDK 55:** The `--environment` flag is strictly required when executing `eas update` to ensure over-the-air hotfixes bundle the correct variable environments.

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
