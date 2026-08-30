Deploy the current project's static build to GitHub Pages. This command is generic — it must not assume this specific repo, framework, or build script; detect everything from the project itself.

Steps to run, in order:

1. **Check for uncommitted changes.** Run `git status`. If there are uncommitted changes, stop and ask the user whether to commit/stash first rather than deploying a mix of committed and uncommitted code. If this directory isn't a git repo at all, stop and ask the user to `git init` and make an initial commit first.

2. **Check the GitHub CLI (`gh`) is installed.** Run `gh --version`. If it's missing, stop — you cannot install it yourself, because installing it requires `sudo` and a real password prompt, which you cannot answer non-interactively. Give the user the install command for their OS (e.g. on Debian/Ubuntu, the official apt-repo steps from https://github.com/cli/cli/blob/trunk/docs/install_linux.md) and ask them to run it themselves, then re-run this command.

3. **Check GitHub login.** Run `gh auth status`. If it reports not logged in, stop — `gh auth login` is an interactive flow (opens a browser or asks for a token), so you cannot drive it yourself. Tell the user to run `gh auth login` in their own terminal and re-run this command once it succeeds.

4. **Identify the target repo and Pages URL.**
   - Run `git remote get-url origin` (ignore errors if it doesn't exist yet).
   - **If `origin` exists:** parse `<owner>/<repo>` out of it (works for both `git@github.com:owner/repo.git` and `https://github.com/owner/repo.git`). Then run `gh repo view <owner>/<repo>` to confirm it actually exists on GitHub — a local remote can point at a repo that was never created or was deleted.
   - **If `origin` doesn't exist, or `gh repo view` shows the repo doesn't exist on GitHub:** you need to create it. This is a visible, hard-to-fully-undo action (creates a real repo under the user's account), so confirm with the user first — propose a repo name (default: the current directory name) and visibility (default: public, since this is a Pages deploy meant to be publicly viewable), then run:
     - If `origin` doesn't exist yet: `gh repo create <owner>/<repo> --public --source=. --remote=origin --push` (creates the repo, wires up `origin`, and pushes the current branch in one step).
     - If `origin` exists but points at a repo that isn't there: `gh repo create <owner>/<repo> --public` to create a repo matching the existing remote URL, then `git push -u origin <current-branch>`.
   - Once the repo is confirmed to exist, determine the Pages URL:
     - If `repo` is literally `<owner>.github.io`, this is a **user/org page**: served from the domain root — base path `/`, Pages URL `https://<owner>.github.io/`.
     - Otherwise this is a **project page**: served from a subpath — base path `/<repo>/`, Pages URL `https://<owner>.github.io/<repo>/`.

5. **Find the static build command and output directory.** Don't assume `npm run build` or a `build/` or `dist/` folder — check what actually exists:
   - Read `package.json` `scripts`. Prefer a script clearly meant for a backend-free/static build (e.g. `build:static`, `build:gh-pages`) if one exists; otherwise use `build`.
   - Determine the output directory from the bundler config if present (`vite.config.*` → `build.outDir`, `next.config.*` → static export dir, `webpack.config.*` → `output.path`, etc.), defaulting to `dist/` (Vite/most tools) or `build/` (CRA-style) if nothing else is found — check which one actually exists after running the build.
   - Determine the package manager from the lockfile present (`package-lock.json` → npm, `pnpm-lock.yaml` → pnpm, `yarn.lock` → yarn, `bun.lock`/`bun.lockb` → bun).

6. **Set the base path for the deploy, without permanently changing the project's default build.** Many bundlers need to know the subpath from step 4 so asset URLs resolve correctly on Pages. Prefer a solution that doesn't affect other build modes (e.g. a dedicated npm script / build mode / env var already wired for this, like a `--mode static` flag with a matching `base` conditional in the bundler config, or a `BASE_PATH`/`PUBLIC_URL` env var the config already reads). If nothing like that exists yet:
   - For a user/org page (base `/`), nothing needs to change.
   - For a project page (base `/<repo>/`), check whether the bundler config already sets `base`/`publicPath`/`basePath` correctly for this repo name. If not, tell the user what's missing and ask before editing their build config — don't silently rewrite it.

7. **Ensure a deploy tool is available.** Check if the `gh-pages` npm package is already a dependency. If not, install it as a dev dependency with the detected package manager.

8. **Build and publish.**
   - Run the static build command found in step 5.
   - Verify the output directory actually has content (e.g. an `index.html`) before publishing — don't publish an empty or stale folder.
   - Publish that directory to the `gh-pages` branch, e.g. `npx gh-pages -d <output-dir>` (or the package-manager-appropriate equivalent, e.g. `bunx gh-pages -d <output-dir>`).

9. **Enable Pages.** Try to enable it automatically via the API: `gh api -X POST repos/<owner>/<repo>/pages -f "source[branch]=gh-pages" -f "source[path]=/"`. Treat a failure that says Pages is already enabled/configured as success. If the call fails for another reason (e.g. insufficient permissions), fall back to telling the user to do it manually once: **Settings → Pages → Source → "Deploy from a branch" → branch `gh-pages` → `/ (root)`**.

10. **Report the result.** Give the user the Pages URL from step 4. Note that GitHub Pages can take a minute or two to update after the `gh-pages` branch push — if they check immediately and see the old version, tell them to wait and hard-refresh.

If the project's repo is renamed or the remote changes, re-run this command — steps 4–6 re-derive the correct repo, URL, and base path each time rather than relying on a hardcoded value.
