import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getAnalytics } from "firebase/analytics";

const firebaseConfig = {
    apiKey: "AIzaSyAF7L0B50IH82OOZI0GHlSytgGMu6AkuEw",
    authDomain: "meeting-room-booking-app-16367.firebaseapp.com",
    projectId: "meeting-room-booking-app-16367",
    storageBucket: "meeting-room-booking-app-16367.firebasestorage.app",
    messagingSenderId: "646481214210",
    appId: "1:646481214210:web:0bb355a0647b41623ea01b",
    measurementId: "G-TZT8NVFHVC",
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
