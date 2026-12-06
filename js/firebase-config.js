/* ==========================================================
   Firebase project config (Google sign-in + Firestore)
   Firebase console → Project settings → Your apps → Web app → SDK setup and configuration.
   These values are not secrets: firestore.rules is what protects the data.
   Leave it null and the site runs exactly as before, with progress kept only in this browser.
   ========================================================== */

window.FIREBASE_CONFIG = {
    apiKey: "AIzaSyA2dnHBWRAyt59Mbh4EKJgD_LwgH_aF8vk",
    authDomain: "codeflow-academy-bd17c.firebaseapp.com",
    projectId: "codeflow-academy-bd17c",
    storageBucket: "codeflow-academy-bd17c.firebasestorage.app",
    messagingSenderId: "314242345857",
    appId: "1:314242345857:web:90b7e84b41941ef1119680"
  };

// window.FIREBASE_CONFIG = {
//   apiKey: "…",
//   authDomain: "your-project.firebaseapp.com",
//   projectId: "your-project",
//   storageBucket: "your-project.firebasestorage.app",
//   messagingSenderId: "…",
//   appId: "…",
// };
