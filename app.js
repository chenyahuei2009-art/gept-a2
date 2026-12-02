{
const B=window.BANK;
const D=(y,m,d)=>new Date(y,m-1,d);
const START=D(2026,12,2),EXAM=D(2027,6,13),EXAM2=D(2027,9,11),REG=D(2027,3,15);
const day=86400000;
const idx=t=>Math.round((t-START)/day);
const at=i=>new Date(START.getTime()+i*day);
const wk="日一二三四五六";
const fmt=t=>`${t.getMonth()+1}/${t.getDate()}（${wk[t.getDay()]}）`;
const N1=idx(EXAM),N2=idx(EXAM2);
const now=new Date();now.setHours(0,0,0,0);
const todayI=Math.max(0,Math.min(N2,idx(now)));
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

const phases=[
 {name:"起飛：摸清題型",from:0,to:idx(D(2027,1,3)),txt:"每種題型都先碰一次，找出自己最常錯的地方。"},
 {name:"巡航：題型打底",from:idx(D(2027,1,4)),to:idx(D(2027,3,14)),txt:"一週七天輪替聽力與閱讀題型，週日重做錯題。"},
 {name:"加速：限時作答",from:idx(D(2027,3,15)),to:idx(D(2027,5,15)),txt:"3/15開放報名，先報名。練習開始計時，每題一分鐘內。"},
 {name:"模考：混合實戰",from:idx(D(2027,5,16)),to:idx(D(2027,6,6)),txt:"每天一組各題型混合的小模考，像考場一樣切換題型。"},
 {name:"降落：考前一週",from:idx(D(2027,6,7)),to:N1,txt:"不做新題，只重做錯題本，確認准考證與交通。"}
];
const LEG2="第二段：說寫";
const phaseOf=i=>i>N1?{name:LEG2}:(phases.find(p=>i>=p.from&&i<=p.to)||phases[0]);

/* 每天的練習組合：[題型, 題數] */
const PLAN={1:[["PIC",5]],2:[["VG",5],["CLZ",1]],3:[["QA",6]],4:[["RD",2]],5:[["DIA",3]],6:[["SAY",3],["ASK",2]],0:[["REV",8]]};
const PLAN2={1:[["SAY",4]],2:[["WR",4]],3:[["ASK",3]],4:[["PARA",1],["WR",2]],5:[["PICS",2],["ASK",1]],6:[["ASK",2],["SAY",2]],0:[["REV",6],["WR",2]]};
const MIX=[["PIC",2],["QA",2],["DIA",2],["VG",2],["CLZ",1],["RD",1]];
const LABEL={PIC:"看圖辨義",VG:"詞彙文法",QA:"問答",DIA:"對話與短文聽解",RD:"閱讀理解",CLZ:"段落填空",SAY:"朗讀",ASK:"回答問題",WR:"句子寫作",PARA:"段落寫作",PICS:"看圖說話",REV:"錯題重做"};

const tmpl={
1:{t:"聽力日：看圖辨義",s:[["暖身","先讀每題的「圖」，猜猜會問什麼：人、動作、地點、時間"],["主練","完成下方5題看圖辨義：按播放，只用耳朵選"],["收尾","錯的題會自動進錯題本，看一眼聽錯的是哪個字"]]},
2:{t:"閱讀日：詞彙與段落填空",s:[["暖身","先把下方短文從頭到尾讀一遍，不急著填"],["主練","完成5題詞彙文法和1篇段落填空，選完看解析"],["收尾","挑一個今天的文法點，造一句跟學生有關的句子"]]},
3:{t:"聽力日：問答",s:[["暖身","聽第一題，先用自己的話回應一次"],["主練","完成下方6題問答：抓問句開頭的 What、When、Where、How"],["收尾","記住一個今天看到的「答非所問」陷阱"]]},
4:{t:"閱讀日：看告示與短文",s:[["暖身","先看標題，猜這是哪一種文字：公告、信、廣告"],["主練","完成下方2篇閱讀：先看題目，再回文章找答案"],["收尾","圈一個你出國看過、但沒想過意思的字"]]},
5:{t:"聽力日：對話與短文",s:[["暖身","先讀三題的題目，知道要聽什麼"],["主練","完成下方3段聽力：邊聽邊記數字、時間、地點"],["收尾","答完打開原文，對照沒聽出來的地方"]]},
6:{t:"開口日：說給自己聽",s:[["暖身","聽示範，跟讀下方3個句子"],["主練","錄音回答2個問題，每題講滿30秒，再看參考答案"],["收尾","重聽錄音，記下一個想說卻說不出來的字"]]},
0:{t:"回顧日：錯題重做",s:[["暖身","看一眼這週錯題的題型"],["主練","重做下方錯題，答對就從錯題本移除；錯題不夠時會補新題"],["收尾","寫下下週最想補強的一個題型"]]}
};
const tmpl2={
1:["說寫段：朗讀","聽示範後朗讀4個句子並錄音，注意停頓與語調"],
2:["說寫段：句子寫作","完成4題改寫與合併，寫完對照參考答案"],
3:["說寫段：回答問題","錄音回答3個問題，每題用完整句子講30秒"],
4:["說寫段：段落寫作","寫一段5到6句的小短文，再做2題句子練習"],
5:["說寫段：看圖說話","用3句話描述2張圖：誰、在哪裡、在做什麼"],
6:["說寫段：旅行與生活","回答2個生活問題，再朗讀2個句子"],
0:["說寫段：回顧","重做錯題，再寫2個句子"]
};
const mins=[2,6,2];

let S={};
try{S=JSON.parse(localStorage.getItem("gept-a2")||"{}")}catch(e){S={}}
if(!S.ck){const old=S;S={ck:{},ans:{},wrong:[]};for(const k in old)if(/^\d+$/.test(k))S.ck[k]=old[k]}
const save=()=>{try{localStorage.setItem("gept-a2",JSON.stringify(S))}catch(e){}};
const isDone=i=>(S.ck[i]||[]).filter(Boolean).length===3;
let sel=todayI;

function menu(i){
 const t=at(i),w=t.getDay(),p=phaseOf(i);
 if(i===N1)return{t:"考試日：初級聽讀",s:[["出門前","帶准考證與身分證件，提早到考場"],["進場後","深呼吸，先看清楚每部分的作答說明"],["作答時","不會的題先猜一個，不要卡住"]],ph:"考試日",set:[["REV",5]]};
 if(i>N1){const m=tmpl2[w],s2=[["暖身","聽一遍示範或讀一遍題目"],["主練",m[1]],["收尾","寫下今天一個說錯或寫錯的地方"]];
  if(i===idx(D(2027,6,30)))s2[0]=["今天先做","聽讀成績公布！通過就上官網報名9月說寫（7/19截止）"];
  if(i===idx(D(2027,7,15)))s2[0]=["今天先做","確認已報名9月說寫，7/19截止"];
  if(i===idx(D(2027,9,1)))s2[0]=["今天先做","收信：說寫考試通知今天寄出，看清楚是哪一天、哪個時段"];
  return{t:m[0],s:s2,ph:LEG2,set:PLAN2[w]}}
 const m=tmpl[w];let s=m.s.map(x=>x.slice()),set=PLAN[w],t2=m.t;
 if(i===0){t2="起飛日：每種題型試一題";s=[["暖身","上全民英檢官網，看看初級的題型說明"],["主練","下方每種題型各有一題，全部試一次"],["收尾","哪一種最卡？那就是接下來要多練的"]];set=[["PIC",1],["VG",1],["CLZ",1],["QA",1],["DIA",1],["RD",1],["SAY",1]]}
 if(i===idx(REG))s[0]=["今天先做","上官網報名6/13初級聽讀（報名到4/29），截圖存證"];
 if(i===idx(D(2027,4,22)))s[0]=["今天先做","確認已經報名6/13聽讀，4/29截止"];
 if(i===idx(D(2027,6,2)))s[0]=["今天先做","收信：官方今天以email寄出考試通知，確認考場"];
 if(p===phases[2]&&w>=1&&w<=5)s[1][1]+="。開始計時，每題一分鐘內";
 if(p===phases[3]&&w>=1&&w<=6){t2="模考日：混合題型";s=[["暖身","按下計時，像在考場一樣"],["主練","完成下方混合題，不查資料、不回頭"],["收尾","看錯題的解析，記下最常錯的題型"]];set=MIX}
 if(p===phases[4]&&i<N1){t2="降落日：只看錯題";s=[["暖身","深呼吸，今天不做新題"],["主練","重做下方錯題，把陷阱唸出來"],["收尾",i===N1-1?"準備准考證、證件、文具，早點睡":"確認考場位置與交通時間"]];set=[["REV",8]]}
 return{t:t2,s,ph:p.name,set};
}

/* 依日期決定今天用題庫的哪幾題：同一題型輪流往下出，出完再從頭 */
const used={};
function countBefore(i,type){let c=0;for(let d=0;d<i;d++){const m=menu(d);for(const [k,n] of m.set)if(k===type||(type==="PIC"&&k==="PICS"))c+=n}return c}
function pick(i,type,n,back){
 const src=type==="PICS"?"PIC":type,bank=B[src];let start=countBefore(i,type);if(back)start=Math.max(0,start-n*2);
 const out=[];for(let k=0;k<n;k++){const j=(start+k)%bank.length;out.push({type,key:src+":"+j,j,d:bank[j]})}return out;
}
function itemsFor(i){
 const out=[];
 for(const [type,n] of menu(i).set){
  if(type==="REV"){
   S.rev=S.rev||{};let w=S.rev[i];if(!w){w=S.wrong.slice(-n);if(i<=todayI){S.rev[i]=w;save()}}
   w.forEach(key=>{const [src,j]=key.split(":");if(B[src]&&B[src][+j])out.push({type:src,key,j:+j,d:B[src][+j],rev:true})});
   const lack=n-w.length;if(lack>0){const v=Math.ceil(lack/2);out.push(...pick(i,"VG",v,1),...pick(i,"QA",lack-v,1))}
  }else out.push(...pick(i,type,n));
 }
 return out;
}

function hash(s){let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0}
function order(key,n){const a=[...Array(n).keys()];let s=hash(key)||1;for(let k=n-1;k>0;k--){s=s*16807%2147483647;const r=s%(k+1);[a[k],a[r]]=[a[r],a[k]]}return a}

let voices=[];
function loadVoices(){try{voices=speechSynthesis.getVoices().filter(v=>/^en[-_]/i.test(v.lang))}catch(e){}}
try{loadVoices();speechSynthesis.onvoiceschanged=loadVoices}catch(e){}
function say(parts){
 try{speechSynthesis.cancel();
  const us=voices.filter(v=>/en[-_]US/i.test(v.lang)),pool=us.length?us:voices;
  parts.forEach(([who,txt])=>{const u=new SpeechSynthesisUtterance(txt);u.lang="en-US";u.rate=.88;
   if(pool.length>1){u.voice=pool[who==="M"?1:0]}else{u.pitch=who==="M"?.75:1.15}
   speechSynthesis.speak(u)})
 }catch(e){}
}
const letters=["A","B","C","D"];

function choiceHTML(it,qi,opts,shown){
 const ord=order(it.key+":"+qi,opts.length),ans=(S.ans[sel]||{})[it.key+":"+qi];
 return `<div class="opts">${ord.map((o,p)=>{let c="opt";if(ans!==undefined){if(o===0)c+=" ok";else if(o===ans)c+=" no"}
  return `<button class="${c}" data-k="${esc(it.key)}" data-q="${qi}" data-o="${o}">${letters[p]}.${shown||ans!==undefined?" "+esc(opts[o]):""}</button>`}).join("")}</div>`;
}

function itemHTML(it,n){
 const d=it.d,a=S.ans[sel]||{},head=`<div class="ih"><span class="num">${n}</span><span class="lab">${LABEL[it.type]}${it.rev?"・錯題":""}</span></div>`;
 const answered=q=>a[it.key+":"+q]!==undefined;
 if(it.type==="PIC")return`<div class="item">${head}<div class="scene">圖：${esc(d[0])}</div><button class="play" data-play="pic" data-k="${esc(it.key)}">播放題目</button>${answered(0)?`<p class="tr">${esc(d[1])}</p>`:""}${choiceHTML(it,0,d[2],false)}${answered(0)&&d[3]?`<p class="fb">${esc(d[3])}</p>`:""}</div>`;
 if(it.type==="VG")return`<div class="item">${head}<p class="q">${esc(d[0])}</p>${choiceHTML(it,0,d[1],true)}${answered(0)?`<p class="fb">${esc(d[2])}</p>`:""}</div>`;
 if(it.type==="QA")return`<div class="item">${head}<button class="play" data-play="qa" data-k="${esc(it.key)}">播放問句</button>${answered(0)?`<p class="tr">${esc(d[0])}</p>`:`<p class="note">只聽，不看問句。選出最合理的回應。</p>`}${choiceHTML(it,0,d[1],true)}${answered(0)&&d[2]?`<p class="fb">${esc(d[2])}</p>`:""}</div>`;
 if(it.type==="DIA")return`<div class="item">${head}<button class="play" data-play="dia" data-k="${esc(it.key)}">播放${d[0].length>1?"對話":"短文"}</button><p class="q">${esc(d[1])}</p>${choiceHTML(it,0,d[2],true)}${answered(0)?`<p class="tr">${d[0].map(l=>(d[0].length>1?l[0]+"：":"")+esc(l[1])).join("<br>")}</p>`:""}</div>`;
 if(it.type==="RD")return`<div class="item">${head}<p class="rt">${esc(d[0])}</p><pre class="text">${esc(d[1])}</pre>${d[2].map((q,qi)=>`<p class="q">${qi+1}. ${esc(q[0])}</p>${choiceHTML(it,qi,q[1],true)}`).join("")}</div>`;
 if(it.type==="CLZ"){const txt=esc(d[1]).replace(/\[(\d)\]/g,(m,g)=>{const k=+g-1,v=a[it.key+":"+k];return v===undefined?`<span class="blank">(${g})</span>`:`<span class="blank ${v===0?"bok":"bno"}">(${g}) ${esc(d[2][k][0])}</span>`});
  return`<div class="item">${head}<p class="rt">${esc(d[0])}</p><div class="text">${txt}</div>${d[2].map((o,qi)=>`<p class="q">(${qi+1})</p>${choiceHTML(it,qi,o,true)}${answered(qi)?`<p class="fb">${esc(d[3][qi])}</p>`:""}`).join("")}</div>`}
 if(it.type==="SAY")return`<div class="item">${head}<p class="q big">${esc(d)}</p><div class="row"><button class="play" data-play="say" data-k="${esc(it.key)}">聽示範</button>${rec(it)}${doneBtn(it,"唸好了")}</div></div>`;
 if(it.type==="ASK")return`<div class="item">${head}<p class="q big">${esc(d[0])}</p><div class="row"><button class="play" data-play="ask" data-k="${esc(it.key)}">聽問題</button>${rec(it)}${doneBtn(it,"看參考答案")}</div>${answered(0)?`<p class="fb">參考：${esc(d[1])}</p>`:""}</div>`;
 if(it.type==="PICS")return`<div class="item">${head}<div class="scene">圖：${esc(d[0])}</div><p class="note">用英文說3句話：誰、在哪裡、在做什麼。</p><div class="row">${rec(it)}${doneBtn(it,"看參考答案")}</div>${answered(0)?`<p class="fb">參考：${esc(d[2][0])}</p>`:""}</div>`;
 if(it.type==="WR"||it.type==="PARA"){const p=it.type==="WR"?d[1]:d[0],ref=it.type==="WR"?d[2]:d[1];
  return`<div class="item">${head}<p class="q">${it.type==="WR"?esc(d[0])+"：":""}${esc(p)}</p><textarea rows="${it.type==="PARA"?5:2}" data-k="${esc(it.key)}" placeholder="在這裡寫">${esc((S.txt||{})[it.key]||"")}</textarea><div class="row">${doneBtn(it,"對照參考答案")}</div>${answered(0)?`<p class="fb">參考：${esc(ref)}</p>`:""}</div>`}
 return"";
}
const doneBtn=(it,label)=>`<button class="ghost" data-done="${esc(it.key)}">${label}</button>`;
const canRec=!!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia&&window.MediaRecorder);
const rec=it=>canRec?`<button class="ghost" data-rec="${esc(it.key)}">錄音</button><audio controls hidden preload="metadata" data-au="${esc(it.key)}"></audio><a class="dl" hidden data-dl="${esc(it.key)}">存到手機</a><span class="note" hidden data-saved="${esc(it.key)}">已儲存</span>`:"";

let items=[],t0=null,tick=null;
function renderPractice(){
 items=itemsFor(sel);
 const qs=items.reduce((n,it)=>n+(it.type==="RD"||it.type==="CLZ"?it.d[2].length:1),0);
 const a=S.ans[sel]||{},done=Object.keys(a).length;
 document.getElementById("pTitle").textContent=`${sel===todayI?"今日":fmt(at(sel))+" "}練習：${qs}題`;
 document.getElementById("pMeta").textContent=done>=qs?`全部完成，答對 ${Object.entries(a).filter(([k,v])=>v===0||v===-1).length} 題（說寫題以完成計）`:`已完成 ${done} / ${qs}`;
 document.getElementById("pBar").style.width=Math.min(100,done/qs*100)+"%";
 document.getElementById("items").innerHTML=items.map((it,n)=>itemHTML(it,n+1)).join("");
 loadRecs();
 const timed=sel<=N1&&(phaseOf(sel)===phases[2]||phaseOf(sel)===phases[3]);
 document.getElementById("timer").hidden=!timed;
 if(done>=qs&&qs>0){const c=S.ck[sel]||[false,false,false];if(!c[1]){c[1]=true;S.ck[sel]=c;save();renderDay();renderGrid();renderRoute()}}
}
function answer(key,q,o){
 S.ans[sel]=S.ans[sel]||{};const k=key+":"+q;if(S.ans[sel][k]!==undefined)return;
 S.ans[sel][k]=o;
 if(o>0){if(!S.wrong.includes(key))S.wrong.push(key)}
 else{const it=items.find(x=>x.key===key);if(it&&it.rev){S.wrong=S.wrong.filter(x=>x!==key)}}
 if(S.wrong.length>60)S.wrong=S.wrong.slice(-60);
 save();renderPractice();
}
const itemsBox=document.getElementById("items");
itemsBox.addEventListener("click",e=>{
 const b=e.target.closest("button");if(!b)return;
 if(!t0){t0=Date.now();tick=setInterval(()=>{const s=Math.floor((Date.now()-t0)/1000);document.getElementById("tVal").textContent=`${Math.floor(s/60)}:${String(s%60).padStart(2,"0")}`},1000)}
 if(b.dataset.o!==undefined)return answer(b.dataset.k,+b.dataset.q,+b.dataset.o);
 if(b.dataset.done)return answer(b.dataset.done,0,-1);
 if(b.dataset.play){const it=items.find(x=>x.key===b.dataset.k),d=it.d,t=b.dataset.play;
  if(t==="pic")say([["W",d[1]],...order(it.key+":0",3).map((o,p)=>["W",letters[p]+". "+d[2][o]])]);
  if(t==="qa")say([["W",d[0]]]);
  if(t==="dia")say(d[0]);
  if(t==="say")say([["W",d]]);
  if(t==="ask")say([["W",d[0]]]);
  return}
 if(b.dataset.rec)toggleRec(b);
});
itemsBox.addEventListener("input",e=>{const t=e.target;if(t.tagName==="TEXTAREA"){S.txt=S.txt||{};S.txt[t.dataset.k]=t.value;save()}});
/* 錄音存在這台手機的瀏覽器資料庫（IndexedDB），換頁、關掉App再開都還在 */
let dbp=null;
function db(){if(!dbp)dbp=new Promise((ok,no)=>{try{const r=indexedDB.open("gept-a2-rec",1);r.onupgradeneeded=()=>r.result.createObjectStore("rec");r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)}catch(e){no(e)}});return dbp}
async function recPut(k,v){const d=await db();return new Promise((ok,no)=>{const t=d.transaction("rec","readwrite");t.objectStore("rec").put(v,k);t.oncomplete=ok;t.onerror=()=>no(t.error)})}
async function recGet(k){const d=await db();return new Promise((ok,no)=>{const r=d.transaction("rec").objectStore("rec").get(k);r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})}
const recKey=k=>sel+"|"+k;
const urls={};
async function showRec(k){
 try{const v=await recGet(recKey(k));if(!v)return;
  const au=document.querySelector(`audio[data-au="${k}"]`),dl=document.querySelector(`a[data-dl="${k}"]`),b=document.querySelector(`button[data-rec="${k}"]`);
  if(urls[recKey(k)])URL.revokeObjectURL(urls[recKey(k)]);const u=urls[recKey(k)]=URL.createObjectURL(v.blob);
  if(au){au.src=u;au.hidden=false}
  if(dl){dl.href=u;dl.download=`英檢錄音-${fmt(at(sel)).replace(/[（）]/g,"").replace("/","月")}-${k.replace(":","")}.${/mp4|aac|m4a/.test(v.blob.type)?"m4a":/ogg/.test(v.blob.type)?"ogg":"webm"}`;dl.hidden=false}
  if(b)b.textContent="重錄";
 }catch(e){}
}
function loadRecs(){document.querySelectorAll("audio[data-au]").forEach(a=>showRec(a.dataset.au))}
let mr=null,chunks=[];
async function toggleRec(b){
 if(mr&&mr.state==="recording"){mr.stop();return}
 const k=b.dataset.rec;
 try{const st=await navigator.mediaDevices.getUserMedia({audio:true});
  const type=["audio/mp4","audio/webm;codecs=opus","audio/webm"].find(t=>MediaRecorder.isTypeSupported&&MediaRecorder.isTypeSupported(t));
  mr=type?new MediaRecorder(st,{mimeType:type}):new MediaRecorder(st);chunks=[];
  mr.ondataavailable=e=>{if(e.data&&e.data.size)chunks.push(e.data)};
  mr.onstop=async()=>{st.getTracks().forEach(t=>t.stop());
   const blob=new Blob(chunks,{type:mr.mimeType||type||"audio/mp4"});
   const live=document.querySelector(`button[data-rec="${k}"]`);if(live){live.textContent="儲存中";live.classList.remove("on")}
   try{await recPut(recKey(k),{blob,t:Date.now()});await showRec(k);const m=document.querySelector(`span[data-saved="${k}"]`);if(m)m.hidden=false}
   catch(e){const au=document.querySelector(`audio[data-au="${k}"]`);if(au){au.src=URL.createObjectURL(blob);au.hidden=false}if(live)live.textContent="重錄（這次沒存到）"}
  };
  mr.start(1000);b.textContent="停止錄音";b.classList.add("on");
 }catch(e){b.textContent="無法錄音，請允許麥克風";}
}

function renderDay(){
 const m=menu(sel),t=at(sel),ck=S.ck[sel]||[];
 document.getElementById("dTitle").textContent=m.t;
 document.getElementById("dPhase").textContent=m.ph;
 document.getElementById("dDate").textContent=`${t.getFullYear()}/${fmt(t)}${sel===todayI?"・今天":""}・約10分鐘`;
 document.getElementById("dNo").textContent=sel+1;
 document.getElementById("steps").innerHTML=m.s.map((s,j)=>`<li><span class="min">${mins[j]}分</span><label><input type="checkbox" data-j="${j}" ${ck[j]?"checked":""}><span><b>${esc(s[0])}</b><small>${esc(s[1])}</small></span></label></li>`).join("");
 document.getElementById("stamp").hidden=!isDone(sel);
 document.querySelectorAll("#steps input").forEach(c=>c.onchange=()=>{
  const a=S.ck[sel]||[false,false,false];a[+c.dataset.j]=c.checked;S.ck[sel]=a;save();renderDay();renderGrid();renderRoute();
 });
 document.getElementById("wrongN").textContent=S.wrong.length;
}

function renderGrid(){
 let h="";
 for(let i=0;i<=N2;i++){const c=["d"];if(i>N1)c.push("leg2");if(isDone(i))c.push("done");if(i===N1||i===N2)c.push("exam");if(i===todayI)c.push("today");if(i===sel)c.push("sel");
  h+=`<button class="${c.join(" ")}" data-i="${i}" aria-label="${fmt(at(i))}"></button>`}
 const g=document.getElementById("grid");g.innerHTML=h;
 g.querySelectorAll(".d").forEach(b=>b.onclick=()=>go(+b.dataset.i));
 let done=0,streak=0;for(let i=0;i<=N2;i++)if(isDone(i))done++;
 for(let i=todayI;i>=0;i--){if(isDone(i))streak++;else if(i!==todayI)break}
 document.getElementById("sDone").textContent=done;
 document.getElementById("sStreak").textContent=streak;
 document.getElementById("sMin").textContent=done*10;
}

const route=document.getElementById("route");
function renderRoute(){
 const W=route.clientWidth,H=route.clientHeight;if(!W)return;const m=W<520?16:28,y0=H-46;
 const x=i=>m+(W-2*m)*i/N2;
 const arc=(a,b,h)=>`M${x(a)},${y0} Q${(x(a)+x(b))/2},${y0-h} ${x(b)},${y0}`;
 const pos=i=>{const a=i<=N1?0:N1,b=i<=N1?N1:N2,h=i<=N1?H*.62:H*.38,t=(i-a)/(b-a),cx=(x(a)+x(b))/2,cy=y0-h;
  return[(1-t)**2*x(a)+2*(1-t)*t*cx+t*t*x(b),(1-t)**2*y0+2*(1-t)*t*cy+t*t*y0]};
 const [px,py]=pos(todayI);
 const ticks=phases.slice(1).map(p=>{const [tx,ty]=pos(p.from);return`<circle cx="${tx}" cy="${ty}" r="4" fill="#fff"/>`}).join("");
 const reg=pos(idx(REG));
 route.innerHTML=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="從今天到考試日的航線">
 <style>text{font:600 14px "Noto Sans TC",sans-serif;fill:#fff;paint-order:stroke;stroke:#1f5fe0;stroke-width:4px}</style>
 <path d="${arc(0,N1,H*.62)}" fill="none" stroke="#9fbcff" stroke-width="2" stroke-dasharray="6 6"/>
 <path d="${arc(N1,N2,H*.38)}" fill="none" stroke="#9fbcff" stroke-width="2" stroke-dasharray="2 6"/>
 <line x1="0" x2="${W}" y1="${y0}" y2="${y0}" stroke="#ffffff" stroke-opacity=".35"/>
 ${ticks}
 <circle cx="${reg[0]}" cy="${reg[1]}" r="6" fill="#ffd2c8"/><text x="${reg[0]}" y="${reg[1]-12}" text-anchor="middle">3/15 報名</text>
 <circle cx="${x(0)}" cy="${y0}" r="6" fill="#fff"/><text x="${x(0)}" y="${y0+26}">12/2 起飛</text>
 <circle cx="${x(N1)}" cy="${y0}" r="9" fill="#e0442b" stroke="#fff" stroke-width="3"/><text x="${x(N1)}" y="${y0+26}" text-anchor="middle">6/13 聽讀</text>
 <circle cx="${x(N2)}" cy="${y0}" r="6" fill="#ffd2c8"/><text x="${x(N2)}" y="${y0+26}" text-anchor="end">9/11 說寫</text>
 <g transform="translate(${px},${py}) rotate(${todayI<N1?-8:8})"><path d="M-16,0 L14,-3 Q20,0 14,3 Z M-2,-2 L-8,-14 L-3,-14 L6,-2 Z M-2,2 L-8,14 L-3,14 L6,2 Z M-14,-1 L-18,-8 L-15,-8 L-10,-1 Z" fill="#fff"/></g>
 </svg>`;
}
const ro=new ResizeObserver(renderRoute);ro.observe(route);

function go(i){sel=Math.max(0,Math.min(N2,i));t0=null;clearInterval(tick);document.getElementById("tVal").textContent="0:00";try{speechSynthesis.cancel()}catch(e){}renderDay();renderGrid();renderPractice()}
document.getElementById("left").textContent=Math.max(0,N1-idx(now));
document.getElementById("phases").innerHTML=phases.map(p=>`<div class="phase"><h3>${p.name}</h3><div class="dt">${fmt(at(p.from))} 到 ${fmt(at(p.to))}</div><p>${p.txt}</p></div>`).join("");
document.getElementById("week").innerHTML=[1,2,3,4,5,6,0].map(w=>`<div><b>週${wk[w]}</b>${tmpl[w].t.split("：")[1]}<br><span class="note">${PLAN[w].map(([k,n])=>k==="REV"?"錯題重做":LABEL[k]+n+(k==="RD"||k==="CLZ"?"篇":"題")).join("、")}</span></div>`).join("");
document.getElementById("prev").onclick=()=>go(sel-1);
document.getElementById("next").onclick=()=>go(sel+1);
document.getElementById("goToday").onclick=()=>go(todayI);
document.getElementById("toPractice").onclick=e=>{e.preventDefault();document.getElementById("practice").scrollIntoView({behavior:"smooth"})};
const bankN=Object.values(B).reduce((n,a)=>n+a.length,0);
document.getElementById("bankN").textContent=bankN;
renderDay();renderGrid();renderRoute();renderPractice();
}
