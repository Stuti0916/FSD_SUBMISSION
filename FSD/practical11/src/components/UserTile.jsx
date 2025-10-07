import React from "react";
import { initials, timeAgo } from "../utils";

export default function UserTile({ active, onClick, avatar, name, subtitle, trailing }) {
  return (
    <div className={`tile ${active ? "active" : ""}`} onClick={onClick}>
      <div className="avatar">{avatar ? <img src={avatar} alt="" style={{width:"100%",height:"100%",borderRadius:"50%"}}/> : initials(name)}</div>
      <div className="meta">
        <div className="name">{name}</div>
        {subtitle && <div className="sub">{subtitle}</div>}
      </div>
      <div style={{marginLeft:"auto", color:"var(--muted)", fontSize:12}}>
        {typeof trailing === "object" ? timeAgo(trailing) : trailing}
      </div>
    </div>
  );
}
