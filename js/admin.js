// Examiner / admin page
(async function(){
  'use strict';
  const {sb,$,esc,fmtT,fmtD,confirmBox,requireRole,signOut,currentExam,examQuestions}=window.ACNS;
  const auth=await requireRole('admin'); if(!auth) return;
  const me=auth.profile; $('who').textContent=(me.full_name||me.email)+' · Examiner'; $('btnOut').onclick=signOut;
  const L=['A','B','C','D','E','F'];

  let exam=null,qs=[],keys={},attempts={},profiles={},bank=null;

  // ---------- tabs ----------
  document.querySelectorAll('.tabs button').forEach(b=>b.onclick=()=>{document.querySelectorAll('.tabs button').forEach(x=>x.classList.toggle('on',x===b));['control','questions','paper','monitor','grading'].forEach(t=>$('tab-'+t).classList.toggle('hidden',t!==b.dataset.tab));if(b.dataset.tab==='paper')renderPaper();if(b.dataset.tab==='grading')renderGradeSel()});

  // ---------- load ----------
  async function loadAll(){
    exam=await currentExam();
    if(!exam){const {data}=await sb.from('exams').insert({title:'New exam',instructions:'',is_current:true}).select().single();exam=data}
    qs=await examQuestions(exam.id);
    const {data:k}=await sb.from('answer_keys').select('*').in('question_id',qs.map(q=>q.id).concat(['00000000-0000-0000-0000-000000000000']));keys={};(k||[]).forEach(x=>keys[x.question_id]=x);
    const {data:p}=await sb.from('profiles').select('*').order('created_at');profiles={};(p||[]).forEach(x=>profiles[x.id]=x);
    const {data:a}=await sb.from('attempts').select('*').eq('exam_id',exam.id);attempts={};(a||[]).forEach(x=>attempts[x.id]=x);
    bank=JSON.parse(JSON.stringify(qs));
    renderControl();renderQuestions();renderAttList();renderGradeSel();
  }
  // realtime
  sb.channel('admin-live')
    .on('postgres_changes',{event:'*',schema:'public',table:'attempts'},p=>{if(p.eventType==='DELETE'){delete attempts[p.old.id]}else if(p.new.exam_id===exam.id){attempts[p.new.id]={...(attempts[p.new.id]||{}),...p.new}}renderAttList();renderGradeSel();if(monId===p.new?.id)renderMonHeader()})
    .on('postgres_changes',{event:'INSERT',schema:'public',table:'violations'},p=>{if(p.new.attempt_id===monId){monV.push(p.new);renderMonTimeline()}vCounts[p.new.attempt_id]=(vCounts[p.new.attempt_id]||0)+1;renderAttList()})
    .on('postgres_changes',{event:'INSERT',schema:'public',table:'snapshots'},p=>{lastSnap[p.new.attempt_id]=p.new;if(p.new.attempt_id===monId)addSnap(p.new);renderAttList()})
    .on('postgres_changes',{event:'INSERT',schema:'public',table:'answers'},p=>{ansCount[p.new.attempt_id]=(ansCount[p.new.attempt_id]||0)+1;renderAttList()})
    .on('postgres_changes',{event:'UPDATE',schema:'public',table:'exams'},p=>{if(exam&&p.new.id===exam.id){exam={...exam,...p.new};renderControl()}})
    .subscribe(s=>{$('monLive').textContent=s==='SUBSCRIBED'?'realtime':s.toLowerCase();$('monLive').className='pill '+(s==='SUBSCRIBED'?'ok':'warn')});

  // ---------- control ----------
  function renderControl(){
    if(document.activeElement!==$('exTitle'))$('exTitle').value=exam.title||'';if(document.activeElement!==$('exInstr'))$('exInstr').value=exam.instructions||'';
    $('exShuffle').checked=!!exam.shuffle;$('exShowResult').checked=!!exam.show_result;
    const st=exam.status||'draft';const p=$('exStatusPill');p.textContent=st.toUpperCase();p.className='pill '+(st==='live'?'ok':st==='closed'?'bad':'warn');
    $('kMcq').textContent=qs.filter(q=>q.type==='mcq').length;$('kWr').textContent=qs.filter(q=>q.type==='written').length;$('kMarks').textContent=qs.reduce((a,q)=>a+(+q.marks||0),0);$('kAtt').textContent=Object.keys(attempts).length;
    const ul=$('userList');const list=Object.values(profiles);ul.innerHTML=list.length?list.map(u=>`<div>${esc(u.full_name||'')} <span class="mono">${esc(u.email)}</span> <span class="pill ${u.role==='admin'?'acc':'ok'}">${u.role}</span></div>`).join(''):'No users yet.';
  }
  async function saveExam(patch,msgEl){const {error}=await sb.from('exams').update(patch).eq('id',exam.id);if(error){msgEl.textContent='Save failed: '+error.message;return false}exam={...exam,...patch};renderControl();msgEl.textContent='Saved '+fmtT(Date.now());return true}
  $('saveSettings').onclick=()=>saveExam({title:$('exTitle').value.trim(),instructions:$('exInstr').value,shuffle:$('exShuffle').checked,show_result:$('exShowResult').checked},$('saveSettingsMsg'));
  $('btnGoLive').onclick=async()=>{if(!qs.length){$('saveSettingsMsg').textContent='Save questions first.';return}if(await confirmBox('Go live?','Candidates will be able to start the exam immediately.'))saveExam({status:'live',live_at:new Date().toISOString()},$('saveSettingsMsg'))};
  $('btnClose').onclick=async()=>{if(await confirmBox('Close exam?','Candidates can no longer answer. Open attempts are auto-submitted.')){await saveExam({status:'closed',closed_at:new Date().toISOString()},$('saveSettingsMsg'));await sb.from('attempts').update({status:'submitted',submitted_at:new Date().toISOString(),auto_closed:true}).eq('exam_id',exam.id).eq('status','in_progress')}};
  $('btnReopen').onclick=()=>saveExam({status:'draft'},$('saveSettingsMsg'));

  // ---------- question bank ----------
  function renderQuestions(){
    const list=$('qlist');list.innerHTML='';$('qCount').textContent=bank.length+' questions';
    bank.forEach((q,i)=>{
      const d=document.createElement('div');d.className='qitem';const head=document.createElement('div');head.className='qh';
      head.innerHTML=`<div class="row"><span class="pill ${q.type==='mcq'?'acc':'warn'}">${q.type==='mcq'?'MCQ':'Written'} · Q${i+1}</span><span class="muted" style="font-size:13px">Marks</span><input type="number" min="0" step="0.5" value="${+q.marks||1}" style="width:70px" data-k="marks"><span class="muted" style="font-size:13px">Topic</span><input type="text" value="${esc(q.topic||'')}" style="width:220px" data-k="topic"></div><div class="row"><button data-act="up">↑</button><button data-act="down">↓</button><button data-act="del">Delete</button></div>`;
      d.appendChild(head);const ta=document.createElement('textarea');ta.value=q.text||'';ta.placeholder='Question text';ta.style.marginTop='8px';ta.oninput=()=>{q.text=ta.value};d.appendChild(ta);
      head.querySelector('[data-k=marks]').oninput=e=>{q.marks=+e.target.value};head.querySelector('[data-k=topic]').oninput=e=>{q.topic=e.target.value};
      head.querySelector('[data-act=del]').onclick=()=>{bank.splice(i,1);renderQuestions()};head.querySelector('[data-act=up]').onclick=()=>{if(i>0){[bank[i-1],bank[i]]=[bank[i],bank[i-1]];renderQuestions()}};head.querySelector('[data-act=down]').onclick=()=>{if(i<bank.length-1){[bank[i+1],bank[i]]=[bank[i],bank[i+1]];renderQuestions()}};
      q._key=q._key||keys[q.id]||{correct_option:null,rubric:''};
      if(q.type==='mcq'){q.options=Array.isArray(q.options)?q.options:['','','',''];
        q.options.forEach((o,j)=>{const r=document.createElement('div');r.className='opt';const rb=document.createElement('input');rb.type='radio';rb.name='ans_'+(q.id||i);rb.style.width='auto';rb.checked=q._key.correct_option===j;rb.onchange=()=>{q._key.correct_option=j};const t=document.createElement('input');t.type='text';t.value=o;t.placeholder='Option '+L[j];t.oninput=()=>{q.options[j]=t.value};r.appendChild(rb);r.appendChild(t);d.appendChild(r)});
        const n=document.createElement('div');n.className='muted';n.style.fontSize='12px';n.textContent='Select the radio next to the correct option.';d.appendChild(n);
      }else{const rt=document.createElement('textarea');rt.placeholder='Model answer / grading rubric (admin only)';rt.value=q._key.rubric||'';rt.style.marginTop='8px';rt.oninput=()=>{q._key.rubric=rt.value};d.appendChild(rt)}
      list.appendChild(d)});
  }
  $('addMcq').onclick=()=>{bank.push({type:'mcq',text:'',options:['','','',''],marks:1,topic:'',_key:{correct_option:null,rubric:''}});renderQuestions();window.scrollTo(0,document.body.scrollHeight)};
  $('addWr').onclick=()=>{bank.push({type:'written',text:'',marks:5,topic:'',_key:{correct_option:null,rubric:''}});renderQuestions();window.scrollTo(0,document.body.scrollHeight)};
  $('saveBank').onclick=async()=>{
    const msg=$('saveBankMsg');msg.textContent='Saving…';
    try{
      const keepIds=bank.filter(q=>q.id).map(q=>q.id);const del=qs.filter(q=>!keepIds.includes(q.id)).map(q=>q.id);
      if(del.length){const {error}=await sb.from('questions').delete().in('id',del);if(error)throw error}
      for(let i=0;i<bank.length;i++){const q=bank[i];const row={exam_id:exam.id,ord:i+1,type:q.type,text:q.text||'',options:q.type==='mcq'?(q.options||[]).map(o=>o||''):null,marks:+q.marks||0,topic:q.topic||''};
        if(q.id){const {error}=await sb.from('questions').update(row).eq('id',q.id);if(error)throw error}else{const {data,error}=await sb.from('questions').insert(row).select().single();if(error)throw error;q.id=data.id}
        const {error:ke}=await sb.from('answer_keys').upsert({question_id:q.id,correct_option:q.type==='mcq'?q._key.correct_option:null,rubric:q.type==='written'?(q._key.rubric||''):null});if(ke)throw ke}
      qs=await examQuestions(exam.id);const {data:k}=await sb.from('answer_keys').select('*').in('question_id',qs.map(q=>q.id));keys={};(k||[]).forEach(x=>keys[x.question_id]=x);
      bank=JSON.parse(JSON.stringify(qs));renderQuestions();renderControl();msg.textContent='Question bank + keys saved '+fmtT(Date.now());
    }catch(e){msg.textContent='Save failed: '+(e.message||e)}
  };

  // ---------- question paper ----------
  function renderPaper(){
    const p=$('paper');const mc=qs.filter(q=>q.type==='mcq'),wr=qs.filter(q=>q.type==='written');const tm=qs.reduce((a,q)=>a+(+q.marks||0),0),mcM=mc.reduce((a,q)=>a+(+q.marks||0),0),wrM=wr.reduce((a,q)=>a+(+q.marks||0),0);
    const today=new Date().toLocaleDateString('en-IN',{day:'2-digit',month:'long',year:'numeric'});
    let h=`<div class="ph"><div><img src="assets/logo.png" alt="ACNS AI Solutions LLP"><div class="tag">Engineering the Future. Today.</div></div><div style="text-align:right;font-size:12.5px">Internal Trainee Assessment<br>Live Proctored · No time limit</div></div><h2>${esc(exam.title)}</h2>
    <div class="meta"><div><b>Date:</b> ${esc(today)}</div><div><b>Maximum marks:</b> ${tm}</div><div><b>Section A:</b> ${mc.length} MCQ = ${mcM} marks</div><div><b>Section B:</b> ${wr.length} written = ${wrM} marks</div><div><b>Candidate:</b> ____________________</div><div><b>Examiner:</b> ____________________</div></div>
    <div class="box"><b>General instructions</b>\n${esc(exam.instructions||'')}</div><div class="sec"><span>SECTION A — Multiple Choice Questions</span><span>${mcM} marks</span></div>`;
    mc.forEach((q,i)=>{h+=`<div class="pq"><div class="pqt"><span class="pqn">Q${i+1}.</span><span class="pqtx">${esc(q.text)}</span><span class="pqm">[${esc(q.marks)}]</span></div><ol>${(q.options||[]).map((o,j)=>`<li><b>${L[j]}.</b> ${esc(o)}</li>`).join('')}</ol><div class="why">Why this option? ______________________________________________________________</div></div>`});
    h+=`<div class="sec"><span>SECTION B — Written / Analytical Questions</span><span>${wrM} marks</span></div>`;
    wr.forEach((q,i)=>{h+=`<div class="pq"><div class="pqt"><span class="pqn">Q${mc.length+i+1}.</span><span class="pqtx">${esc(q.text)}</span><span class="pqm">[${esc(q.marks)}]</span></div><div class="lines"></div></div>`});
    h+=`<div class="foot"><span>ACNS AI Solutions LLP · New Delhi · Ghaziabad</span><span>— End of paper —</span></div>`;p.innerHTML=h;
  }
  $('paperPrint').onclick=()=>window.print();
  $('paperCopy').onclick=async()=>{const mc=qs.filter(q=>q.type==='mcq'),wr=qs.filter(q=>q.type==='written');let t=`${exam.title}\nACNS AI Solutions LLP — Internal Trainee Assessment\nMaximum marks: ${qs.reduce((a,q)=>a+(+q.marks||0),0)}\n\nInstructions:\n${exam.instructions||''}\n\nSECTION A — MCQ\n`;mc.forEach((q,i)=>{t+=`\nQ${i+1}. ${q.text} [${q.marks}]\n`;(q.options||[]).forEach((o,j)=>{t+=`   ${L[j]}. ${o}\n`});t+=`   Why this option? ____\n`});t+=`\nSECTION B — Written\n`;wr.forEach((q,i)=>{t+=`\nQ${mc.length+i+1}. ${q.text} [${q.marks}]\n`});try{await navigator.clipboard.writeText(t);$('paperMsg').textContent='Copied'}catch(e){$('paperMsg').textContent='Copy blocked'}};

  // ---------- live monitor ----------
  let monId=null,monV=[],vCounts={},ansCount={},lastSnap={},rtcViewer=null,snapUrls={};
  const nameOf=a=>{const p=profiles[a.user_id];return p?(p.full_name||p.email):'Candidate'};
  async function signed(path){if(snapUrls[path])return snapUrls[path];const {data}=await sb.storage.from('proctor').createSignedUrl(path,3600);const u=data?data.signedUrl:'';snapUrls[path]=u;return u}
  async function renderAttList(){
    const el=$('attList');const ids=Object.keys(attempts);if(!ids.length){el.innerHTML='<div class="muted">No attempts yet.</div>';return}
    // fill counts lazily
    for(const id of ids){if(vCounts[id]===undefined){const {count}=await sb.from('violations').select('*',{count:'exact',head:true}).eq('attempt_id',id);vCounts[id]=count||0}
      if(ansCount[id]===undefined){const {count}=await sb.from('answers').select('*',{count:'exact',head:true}).eq('attempt_id',id);ansCount[id]=count||0}
      if(lastSnap[id]===undefined){const {data}=await sb.from('snapshots').select('*').eq('attempt_id',id).order('at',{ascending:false}).limit(1).maybeSingle();lastSnap[id]=data||null}}
    el.innerHTML='';
    for(const id of ids.sort((a,b)=>new Date(attempts[b].last_activity||0)-new Date(attempts[a].last_activity||0))){const a=attempts[id];const d=document.createElement('div');d.className='attcard'+(id===monId?' on':'');const v=vCounts[id]||0;
      d.innerHTML=`<img alt=""><div style="flex:1;min-width:0"><b>${esc(nameOf(a))}</b><div style="font-size:12px"><span class="pill ${a.status==='submitted'?'ok':'acc'}">${esc(a.status)}</span> <span class="pill ${v===0?'ok':v<4?'warn':'bad'}">${v} flags</span></div><div class="muted" style="font-size:12px">${Math.min(ansCount[id]||0,qs.length)}/${qs.length} answered · ${fmtT(a.last_activity)}</div></div>`;
      if(lastSnap[id])signed(lastSnap[id].path).then(u=>{d.querySelector('img').src=u});d.onclick=()=>openMon(id);el.appendChild(d)}
  }
  async function openMon(id){
    if(rtcViewer){rtcViewer.stop();rtcViewer=null}monId=id;renderAttList();const a=attempts[id];
    $('monDetail').innerHTML=`<div class="row between"><div><b id="monName"></b><div id="monSub" class="muted" style="font-size:13px"></div></div><div class="row"><span id="rtcState" class="pill warn">connecting…</span><button id="monReopen" title="Set a submitted attempt back to in-progress, keeping all answers">Reopen</button><button class="danger" id="monReset" title="Delete this attempt completely so the candidate can start fresh">Reset attempt</button><button id="monClose">Close</button></div></div>
      <video id="liveVideo" autoplay playsinline muted style="margin-top:10px"></video>
      <div class="row between" style="margin-top:8px"><b style="font-size:14px">Camera snapshots</b><span class="muted" style="font-size:12px">latest first · every ${window.ACNS_CONFIG.SNAPSHOT_EVERY_SEC||5}s</span></div><div id="snapStrip" class="strip"></div>
      <div class="grid g2" style="margin-top:10px"><div><h4 style="margin:0 0 6px">Violation timeline</h4><div id="monTimeline" class="timeline"></div></div><div><h4 style="margin:0 0 6px">Answer progress</h4><div id="monProgress" style="font-size:13px"></div></div></div>`;
    $('monReopen').onclick=()=>reopenAttempt(id);$('monReset').onclick=()=>resetAttempt(id);
    $('monClose').onclick=()=>{if(rtcViewer){rtcViewer.stop();rtcViewer=null}monId=null;$('monDetail').innerHTML='<div class="muted">Select a candidate to watch.</div>';renderAttList()};
    renderMonHeader();
    const {data:v}=await sb.from('violations').select('*').eq('attempt_id',id).order('at');monV=v||[];renderMonTimeline();
    const {data:s}=await sb.from('snapshots').select('*').eq('attempt_id',id).order('at',{ascending:false}).limit(40);$('snapStrip').innerHTML='';for(const x of (s||[]).reverse())await addSnap(x,true);
    renderMonProgress();
    if(a.status==='in_progress'){rtcViewer=window.ACNS_RTC.viewer(sb,id,$('liveVideo'),st=>{const e=$('rtcState');if(!e)return;e.textContent=st==='connected'?'LIVE':st;e.className='pill '+(st==='connected'?'ok':['failed','disconnected'].includes(st)?'bad':'warn')})}
    else{$('rtcState').textContent='submitted';$('rtcState').className='pill ok';$('liveVideo').style.display='none'}
  }
  async function reopenAttempt(id){const a=attempts[id];if(!a)return;if(!(await confirmBox('Reopen attempt?',nameOf(a)+' will be able to continue the exam. All saved answers are kept. The exam must be LIVE.')))return;
    const {error}=await sb.from('attempts').update({status:'in_progress',submitted_at:null,auto_closed:false,last_activity:new Date().toISOString()}).eq('id',id);if(error){alert('Failed: '+error.message);return}attempts[id]={...a,status:'in_progress',submitted_at:null};renderAttList();if(monId===id)openMon(id)}
  async function resetAttempt(id){const a=attempts[id];if(!a)return;if(!(await confirmBox('Reset attempt?','This DELETES '+nameOf(a)+"'s attempt, answers, violations and snapshots. They can then start the exam from scratch. Cannot be undone.")))return;
    const {error}=await sb.from('attempts').delete().eq('id',id);if(error){alert('Failed: '+error.message);return}delete attempts[id];delete vCounts[id];delete ansCount[id];delete lastSnap[id];if(rtcViewer){rtcViewer.stop();rtcViewer=null}monId=null;$('monDetail').innerHTML='<div class="muted">Attempt reset. The candidate can start again.</div>';renderAttList();renderGradeSel()}
  function renderMonHeader(){const a=attempts[monId];if(!a||!$('monName'))return;$('monName').textContent=nameOf(a);$('monSub').textContent='Started '+fmtD(a.started_at)+(a.submitted_at?' · submitted '+fmtT(a.submitted_at):'')+' · last activity '+fmtT(a.last_activity)}
  function renderMonTimeline(){const tl=$('monTimeline');if(!tl)return;tl.innerHTML=monV.length?'':'<div class="muted">No violations.</div>';monV.slice().reverse().forEach(v=>{const d=document.createElement('div');d.innerHTML=`<span class="mono muted">${fmtT(v.at)}</span> &nbsp;<b>${esc(v.type)}</b> <span class="muted">${esc(v.detail||'')}</span>`;tl.appendChild(d)})}
  async function addSnap(s,append){const st=$('snapStrip');if(!st)return;const img=document.createElement('img');img.title=fmtT(s.at);img.src=await signed(s.path);img.onclick=()=>window.open(img.src,'_blank');if(append)st.appendChild(img);else st.insertBefore(img,st.firstChild);while(st.children.length>40)st.removeChild(st.lastChild)}
  async function renderMonProgress(){const pr=$('monProgress');if(!pr)return;const {data:ans}=await sb.from('answers').select('question_id,value').eq('attempt_id',monId);const has={};(ans||[]).forEach(a=>{if(a.value!==null&&a.value!=='')has[a.question_id]=1});pr.innerHTML='';qs.forEach((q,i)=>{const d=document.createElement('div');d.style.margin='3px 0';d.innerHTML=`<span class="pill ${has[q.id]?'ok':'warn'}">Q${i+1}</span> <span class="muted">${esc((q.text||'').slice(0,70))}</span>`;pr.appendChild(d)})}
  setInterval(()=>{if(monId&&!$('tab-monitor').classList.contains('hidden'))renderMonProgress()},20000);

  // ---------- grading ----------
  let gradeId=null;
  function renderGradeSel(){const sel=$('gradeSel');const cur=sel.value;sel.innerHTML='';const ids=Object.keys(attempts);if(!ids.length)sel.innerHTML='<option value="">— no attempts —</option>';ids.forEach(id=>{const a=attempts[id];const o=document.createElement('option');o.value=id;o.textContent=nameOf(a)+' · '+a.status+(a.graded_at?' · graded':'');sel.appendChild(o)});if(cur&&attempts[cur])sel.value=cur;gradeId=sel.value||null;if(!$('tab-grading').classList.contains('hidden'))renderGradeBody()}
  $('gradeSel').onchange=()=>{gradeId=$('gradeSel').value;renderGradeBody()};$('gradeRefresh').onclick=renderGradeBody;
  async function fetchAttemptData(id){const [{data:ans},{data:gr},{data:vi}]=await Promise.all([sb.from('answers').select('*').eq('attempt_id',id),sb.from('grades').select('*').eq('attempt_id',id),sb.from('violations').select('*').eq('attempt_id',id).order('at')]);const A={},G={};(ans||[]).forEach(a=>A[a.question_id]=a);(gr||[]).forEach(g=>G[g.question_id]=g);return {A,G,V:vi||[]}}
  function mcqScore(A){let s=0,max=0;qs.forEach(q=>{if(q.type!=='mcq')return;max+=+q.marks||0;const k=keys[q.id];const v=A[q.id]?.value;if(k&&v!==null&&v!==undefined&&v!==''&&+v===k.correct_option)s+=+q.marks||0});return {s,max}}
  async function renderGradeBody(){
    const b=$('gradeBody');const a=gradeId?attempts[gradeId]:null;if(!a){b.className='muted';b.textContent='Select a submitted attempt.';return}b.className='';b.innerHTML='<div class="muted">Loading…</div>';
    const {A,G,V}=await fetchAttemptData(gradeId);const ms=mcqScore(A);const wr=qs.filter(q=>q.type==='written');let wrS=0,wrMax=0;wr.forEach(q=>{wrMax+=+q.marks||0;wrS+=+(G[q.id]?.marks||0)});
    b.innerHTML=`<div class="kpi" style="margin-bottom:14px"><div class="card"><div class="n">${ms.s}/${ms.max}</div><div class="l">MCQ (auto)</div></div><div class="card"><div class="n">${wrS}/${wrMax}</div><div class="l">Written (manual)</div></div><div class="card"><div class="n">${ms.s+wrS}/${ms.max+wrMax}</div><div class="l">Total · ${ms.max+wrMax?Math.round((ms.s+wrS)/(ms.max+wrMax)*100):0}%</div></div><div class="card"><div class="n">${V.length}</div><div class="l">Violations</div></div></div>`;
    const wrap=document.createElement('div');
    qs.forEach((q,i)=>{const card=document.createElement('div');card.className='card';card.style.marginBottom='10px';const ans=A[q.id]||{};
      if(q.type==='mcq'){const k=keys[q.id];const v=ans.value!==undefined&&ans.value!==null&&ans.value!==''?+ans.value:null;const ok=k&&v===k.correct_option;
        card.innerHTML=`<div class="row between"><b>Q${i+1} · MCQ · ${q.marks} mark${q.marks==1?'':'s'}</b><span class="pill ${v===null?'warn':ok?'ok':'bad'}">${v===null?'Unanswered':ok?'Correct':'Wrong'}</span></div><div style="white-space:pre-wrap;margin:6px 0">${esc(q.text)}</div><div class="muted" style="font-size:13px">Candidate: <b>${v===null?'—':L[v]+'. '+esc(q.options[v])}</b><br>Key: ${k&&k.correct_option!==null?L[k.correct_option]+'. '+esc(q.options[k.correct_option]):'<i>not set</i>'}</div><div class="muted" style="font-size:12px;margin-top:8px;font-weight:600">Candidate's justification</div><div class="ans">${ans.justification?esc(ans.justification):'<i class="muted">No justification given</i>'}</div>`}
      else{card.innerHTML=`<div class="row between"><b>Q${i+1} · Written · ${q.marks} marks</b><span class="row"><span class="muted" style="font-size:13px">Marks</span><input type="number" min="0" max="${q.marks}" step="0.5" value="${G[q.id]?.marks??''}" style="width:80px" data-q="${q.id}"></span></div><div style="white-space:pre-wrap;margin:6px 0">${esc(q.text)}</div><div class="ans">${ans.value?esc(ans.value):'<i class="muted">No answer</i>'}</div><input type="text" placeholder="Comment for this answer (optional)" value="${esc(G[q.id]?.comment||'')}" data-c="${q.id}" style="margin-top:8px"><div class="rubric">${esc(keys[q.id]?.rubric||'No rubric')}</div>`}
      wrap.appendChild(card)});
    const foot=document.createElement('div');foot.className='card';foot.innerHTML=`<label class="muted" style="font-size:13px">Examiner remarks (shown to candidate only if you publish the result)</label><textarea id="gRemarks">${esc(a.remarks||'')}</textarea><div class="row" style="margin-top:10px"><button class="primary" id="gSave">Save grades</button><button id="gPublish">Save & publish result to candidate</button><button id="gUnpublish">Unpublish</button><button id="gReopen">Reopen attempt</button><span id="gMsg" class="muted" style="font-size:13px"></span></div>`;
    wrap.appendChild(foot);b.appendChild(wrap);
    const save=async(pub)=>{const rows=[];wrap.querySelectorAll('input[data-q]').forEach(inp=>{const c=wrap.querySelector(`input[data-c="${inp.dataset.q}"]`);if(inp.value!==''||c.value)rows.push({attempt_id:gradeId,question_id:inp.dataset.q,marks:inp.value===''?null:+inp.value,comment:c.value||null})});
      let w=0;rows.forEach(r=>w+=+(r.marks||0));const ms2=mcqScore(A);
      try{if(rows.length){const {error}=await sb.from('grades').upsert(rows,{onConflict:'attempt_id,question_id'});if(error)throw error}
        const patch={remarks:$('gRemarks').value,mcq_score:ms2.s,mcq_max:ms2.max,written_score:w,written_max:wrMax,graded_at:new Date().toISOString()};if(pub!==null)patch.result_published=pub;
        const {error:e2}=await sb.from('attempts').update(patch).eq('id',gradeId);if(e2)throw e2;attempts[gradeId]={...attempts[gradeId],...patch};$('gMsg').textContent=(pub?'Published ':pub===false?'Unpublished ':'Saved ')+fmtT(Date.now())}catch(e){$('gMsg').textContent='Failed: '+(e.message||e)}};
    $('gSave').onclick=()=>save(null);$('gPublish').onclick=()=>save(true);$('gUnpublish').onclick=()=>save(false);$('gReopen').onclick=()=>reopenAttempt(gradeId);
  }
  // export everything about an attempt as JSON (paste to Claude for AI assessment + PDF report)
  $('gradeExport').onclick=async()=>{if(!gradeId)return;const a=attempts[gradeId];const {A,G,V}=await fetchAttemptData(gradeId);const ms=mcqScore(A);
    const out={candidate:nameOf(a),email:profiles[a.user_id]?.email,exam:exam.title,started_at:a.started_at,submitted_at:a.submitted_at,violations:V.map(v=>({at:v.at,type:v.type,detail:v.detail})),mcq_auto_score:ms,
      questions:qs.map((q,i)=>({n:i+1,type:q.type,topic:q.topic,marks:q.marks,text:q.text,options:q.options||undefined,correct_option:q.type==='mcq'?keys[q.id]?.correct_option:undefined,rubric:q.type==='written'?keys[q.id]?.rubric:undefined,candidate_answer:q.type==='mcq'?(A[q.id]?.value??null):(A[q.id]?.value||''),justification:q.type==='mcq'?(A[q.id]?.justification||''):undefined,given_marks:G[q.id]?.marks??null,comment:G[q.id]?.comment||null}))};
    const blob=new Blob([JSON.stringify(out,null,2)],{type:'application/json'});const u=URL.createObjectURL(blob);const l=document.createElement('a');l.href=u;l.download=(nameOf(a)+'_'+exam.title).replace(/[^\w]+/g,'_')+'.json';l.click();setTimeout(()=>URL.revokeObjectURL(u),2000)};

  loadAll();
})();
