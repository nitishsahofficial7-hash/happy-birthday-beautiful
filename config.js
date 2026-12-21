/* =========================================================
   💖 EDIT THIS FILE TO PERSONALISE THE WEBSITE 💖
   Everything she sees (names, messages, photos, music)
   lives here, so you never need to touch the other files.
   ========================================================= */

window.CONFIG = {
  // Her name (shown on the pages and on the cake)
  herName: "My Love",

  // How you sign the final wish
  signature: "Forever yours, ❤️ Me",

  /* ---------- LANDING PAGE (first thing she sees) ---------- */
  landingLine: "For the most beautiful eyes I know",

  /* ---------- PHOTOS ---------- */
  photos: {
    landing: "photos/landing.jpg", // hearts form this picture, then her eyes blink
    wish:    "photos/3.jpg"        // round photo on top of the final wish card
  },

  /* ---------- 1. BOUQUET ---------- */
  bouquetLine: "Seven roses, one for every reason my heart picks you 🌹",

  /* ---------- 2. CAKE ---------- */
  candles: 5,
  wishText: "Yay! 🎉 I hope every single wish you just made comes true.",

  /* ---------- 3. CUT THE CAKE ---------- */
  cutDoneText: "The first and sweetest slice is all yours 🍰💕",

  /* ---------- 4. OUR PICTURES ----------
     Add as many as you like. "note" shows when she taps the photo.
     Put the image files in the "photos" folder. */
  memories: [
    { photo: "photos/1.jpg", caption: "That smile 🖤",       note: "Still the most colourful thing in my life." },
    { photo: "photos/2.jpg", caption: "Us, out & about",     note: "Every plan is better with you 🫶" },
    { photo: "photos/3.jpg", caption: "Prettiest girl ever", note: "I still can't believe you're mine 😍" },
    { photo: "photos/4.jpg", caption: "Happiest together",   note: "This is what happy looks like 💕" }
  ],

  /* ---------- 5. THE WISH (keep it short and sweet) ---------- */
  wishLines: [
    "Happy Birthday to the girl who makes every day feel like a celebration.",
    "May this year be as beautiful as your smile and as warm as your heart.",
    "I'll love you today, tomorrow, and every birthday after this. 💫"
  ],

  /* ---------- THE SONG (from YouTube) ----------
     Paste the YouTube link of the song. It starts on the first page (after her
     first tap), rises in gently, and fades out after the bouquet page.
     songVolume: 0–100 (kept low and soft). youtubeStart = second to start from. */
  youtubeSong: "https://youtube.com/shorts/1KxlD0894iU",
  youtubeStart: 0,
  songVolume: 35,

  /* ---------- MUSIC (backup) ----------
     Put your favourite song in the "music" folder as "song.mp3".
     If the file isn't found, a built-in music-box tune plays instead. */
  musicFile: "music/song.mp3"
};
