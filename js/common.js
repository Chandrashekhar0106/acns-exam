// Shared helpers: Supabase client, auth, small UI utils
(function () {
  'use strict';
  const C = window.ACNS_CONFIG || {};
  if (!window.supabase) { console.error('supabase-js not loaded'); }
  const sb = window.supabase.createClient(C.SUPABASE_URL, C.SUPABASE_ANON_KEY, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
    realtime: { params: { eventsPerSecond: 20 } }
  });

  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmtT = (v) => { if (!v) return '—'; const d = new Date(v); return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }); };
  const fmtD = (v) => { if (!v) return '—'; return new Date(v).toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }); };

  function confirmBox(title, msg) {
    return new Promise((res) => {
      let m = $('modal');
      if (!m) {
        m = document.createElement('div'); m.id = 'modal'; m.className = 'modal hidden';
        m.innerHTML = '<div class="card"><h3 id="mTitle" style="margin-top:0"></h3><p id="mMsg" style="white-space:pre-wrap"></p><div class="row" style="justify-content:flex-end"><button id="mNo">Cancel</button><button class="primary" id="mYes">Confirm</button></div></div>';
        document.body.appendChild(m);
      }
      $('mTitle').textContent = title; $('mMsg').textContent = msg; m.classList.remove('hidden');
      const done = (v) => { m.classList.add('hidden'); $('mYes').onclick = null; $('mNo').onclick = null; res(v); };
      $('mYes').onclick = () => done(true); $('mNo').onclick = () => done(false);
    });
  }

  async function requireRole(role) {
    const { data: { session } } = await sb.auth.getSession();
    if (!session) { location.replace('index.html'); return null; }
    const { data: prof, error } = await sb.from('profiles').select('*').eq('id', session.user.id).single();
    if (error || !prof) { await sb.auth.signOut(); location.replace('index.html'); return null; }
    if (role && prof.role !== role) { location.replace(prof.role === 'admin' ? 'admin.html' : 'exam.html'); return null; }
    return { session, profile: prof };
  }

  async function signOut() { await sb.auth.signOut(); location.replace('index.html'); }

  async function currentExam() {
    const { data } = await sb.from('exams').select('*').eq('is_current', true).order('created_at', { ascending: false }).limit(1).maybeSingle();
    return data || null;
  }
  async function examQuestions(examId) {
    const { data } = await sb.from('questions').select('*').eq('exam_id', examId).order('ord');
    return data || [];
  }

  window.ACNS = { sb, $, esc, fmtT, fmtD, confirmBox, requireRole, signOut, currentExam, examQuestions };
})();
