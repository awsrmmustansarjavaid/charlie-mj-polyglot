# Publish this repository to GitHub

The source folder is ready to initialize as a Git repository. To publish it under your account:

1. Create a new **public or private** GitHub repository named `charlie-mj-polyglot` (do not initialize it with a README, license or `.gitignore`).
2. From this folder run:

```powershell
git init
git add .
git commit -m "chore: initialize Charlie MJ Polyglot foundation"
git branch -M main
git remote add origin https://github.com/awsrmmustansarjavaid/charlie-mj-polyglot.git
git push -u origin main
```

3. Review the first GitHub Actions run. Resolve any dependency, native-module or Windows packaging issues before inviting users.

If your GitHub username differs, replace the owner in the remote URL. Never commit access tokens, signing certificates, `.env` files, browser profiles or user databases.
