// Candidate exam page
(async function(){
  'use strict';
  const {sb,$,esc,fmtT,confirmBox,requireRole,signOut,currentExam,examQuestions}=window.ACNS;
  const C=window.ACNS_CONFIG||{};
  const auth=await requireRole('trainee'); if(!auth) return;
  const me=auth.profile; $('who').textContent=(me.full_name||me.email)+' · Candidate'; $('btnOut').onclick=signOut;

  let exam=null,qs=[],attempt=null,answers={},order=[],cur=0;
  let stream=null,pub=null,snapTimer=null,proctorOn=false;
  const answered=id=>{const a=answers[id];return a&&a.value!==null&&a.value!==undefined&&a.value!==''};

  // ---------- load ----------
  async function load(){
    exam=await currentExam();
    if(!exam){$('cTitle').textContent='Exam not available';$('cStatusMsg').textContent='The examiner has not published an exam yet.';return}
    qs=await examQuestions(exam.id);
    $('cTitle').textContent=exam.title;$('cTitle2').textContent=exam.title;
    $('cHello').textContent='Candidate: '+(me.full_name||me.email)+' · Total marks: '+qs.reduce((a,q)=>a+(+q.marks||0),0)+' · '+qs.length+' questions · no time limit.';
    $('cInstr').textContent=exam.instructions||'';
    const {data:att}=await sb.from('attempts').select('*').eq('exam_id',exam.id).eq('user_id',me.id).maybeSingle();
    attempt=att||null;
    if(attempt){const {data:ans}=await sb.from('answers').select('*').eq('attempt_id',attempt.id);answers={};(ans||[]).forEach(a=>answers[a.question_id]=a)}
    render();
  }
  function render(){
    if(attempt&&attempt.status==='submitted'){showDone();return}
    if(attempt&&attempt.status==='in_progress'&&exam.status==='live'){
      if(!$('cExam').classList.contains('hidden'))return;
      if(stream){startUI();return}
      // resuming after a disconnect / reload: camera must be enabled again
      $('cIntro').classList.remove('hidden');$('cExam').classList.add('hidden');$('cDone').classList.add('hidden');
      $('btnStart').textContent='Resume exam (fullscreen)';$('btnStart').disabled=true;
      $('cStatusMsg').textContent='Your exam is still in progress — your saved answers are safe. Enable the camera, then click Resume to continue.';return}
    $('btnStart').textContent='Start exam (fullscreen)';
    $('cIntro').classList.remove('hidden');$('cExam').classList.add('hidden');$('cDone').classList.add('hidden');
    if(exam.status!=='live'){$('cStatusMsg').textContent=exam.status==='closed'?'This exam is closed.':'The exam has not started yet. Keep this page open — it unlocks automatically when the examiner goes live.';$('btnStart').disabled=true}
    else{$('cStatusMsg').textContent='Exam is LIVE. Enable your camera, read the instructions, then click Start.';$('btnStart').disabled=!stream}
  }
  // realtime: exam status changes
  sb.channel('my-attempt').on('postgres_changes',{event:'*',schema:'public',table:'attempts'},async()=>{
    if(!exam)return;const {data:att}=await sb.from('attempts').select('*').eq('exam_id',exam.id).eq('user_id',me.id).maybeSingle();
    if(!att&&attempt){stopProctor();attempt=null;answers={};$('cExam').classList.add('hidden');$('cDone').classList.add('hidden');render();$('cStatusMsg').textContent='The examiner has reset your attempt. Enable the camera and start again.';return}
    if(att&&attempt&&att.status!==attempt.status){attempt=att;if(att.status==='in_progress'){stopProctor();$('cDone').classList.add('hidden');$('cExam').classList.add('hidden');render()}else render()}
    else if(att)attempt={...attempt,...att};
  }).subscribe();
  sb.channel('exam-status').on('postgres_changes',{event:'UPDATE',schema:'public',table:'exams'},p=>{if(exam&&p.new.id===exam.id){exam={...exam,...p.new};if(exam.status==='closed'&&attempt&&attempt.status==='in_progress'){attempt.status='submitted';stopProctor()}render()}}).subscribe();

  // ---------- camera ----------
  $('btnCam').onclick=async()=>{
    try{stream=await navigator.mediaDevices.getUserMedia({video:{width:{ideal:640},height:{ideal:480},facingMode:'user'},audio:false});
      const v=$('camPreview');v.srcObject=stream;v.style.display='block';$('camState').textContent='camera on';$('camState').className='pill ok';$('btnCam').disabled=true;if(exam&&exam.status==='live')$('btnStart').disabled=false;if(exam&&exam.status==='live'&&attempt&&attempt.status==='in_progress')$('cStatusMsg').textContent='Camera on. Click Resume to continue your exam.';
      stream.getVideoTracks()[0].onended=()=>{logV('Camera stopped');$('camState').textContent='camera lost';$('camState').className='pill bad'};
    }catch(e){$('camState').textContent='permission denied';$('camState').className='pill bad';$('cStatusMsg').textContent='Camera permission is required. Allow camera access in the browser and try again. ('+(e.message||e)+')'}
  };

  // ---------- start ----------
  $('btnStart').onclick=async()=>{
    if(!stream){$('cStatusMsg').textContent='Enable your camera first.';return}
    if(attempt&&attempt.status==='in_progress'){try{await document.documentElement.requestFullscreen()}catch(e){}const {data:ans}=await sb.from('answers').select('*').eq('attempt_id',attempt.id);answers={};(ans||[]).forEach(a=>answers[a.question_id]=a);startUI();logV('Resumed exam after reload/disconnect');return}
    if(!(await confirmBox('Start the exam?','Once started, proctoring begins: your camera is streamed to the examiner and all activity is logged. Make sure you are alone and in frame.')))return;
    try{await document.documentElement.requestFullscreen()}catch(e){}
    let ord=qs.map(q=>q.id);
    if(exam.shuffle){const m=ord.filter(i=>qs.find(q=>q.id===i).type==='mcq'),w=ord.filter(i=>!m.includes(i));for(let i=m.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[m[i],m[j]]=[m[j],m[i]]}ord=m.concat(w)}
    const {data,error}=await sb.from('attempts').insert({exam_id:exam.id,user_id:me.id,q_order:ord}).select().single();
    if(error){$('cStatusMsg').textContent='Could not start: '+error.message;return}
    attempt=data;answers={};startUI();
  };
  function buildOrder(){const ids=qs.map(q=>q.id);const o=(attempt.q_order||[]).filter(i=>ids.includes(i));return o.concat(ids.filter(i=>!o.includes(i)))}
  function startUI(){order=buildOrder();cur=0;$('cIntro').classList.add('hidden');$('cDone').classList.add('hidden');$('cExam').classList.remove('hidden');$('vbar').classList.remove('hidden');startProctor();renderQ()}

  // ---------- questions ----------
  function renderQ(){
    const nav=$('qnav');nav.innerHTML='';order.forEach((id,i)=>{const b=document.createElement('button');b.textContent=i+1;if(answered(id))b.classList.add('done');if(i===cur)b.classList.add('cur');b.onclick=()=>{flushSave();cur=i;renderQ()};nav.appendChild(b)});
    const q=qs.find(x=>x.id===order[cur]);if(!q)return;
    $('qmeta').textContent='Q'+(cur+1)+' of '+order.length+' · '+(q.type==='mcq'?'MCQ':'Written')+(q.topic?' · '+q.topic:'');$('qmarks').textContent=q.marks+' mark'+(q.marks==1?'':'s');$('qtext').textContent=q.text;
    $('qPrev').disabled=cur===0;$('qNext').disabled=cur===order.length-1;
    const body=$('qbody');const a=answers[q.id]||{};
    const existing=body.querySelector('[data-q]');if(existing&&existing.dataset.q===q.id)return;
    body.innerHTML='';
    if(q.type==='mcq'){
      const v=a.value!==undefined&&a.value!==null&&a.value!==''?+a.value:null;const opts=Array.isArray(q.options)?q.options:[];
      opts.forEach((o,j)=>{const l=document.createElement('label');l.className='choice'+(v===j?' sel':'');const r=document.createElement('input');r.type='radio';r.name='c';r.checked=v===j;r.onchange=()=>{queueSave(q.id,{value:String(j)});body.querySelectorAll('.choice').forEach((c,k)=>c.classList.toggle('sel',k===j))};const s=document.createElement('span');s.textContent=o;l.appendChild(r);l.appendChild(s);body.appendChild(l)});
      const wl=document.createElement('div');wl.className='muted';wl.style.cssText='font-size:13px;margin-top:12px;font-weight:600';wl.textContent='Why this particular option? Justify in 1–3 lines (the examiner reads this).';body.appendChild(wl);
      const wt=document.createElement('textarea');wt.dataset.q=q.id;wt.style.minHeight='80px';wt.placeholder='Your reasoning…';wt.value=a.justification||'';wt.oninput=()=>queueSave(q.id,{justification:wt.value});body.appendChild(wt);
    }else{
      const ta=document.createElement('textarea');ta.dataset.q=q.id;ta.style.minHeight='240px';ta.placeholder='Write your answer here… show formulas, substitutions and final values.';ta.value=a.value||'';ta.oninput=()=>queueSave(q.id,{value:ta.value});body.appendChild(ta);
    }
  }
  $('qPrev').onclick=()=>{flushSave();cur=Math.max(0,cur-1);renderQ()};$('qNext').onclick=()=>{flushSave();cur=Math.min(order.length-1,cur+1);renderQ()};

  // ---------- autosave ----------
  let pending={},saveT=null;
  function queueSave(qid,patch){answers[qid]={...(answers[qid]||{attempt_id:attempt.id,question_id:qid}),...patch};pending[qid]={...(pending[qid]||{}),...patch};$('cSave').textContent='Saving…';clearTimeout(saveT);saveT=setTimeout(flushSave,900);
    const b=$('qnav').children[order.indexOf(qid)];if(b)b.classList.toggle('done',answered(qid))}
  async function flushSave(){clearTimeout(saveT);const ids=Object.keys(pending);if(!ids.length)return;const p=pending;pending={};
    const rows=ids.map(id=>({attempt_id:attempt.id,question_id:id,value:answers[id].value??null,justification:answers[id].justification??null,updated_at:new Date().toISOString()}));
    const {error}=await sb.from('answers').upsert(rows,{onConflict:'attempt_id,question_id'});
    if(error){$('cSave').textContent='Save failed — retrying';for(const k in p)pending[k]={...p[k],...(pending[k]||{})};saveT=setTimeout(flushSave,3000)}
    else{$('cSave').textContent='All changes saved '+fmtT(Date.now());sb.from('attempts').update({last_activity:new Date().toISOString()}).eq('id',attempt.id).then(()=>{})}
  }
  $('qSubmit').onclick=async()=>{const un=order.filter(id=>!answered(id)).length;if(!(await confirmBox('Submit exam?',un?un+' question(s) are unanswered. Submit anyway?':'You cannot change answers after submitting.')))return;await flushSave();
    const {error}=await sb.from('attempts').update({status:'submitted',submitted_at:new Date().toISOString(),last_activity:new Date().toISOString()}).eq('id',attempt.id);
    if(error){$('cSave').textContent='Submit failed: '+error.message;return}attempt.status='submitted';stopProctor();try{if(document.fullscreenElement)document.exitFullscreen()}catch(e){}showDone()};
  async function showDone(){$('cIntro').classList.add('hidden');$('cExam').classList.add('hidden');$('vbar').classList.add('hidden');$('cDone').classList.remove('hidden');stopProctor();
    const r=$('cResult');r.classList.add('hidden');
    if(exam.show_result&&attempt.result_published){const t=(+attempt.mcq_score||0)+(+attempt.written_score||0),m=(+attempt.mcq_max||0)+(+attempt.written_max||0);r.classList.remove('hidden');r.innerHTML=`<div class="kpi" style="margin-top:12px"><div class="card"><div class="n">${+attempt.mcq_score||0}/${+attempt.mcq_max||0}</div><div class="l">MCQ</div></div><div class="card"><div class="n">${+attempt.written_score||0}/${+attempt.written_max||0}</div><div class="l">Written</div></div><div class="card"><div class="n">${t}/${m}</div><div class="l">Total · ${m?Math.round(t/m*100):0}%</div></div></div>${attempt.remarks?'<p><b>Examiner remarks:</b><br>'+esc(attempt.remarks).replace(/\n/g,'<br>')+'</p>':''}`}}

  // ---------- proctoring: events + snapshots + live stream ----------
  const H={};let vCount=0;
  async function logV(type,detail){if(!proctorOn||!attempt)return;vCount++;$('vCount').textContent=vCount;$('vLast').textContent='Last: '+type+' @ '+fmtT(Date.now());
    const {error}=await sb.from('violations').insert({attempt_id:attempt.id,type,detail:detail||''});if(error)console.warn('violation log failed',error.message)}
  async function snapshot(){if(!stream||!attempt||!proctorOn)return;try{const v=$('camLive');if(!v.videoWidth)return;const c=document.createElement('canvas');c.width=320;c.height=Math.round(320*v.videoHeight/v.videoWidth);c.getContext('2d').drawImage(v,0,0,c.width,c.height);
    const blob=await new Promise(r=>c.toBlob(r,'image/jpeg',0.6));const path=attempt.id+'/'+Date.now()+'.jpg';
    const {error}=await sb.storage.from('proctor').upload(path,blob,{contentType:'image/jpeg',upsert:false});if(error){console.warn('snapshot upload failed',error.message);return}
    await sb.from('snapshots').insert({attempt_id:attempt.id,path});}catch(e){console.warn('snapshot',e)}}
  function startProctor(){if(proctorOn)return;proctorOn=true;
    if(stream){$('camLive').srcObject=stream;$('camPip').classList.remove('hidden');pub=window.ACNS_RTC.publisher(sb,attempt.id,stream);snapTimer=setInterval(snapshot,(C.SNAPSHOT_EVERY_SEC||5)*1000);setTimeout(snapshot,1500)}
    H.vis=()=>{if(document.hidden)logV('Tab hidden / switched away');else logV('Returned to tab')};H.blur=()=>logV('Window lost focus');H.focus=()=>logV('Window regained focus');H.fs=()=>{if(!document.fullscreenElement)logV('Exited fullscreen')};
    H.copy=e=>{logV('Copy attempt');e.preventDefault()};H.cut=e=>{logV('Cut attempt');e.preventDefault()};H.paste=e=>{logV('Paste attempt');e.preventDefault()};H.ctx=e=>{logV('Right-click');e.preventDefault()};
    H.key=e=>{if((e.ctrlKey||e.metaKey)&&['c','v','x','p','s','u'].includes(e.key.toLowerCase())){logV('Shortcut blocked','Ctrl/Cmd+'+e.key.toUpperCase());e.preventDefault()}if(e.key==='PrintScreen')logV('PrintScreen pressed')};
    document.addEventListener('visibilitychange',H.vis);window.addEventListener('blur',H.blur);window.addEventListener('focus',H.focus);document.addEventListener('fullscreenchange',H.fs);document.addEventListener('copy',H.copy);document.addEventListener('cut',H.cut);document.addEventListener('paste',H.paste);document.addEventListener('contextmenu',H.ctx);document.addEventListener('keydown',H.key);
    H.hb=setInterval(()=>sb.from('attempts').update({last_activity:new Date().toISOString()}).eq('id',attempt.id).then(()=>{}),45000);
    window.addEventListener('beforeunload',H.unload=e=>{if(attempt&&attempt.status==='in_progress'){e.preventDefault();e.returnValue=''}});
  }
  function stopProctor(){if(!proctorOn)return;proctorOn=false;clearInterval(snapTimer);clearInterval(H.hb);if(pub){pub.stop();pub=null}$('camPip').classList.add('hidden');
    document.removeEventListener('visibilitychange',H.vis);window.removeEventListener('blur',H.blur);window.removeEventListener('focus',H.focus);document.removeEventListener('fullscreenchange',H.fs);document.removeEventListener('copy',H.copy);document.removeEventListener('cut',H.cut);document.removeEventListener('paste',H.paste);document.removeEventListener('contextmenu',H.ctx);document.removeEventListener('keydown',H.key);window.removeEventListener('beforeunload',H.unload);
    if(stream){stream.getTracks().forEach(t=>t.stop());stream=null}}

  load();
})();
