/* =========================================================
   💖 EDIT THIS FILE TO PERSONALISE THE WEBSITE 💖
   Everything she sees (names, messages, photos, letter, music)
   lives here, so you never need to touch the other files.
   ========================================================= */

window.CONFIG = {
  // Her name (shown on the pages and in the letter heading)
  herName: "My Love",

  // How you sign the final letter
  signature: "Forever yours, ❤️ Me",

  /* ---------- PHOTOS used around the site ---------- */
  photos: {
    intro:   "photos/3.jpg",  // inside the envelope card
    balloon: "photos/4.jpg",  // hidden behind the balloons on page 1
    game:    "photos/2.jpg",  // slowly appears while she catches hearts
    gift:    "photos/2.jpg",  // pops out of the gift box
    letter:  "photos/1.jpg"   // header + background of the final letter
  },
  giftCaption: "You + Me = 💖",

  /* ---------- PAGE 1: Pop the balloons ----------
     Each letter is hidden in a balloon. Spaces are allowed.
     Keep it short (about 6–10 letters) so it fits on phones. */
  secretMessage: "I LOVE YOU",
  balloonDoneText: "…and that smile of yours is my favourite thing in the whole world 🌙✨",

  /* ---------- PAGE 2: Birthday cake ---------- */
  candles: 5,
  wishText: "Yay! 🎉 I hope every single wish you just made comes true. You deserve the whole world, and I'll spend forever trying to give it to you.",

  /* ---------- PAGE 3: Catch the hearts ----------
     Each heart she catches reveals one reason.
     The number of reasons = the number of hearts she needs to catch. */
  reasons: [
    "Your smile makes my whole day better 😊",
    "You laugh at my terrible jokes 🤭",
    "You're the kindest person I know 🌷",
    "You make ordinary days feel magical ✨",
    "Your hugs fix everything 🤗",
    "You believe in me, even when I don't 💪",
    "You're my favourite person to talk to 📱",
    "Because you're simply YOU 💖"
  ],

  /* ---------- PAGE 4: Memories ----------
     "note" is what appears when she flips the polaroid. */
  memories: [
    { photo: "photos/1.jpg", caption: "That smile 🖤",        note: "Black & white, and still the most colourful thing in my life." },
    { photo: "photos/2.jpg", caption: "Us, out & about",      note: "Every plan is better when it's with you 🫶" },
    { photo: "photos/3.jpg", caption: "Prettiest girl ever",  note: "I still can't believe you're mine 😍" },
    { photo: "photos/4.jpg", caption: "Happiest together",    note: "This is what happy looks like. You and me. 💕" }
  ],

  /* ---------- FINAL SURPRISE: the letter ----------
     Each item is one paragraph. It types itself out. */
  letter: [
    "Happy Birthday, my love! 🎂",
    "Today is all about you: the girl who makes my heart do silly little flips every time she looks at me.",
    "Thank you for every laugh, every hug, every late-night talk and every moment you choose to share with me. Life is so much sweeter with you in it.",
    "I hope this year brings you as much happiness as you bring me every single day. I'll be right here, cheering you on, holding your hand, and loving you more with each day.",
    "Now go make a wish… although mine already came true when I met you. 💫"
  ],

  /* ---------- MUSIC ----------
     Put your favourite song in the "music" folder as "song.mp3"
     (or change the path below). If the file isn't found, a cute
     built-in music-box tune plays instead, so it always has music. */
  musicFile: "music/song.mp3"
};
