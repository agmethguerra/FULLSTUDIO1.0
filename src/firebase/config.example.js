// FullStudio — Firebase Config EJEMPLO
// Copia este archivo como config.js y rellena con tus credenciales reales.
// NUNCA subas config.js a Git — está en .gitignore.

const firebaseConfig = {
    apiKey:            "TU_API_KEY",
    authDomain:        "TU_PROYECTO.firebaseapp.com",
    projectId:         "TU_PROYECTO",
    storageBucket:     "TU_PROYECTO.firebasestorage.app",
    messagingSenderId: "TU_MESSAGING_SENDER_ID",
    appId:             "TU_APP_ID"
};

firebase.initializeApp(firebaseConfig);

const auth = firebase.auth();
const db   = firebase.firestore();

(async () => {
  try {
    await auth.setPersistence(firebase.auth.Auth.Persistence.LOCAL);
  } catch (e) {
    console.warn('No se pudo configurar persistencia:', e.message);
  }
})();
