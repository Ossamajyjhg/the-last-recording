# Build THE LAST RECORDING APK using only your Android phone

This project includes a GitHub Actions workflow that builds a debug APK in GitHub's cloud. You do not need Android Studio or a computer.

## Steps
1. Sign in to GitHub and create a new repository.
2. Upload the contents of this ZIP to the repository (not the ZIP itself). Make sure the `.github/workflows/android-apk.yml` file is included. If the GitHub mobile upload interface hides dot-folders, use GitHub in your phone browser with Desktop site enabled.
3. Open the repository's **Actions** tab.
4. Select **Build Android APK**, then **Run workflow** (or push to the `main` branch).
5. Wait for the workflow to finish successfully.
6. Open the completed workflow run, find **Artifacts**, and download `the-last-recording-debug-apk`.
7. Extract the downloaded artifact ZIP. Install `app-debug.apk` on your Android phone. Android may ask you to allow installs from that browser/file manager.

## Important
- This creates a debug APK for testing, not a Play Store release.
- The workflow builds the Android project in GitHub's hosted runner; it does not require Android Studio on your phone.
- A successful build is not yet verified. If GitHub reports an error, share the failed log and it can be diagnosed.
