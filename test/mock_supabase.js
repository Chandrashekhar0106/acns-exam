// Minimal supabase-js mock for rendering pages offline (test only)
(function(){
  const S=window.__MOCK__||{};const role=S.role||'admin';
  const uid=role==='admin'?'u-admin':'u-cand';
  const tables={
    profiles:[{id:'u-admin',email:'chan.saraswat@gmail.com',full_name:'Chandra Shekhar',role:'admin',created_at:'2026-12-12T07:00:00Z'},{id:'u-cand',email:'somaythakur3@gmail.com',full_name:'Somay Gehlot',role:'trainee',created_at:'2026-12-12T07:01:00Z'}],
    exams:[{id:'e1',title:'Statistics for Data Science — Assessment 1',instructions:'• 30 MCQ + 8 written = 70 marks.\n• No time limit — camera stays on.',status:S.examStatus||'live',shuffle:false,show_result:false,is_current:true,created_at:'2026-12-12T07:00:00Z'}],
    questions:S.questions||[],
    answer_keys:S.keys||[],
    attempts:S.attempts||[],
    answers:S.answers||[],
    grades:[],violations:S.violations||[],snapshots:[]
  };
  function qb(t){const st={filters:[],order:null,limit:null,single:false,maybe:false,head:false,count:false,op:'select',payload:null};
    const apply=()=>{let rows=tables[t]||[];st.filters.forEach(f=>{rows=rows.filter(r=>f.op==='eq'?r[f.k]===f.v:f.op==='in'?f.v.includes(r[f.k]):true)});return rows};
    const run=()=>{let rows=apply();
      if(st.op==='insert'){const arr=Array.isArray(st.payload)?st.payload:[st.payload];arr.forEach(r=>{r.id=r.id||(t+'-'+Math.random().toString(36).slice(2,6));tables[t].push(r)});rows=arr}
      else if(st.op==='update'){rows.forEach(r=>Object.assign(r,st.payload))}
      else if(st.op==='upsert'){rows=Array.isArray(st.payload)?st.payload:[st.payload];rows.forEach(r=>tables[t].push(r))}
      else if(st.op==='delete'){tables[t]=tables[t].filter(r=>!rows.includes(r));}
      if(st.order)rows=rows.slice().sort((a,b)=>(a[st.order.k]>b[st.order.k]?1:-1)*(st.order.asc?1:-1));if(st.limit)rows=rows.slice(0,st.limit);
      if(st.head)return {data:null,error:null,count:rows.length};
      if(st.single||st.maybe)return {data:rows[0]||null,error:st.single&&!rows[0]?{message:'no rows'}:null};
      return {data:rows,error:null,count:rows.length}};
    const b={select(c,o){if(o&&o.head){st.head=true}return b},insert(p){st.op='insert';st.payload=p;return b},update(p){st.op='update';st.payload=p;return b},upsert(p){st.op='upsert';st.payload=p;return b},delete(){st.op='delete';return b},
      eq(k,v){st.filters.push({op:'eq',k,v});return b},in(k,v){st.filters.push({op:'in',k,v});return b},order(k,o){st.order={k,asc:!o||o.ascending!==false};return b},limit(n){st.limit=n;return b},single(){st.single=true;return b},maybeSingle(){st.maybe=true;return b},
      then(res,rej){return Promise.resolve(run()).then(res,rej)}};return b}
  const chan={on(){return chan},subscribe(cb){cb&&setTimeout(()=>cb('SUBSCRIBED'),10);return chan},send(){return Promise.resolve('ok')}};
  window.supabase={createClient(){return {
    auth:{getSession:async()=>({data:{session:role==='none'?null:{user:{id:uid}}}}),signOut:async()=>{},signInWithPassword:async()=>({data:{user:{id:uid}},error:null})},
    from:qb,channel:()=>chan,removeChannel(){},
    storage:{from:()=>({createSignedUrl:async()=>({data:{signedUrl:'data:image/gif;base64,R0lGODlhAQABAAAAACw='}}),upload:async()=>({error:null})})}
  }}};
})();
