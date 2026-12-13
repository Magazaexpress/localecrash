# LocaleCrash

**Find the button that breaks in another language.** Try longer labels and right-to-left text before translations arrive. When they do, catch missing keys and renamed placeholders in CI.

![Button lab showing a checkout button that fits English but clips expanded and RTL text](preview.png)

[Download the demo](https://github.com/Magazaexpress/localecrash/archive/refs/heads/main.zip) · [Agent skill](skills/localecrash/SKILL.md) · [Contribute a case](CONTRIBUTING.md)

Extract the ZIP and open **demo.html** beside core.js. Type a label and drag the width slider. The page measures overflow in your browser. Everything runs locally.

## Try the CLI

Node.js 18+ with zero dependencies. No install step.

```sh
git clone https://github.com/Magazaexpress/localecrash.git
cd localecrash
node cli.js long examples/en.json
node cli.js check examples/en.json examples/ar.json
node cli.js check examples/en.json examples/fr-broken.json
```

The last command intentionally exits with code 1. The French greeting changed the variable the app supplies, and the remove action disappeared.

```text
tokens   "/cart/greeting" {"expected":["{{name}}"],"actual":["{{nom}}"]}
missing  "/cart/remove"
```

## Use your own JSON

| Command | Result |
| --- | --- |
| `node cli.js long en.json > expanded.json` | Accents, brackets and roughly 50% padding on text runs |
| `node cli.js accent en.json` | Accents and brackets to spot hardcoded strings |
| `node cli.js rtl en.json > stress.json` | Arabic markers and isolated RTL runs for mixed-direction testing |
| `node cli.js check en.json fr.json --json` | JSON Pointer paths for missing, extra, blank, type and token differences |

Use a new filename for output. Redirecting into your source file can erase it. Use `-` once to read stdin. Exit codes are 0 for success, 1 for differences and 2 for input or usage errors.

Load a generated file as a temporary locale in your app. For RTL, also set `dir="rtl"` on the document. Check real translations before shipping. The demo measures its own sample buttons only.

### Run in CI

After checking out your project and setting up Node, keep a reviewed copy of cli.js and core.js together under tools/localecrash. Add this step to your workflow.

```yaml
- name: Check French translations
  run: node tools/localecrash/cli.js check locales/en.json locales/fr.json
```

### Use with an agent

Copy [skills/localecrash](skills/localecrash) into your project's `.claude/skills/` or `.agents/skills/` directory. Keep this checkout accessible and give the agent its path.

> Use LocaleCrash from ./tools/localecrash to compare en.json and ar.json. Test the cart at 360px with expanded labels and RTL. Report what you actually saw.

## What it understands

Nested JSON objects and arrays, simple `{name}`, `{{name}}`, `${name}`, basic printf tokens like `%s` and `%1$d`, simple HTML tags and HTTP(S) URLs. Named tokens can move. Repeated tokens count. Tags and URLs are compared literally, so review intentional changes.

This is a lightweight pattern matcher. It cannot validate HTML nesting, ICU plurals, escaped syntax or translation quality. Use plain display strings. Generated pseudo-locales can change routes or other machine-readable values.

## Help reproduce a bug

Have a label that broke a layout or a token the checker missed? [Share a minimal, anonymized case](CONTRIBUTING.md). Run `node --test` to verify changes.

[MIT license](LICENSE)
