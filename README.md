<div align="center">

<img src="extension/icon128.png" width="80" height="80" alt="TabWise Logo" />

# TabWise

**A free, open-source alternative to Toby — organize your browser tabs into beautiful collections.**

[![License: MIT](https://img.shields.io/badge/License-MIT-7c5cfc.svg)](LICENSE)
[![Manifest V3](https://img.shields.io/badge/Manifest-V3-blue.svg)](https://developer.chrome.com/docs/extensions/mv3/intro/)
[![Chrome](https://img.shields.io/badge/Chrome-Supported-green.svg)](https://chrome.google.com/webstore)
[![Edge](https://img.shields.io/badge/Edge-Supported-green.svg)](https://microsoftedge.microsoft.com/addons)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](CONTRIBUTING.md)

---

![TabWise Screenshot](assets/screenshots/preview.png)

</div>

## ✨ Features

- 🗂 **Collections** — group your links into named collections with custom icons & colors
- 🌐 **Spaces** — organize collections into separate workspaces (Work, Personal, etc.)
- 📑 **Open Tabs Panel** — see all your open tabs grouped by window, save them in one click
- ↕️ **Drag to Reorder** — drag cards to rearrange collection order
- 🔍 **Search** — instantly filter links across all collections
- 🌙☀️ **Dark & Light Mode** — toggle between themes, preference is saved
- 💾 **Local Storage** — all data stays on your machine, zero servers
- 🎨 **Rainbow accent** — subtle animated rainbow gradient on borders

## 🆓 Free vs Toby

| Feature | Toby ($6/mo) | TabWise (Free) |
|---|:---:|:---:|
| New Tab dashboard | ✅ | ✅ |
| Collections | ✅ | ✅ |
| Multiple Spaces | ✅ | ✅ |
| Save all tabs | ✅ | ✅ |
| Open tabs panel | ✅ | ✅ |
| Drag to reorder | ✅ | ✅ |
| Search links | ✅ | ✅ |
| Dark / Light mode | ✅ | ✅ |
| Local-only storage | ❓ | ✅ |
| Open source | ❌ | ✅ |
| Team sharing | ✅ | ❌ |
| Price | $6/month | **Free** |

## 🚀 Installation

### Chrome / Edge (Developer Mode)

1. Download or clone this repo
   ```bash
   git clone https://github.com/YOUR_USERNAME/tabwise.git
   ```

2. Open Chrome and go to:
   ```
   chrome://extensions/
   ```

3. Enable **Developer mode** (toggle in top-right corner)

4. Click **"Load unpacked"**

5. Select the **`extension`** folder inside this repo

6. Open a new tab — TabWise is ready! ⚡

### Microsoft Edge

Same steps, but go to `edge://extensions/` instead.

## 📁 Project Structure

```
tabwise/
├── extension/              # Chrome extension files
│   ├── manifest.json       # Extension config (MV3)
│   ├── newtab.html         # New Tab page
│   ├── newtab.css          # Styles
│   ├── newtab.js           # Main logic (spaces, collections, drag & drop)
│   ├── popup.html          # Toolbar popup
│   ├── popup.css           # Popup styles
│   ├── popup.js            # Popup logic
│   ├── icon16.png          # Extension icons
│   ├── icon48.png
│   └── icon128.png
├── assets/
│   └── screenshots/        # Preview images
├── README.md
├── LICENSE
└── .gitignore
```

## 🛠 Tech Stack

- **Vanilla JS** — zero dependencies, zero build step
- **CSS Custom Properties** — full dark/light theming
- **Chrome Extensions Manifest V3** — latest standard
- **Chrome Storage API** — persistent local data
- **HTML5 Drag & Drop API** — native reordering

## 🤝 Contributing

Contributions are welcome! Here's how:

1. Fork the repo
2. Create your branch: `git checkout -b feature/my-feature`
3. Commit your changes: `git commit -m 'Add my feature'`
4. Push to the branch: `git push origin feature/my-feature`
5. Open a Pull Request

### Ideas for contributions
- [ ] Export / import collections as JSON
- [ ] Keyboard shortcuts
- [ ] Firefox support
- [ ] Sync across devices (optional cloud)
- [ ] Collection tags / filtering
- [ ] Link preview on hover

## 📝 License

MIT © [Your Name](https://github.com/YOUR_USERNAME)

See [LICENSE](LICENSE) for details.

---

<div align="center">

Made with ❤️ as a free alternative to Toby

**[⭐ Star this repo](https://github.com/YOUR_USERNAME/tabwise)** if you find it useful!

</div>
