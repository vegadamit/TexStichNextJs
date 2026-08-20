"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import {
  User,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut as firebaseSignOut,
  sendPasswordResetEmail,
  signInWithPopup,
  signInWithRedirect,
  GoogleAuthProvider,
  updateProfile,
  onAuthStateChanged,
} from "firebase/auth";
import { doc, getDoc, setDoc, updateDoc } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { auth, db, storage } from "@/firebase/firebaseClient";
import { UserModel } from "@/models/user";
import toast from "react-hot-toast";

interface AuthContextType {
  user: User | null;
  userModel: UserModel | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, name: string) => Promise<void>;
  logout: () => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  sendPasswordReset: (email: string) => Promise<void>;
  updateProfilePicture: (file: File) => Promise<void>;
  removeProfilePicture: () => Promise<void>;
  saveAccountDetails: (name: string, phone: string, address: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [userModel, setUserModel] = useState<UserModel | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchUserModel = async (uid: string) => {
    try {
      const docRef = doc(db, "users", uid);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        const data = docSnap.data();
        if (data.role !== "customer") {
          await firebaseSignOut(auth);
          toast.error("Access Denied: This account is not registered as a customer.");
          return null;
        }
        return {
          id: uid,
          name: data.name || "Customer",
          email: data.email || "",
          role: data.role || "customer",
          phone: data.phone || "",
          avatar: data.photoUrl || data.profileImage || data.avatar || "",
        } as UserModel;
      } else {
        // Fallback: create user doc in firestore
        const defaultUser: UserModel = {
          id: uid,
          name: auth.currentUser?.displayName || "Customer",
          email: auth.currentUser?.email || "",
          role: "customer",
        };
        await setDoc(docRef, defaultUser);
        return defaultUser;
      }
    } catch (e) {
      console.error("Error fetching user model: ", e);
      return null;
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        const model = await fetchUserModel(currentUser.uid);
        setUserModel(model);
      } else {
        setUserModel(null);
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const login = async (email: string, password: string) => {
    setLoading(true);
    try {
      const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
      const model = await fetchUserModel(cred.user.uid);
      if (model) {
        setUserModel(model);
        toast.success(`Welcome back, ${model.name}!`);
      }
    } catch (e: any) {
      toast.error(e.message || "Login failed. Please check credentials.");
      throw e;
    } finally {
      setLoading(false);
    }
  };

  const signUp = async (email: string, password: string, name: string) => {
    setLoading(true);
    try {
      const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
      await updateProfile(cred.user, { displayName: name.trim() });
      
      const defaultUser: UserModel = {
        id: cred.user.uid,
        name: name.trim(),
        email: email.trim(),
        role: "customer",
      };
      await setDoc(doc(db, "users", cred.user.uid), defaultUser);
      setUserModel(defaultUser);
      toast.success("Account created successfully!");
    } catch (e: any) {
      toast.error(e.message || "Sign up failed.");
      throw e;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    setLoading(true);
    try {
      await firebaseSignOut(auth);
      setUser(null);
      setUserModel(null);
      toast.success("Logged out successfully.");
    } catch (e: any) {
      toast.error(e.message || "Logout failed.");
    } finally {
      setLoading(false);
    }
  };

  const signInWithGoogle = async () => {
    setLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      let cred;
      try {
        cred = await signInWithPopup(auth, provider);
      } catch (popupErr: any) {
        console.warn("Google signInWithPopup failed, falling back to signInWithRedirect:", popupErr);
        if (
          popupErr.code === "auth/popup-blocked" ||
          popupErr.code === "auth/operation-not-supported-in-this-environment" ||
          popupErr.code === "auth/popup-closed-by-user" ||
          (typeof navigator !== "undefined" && /webview|wv|ipod|iphone|ipad|android/i.test(navigator.userAgent))
        ) {
          await signInWithRedirect(auth, provider);
          return; // Stop execution as browser redirects
        }
        throw popupErr;
      }

      const currentUser = cred.user;
      
      const docRef = doc(db, "users", currentUser.uid);
      const docSnap = await getDoc(docRef);
      
      if (!docSnap.exists()) {
        const newUser: UserModel = {
          id: currentUser.uid,
          name: currentUser.displayName || "Customer",
          email: currentUser.email || "",
          role: "customer",
          avatar: currentUser.photoURL || "",
        };
        await setDoc(docRef, newUser);
        setUserModel(newUser);
      } else {
        const data = docSnap.data();
        if (data.role !== "customer") {
          await firebaseSignOut(auth);
          toast.error("Access Denied: This account is not registered as a customer.");
          return;
        }
        setUserModel({
          id: currentUser.uid,
          name: data.name || currentUser.displayName || "Customer",
          email: data.email || currentUser.email || "",
          role: data.role || "customer",
          phone: data.phone || "",
          avatar: data.photoUrl || data.profileImage || data.avatar || currentUser.photoURL || "",
        });
      }
      toast.success(`Logged in as ${currentUser.displayName || currentUser.email}`);
    } catch (e: any) {
      if (e.code !== "auth/popup-closed-by-user") {
        toast.error(e.message || "Google sign-in failed.");
      }
      throw e;
    } finally {
      setLoading(false);
    }
  };

  const sendPasswordReset = async (email: string) => {
    try {
      await sendPasswordResetEmail(auth, email.trim());
      toast.success("Password reset email sent. Check your inbox.");
    } catch (e: any) {
      toast.error(e.message || "Failed to send password reset email.");
      throw e;
    }
  };

  const updateProfilePicture = async (file: File) => {
    if (!user) return;
    try {
      toast.loading("Uploading image...", { id: "uploading" });
      const path = `users/${user.uid}/profile_${Date.now()}.jpg`;
      const storageRef = ref(storage, path);
      
      await uploadBytes(storageRef, file);
      const downloadUrl = await getDownloadURL(storageRef);
      
      await updateProfile(user, { photoURL: downloadUrl });
      await updateDoc(doc(db, "users", user.uid), {
        photoUrl: downloadUrl,
        profileImage: downloadUrl,
      });

      if (userModel) {
        setUserModel({ ...userModel, avatar: downloadUrl });
      }
      toast.dismiss("uploading");
      toast.success("Profile picture updated!");
    } catch (e: any) {
      toast.dismiss("uploading");
      toast.error("Failed to update profile picture.");
      console.error(e);
    }
  };

  const removeProfilePicture = async () => {
    if (!user) return;
    try {
      await updateProfile(user, { photoURL: "" });
      await updateDoc(doc(db, "users", user.uid), {
        photoUrl: "",
        profileImage: "",
      });

      if (userModel) {
        setUserModel({ ...userModel, avatar: "" });
      }
      toast.success("Profile picture removed.");
    } catch (e: any) {
      toast.error("Failed to remove profile picture.");
      console.error(e);
    }
  };

  const saveAccountDetails = async (name: string, phone: string, address: string) => {
    if (!user) return;
    try {
      await updateProfile(user, { displayName: name.trim() });
      await updateDoc(doc(db, "users", user.uid), {
        name: name.trim(),
        phone: phone.trim(),
        address: address.trim(),
      });

      if (userModel) {
        setUserModel({
          ...userModel,
          name: name.trim(),
          phone: phone.trim(),
          avatar: userModel.avatar, // keep existing avatar
        });
      }
      // Also write back to userModel address field or handle address inside firestore
      toast.success("Account details saved successfully.");
    } catch (e: any) {
      toast.error("Failed to save account details.");
      console.error(e);
      throw e;
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        userModel,
        loading,
        login,
        signUp,
        logout,
        signInWithGoogle,
        sendPasswordReset,
        updateProfilePicture,
        removeProfilePicture,
        saveAccountDetails,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
