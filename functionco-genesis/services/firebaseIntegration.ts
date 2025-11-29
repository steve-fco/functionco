
// Global types for Firebase (loaded via CDN in index.html)
declare global {
  interface Window {
    firebase: any;
  }
}

// ------------------------------------------------------------------
// CONFIGURATION
// ------------------------------------------------------------------
const firebaseConfig = {
  apiKey: "AIzaSyBCXUWRnvFD05samXlcrwjIsdAx1PkkN3M",
  authDomain: "functionco-genesis-998a4.firebaseapp.com",
  projectId: "functionco-genesis-998a4",
  storageBucket: "functionco-genesis-998a4.firebasestorage.app",
  messagingSenderId: "230242261182",
  appId: "1:230242261182:web:e160005c248b0ff847e6ef",
  measurementId: "G-9PT41BED9M"
};

let isInitialized = false;

// Helper to wait for Firebase script to load
const waitForFirebase = async (retries = 20, delay = 200): Promise<boolean> => {
    if (window.firebase) return true;
    if (retries === 0) return false;
    return new Promise(resolve => setTimeout(async () => {
        resolve(await waitForFirebase(retries - 1, delay));
    }, delay));
};

export const firebaseService = {
  init: async () => {
    const loaded = await waitForFirebase();
    if (!loaded) {
        console.error("Firebase SDK failed to load from CDN.");
        return;
    }

    if (window.firebase && !window.firebase.apps.length) {
      try {
        window.firebase.initializeApp(firebaseConfig);
        isInitialized = true;
        console.log("Firebase Initialized");
      } catch (e) {
        console.error("Firebase Init Error (Check Config):", e);
      }
    } else if (window.firebase && window.firebase.apps.length) {
        isInitialized = true;
    }
  },

  signInWithGoogle: async () => {
    const loaded = await waitForFirebase();
    if (!loaded) throw new Error("Firebase SDK not loaded");
    
    // Ensure init
    if (!isInitialized) await firebaseService.init();

    const provider = new window.firebase.auth.GoogleAuthProvider();
    
    // Request scopes for Google Drive, Sheets, and Docs
    provider.addScope('https://www.googleapis.com/auth/drive.file');
    provider.addScope('https://www.googleapis.com/auth/spreadsheets');
    provider.addScope('https://www.googleapis.com/auth/documents');
    provider.addScope('profile');
    provider.addScope('email');

    try {
      const result = await window.firebase.auth().signInWithPopup(provider);
      
      // Robustly get Access Token
      // Try result.credential first (common in compat)
      let accessToken = result.credential?.accessToken;

      // Fallback to credentialFromResult (standard way for Google provider)
      if (!accessToken && window.firebase.auth.GoogleAuthProvider.credentialFromResult) {
          const credential = window.firebase.auth.GoogleAuthProvider.credentialFromResult(result);
          accessToken = credential?.accessToken;
      }
      
      // User Info
      const user = result.user;

      if (!accessToken) {
          console.warn("No access token returned from Google Sign-In. Drive/Sheets features may not work.");
      }

      return { user, accessToken };
    } catch (error: any) {
      console.error("Firebase Sign In Error", error);
      throw error;
    }
  },

  logout: async () => {
    if (window.firebase) {
      await window.firebase.auth().signOut();
    }
  },

  getCurrentUser: () => {
      return window.firebase?.auth().currentUser;
  }
};
