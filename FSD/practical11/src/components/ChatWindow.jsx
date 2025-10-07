import React, { useEffect, useRef, useState } from "react";
import { useAuth } from "../context/AuthProvider.jsx";
import { db } from "../firebase";
import {
  addDoc, collection, doc, getDoc, onSnapshot, orderBy, query,
  serverTimestamp, setDoc, updateDoc, limit
} from "firebase/firestore";
import { initials } from "../utils.js";

export default function ChatWindow({ active }) {
  const { user } = useAuth();
  const { chatId, peer } = active;
  const [msgs, setMsgs] = useState([]);
  const [text, setText] = useState("");
  const scroller = useRef(null);

  // ensure chat document exists
  useEffect(() => {
    const ensure = async () => {
      const ref = doc(db, "chats", chatId);
      const snap = await getDoc(ref);
      if (!snap.exists()) {
        await setDoc(ref, {
          participants: [user.uid, peer.uid],
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
          lastMessage: null
        });
      }
    };
    ensure();
  }, [chatId, peer.uid, user.uid]);

  // subscribe to messages
  useEffect(() => {
    const q = query(
      collection(db, "chats", chatId, "messages"),
      orderBy("createdAt", "asc"),
      limit(500)
    );
    return onSnapshot(q, (snap) => {
      const rows = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      setMsgs(rows);
      // scroll to bottom
      setTimeout(() => {
        scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: "smooth" });
      }, 50);
    });
  }, [chatId]);

  const send = async () => {
    const t = text.trim();
    if (!t) return;
    const msg = {
      text: t,
      senderId: user.uid,
      createdAt: serverTimestamp()
    };
    await addDoc(collection(db, "chats", chatId, "messages"), msg);
    await updateDoc(doc(db, "chats", chatId), {
      updatedAt: serverTimestamp(),
      lastMessage: { text: t, senderId: user.uid }
    });
    setText("");
  };

  return (
    <>
      <div className="header">
        <div className="peer">
          <div className="avatar">
            {peer.photoURL ? <img src={peer.photoURL} alt="" style={{width:"100%",height:"100%",borderRadius:"50%"}}/> : initials(peer.displayName)}
          </div>
          <div>
            <div style={{fontWeight:700}}>{peer.displayName}</div>
            <div className="small">{peer.email || "Direct Message"}</div>
          </div>
        </div>
        <div className="small">1:1 Chat</div>
      </div>

      <div className="messages" ref={scroller}>
        {msgs.map(m => {
          const mine = m.senderId === user.uid;
          return (
            <div key={m.id} className={`msg ${mine ? "me" : "them"}`}>
              <div>{m.text}</div>
              <div className="time">
                {m.createdAt?.toDate?.()?.toLocaleString?.() || ""}
              </div>
            </div>
          );
        })}
      </div>

      <div className="composer">
        <input
          placeholder="Message…"
          value={text}
          onChange={(e)=>setText(e.target.value)}
          onKeyDown={(e)=>{ if(e.key === "Enter") send(); }}
        />
        <button className="btn" onClick={send}>Send</button>
      </div>
    </>
  );
}
