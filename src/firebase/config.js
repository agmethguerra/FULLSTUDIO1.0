// FullStudio — Firebase Config
// Reemplaza estos valores con los de tu proyecto en Firebase Console
const firebaseConfig = {
    apiKey: "AIzaSyBk07o6FqV5ni-oOivFSI-pztSrKDDx-uk",
    authDomain: "fullstudio.firebaseapp.com",
    projectId: "fullstudio",
    storageBucket: "fullstudio.firebasestorage.app",
    messagingSenderId: "844734087207",
    appId: "1:844734087207:web:c4e299b4d0cb7fac888e02"
};

// Inicializar Firebase
firebase.initializeApp(firebaseConfig);

// Exportar servicios globales
const auth = firebase.auth();
const db = firebase.firestore();

// Configurar persistencia local (mantiene sesión al recargar)
// Envuelto en async IIFE para evitar unhandled promise rejection
(async () => {
  try {
    await auth.setPersistence(firebase.auth.Auth.Persistence.LOCAL);
  } catch (e) {
    console.warn('No se pudo configurar persistencia:', e.message);
  }
})();
