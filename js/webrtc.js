// One-way live video: candidate (publisher) -> examiner (viewer).
// Signaling over Supabase Realtime broadcast channel "proctor:<attemptId>".
// Best-effort: without a TURN server some networks cannot connect; snapshots are the reliable fallback.
(function(){
  'use strict';
  const C=window.ACNS_CONFIG||{};
  const ice={iceServers:(C.STUN||[]).map(u=>({urls:u}))};

  function channel(sb,attemptId){return sb.channel('proctor:'+attemptId,{config:{broadcast:{self:false}}});}

  // ---------- publisher (candidate) ----------
  function publisher(sb,attemptId,stream,onState){
    const ch=channel(sb,attemptId);const peers={};
    const send=(viewer,type,payload)=>ch.send({type:'broadcast',event:'sig',payload:{to:viewer,from:'cand',type,payload}});
    ch.on('broadcast',{event:'sig'},async({payload:m})=>{
      if(!m||m.from==='cand')return;const v=m.from;
      if(m.type==='want'){
        if(peers[v]){try{peers[v].close()}catch(e){}}
        const pc=new RTCPeerConnection(ice);peers[v]=pc;
        stream.getTracks().forEach(t=>pc.addTrack(t,stream));
        pc.onicecandidate=e=>{if(e.candidate)send(v,'ice',e.candidate)};
        pc.onconnectionstatechange=()=>{onState&&onState(v,pc.connectionState);if(['failed','closed','disconnected'].includes(pc.connectionState)){try{pc.close()}catch(e){}delete peers[v]}};
        const offer=await pc.createOffer({offerToReceiveAudio:false,offerToReceiveVideo:false});await pc.setLocalDescription(offer);send(v,'offer',pc.localDescription);
      }else if(m.type==='answer'&&peers[v]){try{await peers[v].setRemoteDescription(m.payload)}catch(e){}}
      else if(m.type==='ice'&&peers[v]){try{await peers[v].addIceCandidate(m.payload)}catch(e){}}
      else if(m.type==='bye'&&peers[v]){try{peers[v].close()}catch(e){}delete peers[v]}
    });
    ch.subscribe();
    return {stop(){Object.values(peers).forEach(p=>{try{p.close()}catch(e){}});sb.removeChannel(ch)}};
  }

  // ---------- viewer (examiner) ----------
  function viewer(sb,attemptId,videoEl,onState){
    const me='v'+Math.random().toString(36).slice(2,8);const ch=channel(sb,attemptId);let pc=null,timer=null;
    const send=(type,payload)=>ch.send({type:'broadcast',event:'sig',payload:{to:'cand',from:me,type,payload}});
    const setState=s=>onState&&onState(s);
    ch.on('broadcast',{event:'sig'},async({payload:m})=>{
      if(!m||m.to!==me)return;
      if(m.type==='offer'){
        if(pc){try{pc.close()}catch(e){}}
        pc=new RTCPeerConnection(ice);
        pc.ontrack=e=>{videoEl.srcObject=e.streams[0];videoEl.play().catch(()=>{});setState('connected')};
        pc.onicecandidate=e=>{if(e.candidate)send('ice',e.candidate)};
        pc.onconnectionstatechange=()=>{setState(pc.connectionState)};
        await pc.setRemoteDescription(m.payload);const ans=await pc.createAnswer();await pc.setLocalDescription(ans);send('answer',pc.localDescription);
      }else if(m.type==='ice'&&pc){try{await pc.addIceCandidate(m.payload)}catch(e){}}
    });
    ch.subscribe(status=>{if(status==='SUBSCRIBED'){setState('requesting');send('want',null);timer=setInterval(()=>{if(!pc||['failed','disconnected','closed'].includes(pc.connectionState)){setState('retrying');send('want',null)}},12000)}});
    return {stop(){clearInterval(timer);try{send('bye',null)}catch(e){}if(pc){try{pc.close()}catch(e){}}videoEl.srcObject=null;sb.removeChannel(ch)}};
  }

  window.ACNS_RTC={publisher,viewer};
})();
