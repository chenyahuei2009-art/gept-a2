{
const B=window.BANK;
/* 聽力填空：用詞彙文法和朗讀的句子，播整句、挖一個字讓她打出來 */
const NW=["zero","one","two","three","four","five","six","seven","eight","nine","ten","eleven","twelve","thirteen","fourteen","fifteen","sixteen","seventeen","eighteen","nineteen"],NT=["","","twenty","thirty","forty","fifty","sixty","seventy","eighty","ninety"];
const n2w=n=>n<20?NW[n]:n<100?NT[Math.floor(n/10)]+(n%10?" "+NW[n%10]:""):String(n);
const norm=w=>String(w).toLowerCase().replace(/[’']/g,"'").replace(/(\d+)(st|nd|rd|th)\b/g,"$1").replace(/\b\d{1,2}\b/g,m=>n2w(+m)).replace(/-/g," ").replace(/[^a-z0-9' ]/g," ").replace(/\s+/g," ").trim();
B.LIS=[...B.VG.map(v=>({full:v[0].replace("___",v[1][0]),show:v[0],a:v[1][0],n:v[2]})),
 ...B.SAY.map(t=>{const ws=t.split(" "),cands=ws.map((w,i)=>[w.replace(/[^A-Za-z']/g,""),i]).filter(([w])=>w.length>3&&!/'/.test(w));const [w,i]=cands.reduce((a,b)=>b[0].length>a[0].length?b:a,cands[0]||["",0]);
  const show=ws.map((x,j)=>j===i?x.replace(w,"___"):x).join(" ");return{full:t,show,a:w,n:""}})].filter(x=>x.a&&x.show.includes("___"));
const D=(y,m,d)=>new Date(y,m-1,d);
const START=D(2026,12,2),EXAM=D(2027,6,13),EXAM2=D(2027,9,11),REG=D(2027,3,15),REGEND=D(2027,4,29);
const DAY=86400000;
const idx=t=>Math.round((t-START)/DAY);
const at=i=>new Date(START.getTime()+i*DAY);
const wk="日一二三四五六";
const fmt=t=>`${t.getMonth()+1}/${t.getDate()}（${wk[t.getDay()]}）`;
const N1=idx(EXAM),N2=idx(EXAM2);
const now=new Date();now.setHours(0,0,0,0);
const todayI=Math.max(0,Math.min(N2,idx(now)));
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

const phases=[
 {name:"起飛：摸清題型",from:0,to:idx(D(2027,1,3)),txt:"每種題型都碰過幾次，找出自己最常錯的地方。"},
 {name:"巡航：題型打底",from:idx(D(2027,1,4)),to:idx(D(2027,3,14)),txt:"每天一個主題型，搭配兩種副題型，週日重做錯題。"},
 {name:"加速：限時作答",from:idx(D(2027,3,15)),to:idx(D(2027,5,15)),txt:"3/15開放報名，先報名。練習開始計時，每題一分鐘內。"},
 {name:"模考：混合實戰",from:idx(D(2027,5,16)),to:idx(D(2027,6,6)),txt:"每天一組各題型混合的小模考，像考場一樣切換題型。"},
 {name:"降落：考前一週",from:idx(D(2027,6,7)),to:N1,txt:"以錯題為主，少量新題保持手感，確認准考證與交通。"}
];
const LEG2="第二段：說寫";
const phaseOf=i=>i>N1?{name:LEG2}:(phases.find(p=>i>=p.from&&i<=p.to)||phases[0]);

/* 每天約10到15分鐘的題目組合：[題型, 份數] */
const PLAN={
 1:[["PIC",6],["NUM",3],["LIS",4],["QA",4],["VG",3]],
 2:[["VG",6],["CLZ",1],["LIS",4],["QA",3],["NUM",2]],
 3:[["QA",6],["DIA",3],["LIS",4],["NUM",2],["VG",3]],
 4:[["RD",2],["CLZ",1],["PIC",3],["LIS",3],["NUM",2]],
 5:[["DIA",5],["PIC",3],["LIS",4],["NUM",2],["VG",2]],
 6:[["SAY",4],["ASK",3],["LIS",3],["QA",3]],
 0:[["REV",10],["LIS",3],["NUM",2],["VG",3]]
};
const PLAN2={
 1:[["SAY",6],["ASK",2],["VG",3]],
 2:[["WR",6],["VG",4]],
 3:[["ASK",4],["SAY",3],["QA",3]],
 4:[["PARA",1],["WR",3]],
 5:[["PICS",4],["ASK",2],["SAY",2]],
 6:[["ASK",3],["SAY",4],["DIA",2]],
 0:[["REV",6],["WR",3],["SAY",2]]
};
const MIX=[["PIC",2],["QA",2],["DIA",2],["LIS",2],["NUM",2],["VG",2],["CLZ",1],["RD",1]];
const LABEL={PIC:"看圖辨義",VG:"詞彙文法",QA:"問答",DIA:"對話與短文聽解",RD:"閱讀理解",CLZ:"段落填空",NUM:"數字聽力",LIS:"聽力填空",SAY:"朗讀",ASK:"回答問題",WR:"句子寫作",PARA:"段落寫作",PICS:"看圖說話",REV:"錯題重做"};
/* 每一份大約要花的秒數（含看解析），用來估算每天的時間 */
const SEC={PIC:40,VG:35,QA:35,DIA:60,RD:150,CLZ:150,NUM:30,LIS:40,SAY:45,ASK:90,WR:70,PARA:420,PICS:75,REV:45};

const tmpl={
1:["聽力日：看圖辨義","先讀「圖」的描述，猜猜會問什麼","按播放，只用耳朵選；數字題注意 -teen 和 -ty","錯的題按「再試一次」，答對才會亮燈"],
2:["閱讀日：詞彙與段落填空","短文先從頭讀到尾，不急著填","選完看解析，想想另外三個為什麼不對","挑一個文法點，造一句跟學生有關的句子"],
3:["聽力日：問答與對話","先看選項，猜問句可能是什麼","抓問句開頭的 What、When、Where、How","答完打開原文，對照沒聽出來的地方"],
4:["閱讀日：看告示與短文","先看標題，猜這是公告、信還是廣告","先讀題目，再回文章找答案","圈一個你出國看過、但沒想過意思的字"],
5:["聽力日：對話與短文","先讀每題的題目，知道要聽什麼","邊聽邊記數字、時間、地點","聽不懂的那句，跟著示範唸一次"],
6:["開口日：說給自己聽","聽示範，跟讀句子","每題錄音，講滿30秒再看參考答案","重聽錄音，記下一個想說卻說不出來的字"],
0:["回顧日：錯題重做","先看這週錯在哪些題型","重做錯題，第一次就答對才會移出錯題本","寫下下週最想補強的一個題型"]
};
const tmpl2={
1:["說寫段：朗讀","聽示範後朗讀並錄音，注意停頓與語調"],
2:["說寫段：句子寫作","完成改寫與合併，寫完對照參考答案"],
3:["說寫段：回答問題","錄音回答問題，每題用完整句子講30秒"],
4:["說寫段：段落寫作","寫一段5到6句的小短文，再做句子練習"],
5:["說寫段：看圖說話","用3句話描述圖：誰、在哪裡、在做什麼"],
6:["說寫段：旅行與生活","回答生活問題，再朗讀句子"],
0:["說寫段：回顧","重做錯題，再寫幾個句子"]
};

/* ---------- 狀態 ---------- */
let S={};
try{S=JSON.parse(localStorage.getItem("gept-a2")||"{}")}catch(e){S={}}
if(S.v!==2){
 const n={v:2,ans:{},done:{},stamps:{},wrong:S.wrong||[],rev:S.rev||{},txt:S.txt||{},badges:{},heard:{}};
 const ck=S.ck||S;
 for(const k in ck)if(/^\d+$/.test(k)&&Array.isArray(ck[k])&&ck[k].filter(Boolean).length===3)n.done[k]=1;
 if(S.ans)for(const d in S.ans){n.ans[d]={};for(const k in S.ans[d]){const v=S.ans[d][k];n.ans[d][k]={f:v,c:v,ok:v===0||v===-1}}}
 for(const d in n.done)n.stamps[d]=+d;
 S=n;
}
S.heard=S.heard||{};
const save=()=>{try{localStorage.setItem("gept-a2",JSON.stringify(S))}catch(e){}};
save();
let sel=todayI;
const isDone=i=>!!S.done[i];

/* ---------- 每日菜單 ---------- */
function menu(i){
 const t=at(i),w=t.getDay(),p=phaseOf(i);
 if(i===N1)return{t:"考試日：初級聽讀",tips:["帶准考證與身分證件，提早到考場","深呼吸，先看清楚每部分的作答說明","不會的題先猜一個，不要卡住"],ph:"考試日",set:[["REV",3],["NUM",2]]};
 if(i>N1){const m=tmpl2[w],tips=["聽一遍示範或讀一遍題目",m[1],"寫下今天一個說錯或寫錯的地方"];
  if(i===idx(D(2027,6,30)))tips.unshift("今天先做：聽讀成績公布！通過就上官網報名9月說寫（7/19截止）");
  if(i===idx(D(2027,7,15)))tips.unshift("今天先做：確認已報名9月說寫，7/19截止");
  if(i===idx(D(2027,9,1)))tips.unshift("今天先做：說寫考試通知今天以email寄出，看清楚是哪一天、哪個時段");
  return{t:m[0],tips,ph:LEG2,set:PLAN2[w]}}
 const m=tmpl[w];let t2=m[0],tips=m.slice(1),set=PLAN[w];
 if(i===0){t2="起飛日：每種題型試一試";tips=["上全民英檢官網，看看初級的題型說明","下方每種題型都有，全部試一次","哪一種最卡？那就是接下來要多練的"];set=[["PIC",2],["NUM",2],["VG",3],["CLZ",1],["QA",2],["DIA",2],["RD",1],["SAY",1]]}
 if(p===phases[2]&&w>=1&&w<=5)tips=[tips[0],"開始計時，每題一分鐘內",tips[2]];
 if(p===phases[3]&&w>=1&&w<=6){t2="模考日：混合題型";tips=["按下第一題就開始計時，像在考場一樣","完成下方混合題，不查資料、不回頭","看錯題的解析，記下最常錯的題型"];set=MIX}
 if(p===phases[4]&&i<N1){t2="降落日：錯題為主";tips=["今天以錯題為主，少量新題保持手感","把每個陷阱唸出來",i===N1-1?"準備准考證、證件、文具，早點睡":"確認考場位置與交通時間"];set=[["REV",10],["PIC",2],["QA",2],["NUM",2]]}
 if(i===idx(REG))tips.unshift("今天先做：報名開放！上官網報名6/13初級聽讀（到4/29），截圖存證");
 if(i===idx(D(2027,4,22)))tips.unshift("今天先做：確認已報名6/13聽讀，4/29截止");
 if(i===idx(D(2027,6,2)))tips.unshift("今天先做：官方今天以email寄出考試通知，確認考場");
 return{t:t2,tips,ph:p.name,set};
}

/* 同一題型輪流往下出，出完再從頭；數字聽力每天重新產生 */
const cntCache={};
function countBefore(i,type){
 if(!cntCache[type])cntCache[type]=[0];const arr=cntCache[type];
 for(let d=arr.length;d<=i;d++){let c=0;for(const [k,n] of menu(d-1).set)if(k===type||(type==="PIC"&&k==="PICS"))c+=n;arr[d]=arr[d-1]+c}
 return arr[i];
}
function pick(i,type,n,back){
 if(type==="NUM"){const out=[];for(let k=0;k<n;k++){const seed=i*10+k+7;out.push({type:"NUM",key:"NUM:"+seed,d:window.makeNum(seed)})}return out}
 const src=type==="PICS"?"PIC":type,bank=B[src];let start=countBefore(i,type);if(back)start=Math.max(0,start-n*3);
 const out=[];for(let k=0;k<n;k++){const j=(start+k)%bank.length;out.push({type,key:src+":"+j,d:bank[j]})}return out;
}
function fromKey(key){const [src,j]=key.split(":");if(src==="NUM")return{type:"NUM",key,d:window.makeNum(+j),rev:true};const d=B[src]&&B[src][+j];return d?{type:src,key,d,rev:true}:null}
function itemsFor(i){
 const out=[];
 for(const [type,n] of menu(i).set){
  if(type==="REV"){
   S.rev=S.rev||{};let w=S.rev[i];if(!w){w=S.wrong.slice(-n);if(i<=todayI){S.rev[i]=w;save()}}
   w.forEach(k=>{const it=fromKey(k);if(it)out.push(it)});
   const lack=n-w.length;if(lack>0){const v=Math.ceil(lack/2);out.push(...pick(i,"VG",v,1),...pick(i,"QA",lack-v,1))}
  }else out.push(...pick(i,type,n));
 }
 const seen=new Set();return out.filter(it=>!seen.has(it.key)&&seen.add(it.key));
}
const unitsOf=it=>it.type==="RD"||it.type==="CLZ"?it.d[2].length:1;
const estMin=items=>Math.round(items.reduce((s,it)=>s+(SEC[it.type]||40),0)*1.15/60);

/* ---------- 語音 ---------- */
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

/* ---------- 題目卡 ---------- */
const st=(it,q)=>((S.ans[sel]||{})[it.key+":"+q]);
const unitOk=(it,q)=>!!(st(it,q)&&st(it,q).ok);
const itemOk=it=>[...Array(unitsOf(it)).keys()].every(q=>unitOk(it,q));
const locked=()=>sel>todayI;

function choiceHTML(it,qi,opts,shown,note){
 const s=st(it,qi),ord=order(it.key+":"+qi,opts.length),dis=locked()?" disabled":"";
 const picked=s&&s.c!==undefined&&s.c!==null;
 let h=`<div class="opts">${ord.map((o,p)=>{let c="opt";if(picked){if(o===s.c)c+=o===0?" ok":" no"}
  const show=shown||picked;
  return `<button class="${c}" data-k="${esc(it.key)}" data-q="${qi}" data-o="${o}"${picked||dis?" disabled":""}>${letters[p]}.${show?" "+esc(opts[o]):""}</button>`}).join("")}</div>`;
 if(picked&&!s.ok)h+=`<p class="fb bad">還不對喔，再想想看。這題已記進錯題本。</p><button class="retry" data-retry="${esc(it.key)}" data-q="${qi}">再試一次</button>`;
 else if(s&&s.ok)h+=`<p class="fb">${s.f===0?"一次就答對！":"答對了！"}${note?esc(note):""}</p>`;
 return h;
}
const lamp=it=>`<span class="lamp${itemOk(it)?" on":""}" aria-label="${itemOk(it)?"已完成":"未完成"}"></span>`;
function itemHTML(it,n){
 const d=it.d,head=`<div class="ih">${lamp(it)}<span class="num">${n}</span><span class="lab">${LABEL[it.type]}${it.rev?"・錯題":""}</span></div>`;
 const k=esc(it.key),okd=unitOk(it,0),dis=locked()?" disabled":"";
 if(it.type==="PIC")return`<div class="item">${head}<div class="scene">圖：${esc(d[0])}</div><button class="play" data-play="pic" data-k="${k}">播放題目</button>${okd?`<p class="tr">${esc(d[1])}</p>`:""}${choiceHTML(it,0,d[2],false,d[3])}</div>`;
 if(it.type==="NUM")return`<div class="item">${head}<p class="q">${esc(d.ask)}</p><button class="play" data-play="num" data-k="${k}">播放</button>${okd?`<p class="tr">${esc(d.say)}</p>`:""}${choiceHTML(it,0,d.o,true,d.n)}</div>`;
 if(it.type==="VG")return`<div class="item">${head}<p class="q">${esc(d[0])}</p>${choiceHTML(it,0,d[1],true,d[2])}</div>`;
 if(it.type==="QA")return`<div class="item">${head}<button class="play" data-play="qa" data-k="${k}">播放問句</button>${okd?`<p class="tr">${esc(d[0])}</p>`:`<p class="note">只聽，不看問句。選出最合理的回應。</p>`}${choiceHTML(it,0,d[1],true,d[2])}</div>`;
 if(it.type==="DIA")return`<div class="item">${head}<button class="play" data-play="dia" data-k="${k}">播放${d[0].length>1?"對話":"短文"}</button><p class="q">${esc(d[1])}</p>${choiceHTML(it,0,d[2],true,"")}${okd?`<p class="tr">${d[0].map(l=>(d[0].length>1?l[0]+"：":"")+esc(l[1])).join("<br>")}</p>`:""}</div>`;
 if(it.type==="RD")return`<div class="item">${head}<p class="rt">${esc(d[0])}</p><pre class="text">${esc(d[1])}</pre>${d[2].map((q,qi)=>`<p class="q">${qi+1}. ${esc(q[0])}</p>${choiceHTML(it,qi,q[1],true,"")}`).join("")}</div>`;
 if(it.type==="CLZ"){const txt=esc(d[1]).replace(/\[(\d)\]/g,(m,g)=>{const q=+g-1,s=st(it,q);return !s||!s.ok?`<span class="blank">(${g})</span>`:`<span class="blank bok">(${g}) ${esc(d[2][q][0])}</span>`});
  return`<div class="item">${head}<p class="rt">${esc(d[0])}</p><div class="text">${txt}</div>${d[2].map((o,qi)=>`<p class="q">(${qi+1})</p>${choiceHTML(it,qi,o,true,d[3][qi])}`).join("")}</div>`}
 if(it.type==="LIS"){const s=st(it,0),val=(S.txt||{})[it.key]||"",wrongOnce=s&&s.f>0;
  const shown=s&&s.ok?esc(d.show).replace("___",`<span class="blank bok">${esc(d.a)}</span>`):esc(d.show).replace("___",`<span class="blank">${wrongOnce?esc(d.a[0])+"…":"____"}</span>`);
  const picked=s&&s.c!==null&&s.c!==undefined;
  return`<div class="item">${head}<button class="play" data-play="lis" data-k="${k}">播放句子</button><p class="q">${shown}</p>${s&&s.ok?`<p class="fb">${s.f===0?"一次就聽對！":"答對了！"}${esc(d.n||"")}</p>`:picked?`<p class="fb bad">還不對喔，再聽一次。${s.f>0&&s.c>1?"答案是："+esc(d.a):"提示：第一個字母是 "+esc(d.a[0])}</p><button class="retry" data-retry="${k}" data-q="0">再試一次</button>`:`<div class="row"><input class="lisin" data-k="${k}" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="聽到的字" value="${esc(val)}"${dis}><button class="play" data-lis="${k}"${dis}>確認</button></div><p class="note">只填空格裡的字，可以重複播放。</p>`}</div>`}
 const heard=!!S.heard[sel+"|"+it.key];
 if(it.type==="SAY")return`<div class="item">${head}<p class="q big">${esc(d)}</p><div class="row"><button class="play" data-play="say" data-k="${k}"${dis}>聽示範</button>${srBtn(it)}${rec(it)}${okd?`<span class="note">完成</span>`:manual(it,"我唸好了",heard)}</div>${srOut(it)}${okd||SR?"":`<p class="note">先聽示範或錄音，「我唸好了」才會亮起來。</p>`}</div>`;
 if(it.type==="ASK")return`<div class="item">${head}<p class="q big">${esc(d[0])}</p><div class="row"><button class="play" data-play="ask" data-k="${k}"${dis}>聽問題</button>${srBtn(it)}${rec(it)}${okd?"":manual(it,"我說完了，看參考答案",heard)}</div>${srOut(it)}${okd?`<p class="fb">參考：${esc(d[1])}</p>`:`<p class="note">${SR?"按「開口評分」用英文回答，說出完整句子、8個字以上就過關。":"先用英文說出你的回答（建議錄音），再看參考答案。"}</p>`}</div>`;
 if(it.type==="PICS")return`<div class="item">${head}<div class="scene">圖：${esc(d[0])}</div><p class="note">用英文說3句話：誰、在哪裡、在做什麼。</p><div class="row">${srBtn(it)}${rec(it)}${okd?"":manual(it,"我說完了，看參考答案",true)}</div>${srOut(it)}${okd?`<p class="fb">參考：${esc(d[2][0])}</p>`:""}</div>`;
 if(it.type==="WR"||it.type==="PARA"){const p=it.type==="WR"?d[1]:d[0],ref=it.type==="WR"?d[2]:d[1],min=it.type==="WR"?8:60,val=(S.txt||{})[it.key]||"";
  return`<div class="item">${head}<p class="q">${it.type==="WR"?esc(d[0])+"：":""}${esc(p)}</p><textarea rows="${it.type==="PARA"?6:2}" data-k="${k}" data-min="${min}" placeholder="在這裡寫"${dis}>${esc(val)}</textarea><div class="row">${okd?"":`<button class="ghost" data-done="${k}"${val.trim().length>=min&&!locked()?"":" disabled"}>對照參考答案</button><span class="note">${it.type==="PARA"?"寫滿5句左右才能對照":"寫完才能對照"}</span>`}</div>${okd?`<p class="fb">參考：${esc(ref)}</p>`:""}</div>`}
 return"";
}
/* 口說自動評分：用手機內建語音辨識，僅供練習參考 */
const SR=window.SpeechRecognition||window.webkitSpeechRecognition||null;
S.sr=S.sr||{};
const srKey=it=>sel+"|"+it.key;
const srBtn=it=>SR&&!unitOk(it,0)?`<button class="play srb" data-sr="${esc(it.key)}"${locked()?" disabled":""}>開口評分</button>`:"";
const manual=(it,label,heard)=>{const r=S.sr[srKey(it)],tries=r?r.n:0;if(SR&&tries<3)return"";return`<button class="ghost" data-done="${esc(it.key)}"${heard&&!locked()?"":" disabled"}>${SR?"辨識不出來？"+label:label}</button>`};
function srOut(it){const r=S.sr[srKey(it)];if(!r)return"";
 const words=r.marks?r.marks.map(([w,ok])=>`<span class="${ok?"wok":"wno"}">${esc(w)}</span>`).join(" "):"";
 return`<div class="score ${r.pass?"pass":""}"><b>${r.score}</b><span>${r.pass?"過關！":"再試一次"}・${esc(r.msg)}</span></div>${words?`<p class="words">${words}</p>`:""}<p class="tr">聽到的是：${esc(r.t||"（沒有辨識到聲音）")}</p>`}
function lcsMarks(target,heard){
 const T=norm(target).split(" ").filter(Boolean),H=norm(heard).split(" ").filter(Boolean);
 const m=T.length,n=H.length,dp=[...Array(m+1)].map(()=>Array(n+1).fill(0));
 for(let i=m-1;i>=0;i--)for(let j=n-1;j>=0;j--)dp[i][j]=T[i]===H[j]?dp[i+1][j+1]+1:Math.max(dp[i+1][j],dp[i][j+1]);
 const ok=Array(m).fill(false);let i=0,j=0;while(i<m&&j<n){if(T[i]===H[j]){ok[i]=true;i++;j++}else if(dp[i+1][j]>=dp[i][j+1])i++;else j++}
 const orig=target.split(" ");const marks=orig.length===m?orig.map((w,k)=>[w,ok[k]]):T.map((w,k)=>[w,ok[k]]);return{marks,pct:m?Math.round(ok.filter(Boolean).length/m*100):0};
}
function grade(it,alts){
 if(it.type==="SAY"){let best=null;alts.forEach(t=>{const r=lcsMarks(it.d,t);if(!best||r.pct>best.pct)best={...r,t}});
  const pass=best.pct>=70;return{t:best.t,score:best.pct+"分",pass,marks:best.marks,msg:pass?(best.pct>=90?"發音很清楚":"大部分都聽懂了，紅色的字再練一下"):"紅色的字沒被聽懂，放慢一點再唸一次"}}
 const t=alts.reduce((a,b)=>b.split(" ").length>a.split(" ").length?b:a,"");const n=norm(t).split(" ").filter(Boolean).length;
 const need=it.type==="PICS"?10:8,pass=n>=need,score=Math.min(100,Math.round(n/need*80+(pass?20:0)));
 return{t,score:score+"分",pass,msg:pass?`說了${n}個字，句子完整`:`說了${n}個字，試著用完整句子說到${need}個字以上`}}
let recog=null;
function startSR(b){
 const it=items.find(x=>x.key===b.dataset.sr);if(!it||locked())return;
 if(recog){try{recog.abort()}catch(e){}recog=null}
 try{try{speechSynthesis.cancel()}catch(e){}
  const r=new SR();recog=r;r.lang="en-US";r.interimResults=false;r.maxAlternatives=5;r.continuous=it.type!=="SAY";
  const alts=[];let got=false;
  b.textContent="請說…（說完再按一次）";b.classList.add("on");
  b.onclick=()=>{try{r.stop()}catch(e){}};
  r.onresult=e=>{got=true;for(let i=e.resultIndex;i<e.results.length;i++){const res=e.results[i];if(it.type==="SAY"){for(let a=0;a<res.length;a++)alts.push(res[a].transcript)}else{alts[0]=((alts[0]||"")+" "+res[0].transcript).trim()}}};
  r.onerror=e=>{b.textContent=e.error==="not-allowed"?"請允許麥克風和語音辨識":"沒聽清楚，再按一次";b.classList.remove("on");b.onclick=null;recog=null};
  r.onend=()=>{recog=null;if(!got&&!alts.length){if(b.isConnected){b.textContent="沒聽到聲音，再按一次";b.classList.remove("on");b.onclick=null}return}
   const g=grade(it,alts.length?alts:[""]),k=srKey(it),prev=S.sr[k];g.n=(prev?prev.n:0)+1;S.sr[k]=g;S.heard[k]=1;save();
   if(g.pass)setUnit(it.key,0,-1);else renderPractice()};
  r.start();
 }catch(e){b.textContent="這個瀏覽器不支援語音評分";b.disabled=true}
}
const canRec=!!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia&&window.MediaRecorder);
const rec=it=>canRec?`<button class="ghost" data-rec="${esc(it.key)}"${locked()?" disabled":""}>錄音</button><audio controls hidden preload="metadata" data-au="${esc(it.key)}"></audio><a class="dl" hidden data-dl="${esc(it.key)}">存到手機</a>`:"";

/* ---------- 練習區 ---------- */
let items=[],t0=null,tick=null;
function progress(i){
 const its=i===sel?items:itemsFor(i);let tot=0,ok=0;
 const a=S.ans[i]||{};
 its.forEach(it=>{for(let q=0;q<unitsOf(it);q++){tot++;const s=a[it.key+":"+q];if(s&&s.ok)ok++}});
 return{tot,ok};
}
function renderPractice(){
 items=itemsFor(sel);
 const {tot,ok}=progress(sel);
 $("pTitle").textContent=`${sel===todayI?"今日":fmt(at(sel))+" "}練習：${tot}題・約${estMin(items)}分鐘`;
 $("pMeta").textContent=locked()?"這天還沒到，可以先看題目，當天才能作答":ok>=tot?"全部亮燈，這天的章收集到了":`已亮燈 ${ok} / ${tot}`;
 $("pBar").style.width=Math.min(100,ok/tot*100)+"%";
 $("items").innerHTML=items.map((it,n)=>itemHTML(it,n+1)).join("");
 loadRecs();
 const timed=sel<=N1&&(phaseOf(sel)===phases[2]||phaseOf(sel)===phases[3]);
 $("timer").hidden=!timed;
 renderLights();
}
function renderLights(){
 const a=S.ans[sel]||{};let h="";
 items.forEach(it=>{for(let q=0;q<unitsOf(it);q++){const s=a[it.key+":"+q];h+=`<i class="${s&&s.ok?"on":""}"></i>`}});
 $("lights").innerHTML=h;
 const {tot,ok}=progress(sel);
 $("lightTxt").textContent=isDone(sel)?"全部亮燈，已蓋章":locked()?"還沒到這一天":`${ok} / ${tot} 盞燈，全亮就蓋章`;
}
function setUnit(key,q,o){
 if(locked())return;
 S.ans[sel]=S.ans[sel]||{};const k=key+":"+q;let s=S.ans[sel][k];
 const it=items.find(x=>x.key===key);
 if(!s){s={f:o,c:o,ok:false};S.ans[sel][k]=s}else s.c=o;
 s.ok=(o===0||o===-1);
 if(s.f>0&&!S.wrong.includes(key))S.wrong.push(key);
 if(it&&it.rev&&s.ok&&s.f===0)S.wrong=S.wrong.filter(x=>x!==key);
 if(S.wrong.length>80)S.wrong=S.wrong.slice(-80);
 save();renderPractice();$("wrongN").textContent=S.wrong.length;checkDay();
}
function retry(key,q){const s=(S.ans[sel]||{})[key+":"+q];if(s){s.c=null;save();renderPractice()}}
function checkDay(){
 if(locked()||isDone(sel))return;
 const {tot,ok}=progress(sel);
 if(tot>0&&ok>=tot){S.done[sel]=Date.now();S.stamps[sel]=sel;const nb=checkBadges();save();renderDay();renderGrid();renderRoute();renderBook();renderRemind();renderLights();celebrate(sel,nb)}
}
const box=$("items");
box.addEventListener("click",e=>{
 const b=e.target.closest("button");if(!b||b.disabled)return;
 if(!t0&&!$("timer").hidden){t0=Date.now();tick=setInterval(()=>{const s=Math.floor((Date.now()-t0)/1000);$("tVal").textContent=`${Math.floor(s/60)}:${String(s%60).padStart(2,"0")}`},1000)}
 if(b.dataset.o!==undefined)return setUnit(b.dataset.k,+b.dataset.q,+b.dataset.o);
 if(b.dataset.retry)return retry(b.dataset.retry,+b.dataset.q);
 if(b.dataset.done)return setUnit(b.dataset.done,0,-1);
 if(b.dataset.play){const it=items.find(x=>x.key===b.dataset.k),d=it.d,t=b.dataset.play;
  if(t==="pic")say([["W",d[1]],...order(it.key+":0",3).map((o,p)=>["W",letters[p]+". "+d[2][o]])]);
  if(t==="num")say([["M",d.say]]);
  if(t==="qa")say([["W",d[0]]]);
  if(t==="dia")say(d[0]);
  if(t==="say")say([["W",d]]);
  if(t==="ask")say([["W",d[0]]]);
  if(t==="lis")say([["W",d.full]]);
  if((t==="say"||t==="ask")&&!S.heard[sel+"|"+it.key]){S.heard[sel+"|"+it.key]=1;save();const dn=box.querySelector(`button[data-done="${it.key}"]`);if(dn&&!locked())dn.disabled=false}
  return}
 if(b.dataset.rec)return toggleRec(b);
 if(b.dataset.sr&&!b.onclick)return startSR(b);
 if(b.dataset.lis){const inp=box.querySelector(`input.lisin[data-k="${b.dataset.lis}"]`),it=items.find(x=>x.key===b.dataset.lis);if(!inp||!it)return;const v=norm(inp.value);if(!v)return;
  const s=(S.ans[sel]||{})[it.key+":0"],tries=s&&s.c!==null&&s.c!==undefined?0:(s?(s.t||1)+1:1);
  const ok=v===norm(it.d.a);setUnit(it.key,0,ok?0:tries>1?2:1);const s2=S.ans[sel][it.key+":0"];s2.t=tries;save();return}
});
box.addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target.classList.contains("lisin")){e.preventDefault();const b=box.querySelector(`button[data-lis="${e.target.dataset.k}"]`);if(b)b.click()}});
box.addEventListener("input",e=>{const t=e.target;if(t.classList.contains("lisin")){S.txt=S.txt||{};S.txt[t.dataset.k]=t.value;save();return}if(t.tagName==="TEXTAREA"){S.txt=S.txt||{};S.txt[t.dataset.k]=t.value;save();const dn=box.querySelector(`button[data-done="${t.dataset.k}"]`);if(dn)dn.disabled=t.value.trim().length<+t.dataset.min}});

/* ---------- 錄音：存在這台手機的瀏覽器資料庫 ---------- */
let dbp=null;
function db(){if(!dbp)dbp=new Promise((ok,no)=>{try{const r=indexedDB.open("gept-a2-rec",1);r.onupgradeneeded=()=>r.result.createObjectStore("rec");r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)}catch(e){no(e)}});return dbp}
async function recPut(k,v){const d=await db();return new Promise((ok,no)=>{const t=d.transaction("rec","readwrite");t.objectStore("rec").put(v,k);t.oncomplete=ok;t.onerror=()=>no(t.error)})}
async function recGet(k){const d=await db();return new Promise((ok,no)=>{const r=d.transaction("rec").objectStore("rec").get(k);r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})}
const recKey=k=>sel+"|"+k;
const urls={};
async function showRec(k){
 try{const v=await recGet(recKey(k));if(!v)return;
  const au=box.querySelector(`audio[data-au="${k}"]`),dl=box.querySelector(`a[data-dl="${k}"]`),b=box.querySelector(`button[data-rec="${k}"]`);
  if(urls[recKey(k)])URL.revokeObjectURL(urls[recKey(k)]);const u=urls[recKey(k)]=URL.createObjectURL(v.blob);
  if(au){au.src=u;au.hidden=false}
  if(dl){dl.href=u;dl.download=`英檢錄音-${fmt(at(sel)).replace(/[（）]/g,"").replace("/","月")}-${k.replace(":","")}.${/mp4|aac|m4a/.test(v.blob.type)?"m4a":/ogg/.test(v.blob.type)?"ogg":"webm"}`;dl.hidden=false}
  if(b)b.textContent="重錄";
 }catch(e){}
}
function loadRecs(){box.querySelectorAll("audio[data-au]").forEach(a=>showRec(a.dataset.au))}
let mr=null,chunks=[];
async function toggleRec(b){
 if(mr&&mr.state==="recording"){mr.stop();return}
 const k=b.dataset.rec;
 try{const stm=await navigator.mediaDevices.getUserMedia({audio:true});
  const type=["audio/mp4","audio/webm;codecs=opus","audio/webm"].find(t=>MediaRecorder.isTypeSupported&&MediaRecorder.isTypeSupported(t));
  mr=type?new MediaRecorder(stm,{mimeType:type}):new MediaRecorder(stm);chunks=[];
  mr.ondataavailable=e=>{if(e.data&&e.data.size)chunks.push(e.data)};
  mr.onstop=async()=>{stm.getTracks().forEach(t=>t.stop());
   const blob=new Blob(chunks,{type:mr.mimeType||type||"audio/mp4"});
   const live=box.querySelector(`button[data-rec="${k}"]`);if(live){live.textContent="儲存中";live.classList.remove("on")}
   S.heard[sel+"|"+k]=1;save();
   const dn=box.querySelector(`button[data-done="${k}"]`);if(dn&&!locked())dn.disabled=false;
   try{await recPut(recKey(k),{blob,t:Date.now()});await showRec(k)}
   catch(e){const au=box.querySelector(`audio[data-au="${k}"]`);if(au){au.src=URL.createObjectURL(blob);au.hidden=false}if(live)live.textContent="重錄（這次沒存到）"}
  };
  mr.start(1000);b.textContent="停止錄音";b.classList.add("on");
 }catch(e){b.textContent="無法錄音，請允許麥克風"}
}

/* ---------- 護照章與徽章 ---------- */
const CITIES=[["TOKYO","tower"],["PARIS","eiffel"],["KYOTO","gate"],["LONDON","clock"],["NEW YORK","city"],["SYDNEY","wave"],["BANGKOK","temple"],["ROME","arch"],["VANCOUVER","mountain"],["HONOLULU","palm"],["AMSTERDAM","bridge"],["CAIRO","pyramid"],["SEOUL","tower"],["LISBON","sun"],["OSAKA","gate"],["PRAGUE","temple"],["SINGAPORE","city"],["SAN FRANCISCO","bridge"],["BALI","palm"],["ZURICH","mountain"],["HANOI","wave"],["MADRID","sun"],["BERLIN","arch"],["NEW DELHI","temple"]];
const INK=["#1f5fe0","#e0442b","#0f8a6a","#7a3fd1","#d4800f","#c2185b"];
const ICON={
 tower:`<path d="M0-16 L4 14 L-4 14 Z M-6 -2 H6 M-7 6 H7" stroke-width="2.4"/><circle cx="0" cy="-4" r="3"/>`,
 eiffel:`<path d="M0-17 L9 15 M0-17 L-9 15 M-6 4 H6 M-3-5 H3 M-9 15 Q0 6 9 15"/>`,
 gate:`<path d="M-13-11 Q0-15 13-11 M-10-6 H10 M-7-11 V15 M7-11 V15"/>`,
 clock:`<path d="M-6 15 V-8 L0-17 L6-8 V15 Z"/><circle cx="0" cy="-3" r="3.5"/>`,
 city:`<path d="M-14 15 V2 H-7 V15 M-7 15 V-10 H1 V15 M1 15 V-4 H8 V15 M8 15 V6 H14 V15"/>`,
 wave:`<path d="M-15 4 Q-8-4 0 4 T15 4 M-15 11 Q-8 3 0 11 T15 11"/><circle cx="7" cy="-9" r="4"/>`,
 temple:`<path d="M-15-2 L0-14 L15-2 Z M-11-2 V15 M11-2 V15 M-4 15 V5 H4 V15 M-15 15 H15"/>`,
 arch:`<path d="M-14 15 V-4 Q0-20 14-4 V15 M-7 15 V0 Q0-8 7 0 V15"/>`,
 mountain:`<path d="M-16 15 L-4-9 L4 3 L8-3 L16 15 Z M-8-1 L-4-9 L0-2"/>`,
 palm:`<path d="M0 15 Q2 2 0-8 M0-8 Q-9-12-14-6 M0-8 Q9-12 14-6 M0-8 Q-4-16-10-16 M0-8 Q4-16 10-16 M-14 15 H14"/>`,
 bridge:`<path d="M-16 6 H16 M-10 6 V-12 M10 6 V-12 M-16-4 Q-10-14-10-12 Q0 2 10-12 Q10-14 16-4 M-16 12 Q0 8 16 12"/>`,
 pyramid:`<path d="M-15 14 L0-13 L15 14 Z M0-13 L4 14"/><circle cx="10" cy="-10" r="3"/>`,
 sun:`<circle cx="0" cy="0" r="6"/><path d="M0-15 V-10 M0 10 V15 M-15 0 H-10 M10 0 H15 M-10-10 L-7-7 M7 7 L10 10 M10-10 L7-7 M-7 7 L-10 10"/>`
};
function stampSVG(i,size){
 const [city,ic]=CITIES[i%CITIES.length],c=INK[i%INK.length],rot=((hash("r"+i)%22)-11);
 return`<svg viewBox="-50 -50 100 100" width="${size}" height="${size}" aria-label="${city} 護照章"><g transform="rotate(${rot})" fill="none" stroke="${c}" stroke-linecap="round" stroke-linejoin="round">
 <circle r="46" stroke-width="3"/><circle r="39" stroke-width="1.2" stroke-dasharray="3 3"/>
 <g stroke-width="2.2" transform="translate(0,-6)">${ICON[ic]}</g>
 <text y="26" text-anchor="middle" fill="${c}" stroke="none" style="font:800 ${city.length>9?8:10}px 'Barlow Condensed',sans-serif;letter-spacing:.06em">${city}</text>
 <text y="-30" text-anchor="middle" fill="${c}" stroke="none" style="font:700 8px 'Barlow Condensed',sans-serif">DAY ${i+1}</text></g></svg>`;
}
function streakAt(){let s=0;for(let i=todayI;i>=0;i--){if(isDone(i))s++;else if(i!==todayI)break}return s}
const totalDone=()=>Object.keys(S.done).length;
const BADGES=[
 ["first","第一個章","完成第一天",()=>totalDone()>=1],
 ["s3","連續3天","三天沒中斷，習慣開始長出來了",()=>streakAt()>=3],
 ["s7","連續7天","整整一週，給自己拍拍手",()=>streakAt()>=7],
 ["s14","連續14天","兩週不間斷，這已經是日常了",()=>streakAt()>=14],
 ["s30","連續30天","一個月！英文成了每天的一部分",()=>streakAt()>=30],
 ["t10","累積10天","十個章，十段小旅程",()=>totalDone()>=10],
 ["t30","累積30天","三十天，大約做了四百多題",()=>totalDone()>=30],
 ["t60","累積60天","六十天，題型都熟了",()=>totalDone()>=60],
 ["t100","累積100天","一百天，這份堅持本身就值得驕傲",()=>totalDone()>=100],
 ["t150","累積150天","一百五十天，考場上你會很穩",()=>totalDone()>=150],
 ["exam","聽讀考試日","你走到考場了",()=>isDone(N1)]
];
function checkBadges(){const nb=[];BADGES.forEach(([id,name,txt,test])=>{if(S.badges[id]===undefined&&test()){S.badges[id]=sel;nb.push([name,txt])}});return nb}
const CHEER=[
 ["Small steps every day.","每天一小步，6月就是一大步。"],["Well done!","今天的你，比昨天的你多會了一點。"],["You did it!","十幾分鐘，說到做到。"],
 ["Practice makes progress.","不求完美，只求前進。"],["Keep going!","錯題不是失敗，是下次會答對的題。"],["Great job today!","給自己倒杯茶，你值得。"],
 ["One day at a time.","一天一個章，護照會越來越滿。"],["You're getting there!","離考場又近了一天。"],["Nice work!","耳朵在變靈，你自己也許還沒發現。"],
 ["Be proud of yourself.","工作再忙還是做完了，這很不容易。"],["Another stamp!","下一站，繼續飛。"],["Way to go!","學生會在你身上看到：大人也在學。"]
];
function celebrate(i,nb){
 const left=Math.max(0,N1-todayI),c=CHEER[hash("c"+i)%CHEER.length];
 $("ovStamp").innerHTML=stampSVG(i,180);
 $("ovTitle").textContent=`第 ${totalDone()} 個章！`;
 $("ovEn").textContent=c[0];$("ovZh").textContent=c[1];
 $("ovStats").innerHTML=`<div><b>${streakAt()}</b>天連續</div><div><b>${left}</b>天後聽讀</div><div><b>${Math.round(totalDone()/(N1+1)*100)}%</b>聽讀段進度</div>`;
 $("ovBadge").innerHTML=nb.map(([n,t])=>`<p class="badge"><b>新徽章：${esc(n)}</b>${esc(t)}</p>`).join("");
 $("ov").hidden=false;$("ovOk").focus();
}
$("ovOk").onclick=()=>{$("ov").hidden=true};
$("ov").addEventListener("click",e=>{if(e.target.id==="ov")$("ov").hidden=true});
function renderBook(){
 const ds=Object.keys(S.stamps).map(Number).sort((a,b)=>a-b);
 $("book").innerHTML=ds.length?ds.map(i=>`<button class="stampb" data-i="${i}" title="${fmt(at(i))}">${stampSVG(i,84)}<span>${at(i).getMonth()+1}/${at(i).getDate()}</span></button>`).join(""):`<p class="note">完成第一天，第一個章就會出現在這裡。</p>`;
 $("book").querySelectorAll(".stampb").forEach(b=>b.onclick=()=>{go(+b.dataset.i);$("pass").scrollIntoView({behavior:"smooth"})});
 $("bookN").textContent=ds.length;
 $("badges").innerHTML=BADGES.map(([id,name,txt])=>`<div class="bd${S.badges[id]!==undefined?" got":""}"><b>${name}</b><span>${S.badges[id]!==undefined?txt:"還沒解鎖"}</span></div>`).join("");
}

/* ---------- 每日提醒 ---------- */
function renderRemind(){
 const left=N1-todayI,t=at(todayI),done=isDone(todayI),reg=idx(REG)-todayI,regEnd=idx(REGEND)-todayI;
 const wkStart=todayI-((t.getDay()+6)%7);let wkDone=0;for(let i=Math.max(0,wkStart);i<=todayI;i++)if(isDone(i))wkDone++;
 const missed=todayI>0&&!isDone(todayI-1)&&totalDone()>0;
 const regBox=reg>0?`<div class="rm"><b>${reg}</b><span>天後開放報名</span></div>`:regEnd>=0?`<div class="rm hot"><b>${regEnd}</b><span>天後報名截止</span></div>`:"";
 $("remind").innerHTML=`<div class="rm"><b>${Math.max(0,left)}</b><span>天後聽讀考試</span></div>${regBox}<div class="rm"><b>${totalDone()}</b><span>個章・完成率 ${Math.round(totalDone()/(todayI+1)*100)}%</span></div><div class="rm"><b>${wkDone}</b><span>本週完成天數</span></div>`;
 $("today").textContent=done?`${fmt(t)} 今天已經蓋章了，明天見！`:missed?`${fmt(t)} 昨天沒做也沒關係，今天補一天就好。約 ${estMin(itemsFor(todayI))} 分鐘。`:`${fmt(t)} 今天的${menu(todayI).t.split("：")[0]}還在等你，約 ${estMin(itemsFor(todayI))} 分鐘。`;
}

/* ---------- 今日卡、飛行紀錄、航線 ---------- */
function renderDay(){
 const m=menu(sel),t=at(sel);
 $("dTitle").textContent=m.t;$("dPhase").textContent=m.ph;
 $("dDate").textContent=`${t.getFullYear()}/${fmt(t)}${sel===todayI?"・今天":sel>todayI?"・還沒到":""}`;
 $("dNo").textContent=sel+1;
 $("tips").innerHTML=m.tips.map((s,j)=>`<li><span class="min">${j+1}</span><span>${esc(s)}</span></li>`).join("");
 $("stamp").hidden=!isDone(sel);
 $("wrongN").textContent=S.wrong.length;
}
function renderGrid(){
 let h="";
 for(let i=0;i<=N2;i++){const c=["d"];if(i>N1)c.push("leg2");if(isDone(i))c.push("done");if(i===N1||i===N2)c.push("exam");if(i===todayI)c.push("today");if(i===sel)c.push("sel");
  h+=`<button class="${c.join(" ")}" data-i="${i}" aria-label="${fmt(at(i))}${isDone(i)?" 已完成":""}"></button>`}
 const g=$("grid");g.innerHTML=h;
 g.querySelectorAll(".d").forEach(b=>b.onclick=()=>go(+b.dataset.i));
 $("sDone").textContent=totalDone();$("sStreak").textContent=streakAt();
 let mins=0;for(const d in S.done)mins+=estMin(itemsFor(+d));$("sMin").textContent=mins;
}
const route=$("route");
function renderRoute(){
 const W=route.clientWidth,H=route.clientHeight;if(!W)return;const m=W<520?16:28,y0=H-46;
 const x=i=>m+(W-2*m)*i/N2;
 const arc=(a,b,h)=>`M${x(a)},${y0} Q${(x(a)+x(b))/2},${y0-h} ${x(b)},${y0}`;
 const pos=i=>{const a=i<=N1?0:N1,b=i<=N1?N1:N2,h=i<=N1?H*.62:H*.38,t=(i-a)/(b-a),cx=(x(a)+x(b))/2,cy=y0-h;
  return[(1-t)**2*x(a)+2*(1-t)*t*cx+t*t*x(b),(1-t)**2*y0+2*(1-t)*t*cy+t*t*y0]};
 const [px,py]=pos(todayI);
 const dots=Object.keys(S.done).map(Number).filter(i=>i<=N2).map(i=>{const [a,b]=pos(i);return`<circle cx="${a}" cy="${b}" r="3" fill="#ffd2c8"/>`}).join("");
 const reg=pos(idx(REG));
 route.innerHTML=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="從今天到考試日的航線">
 <style>#route text{font:600 16px "Noto Sans TC",sans-serif;fill:#fff;paint-order:stroke;stroke:#1f5fe0;stroke-width:4px}</style>
 <path d="${arc(0,N1,H*.62)}" fill="none" stroke="#9fbcff" stroke-width="2" stroke-dasharray="6 6"/>
 <path d="${arc(N1,N2,H*.38)}" fill="none" stroke="#9fbcff" stroke-width="2" stroke-dasharray="2 6"/>
 <line x1="0" x2="${W}" y1="${y0}" y2="${y0}" stroke="#ffffff" stroke-opacity=".35"/>
 ${dots}
 <circle cx="${reg[0]}" cy="${reg[1]}" r="6" fill="#ffd2c8"/><text x="${reg[0]}" y="${reg[1]-12}" text-anchor="middle">3/15 報名</text>
 <circle cx="${x(0)}" cy="${y0}" r="6" fill="#fff"/><text x="${x(0)}" y="${y0+26}">12/2 起飛</text>
 <circle cx="${x(N1)}" cy="${y0}" r="9" fill="#e0442b" stroke="#fff" stroke-width="3"/><text x="${x(N1)}" y="${y0+26}" text-anchor="middle">6/13${W<560?"":" 聽讀"}</text>
 <circle cx="${x(N2)}" cy="${y0}" r="6" fill="#ffd2c8"/><text x="${x(N2)}" y="${y0+26}" text-anchor="end">9/11${W<560?"":" 說寫"}</text>
 <g transform="translate(${px},${py}) rotate(${todayI<N1?-8:8})"><path d="M-16,0 L14,-3 Q20,0 14,3 Z M-2,-2 L-8,-14 L-3,-14 L6,-2 Z M-2,2 L-8,14 L-3,14 L6,2 Z M-14,-1 L-18,-8 L-15,-8 L-10,-1 Z" fill="#fff"/></g>
 </svg>`;
}
const ro=new ResizeObserver(renderRoute);ro.observe(route);

/* ---------- 加到行事曆 ---------- */
function ics(){
 const tm=($("rTime").value||"20:30").split(":").map(Number),pad=n=>String(n).padStart(2,"0"),ymd=t=>`${t.getFullYear()}${pad(t.getMonth()+1)}${pad(t.getDate())}`;
 const stamp=new Date().toISOString().replace(/[-:]/g,"").slice(0,15)+"Z",url=location.href.split("#")[0];
 const endM=tm[0]*60+tm[1]+15;
 const L=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//gept-a2//ZH","CALSCALE:GREGORIAN",
  "BEGIN:VEVENT",`UID:daily-${Date.now()}@gept-a2`,`DTSTAMP:${stamp}`,`DTSTART:${ymd(now)}T${pad(tm[0])}${pad(tm[1])}00`,`DTEND:${ymd(now)}T${pad(Math.floor(endM/60)%24)}${pad(endM%60)}00`,"RRULE:FREQ=DAILY;UNTIL=20270912T235959","SUMMARY:英檢初級：今天的十幾分鐘",`DESCRIPTION:打開App收集今天的章：${url}`,`URL:${url}`,"BEGIN:VALARM","ACTION:DISPLAY","DESCRIPTION:英檢初級：今天的十幾分鐘","TRIGGER:PT0M","END:VALARM","END:VEVENT"];
 [[REG,"英檢初級聽讀 開放報名"],[REGEND,"英檢初級聽讀 報名截止"],[D(2027,6,2),"英檢 考試通知email寄出"],[EXAM,"英檢初級聽讀 考試日"],[D(2027,6,30),"英檢初級聽讀 成績公布"],[D(2027,7,19),"英檢初級說寫 報名截止"],[EXAM2,"英檢初級說寫 考試（9/11–12）"]].forEach(([t,s],k)=>{
  const t2=new Date(t.getTime()+DAY);
  L.push("BEGIN:VEVENT",`UID:key-${k}-${ymd(t)}@gept-a2`,`DTSTAMP:${stamp}`,`DTSTART;VALUE=DATE:${ymd(t)}`,`DTEND;VALUE=DATE:${ymd(t2)}`,`SUMMARY:${s}`,"BEGIN:VALARM","ACTION:DISPLAY",`DESCRIPTION:${s}`,"TRIGGER:-PT15H","END:VALARM","END:VEVENT");
 });
 L.push("END:VCALENDAR");
 const a=$("icsLink");a.href=URL.createObjectURL(new Blob([L.join("\r\n")],{type:"text/calendar"}));a.download="英檢初級提醒.ics";a.hidden=false;
 $("icsNote").textContent=`已產生：每天 ${pad(tm[0])}:${pad(tm[1])} 提醒，另加7個重要日期。點「下載行事曆檔」，手機會問你要不要加入行事曆。`;
}
$("icsBtn").onclick=ics;

/* ---------- 換日 ---------- */
function go(i){sel=Math.max(0,Math.min(N2,i));t0=null;clearInterval(tick);$("tVal").textContent="0:00";try{speechSynthesis.cancel()}catch(e){}renderDay();renderGrid();renderPractice()}
$("phases").innerHTML=phases.map(p=>`<div class="phase"><h3>${p.name}</h3><div class="dt">${fmt(at(p.from))} 到 ${fmt(at(p.to))}</div><p>${p.txt}</p></div>`).join("");
$("week").innerHTML=[1,2,3,4,5,6,0].map(w=>`<div><b>週${wk[w]}</b>${tmpl[w][0].split("：")[1]}<br><span class="note">${PLAN[w].map(([k,n])=>k==="REV"?"錯題重做"+n+"題":LABEL[k]+n+(k==="RD"||k==="CLZ"?"篇":"題")).join("、")}</span></div>`).join("");
$("prev").onclick=()=>go(sel-1);$("next").onclick=()=>go(sel+1);$("goToday").onclick=()=>go(todayI);
$("toPractice").onclick=()=>$("practice").scrollIntoView({behavior:"smooth"});
$("bankN").textContent=["PIC","VG","QA","DIA","RD","CLZ","SAY","ASK","WR","PARA","LIS"].reduce((n,k)=>n+B[k].length,0);
renderRemind();renderDay();renderGrid();renderRoute();renderPractice();renderBook();
window.__gept={go,get sel(){return sel},S,itemsFor,estMin,todayI,grade,lcsMarks};
}
