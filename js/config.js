// ============================================================
// Fill these from Supabase → Project Settings → API
// (Project URL and the "anon public" key). Safe to commit: anon key is public,
// security is enforced by Row Level Security in supabase/schema.sql.
// ============================================================
window.ACNS_CONFIG = {
  SUPABASE_URL: "https://fcqppjkbpkzazlocbgve.supabase.co",
  SUPABASE_ANON_KEY: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZjcXBwamticGt6YXpsb2NiZ3ZlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTcwNjA4NDcsImV4cCI6MjExMjYzNjg0N30.Ut21CsCDdSa5t0RNNFO02_FHKIo0vndauxo2lOxvVtI",
  SNAPSHOT_EVERY_SEC: 5,          // camera frame upload interval
  STUN: ["stun:stun.l.google.com:19302", "stun:stun1.l.google.com:19302"]
};
