import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
import { getFunctions } from "firebase/functions";

const firebaseConfig = {
  apiKey: "AIzaSyAdwwEa6lYo78flKCxgcj1f_7KpsNyGIoA",
  authDomain: "texstich-c4980.firebaseapp.com",
  projectId: "texstich-c4980",
  storageBucket: "texstich-c4980.firebasestorage.app",
  messagingSenderId: "851031771590",
  appId: "1:851031771590:web:eca2f69c10dd55eef94ac7",
};

// Initialize Firebase
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);
const functions = getFunctions(app, "asia-south1"); // standard for Razorpay/India region or default. We can also let it use default if region is default.

export { app, auth, db, storage, functions };
export default app;
