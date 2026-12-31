import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';

const firebaseConfig = {
    apiKey: "AIzaSyCC2Wt7HYu8ZIzdfkzi1G4cSHnKskLcYZ4",
    authDomain: ["smart-streetlight-b3874", "firebaseapp.com"].join("."),
    projectId: "smart-streetlight-b3874",
    storageBucket: "smart-streetlight-b3874.firebasestorage.app",
    messagingSenderId: "837860353375",
    appId: "1:837860353375:web:1cf14103404addd2dd02ea"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
