# Sail Sim website

The [public website](https://liuyang1520.github.io/sail-sim-site/) for
[Sail Sim](https://apps.apple.com/app/id6796921510), a real-time ocean
passage for iPhone and iPad. The app and widget appear as **Sail** on the device.

## Pages

- `/` — product overview
- `/privacy/` — App Store privacy policy
- `/support/` — support information and frequently asked questions

Feedback and issue reports are accepted in this repository’s
[GitHub Issues](https://github.com/liuyang1520/sail-sim-site/issues).

## Development

The site is plain HTML and CSS with no build step, remote dependencies,
analytics, or client-side JavaScript. Serve the repository root with any static
HTTP server to preview it locally.

Pull requests to `main` run Chrome checks for the four HTML pages, including
the 404 page. To run the same checks locally with Node.js and Chrome installed,
run these commands from the repository root.

```sh
test_dir=$(mktemp -d)
npm install --prefix "$test_dir" --ignore-scripts playwright-core@1.64.0
NODE_PATH="$test_dir/node_modules" node .github/check-site.cjs
```

The checks use local files. Before changing the release shown on the support
page, confirm the version and minimum OS on the live App Store listing.
Commits to `main` deploy through `.github/workflows/pages.yml`.

## Rights

The source code and assets in this repository are publicly viewable for hosting
purposes. No license is granted to copy, modify, redistribute, or reuse them.

© 2026 Sail. All rights reserved.
