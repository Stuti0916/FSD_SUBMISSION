import React, { useEffect, useMemo, useState } from "react";
import { useAuth } from "../context/AuthProvider.jsx";
import { auth, db } from "../firebase";
import { signOut } from "firebase/auth";
import {
  collection, doc, getDocs, limit, onSnapshot,
  orderBy, query, where
} from "firebase/firestore";
import UserTile from "./UserTile.jsx";
import { chatIdFor } from "../utils.js";

export default function Sidebar({ onOpenChat, active }) {
  const { user } = useAuth();
  const [people, setPeople] = useState([]);
  const [recents, setRecents] = useState([]);
  const [qtext, setQtext] = useState("");

  // load users (simple client-side filter)
  useEffect(() => {
    const run = async () => {
      const snap = await getDocs(query(collection(db, "users"), limit(50)));
      setPeople(snap.docs.map(d => d.data()).filter(x => x.uid !== user.uid));
    };
    run();
  }, [user.uid]);

  // recents for current user
  useEffect(() => {
    const q = query(
      collection(db, "chats"),
      where("participants", "array-contains", user.uid),
      orderBy("updatedAt", "desc"),
      limit(25)
    );
    return onSnapshot(q, (snap) => {
      const rows = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      setRecents(rows);
    });
  }, [user.uid]);

  const filtered = useMemo(() => {
    const s = qtext.trim().toLowerCase();
    if (!s) return people;
    return people.filter(p =>
      (p.displayName || "").toLowerCase().includes(s) ||
      (p.email || "").toLowerCase().includes(s)
    );
  }, [people, qtext]);

  const openWith = (peer) => {
    const chatId = chatIdFor(user.uid, peer.uid);
    onOpenChat({ chatId, peer });
  };

  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="logo"></div>
        <h1>INSTACHAT</h1>
      </div>
      <div className="profile">
        <div className="avatar">{(user.photoURL)
          ? <img src={user.photoURL} alt="" style={{width:"100%",height:"100%",borderRadius:"50%"}}/>
          : (user.displayName||"U")[0]}</div>
        <div>
          <div style={{fontWeight:700}}>{user.displayName || user.email}</div>
          <div className="small">{user.email}</div>
        </div>
        <button className="btn ghost" style={{marginLeft:"auto"}} onClick={() => signOut(auth)}>Sign out</button>
      </div>

      <div className="search">
        <input placeholder="Search people…" value={qtext} onChange={(e)=>setQtext(e.target.value)} />
      </div>

      <div className="section-title">Recents</div>
      <div className="list">
        {recents.length === 0 && <div className="small" style={{padding:"0 16px"}}>No chats yet.</div>}
        {recents.map(r => {
          const peerId = r.participants.find(p => p !== user.uid);
          const peer = people.find(p => p.uid === peerId) || { displayName: "Unknown", photoURL: "" };
          return (
            <UserTile key={r.id}
              active={active?.chatId === r.id}
              onClick={() => onOpenChat({ chatId: r.id, peer })}
              avatar={peer.photoURL}
              name={peer.displayName}
              subtitle={r.lastMessage?.text || "Say hi 👋"}
              trailing={r.updatedAt?.toDate?.()}
            />
          );
        })}
      </div>

      <div className="section-title">People</div>
      <div className="list">
        {filtered.map(p => (
          <UserTile key={p.uid}
            active={active?.peer?.uid === p.uid}
            onClick={() => openWith(p)}
            avatar={p.photoURL}
            name={p.displayName}
            subtitle={p.email}
            trailing=""
          />
        ))}
      </div>
    </aside>
  );
}
