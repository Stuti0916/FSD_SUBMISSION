export const initials = (name = "") =>
  name.trim().split(/\s+/).map(s => s[0]?.toUpperCase()).slice(0,2).join("") || "U";

export const by = (a,b) => a < b ? -1 : a > b ? 1 : 0;

export const chatIdFor = (uidA, uidB) => {
  const [a,b] = [uidA, uidB].sort();
  return `${a}_${b}`; // deterministic 1:1 chat id
}

export const timeAgo = (d) => {
  if (!d) return "";
  const ms = Date.now() - d.getTime();
  const m = Math.floor(ms / 60000);
  if (m < 1) return "now";
  if (m < 60) return `${m}m`;
  const h = Math.floor(m/60);
  if (h < 24) return `${h}h`;
  const days = Math.floor(h/24);
  return `${days}d`;
}
