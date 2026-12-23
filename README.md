# ci-cd-demo

I built this repo to practice CI/CD hands-on instead of just reading docs and watching tutorials.

The app itself is tiny on purpose: a static page with basic calculator. Keeping the code simple let me focus on the GitHub Actions pipeline, automated testing, and getting a real deployment working on Cloudflare.

**Live demo:** https://ci-cd-demo.mr-dahoumonir.workers.dev

## How it works

I separated the math logic (`public/math.js`) from the UI (`public/index.html`) so Node.js can test it directly without needing a browser or external libraries like Jest.

Whenever code is pushed to `main`, `.github/workflows/deploy.yml` runs two jobs:

1. **Test:** Sets up Node 20 and runs `npm test` (`node --test`). It checks all four math operations, division by zero, and invalid inputs.
2. **Deploy:** Waits for the tests (`needs: test`). If a single test fails, the deploy job gets skipped. If everything passes, `cloudflare/wrangler-action@v4` pushes the `public/` folder to Cloudflare Workers using `wrangler.toml` and my GitHub Secrets (`CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`).

Pull requests only run the tests and never deploy.

## Project layout

text
ci-cd-demo/
├── .github/workflows/deploy.yml   # CI/CD pipeline
├── docs/images/                   # Screenshots from debugging
├── public/
│   ├── index.html                 # Frontend
│   └── math.js                    # Pure math functions (ES module)
├── math.test.js                   # Unit tests using node:test
├── package.json
├── wrangler.toml                  # Cloudflare Workers static assets config
└── README.md


## Running locally

Requires Node.js 18+.

Run the tests:
bash
npm test


Preview the site (needs a local server because of ES modules):
bash
npx serve public


## Everything that broke along the way

Getting a "simple" pipeline to actually go green took a bit of debugging. Keeping these notes here for future reference.



### 1. GitHub Actions didn't trigger at all
I pushed the workflow file, opened the Actions tab, and saw nothing. Just the default "Get started with GitHub Actions" screen.

![Repo root showing .github instead of .github/workflows](docs/images/01-repo-root-missing-workflows.png)
![GitHub Actions tab showing no detected workflows](docs/images/01-actions-tab-empty.png)

Looking at the repo root gave it away: it showed `.github` instead of `.github/workflows`. I had saved `deploy.yml` directly inside `.github/` by mistake.

**Fix:** Moved it into `.github/workflows/deploy.yml`. Once GitHub picked it up, I intentionally broke `add()` to do subtraction (`a - b`) and pushed it just to make sure the test gate actually stopped the deploy. It failed right on cue and blocked deployment.

### 2. The unhelpful `exit code 1`
After fixing `add()` back to normal, the tests passed and the deploy job finally ran, only to fail with `failed with exit code 1` and zero explanation.

![Collapsed Wrangler error showing only exit code 1](docs/images/02-wrangler-collapsed-error.png)

**Fix:** GitHub Actions collapses grouped CLI output by default. Expanding `Running Wrangler Commands` exposed the real error lines underneath.

### 3. Pages vs. Workers mismatch (`code: 8000007`)
Inside the expanded logs, Wrangler was failing with `Project not found [code: 8000007]` against `/pages/projects/ci-cd-demo`.

![Expanded Wrangler log showing Project not found code 8000007](docs/images/03-project-not-found-8000007.png)
![Cloudflare Dashboard showing ci-cd-demo created as a Worker](docs/images/04-cloudflare-worker-dashboard.png)

Turns out when I uploaded the folder in Cloudflare's dashboard, I created a **Cloudflare Worker with Static Assets** (`*.workers.dev`), not a **Cloudflare Pages** project (`*.pages.dev`). Since my workflow ran `wrangler pages deploy`, it was hitting the wrong Cloudflare API completely.

**Fix:** Decided to stick with Workers instead of recreating the project:
- Generated a new scoped API token (`githubaction`) with **Edit Cloudflare Workers** permissions (and immediately revoked the previous token after accidentally pasting it while debugging).
- Updated `CLOUDFLARE_API_TOKEN` in GitHub Secrets.
- Added `wrangler.toml` pointing `[assets]` to `./public`.
- Switched the workflow to `cloudflare/wrangler-action@v4` with `command: deploy`.

![Creating a scoped Cloudflare API token for GitHub Actions](docs/images/05-cloudflare-create-token.png)

### 4. Two `deploy.yml` files
Even after changing the workflow and adding `wrangler.toml`, GitHub Actions was *still* running `wrangler pages deploy` and warning me that `wrangler.toml` was missing `pages_build_output_dir`.


![Wrangler detecting wrangler.toml while still executing pages deploy](docs/images/06-wrangler-toml-ignored-by-pages.png)
![VS Code Explorer showing duplicate deploy.yml files](docs/images/07-duplicate-deploy-yml.png)

Checked VS Code and realized I had two copies: `.github/deploy.yml` and `.github/workflows/deploy.yml`. I had been editing the stray one while GitHub kept running the old Pages version inside `workflows/`.

**Fix:** Overwrote the old file and deleted the duplicate in one go with `git mv -f .github/deploy.yml .github/workflows/deploy.yml`.

### 5. Broken YAML indentation
One last hiccup: when copying the updated workflow, every `- name:` line lost its indentation and sat at column 0 under `steps:`. Fixed the spacing to proper 2-space nesting, pushed, and both jobs finally turned green.

## What stuck with me

- Always test the failure path. A CI pipeline isn't really tested until a broken commit proves it can block a deploy.
- Expand the collapsed logs before guessing what went wrong.
- Never paste live API tokens anywhere while troubleshooting; if it happens, revoke and rotate right away.
- Pay attention to whether Cloudflare is creating a Worker or a Pages project—they look similar in the dashboard now, but Wrangler treats them differently.