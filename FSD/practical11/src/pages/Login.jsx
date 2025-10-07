import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { auth, db, googleProvider } from "../firebase";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  updateProfile,
} from "firebase/auth";
import { doc, serverTimestamp, setDoc } from "firebase/firestore";

export default function Login() {
  const nav = useNavigate();
  const [mode, setMode] = useState("login"); // 'login' | 'signup'
  const [form, setForm] = useState({ name:"", email:"", password:"" });
  const on = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const finalizeProfile = async (user, displayName) => {
    if (displayName && !user.displayName) {
      await updateProfile(user, { displayName });
    }
    await setDoc(doc(db, "users", user.uid), {
      uid: user.uid,
      displayName: user.displayName || displayName || user.email.split("@")[0],
      email: user.email,
      photoURL: user.photoURL || "",
      createdAt: serverTimestamp(),
      bio: ""
    }, { merge: true });
  };

  const doEmail = async () => {
    if (mode === "signup") {
      const { user } = await createUserWithEmailAndPassword(auth, form.email, form.password);
      await finalizeProfile(user, form.name);
    } else {
      await signInWithEmailAndPassword(auth, form.email, form.password);
    }
    nav("/");
  };

  const doGoogle = async () => {
    const { user } = await signInWithPopup(auth, googleProvider);
    await finalizeProfile(user);
    nav("/");
  };

  return (
    <div className="login-wrap">
      <div className="card">
        <div className="left"></div>
        <div className="right">
          <h2 style={{margin:0}}>INSTACHAT</h2>
          <p className="small">Secure login with Email/Password or Google.</p>

          {mode === "signup" && (
            <div className="form-row">
              <label>Full name</label>
              <input placeholder="e.g. Stuti Shah" value={form.name} onChange={on("name")} />
            </div>
          )}

          <div className="form-row">
            <label>Email</label>
            <input type="email" placeholder="you@example.com" value={form.email} onChange={on("email")} />
          </div>
          <div className="form-row">
            <label>Password</label>
            <input type="password" placeholder="••••••••" value={form.password} onChange={on("password")} />
          </div>

          <div style={{display:"flex", gap:10, marginTop:14}}>
            <button className="btn" onClick={doEmail}>
              {mode === "signup" ? "Create account" : "Sign in"}
            </button>
            <button className="btn ghost" onClick={doGoogle}>Continue with Google</button>
          </div>

          <hr className="sep" />
          <p className="small">
            {mode === "signup" ? "Already have an account?" : "New here?"}{" "}
            <a href="#" onClick={(e)=>{e.preventDefault(); setMode(mode==="signup"?"login":"signup");}}>
              {mode === "signup" ? "Sign in" : "Create one"}
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
