# Contributing to TabWise

Thank you for wanting to contribute! 🎉

## Getting Started

1. **Fork** this repository on GitHub
2. **Clone** your fork locally:
   ```bash
   git clone https://github.com/YOUR_USERNAME/tabwise.git
   cd tabwise
   ```
3. **Load** the extension in Chrome:
   - Go to `chrome://extensions/`
   - Enable Developer mode
   - Click "Load unpacked" → select the `extension/` folder

4. **Make changes** in the `extension/` folder
5. **Reload** the extension after changes (click the refresh icon in `chrome://extensions/`)

## Project Structure

All extension code lives in `extension/`:

| File | Purpose |
|---|---|
| `newtab.html` | New Tab page markup |
| `newtab.css` | All styles (dark/light themes via CSS vars) |
| `newtab.js` | Core logic: spaces, collections, drag & drop, open tabs panel |
| `popup.html/css/js` | Toolbar popup when clicking the extension icon |
| `manifest.json` | Chrome extension configuration |

## Code Style

- **Vanilla JS only** — no frameworks, no build tools
- ES5-compatible syntax (broad compatibility)
- CSS custom properties for all theming
- Comments on non-obvious logic

## Submitting a PR

1. Create a branch: `git checkout -b feature/your-feature`
2. Commit with a clear message: `git commit -m "feat: add keyboard shortcuts"`
3. Push: `git push origin feature/your-feature`
4. Open a Pull Request on GitHub with a description of what you changed and why

## Reporting Bugs

Open an [Issue](../../issues) and include:
- Chrome/Edge version
- Steps to reproduce
- Expected vs actual behavior
- Screenshot if relevant

## Ideas Welcome

Check the [README roadmap](README.md#contributing) for suggested features, or open an issue to propose your own idea before building it.
