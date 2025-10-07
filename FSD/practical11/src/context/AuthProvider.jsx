import React, { createContext, useContext, useEffect, useState } from "react";
import { auth, db } from "../firebase";
import { onAuthStateChanged, signOut, updateProfile } from "firebase/auth";
import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";

const Ctx = createContext(null);
export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    return onAuthStateChanged(auth, async (u) => {
      if (u) {
        // ensure users/{uid} exists
        const ref = doc(db, "users", u.uid);
        const snap = await getDoc(ref);
        if (!snap.exists()) {
          await setDoc(ref, {
            uid: u.uid,
            displayName: u.displayName || u.email?.split("@")[0] || "User",
            email: u.email,
            photoURL: u.photoURL || "",
            createdAt: serverTimestamp(),
            bio: ""
          });
        }
        setUser(u);
      } else {
        setUser(null);
      }
      setReady(true);
    });
  }, []);

  const value = {
    user,
    ready,
    signOut: () => signOut(auth),
    updateProfile: (data) => updateProfile(auth.currentUser, data)
  };

  if (!ready) return null;
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
