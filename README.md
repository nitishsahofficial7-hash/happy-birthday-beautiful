# 💖 Happy Birthday Website

A cute, interactive birthday surprise with four pages and background music.

| Page | Activity | Surprise |
|------|----------|----------|
| Intro | Tap "Open it" | Confetti, and the music starts |
| 1. Balloons 🎈 | Pop the balloons | Each pop reveals one letter of a secret message ("I LOVE YOU") |
| 2. Cake 🎂 | Tap the flames, or blow into the mic | "Happy Birthday" plays, then fireworks and a wish message |
| 3. Catch my love 💕 | Move the basket to catch falling hearts | Each heart reveals a reason you love her |
| 4. Memories 📸 | Flip the polaroid photos, then tap the gift 3 times | A love letter types itself out, with fireworks |

## ✏️ Personalise it

You only need to edit **`config.js`**: her name, the secret message, the reasons, the photo captions, the letter and your signature.

- **Photos:** they're in `photos/`. The `photos` section of `config.js` sets which photo appears where: the envelope, behind the balloons, in the heart game, in the gift and in the letter. The `memories` list sets the polaroids.
- **Music:** put a song in `music/` as `song.mp3`. Without one, a built-in music-box tune plays.

To preview, double-click `index.html`. To jump straight to one page while testing, add `#p1`, `#p2`, `#p3` or `#p4` to the end of the address.
Note that the mic only works once the site is online, because browsers require https.

## 🚀 Put it on GitHub Pages

1. Create a new repository on GitHub, for example `happy-birthday`.
2. Upload every file in this folder, keeping the `photos/` and `music/` folders.
   On github.com: **Add file → Upload files**, then drag everything in.
3. Go to **Settings → Pages**.
4. Under *Build and deployment*, set **Source: Deploy from a branch**, **Branch: `main`**, folder **`/ (root)`**, and click **Save**.
5. After a minute or two, the site is live at
   `https://<your-username>.github.io/happy-birthday/`

Or use the command line:

```bash
git init
git add .
git commit -m "Birthday surprise"
git branch -M main
git remote add origin https://github.com/<your-username>/happy-birthday.git
git push -u origin main
```

> 💡 GitHub Pages sites are public. Anyone with the link can see her photos.
