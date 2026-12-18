# Historical assessment

These measurements describe the earlier public build, before the course redesign. They do not measure learner outcomes.

## Free public release assessment, 14 December 2026

The site remains on [GitHub Pages](https://pygroundstudio.github.io/). The following results cover the checked build and the listed scenarios. They are engineering checks, without third-party certification.

### Security and privacy

- The main, account and password reset pages set a content security policy. The main page downloads a fixed set of runtime files and validates wheel digests against the distribution lockfile. The interpreter runs in a worker owned by an opaque, scripts-only sandbox. It receives assets through a private channel. Its document pins the bootstrap script by hash and denies direct network connections. Both the standard interpreter and the ML demo ran in this configuration.
- Local sign-in and reset screens initialized the Firebase modules. The account project and provider configuration are unchanged. The checked-in Firestore rules require ownership of the learner path and restrict stored fields. This review did not independently retrieve production rules or retest every OAuth provider.
- Python execution and scores are for self-study. Use practice data. Browser resource limits still apply. Do not paste passwords or sensitive information in code. Accounts, drafts and reviews can remain cached on a device. Use a private browser profile on a shared computer and close it when finished. [Firebase offline storage guidance](https://firebase.google.com/docs/firestore/manage-data/enable-offline)
- The [CSP guidance](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy) distinguishes page policies from response headers. The local launcher adds nosniff and same-origin framing headers. GitHub manages the public response headers.

### Accessibility

The axe-core 4.10.3 assessment covers selected [WCAG 2.2](https://www.w3.org/TR/WCAG22/) A and AA rules on 22 views at 1366 and 360 CSS pixels. No automated violations or horizontal page overflows remained across the 44 layouts. It examines the page containing the video player. Third-party video content, caption quality and live screen-reader experience need separate human evaluation. The checks cover controls, layout, labels and text contrast where determinable. Background patterns can require visual review. For keyboard editing, press Escape followed by Tab or Shift+Tab to leave the editor. The browser tests also check Shift+Enter, completions and grading.

### Local capacity and limits

- The packed catalog fell from 1,294,331 to 506,907 bytes. A fresh home view requested approximately 1.30 MB of decoded resources. The interpreter and science packages are loaded on demand. These sizes are distinct from compressed transfer counts.
- A synthetic browser profile with 4,140 completed drafts loaded the home view in 232 ms. Navigation across 22 topics had a median of 40 ms and a 95th percentile of 94 ms in one local run.
- Local static requests at 1, 8 and 24 concurrent clients completed 5, 40 and 120 requests respectively without HTTP failures. Their 95th percentile times were 31, 53 and 128 ms. The busiest short run served 278 requests per second. This measures loopback delivery of five core files per client, excluding interpreter downloads and production services.
- The review migration simulation used 4,140 records. Already-synced records caused no migration transactions. Missing rows were reconciled with at most four concurrent transactions. Ordinary Firestore snapshot reads still apply.
- Keep track of traffic in GitHub and reads in Firebase. [GitHub Pages limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits) include a 100 GB monthly soft bandwidth limit. Usage depends on browser caching and how often visitors load science packages. No production stress traffic was sent.

### Repeat the checks

Run from the repository root with Python 3.12+, Node 22+, Chrome and an available local port 8777. In one terminal run `python tools/local.py --science --no-browser --port 8777`. In a second terminal run the following commands. The local browser tests use new profiles. The load test is fixed to loopback.

```sh
npm install --no-save playwright@1.56.1 axe-core@4.10.3
npx playwright install chromium
node --test tests/runner.cjs tests/editor.cjs tests/autocomplete.cjs
node tests/browser.cjs
node tests/accessibility.cjs accessibility-results.json
node tests/scale.cjs
```
