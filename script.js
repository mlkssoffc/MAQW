window.__mq=1;
import {initializeApp} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {initializeAuth,indexedDBLocalPersistence,browserLocalPersistence,browserSessionPersistence,sendEmailVerification,createUserWithEmailAndPassword,signInWithEmailAndPassword,onAuthStateChanged,signOut,sendPasswordResetEmail,deleteUser,EmailAuthProvider,reauthenticateWithCredential} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {getDatabase,ref as rref,onValue,set as rset,update as rupd,remove as rdel,get as rget,onDisconnect,serverTimestamp as rNow,increment as rInc,query as rq,orderByChild,orderByValue,startAt,limitToLast as rLast} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";
import {initializeFirestore,persistentLocalCache,persistentMultipleTabManager,getDocFromCache,terminate,clearIndexedDbPersistence,getFirestore,doc,getDoc,getDocs,setDoc,updateDoc,deleteDoc,collection,addDoc,query,where,orderBy,limit,limitToLast,onSnapshot,serverTimestamp,runTransaction,arrayUnion,arrayRemove,increment,deleteField,writeBatch,getCountFromServer} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const FBCFG=({
  apiKey:"AIzaSyDv4xZrK2vNGjad9bjnDqoL_H4ewDzpEKc",
  authDomain:"messenger-42828.firebaseapp.com",
  projectId:"messenger-42828",
  storageBucket:"messenger-42828.firebasestorage.app",
  messagingSenderId:"856285064750",
  appId:"1:856285064750:web:2e2ee80e87200ba41b39bf",
  measurementId:"G-3M9LBX585W"});
const SLOT=(()=>{try{const n=+localStorage.getItem("maqw_slot");return n>=0&&n<3?n:0}catch{return 0}})();
/* режим «Добавить аккаунт»: пока пользователь не отправил форму, старую сессию в этом слоте не подхватываем */
let isAddingAccount=(()=>{try{return localStorage.getItem("maqw_adding")===String(SLOT)}catch{return false}})();
const app=SLOT?initializeApp(FBCFG,"acc"+SLOT):initializeApp(FBCFG);
const auth=initializeAuth(app,{persistence:[indexedDBLocalPersistence,browserLocalPersistence,browserSessionPersistence]}),db=(()=>{try{return initializeFirestore(app,{localCache:persistentLocalCache({tabManager:persistentMultipleTabManager()})})}catch(e){console.warn("Кэш Firestore недоступен",e);return getFirestore(app)}})();
const rdb=getDatabase(app,"https://messenger-42828-default-rtdb.europe-west1.firebasedatabase.app"),RR=p=>rref(rdb,p);
/* «в сети» и «печатает» живут в Realtime Database */
const typ={},tyUn={};let presUn=null,lsT=0;
const tyW=(cid,v)=>rset(RR("typing/"+cid+"/"+uid),v).catch(()=>{});
function tySync(){chats.forEach((c,cid)=>{if(c.story||tyUn[cid])return;tyUn[cid]=onValue(RR("typing/"+cid),x=>{typ[cid]=x.val()||{};const d=chats.get(cid);if(d)d.typing=typ[cid];drawList();if(cur&&cur.cid===cid)head()},()=>{})})}
function rtStart(){rtStop();rset(RR("born/"+uid),rNow()).catch(()=>{});presUn=onValue(RR(".info/connected"),x=>{if(x.val()&&prof&&!prof.hideSeen)onDisconnect(RR("presence/"+uid)).set(rNow())})}
function rtStop(){presUn&&presUn();presUn=null;for(const k in tyUn){tyUn[k]();delete tyUn[k];delete typ[k]}}
let unOwner=null,owT=0,cmUnsub=null;
const stopComments=()=>{if(cmUnsub){cmUnsub();cmUnsub=null}};
try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch{}

/* ================= утилиты ================= */
const E=id=>document.getElementById(id);
const h=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
/* ===== иконки ===== */
const ICONS={sndon:'<path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>',sndoff:'<path d="M11 5 6 9H3v6h3l5 4z"/><path d="m16 9 6 6M22 9l-6 6"/>',txtaa:'<path d="M3 19 8.5 5 14 19M5 14h7"/><circle cx="18" cy="15.5" r="3.2"/><path d="M21.2 12v7"/>',"rotate":'<path d="M4 4v6h6M20 20v-6h-6"/><path d="M20 10a8 8 0 00-14-3M4 14a8 8 0 0014 3"/>',"eye":'<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',"lock":'<rect x="5" y="11" width="14" height="9" rx="2.5"/><path d="M8 11V8a4 4 0 018 0v3"/>',"fmt":'<path d="M3 18L8 6l5 12M5 14h6M15 18v-6a3 3 0 016 0v6M15 15h6"/>',"timer":'<circle cx="12" cy="13" r="8"/><path d="M12 9v4.2l2.6 1.8M9.5 3h5"/>',"globe":'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3.2 3.2 3.2 14.8 0 18M12 3c-3.2 3.2-3.2 14.8 0 18"/>',"lines":'<path d="M4 7h16M4 12h10M4 17h14"/>',"qr":'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><path d="M14 14h3v3h-3zM20 14v3M14 20h3M20 20h1"/>',"sparkle":'<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z"/>',"poll":'<path d="M5 20V11M12 20V4M19 20v-6"/>',"geo":'<path d="M12 21s7-6.2 7-11.5A7 7 0 005 9.5C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',"archive":'<rect x="3" y="4" width="18" height="5" rx="1.5"/><path d="M5 9v10a1 1 0 001 1h12a1 1 0 001-1V9M10 13h4"/>',"backspace":'<path d="M21 5H9l-6 7 6 7h12a1 1 0 001-1V6a1 1 0 00-1-1zM17 9l-6 6M11 9l6 6"/>',"pause":'<rect x="6" y="5" width="4.5" height="14" rx="1.5" fill="currentColor"/><rect x="13.5" y="5" width="4.5" height="14" rx="1.5" fill="currentColor"/>',"chevd":'<path d="M6 9l6 6 6-6"/>',"userplus":'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.6 2.9-6.5 6.5-6.5s6.5 2.9 6.5 6.5M18 8v6M15 11h6"/>',"userx":'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.6 2.9-6.5 6.5-6.5s6.5 2.9 6.5 6.5M16 9l5 5M21 9l-5 5"/>',"check":'<path d="M5 12.5l4.5 4.5L19 7.5"/>',"swap":'<path d="M7 4L3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7"/>',"chat": "<path d=\"M21 12a8 8 0 01-11.6 7.1L4 20l1-4.6A8 8 0 1121 12z\"/>", "users": "<circle cx=\"9\" cy=\"8\" r=\"3.2\"/><path d=\"M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6\"/><circle cx=\"17\" cy=\"9\" r=\"2.4\"/><path d=\"M17 14c2.6 0 4.5 2 4.5 4.8\"/>", "user": "<circle cx=\"12\" cy=\"8\" r=\"4\"/><path d=\"M4 21c0-4.4 3.6-8 8-8s8 3.6 8 8\"/>", "megaphone": "<path d=\"M3 10v4a1 1 0 001 1h2l5 4V5L6 9H4a1 1 0 00-1 1z\"/><path d=\"M15 9a4 4 0 010 6M18 6.5a8 8 0 010 11\"/>", "bookmark": "<path d=\"M6 3h12v18l-6-4.5L6 21z\"/>", "pin": "<path d=\"M9 3h6l-1 6 3 3v2H7v-2l3-3z\"/><path d=\"M12 14v7\"/>", "bell": "<path d=\"M6 9a6 6 0 0112 0c0 6 2.5 7.5 2.5 7.5h-17S6 15 6 9z\"/><path d=\"M10 20a2 2 0 004 0\"/>", "bellx": "<path d=\"M8.7 3.7A6 6 0 0118 9c0 2.4.5 4 1.1 5M6.3 6.3C6.1 7.1 6 8 6 9c0 6-2.5 7.5-2.5 7.5H15\"/><path d=\"M10 20a2 2 0 004 0M3 3l18 18\"/>", "search": "<circle cx=\"11\" cy=\"11\" r=\"7\"/><path d=\"M20 20l-4-4\"/>", "more": "<circle cx=\"12\" cy=\"5\" r=\"1.4\" fill=\"currentColor\"/><circle cx=\"12\" cy=\"12\" r=\"1.4\" fill=\"currentColor\"/><circle cx=\"12\" cy=\"19\" r=\"1.4\" fill=\"currentColor\"/>", "back": "<path d=\"M15 5l-7 7 7 7\"/>", "chev": "<path d=\"M9 5l7 7-7 7\"/>", "close": "<path d=\"M6 6l12 12M18 6L6 18\"/>", "trash": "<path d=\"M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6\"/>", "eraser": "<path d=\"M8 20h12M5.5 14.5l8-8a2.1 2.1 0 013 0l2 2a2.1 2.1 0 010 3L11 19H8l-2.5-2.5a1.4 1.4 0 010-2z\"/>", "logout": "<path d=\"M10 4H5v16h5M15 8l4 4-4 4M19 12H9\"/>", "reply": "<path d=\"M9 7L4 12l5 5\"/><path d=\"M4 12h10a6 6 0 016 6v1\"/>", "copy": "<rect x=\"9\" y=\"9\" width=\"11\" height=\"11\" rx=\"2.5\"/><path d=\"M5 15V6a2 2 0 012-2h9\"/>", "edit": "<path d=\"M4 20h4L19 9a2.8 2.8 0 00-4-4L4 16z\"/><path d=\"M13.5 6.5l4 4\"/>", "forward": "<path d=\"M15 7l5 5-5 5\"/><path d=\"M20 12H10a6 6 0 00-6 6v1\"/>", "eyeoff": "<path d=\"M3 3l18 18M10.6 6.2A9.8 9.8 0 0112 6c5 0 8.5 4.5 9.5 6a15 15 0 01-3.2 3.6M6.5 7.6C4.4 9 3 11 2.5 12c1 1.6 4.5 6 9.5 6 1.5 0 2.8-.4 4-1\"/><path d=\"M9.9 9.9a3 3 0 004.2 4.2\"/>", "image": "<rect x=\"3\" y=\"4\" width=\"18\" height=\"16\" rx=\"3\"/><circle cx=\"9\" cy=\"10\" r=\"1.8\"/><path d=\"M21 16l-5-5-9 9\"/>", "camera": "<path d=\"M4 8h3l2-3h6l2 3h3v11H4z\"/><circle cx=\"12\" cy=\"13\" r=\"3.6\"/>", "music": "<path d=\"M9 18V6l11-2v12\"/><circle cx=\"6.5\" cy=\"18\" r=\"2.5\"/><circle cx=\"17.5\" cy=\"16\" r=\"2.5\"/>", "file": "<path d=\"M6 3h8l5 5v13H6z\"/><path d=\"M14 3v5h5M9 13h6M9 17h6\"/>", "play": "<path d=\"M7 4.5v15l13-7.5z\" fill=\"currentColor\"/>", "alert": "<path d=\"M12 3l10 18H2z\"/><path d=\"M12 10v5M12 18.2v.1\"/>", "clip": "<path d=\"M20 11.5l-8.2 8.2a5 5 0 01-7-7L13.5 4a3.3 3.3 0 014.7 4.7l-8.6 8.6a1.7 1.7 0 01-2.4-2.4L15 7\"/>", "smile": "<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M8 14a4.5 4.5 0 008 0\"/><path d=\"M9 9.5v.1M15 9.5v.1\" stroke-width=\"2.6\"/>", "plus": "<path d=\"M12 5v14M5 12h14\"/>", "settings": "<circle cx=\"12\" cy=\"12\" r=\"3\"/><path d=\"M19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z\"/>", "link": "<path d=\"M10 14a4.5 4.5 0 006.4 0l3-3a4.5 4.5 0 00-6.4-6.4l-1 1\"/><path d=\"M14 10a4.5 4.5 0 00-6.4 0l-3 3a4.5 4.5 0 006.4 6.4l1-1\"/>", "palette": "<path d=\"M12 3a9 9 0 100 18c1.4 0 2-.9 2-1.8 0-1.2-1-1.5-1-2.7 0-1 .8-1.8 1.9-1.8H17a4 4 0 004-4c0-4.4-4-7.7-9-7.7z\"/><circle cx=\"7.5\" cy=\"11\" r=\"1.1\"/><circle cx=\"10.5\" cy=\"7\" r=\"1.1\"/><circle cx=\"15.5\" cy=\"7.5\" r=\"1.1\"/>", "lock": "<rect x=\"5\" y=\"11\" width=\"14\" height=\"10\" rx=\"3\"/><path d=\"M8 11V8a4 4 0 018 0v3\"/>", "db": "<ellipse cx=\"12\" cy=\"6\" rx=\"7.5\" ry=\"3\"/><path d=\"M4.5 6v6c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3V6M4.5 12v6c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3v-6\"/>", "info": "<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M12 11v6M12 7.5v.1\"/>", "key": "<circle cx=\"8\" cy=\"15\" r=\"4\"/><path d=\"M11 12l9-9M16 7l3 3M14 9l2 2\"/>", "mail": "<rect x=\"3\" y=\"5\" width=\"18\" height=\"14\" rx=\"3\"/><path d=\"M4 7l8 6 8-6\"/>", "cake": "<path d=\"M4 20h16v-6a2 2 0 00-2-2H6a2 2 0 00-2 2zM4 16c2 1.5 3 1.5 4 0s2-1.5 4 0 3 1.5 4 0 2-1.5 4 0\"/><path d=\"M12 12V8M12 5.6c-.9-1-.9-1.5 0-2.6.9 1.1.9 1.6 0 2.6z\"/>", "download": "<path d=\"M12 4v11M7 11l5 5 5-5M5 20h14\"/>", "refresh": "<path d=\"M20 11a8 8 0 00-14-4.5L4 9M4 4v5h5M4 13a8 8 0 0014 4.5L20 15M20 20v-5h-5\"/>", "ban": "<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M5.6 5.6l12.8 12.8\"/>", "clock": "<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M12 7v5l3 2\"/>", "down": "<path d=\"M12 5v14M6 13l6 6 6-6\"/>"};
ICONS.send='<path d="M3 11.5L21 3l-6.5 18-3.5-7.5z"/><path d="M11 13.5L21 3"/>';
ICONS.heart='<path d="M12 20s-8-4.6-8-10.5A4.5 4.5 0 0112 7a4.5 4.5 0 018 2.5C20 15.4 12 20 12 20z"/>';
ICONS.eye='<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>';
const SV=n=>ICONS[n]?'<svg class="i" viewBox="0 0 24 24" aria-hidden="true">'+ICONS[n]+'</svg>':"";
const mkI=(n,c)=>{const e=h("span",c||"");e.innerHTML=SV(n);return e};
const mkB=(n,c,label)=>{const b=h("button",c||"");b.type="button";b.innerHTML=SV(n);if(label)b.setAttribute("aria-label",label);return b};
const mkBT=(c,n,t)=>{const b=h("button",c);b.append(mkI(n,"bi"),h("span","",t));return b};
const mkL=(n,t,c)=>{const e=h("div",(c||"")+" lb");e.append(mkI(n),document.createTextNode(t));return e};
/* ===== загрузочный экран ===== */
const T0=performance.now();let spDone=false;
function hideSplash(){if(spDone)return;const sp=E("splash");if(!sp)return;spDone=true;setTimeout(()=>{sp.classList.add("out");{const l=E("chatlist");if(l){l.classList.add("stag");setTimeout(()=>l.classList.remove("stag"),1000)}}setTimeout(()=>{sp.style.display="none"},620)},Math.max(0,2600-(performance.now()-T0)))}
/* ===== установка PWA ===== */
let dip=null;addEventListener("beforeinstallprompt",e=>{e.preventDefault();dip=e});
const inApp=()=>matchMedia("(display-mode: standalone)").matches||navigator.standalone===true;
async function installApp(){
  if(inApp())return toast("Приложение уже установлено");
  if(dip){dip.prompt();try{await dip.userChoice}catch{}dip=null;return}
  const ios=/iphone|ipad|ipod/i.test(navigator.userAgent);
  const b=h("div","glass mdl col");b.append(h("h3","","Установить MAQW"),h("div","sub",ios?"В Safari нажми «Поделиться», затем «На экран Домой».":"Открой меню браузера (три точки) и выбери «Установить приложение» или «Добавить на главный экран»."));
  const ok=h("button","btn","Понятно");ok.onclick=closeOv;b.append(ok);ov(b)}
addEventListener("appinstalled",()=>{dip=null;toast("MAQW установлен");buildSettings()});

const LS={g(k,d){try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch{return d}},s(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
const DEF={theme:"violet",fs:16,br:18,wall:"glow",blur:true,anim:true,enter:true,sound:true,vib:true,notif:false,snow:false};
const S={...DEF,...LS.g("maqw_s",{})};
const THEMES=[["violet","Фиолет","#7c3aed","#c026d3"],["ocean","Океан","#0ea5e9","#6366f1"],["sunset","Закат","#f97316","#ec4899"],["emerald","Изумруд","#10b981","#14b8a6"],["rose","Роза","#ec4899","#a855f7"],["amoled","AMOLED","#000","#4c1d95"],["light","Светлая","#c4b5fd","#f5f1ff"]];
const PTHEMES=[["mono","Монохром","#ffffff","#52525b"],["holo","Голограмма","#818cf8","#f0abfc"],["paper","Бумага","#f4ecd8","#b45309"],["graphite","Графит","#64748b","#cbd5e1"],["chocolate","Шоколад","#c2763a","#f5c08a"],["noir","Нуар","#dc2626","#7f1d1d"]];const PTH=new Set([...PTHEMES.map(x=>x[0]),"custom"]);
const BG0={violet:"#08050e",ocean:"#060d1a",sunset:"#12070a",emerald:"#04110d",rose:"#14060f",amoled:"#000",light:"#f5f1ff",mono:"#000000",holo:"#07070f",paper:"#f4ecd8",graphite:"#0e1116",chocolate:"#150d08",noir:"#070607",custom:"#08050e"};
function applyS(){const r=document.documentElement;r.dataset.theme=(PTH.has(S.theme)&&localStorage.getItem("maqw_plus_last")!=="1")?"violet":S.theme;r.dataset.wall=S.wall;r.style.setProperty("--fs",S.fs+"px");r.style.setProperty("--br",S.br+"px");r.classList.toggle("noblur",!S.blur);r.classList.toggle("noanim",!S.anim);const m=document.querySelector("meta[name=theme-color]");if(m)m.content=BG0[r.dataset.theme]||"#08050e";try{applyCustom()}catch{}snow(S.snow)}
/* снег поверх всего приложения: клики проходят насквозь */
function snow(on){
  let c=document.getElementById("snow");
  if(!on){if(c){cancelAnimationFrame(c._raf);c.remove()}return}
  if(c)return;
  c=document.createElement("canvas");c.id="snow";c.setAttribute("aria-hidden","true");
  c.style.cssText="position:fixed;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:100000";
  document.body.append(c);
  const x=c.getContext("2d"),F=[];let w=0,ht=0,last=0;
  const tick=t=>{
    c._raf=requestAnimationFrame(tick);
    if(t-last<32)return;
    const dt=Math.min(50,t-last)/1000;last=t;
    if(w!==c.clientWidth||ht!==c.clientHeight){
      w=c.width=c.clientWidth;ht=c.height=c.clientHeight;F.length=0;
      for(let i=Math.min(90,Math.round(w*ht/9000));i>0;i--)F.push({x:Math.random()*w,y:Math.random()*ht,r:.7+Math.random()*1.8,p:Math.random()*6.3});
    }
    x.clearRect(0,0,w,ht);
    x.fillStyle=/light|paper/.test(document.documentElement.dataset.theme)?"rgba(100,130,190,.5)":"rgba(255,255,255,.55)";
    x.beginPath();
    for(const f of F){
      f.y+=(14+f.r*14)*dt;f.x+=Math.sin(t/1400+f.p)*9*dt;
      if(f.y>ht+4){f.y=-4;f.x=Math.random()*w}
      x.moveTo(f.x+f.r,f.y);x.arc(f.x,f.y,f.r,0,6.3);
    }
    x.fill();
  };
  c._raf=requestAnimationFrame(tick);
}
const saveS=()=>{LS.s("maqw_s",S);applyS()};
applyS();
const REACTS=["👍","❤️","😂","😮","😢","🔥","👎","🎉","🥰","👏","🤔","🤯","😱","🤩","🙏","👌","💯","🤣","⚡","🏆","💔","😍","🍓","💋","😈","😴","😭","🤓","👻","👀","🙈","😇","🤝","🤗","🗿","🤡","🥱","😎","💩","⭐","😡","💎","👑"];
const QUICK=[1,0,5,2,3,4];
const RXI={"like": "<path d=\"M3.5 14.5h5.2v13H3.5z\" fill=\"url(#rg-violet)\"/><path d=\"M10.5 14.5l4.2-9.2c1.7-.7 3.4.7 3 2.6l-1.1 4.9h8c1.9 0 3.2 1.7 2.8 3.5l-1.9 8.2c-.4 1.7-1.9 2.9-3.6 2.9H10.5z\" fill=\"url(#rg-violet)\"/><ellipse cx=\"17.6\" cy=\"10.4\" rx=\"1.5\" ry=\"3.2\" fill=\"#fff\" opacity=\".32\" transform=\"rotate(18 17.6 10.4)\"/>", "dislike": "<g transform=\"rotate(180 16 16)\"><path d=\"M3.5 14.5h5.2v13H3.5z\" fill=\"url(#rg-violet)\"/><path d=\"M10.5 14.5l4.2-9.2c1.7-.7 3.4.7 3 2.6l-1.1 4.9h8c1.9 0 3.2 1.7 2.8 3.5l-1.9 8.2c-.4 1.7-1.9 2.9-3.6 2.9H10.5z\" fill=\"url(#rg-violet)\"/><ellipse cx=\"17.6\" cy=\"10.4\" rx=\"1.5\" ry=\"3.2\" fill=\"#fff\" opacity=\".32\" transform=\"rotate(18 17.6 10.4)\"/></g>", "heart": "<path d=\"M16 28.5C6 21.5 3 15.5 3 10.8 3 6.7 6 4 9.6 4c2.9 0 5.2 1.6 6.4 4C17.2 5.6 19.5 4 22.4 4 26 4 29 6.7 29 10.8c0 4.7-3 10.7-13 17.7z\" fill=\"url(#rg-pink)\"/><ellipse cx=\"10.2\" cy=\"9.6\" rx=\"3.6\" ry=\"2.2\" fill=\"#fff\" opacity=\".42\" transform=\"rotate(-35 10.2 9.6)\"/>", "fire": "<path d=\"M16.4 2.8c.6 5.2 5.8 7.2 5.8 14.3 0 5.6-3.4 9.6-6.4 11.3-3.4-1.2-6.4-4.7-6.4-9.2 0-3 1.4-5.3 3-7.2.4 2 1.4 3.3 2.7 3.8-.6-4.4-.5-9.2 1.3-13z\" fill=\"url(#rg-fire)\"/><path d=\"M16 28.2c-2.2-.9-3.9-3-3.9-5.6 0-2.1 1.4-3.5 2.8-5 .3 1.5 1 2.3 2 2.7 0-1.6.4-3 1.2-4.2 1.4 1.6 2.5 3.3 2.5 5.7 0 3.2-1.7 5.6-4.6 6.4z\" fill=\"#fff\" opacity=\".55\"/>", "laugh": "<circle cx=\"16\" cy=\"16\" r=\"13\" fill=\"url(#rg-face)\"/><circle cx=\"16\" cy=\"16\" r=\"12.4\" fill=\"none\" stroke=\"#fff\" stroke-opacity=\".38\" stroke-width=\".8\"/><ellipse cx=\"10.5\" cy=\"9\" rx=\"5.2\" ry=\"2.6\" fill=\"#fff\" opacity=\".3\" transform=\"rotate(-25 10.5 9)\"/><path d=\"M8.5 13.8q2-3.2 4 0M19.5 13.8q2-3.2 4 0\" stroke=\"#fff\" stroke-width=\"2\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M8.6 18.2h14.8a7.4 7.4 0 0 1-14.8 0z\" fill=\"#fff\"/><path d=\"M12.2 24q3.8-2.8 7.6 0q-3.8 2.4-7.6 0z\" fill=\"#f472b6\"/><path d=\"M5.6 15.5q-2 3 0 4.6q2-1.6 0-4.6zM26.4 15.5q2 3 0 4.6q-2-1.6 0-4.6z\" fill=\"#67e8f9\"/>", "wow": "<circle cx=\"16\" cy=\"16\" r=\"13\" fill=\"url(#rg-face)\"/><circle cx=\"16\" cy=\"16\" r=\"12.4\" fill=\"none\" stroke=\"#fff\" stroke-opacity=\".38\" stroke-width=\".8\"/><ellipse cx=\"10.5\" cy=\"9\" rx=\"5.2\" ry=\"2.6\" fill=\"#fff\" opacity=\".3\" transform=\"rotate(-25 10.5 9)\"/><circle cx=\"11.4\" cy=\"13\" r=\"2.1\" fill=\"#fff\"/><circle cx=\"20.6\" cy=\"13\" r=\"2.1\" fill=\"#fff\"/><ellipse cx=\"16\" cy=\"21.6\" rx=\"3.1\" ry=\"4\" fill=\"#fff\"/><path d=\"M8.6 8.6l4-1.1M23.4 8.6l-4-1.1\" stroke=\"#fff\" stroke-width=\"1.6\" stroke-linecap=\"round\"/>", "sad": "<circle cx=\"16\" cy=\"16\" r=\"13\" fill=\"url(#rg-face)\"/><circle cx=\"16\" cy=\"16\" r=\"12.4\" fill=\"none\" stroke=\"#fff\" stroke-opacity=\".38\" stroke-width=\".8\"/><ellipse cx=\"10.5\" cy=\"9\" rx=\"5.2\" ry=\"2.6\" fill=\"#fff\" opacity=\".3\" transform=\"rotate(-25 10.5 9)\"/><circle cx=\"11.4\" cy=\"13.4\" r=\"1.9\" fill=\"#fff\"/><circle cx=\"20.6\" cy=\"13.4\" r=\"1.9\" fill=\"#fff\"/><path d=\"M10.4 22.8q5.6-5.2 11.2 0\" stroke=\"#fff\" stroke-width=\"2.2\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M22.6 15.6q-2.3 3.3 0 5q2.3-1.7 0-5z\" fill=\"#67e8f9\"/>", "love": "<circle cx=\"16\" cy=\"16\" r=\"13\" fill=\"url(#rg-face)\"/><circle cx=\"16\" cy=\"16\" r=\"12.4\" fill=\"none\" stroke=\"#fff\" stroke-opacity=\".38\" stroke-width=\".8\"/><ellipse cx=\"10.5\" cy=\"9\" rx=\"5.2\" ry=\"2.6\" fill=\"#fff\" opacity=\".3\" transform=\"rotate(-25 10.5 9)\"/><path d=\"M0 4C-4 1-4.5-3-1.8-3.6-.5-3.9 0-2.6 0-2 0-2.6.5-3.9 1.8-3.6 4.5-3 4 1 0 4Z\" transform=\"translate(11.2 13.4) scale(1.15)\" fill=\"#fb3b7a\"/><path d=\"M0 4C-4 1-4.5-3-1.8-3.6-.5-3.9 0-2.6 0-2 0-2.6.5-3.9 1.8-3.6 4.5-3 4 1 0 4Z\" transform=\"translate(20.8 13.4) scale(1.15)\" fill=\"#fb3b7a\"/><path d=\"M10.4 20.2q5.6 5.6 11.2 0\" stroke=\"#fff\" stroke-width=\"2.2\" fill=\"none\" stroke-linecap=\"round\"/>", "cool": "<circle cx=\"16\" cy=\"16\" r=\"13\" fill=\"url(#rg-face)\"/><circle cx=\"16\" cy=\"16\" r=\"12.4\" fill=\"none\" stroke=\"#fff\" stroke-opacity=\".38\" stroke-width=\".8\"/><ellipse cx=\"10.5\" cy=\"9\" rx=\"5.2\" ry=\"2.6\" fill=\"#fff\" opacity=\".3\" transform=\"rotate(-25 10.5 9)\"/><path d=\"M5.5 11.8h21v3c0 3-2 5-5 5-2.5 0-3.8-1.6-4.3-3.4h-2.4c-.5 1.8-1.8 3.4-4.3 3.4-3 0-5-2-5-5z\" fill=\"#1e1b4b\"/><path d=\"M8 13.4h4\" stroke=\"#fff\" stroke-opacity=\".55\" stroke-width=\"1.4\" stroke-linecap=\"round\"/><path d=\"M11 23.6q5 3.4 10 0\" stroke=\"#fff\" stroke-width=\"2.2\" fill=\"none\" stroke-linecap=\"round\"/>", "think": "<circle cx=\"16\" cy=\"16\" r=\"13\" fill=\"url(#rg-face)\"/><circle cx=\"16\" cy=\"16\" r=\"12.4\" fill=\"none\" stroke=\"#fff\" stroke-opacity=\".38\" stroke-width=\".8\"/><ellipse cx=\"10.5\" cy=\"9\" rx=\"5.2\" ry=\"2.6\" fill=\"#fff\" opacity=\".3\" transform=\"rotate(-25 10.5 9)\"/><circle cx=\"11.4\" cy=\"14\" r=\"1.9\" fill=\"#fff\"/><circle cx=\"20.6\" cy=\"14\" r=\"1.9\" fill=\"#fff\"/><path d=\"M8.2 9.6l5-1.6\" stroke=\"#fff\" stroke-width=\"1.8\" stroke-linecap=\"round\"/><path d=\"M11.6 22.4h8\" stroke=\"#fff\" stroke-width=\"2.2\" stroke-linecap=\"round\"/>", "angry": "<circle cx=\"16\" cy=\"16\" r=\"13\" fill=\"url(#rg-red)\"/><circle cx=\"16\" cy=\"16\" r=\"12.4\" fill=\"none\" stroke=\"#fff\" stroke-opacity=\".35\" stroke-width=\".8\"/><ellipse cx=\"10.5\" cy=\"9\" rx=\"5.2\" ry=\"2.6\" fill=\"#fff\" opacity=\".28\" transform=\"rotate(-25 10.5 9)\"/><path d=\"M7.4 10.4l6 3M24.6 10.4l-6 3\" stroke=\"#fff\" stroke-width=\"2.2\" stroke-linecap=\"round\"/><circle cx=\"11.4\" cy=\"16\" r=\"1.9\" fill=\"#fff\"/><circle cx=\"20.6\" cy=\"16\" r=\"1.9\" fill=\"#fff\"/><path d=\"M10.6 23.6q5.4-4.4 10.8 0\" stroke=\"#fff\" stroke-width=\"2.2\" fill=\"none\" stroke-linecap=\"round\"/>", "bolt": "<path d=\"M18.8 2.5L6.5 18.2h7.4l-2 11.3L25 13.2h-7.6z\" fill=\"url(#rg-cyan)\"/><path d=\"M17.2 6L9.8 15.6h4.2\" stroke=\"#fff\" stroke-opacity=\".55\" fill=\"none\" stroke-width=\"1.4\" stroke-linecap=\"round\"/>", "party": "<path d=\"M4.5 27.5L10.6 9.8 22.2 21.4z\" fill=\"url(#rg-gold)\"/><path d=\"M8.2 19.6l4.6 4.6M10 14.6l7 7\" stroke=\"#fff\" stroke-opacity=\".55\" stroke-width=\"1.6\" stroke-linecap=\"round\"/><circle cx=\"21\" cy=\"8.2\" r=\"1.9\" fill=\"#67e8f9\"/><circle cx=\"26.4\" cy=\"14.2\" r=\"1.7\" fill=\"#f9a8d4\"/><circle cx=\"14\" cy=\"4.6\" r=\"1.4\" fill=\"#fde047\"/><path d=\"M24.4 5l-3 2.2M27 20l-3.4-.6M17.6 8l1.4 3.4\" stroke=\"#e9d5ff\" stroke-width=\"1.6\" stroke-linecap=\"round\"/>", "star": "<path d=\"M16 2.8l3.9 8.2 8.9 1.1-6.5 6.2 1.7 8.9L16 22.9l-8 4.3 1.7-8.9-6.5-6.2 8.9-1.1z\" fill=\"url(#rg-gold)\"/><path d=\"M16 6.4l2 4.6\" stroke=\"#fff\" stroke-opacity=\".6\" stroke-width=\"1.6\" stroke-linecap=\"round\"/>", "ghost": "<path d=\"M6 28.5V15C6 8.5 10.5 4 16 4s10 4.5 10 11v13.5l-3.4-2.8-3.3 2.8-3.3-2.8-3.3 2.8L9.4 25.7z\" fill=\"url(#rg-ghost)\"/><ellipse cx=\"12\" cy=\"15\" rx=\"1.9\" ry=\"2.6\" fill=\"#4c1d95\"/><ellipse cx=\"20\" cy=\"15\" rx=\"1.9\" ry=\"2.6\" fill=\"#4c1d95\"/><ellipse cx=\"16\" cy=\"20.4\" rx=\"2.1\" ry=\"2.7\" fill=\"#4c1d95\"/>", "eyes": "<ellipse cx=\"10.4\" cy=\"16\" rx=\"5.6\" ry=\"7.6\" fill=\"#fff\"/><ellipse cx=\"21.6\" cy=\"16\" rx=\"5.6\" ry=\"7.6\" fill=\"#fff\"/><circle cx=\"12\" cy=\"17.4\" r=\"3\" fill=\"#4c1d95\"/><circle cx=\"23.2\" cy=\"17.4\" r=\"3\" fill=\"#4c1d95\"/><circle cx=\"13\" cy=\"16.2\" r=\"1\" fill=\"#fff\"/><circle cx=\"24.2\" cy=\"16.2\" r=\"1\" fill=\"#fff\"/>", "diamond": "<path d=\"M9 5h14l6 7-13 16L3 12z\" fill=\"url(#rg-cyan)\"/><path d=\"M3 12h26M9 5l7 7 7-7M16 12v16M3 12l13 16M29 12L16 28\" stroke=\"#fff\" stroke-opacity=\".55\" fill=\"none\" stroke-width=\"1\"/>", "crown": "<path d=\"M4 24.5L3 9.2l8 7 5-10.4 5 10.4 8-7-1 15.3z\" fill=\"url(#rg-gold)\"/><rect x=\"4\" y=\"24\" width=\"24\" height=\"3.6\" rx=\"1.4\" fill=\"url(#rg-fire)\"/><circle cx=\"16\" cy=\"19.4\" r=\"1.7\" fill=\"#fff\" opacity=\".85\"/><circle cx=\"9.6\" cy=\"20.6\" r=\"1.2\" fill=\"#f9a8d4\"/><circle cx=\"22.4\" cy=\"20.6\" r=\"1.2\" fill=\"#67e8f9\"/>"};
const CRM={like:"👍",heart:"❤️",laugh:"😂",wow:"😮",sad:"😢",fire:"🔥",dislike:"👎",party:"🎉",think:"🤔",bolt:"⚡",love:"😍",ghost:"👻",eyes:"👀",cool:"😎",star:"⭐",angry:"😡",diamond:"💎",crown:"👑"};
const RXS={};const rxAni=i=>{const k=Object.keys(CRM).find(k=>REACTS.indexOf(CRM[k])===i);return'<svg class="rxi" viewBox="0 0 32 32" aria-hidden="true">'+aniWrap(k,RXI[k])+'</svg>'};Object.keys(CRM).forEach(k=>{const i=REACTS.indexOf(CRM[k]);if(i<0)return;const w=x=>'<svg class="rxi" viewBox="0 0 32 32" aria-hidden="true">'+x+'</svg>';RXS[i]=w(RXI[k])});
const PICK=["heart","like","fire","laugh","wow","sad","love","party","star","bolt","cool","think","eyes","ghost","angry","diamond","crown","dislike"].map(k=>REACTS.indexOf(CRM[k]));
const rxNode=i=>{const e=h("span","e");if(RXS[i])e.innerHTML=RXS[i];else e.textContent=REACTS[i];return e};
const EMO="😀 😃 😄 😁 😆 😅 😂 🤣 😊 😇 🙂 🙃 😉 😌 😍 🥰 😘 😗 😋 😛 😜 🤪 😎 🤩 🥳 😏 😒 😞 😔 😟 😕 🙁 😣 😖 😫 😩 🥺 😢 😭 😤 😠 😡 🤬 🤯 😳 🥵 🥶 😱 😨 😰 😥 😓 🤗 🤔 🤭 🤫 😶 😐 😑 😬 🙄 😯 😦 😧 😮 😲 🥱 😴 🤤 😪 😵 🤐 🥴 🤢 🤮 🤧 😷 🤒 🤕 🤑 🤠 😈 👿 👻 💀 👽 🤖 💩 👍 👎 👌 🤞 🤟 🤘 🤙 👈 👉 👆 👇 ✋ 👋 🤝 🙏 💪 👏 🙌 ❤️ 🧡 💛 💚 💙 💜 🖤 🤍 💔 💕 💞 💓 💗 💖 💘 🔥 ✨ ⭐ 🌟 💫 🎉 🎊 🎁 🏆 ⚡ 💯 ✅ ❌ ❓ ❗".split(" ");
const MAXF=6*1024*1024,CHSZ=750000;
const AE={"auth/email-already-in-use":"Эта почта уже зарегистрирована","auth/weak-password":"Пароль слишком короткий (минимум 6 символов)","auth/invalid-email":"Некорректная почта","auth/invalid-credential":"Неверная почта или пароль","auth/network-request-failed":"Нет связи с интернетом","auth/operation-not-allowed":"Вход по почте не включён в Firebase (Authentication)","auth/too-many-requests":"Слишком много попыток, подожди немного"};

const ms=t=>t&&t.toMillis?t.toMillis():+t||0;
const tm=t=>new Date(t).toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"});
const dayKey=t=>{const d=new Date(t);return d.getFullYear()+"-"+d.getMonth()+"-"+d.getDate()};
const dayLabel=t=>{const n=Date.now();if(dayKey(t)===dayKey(n))return"Сегодня";if(dayKey(t)===dayKey(n-864e5))return"Вчера";const d=new Date(t);return d.toLocaleDateString("ru-RU",{day:"numeric",month:"long",year:d.getFullYear()===new Date().getFullYear()?undefined:"numeric"})};
const ago=t=>{const s=(Date.now()-t)/1000;if(s<60)return"только что";if(s<3600)return Math.floor(s/60)+" мин. назад";if(dayKey(t)===dayKey(Date.now()))return"сегодня в "+tm(t);if(dayKey(t)===dayKey(Date.now()-864e5))return"вчера в "+tm(t);return new Date(t).toLocaleDateString("ru-RU",{day:"numeric",month:"short"})};
const online=u=>!hideS(u)&&Date.now()-ms(u.lastSeen)<100000;
const seen=u=>hideS(u)?"был(а) недавно":online(u)?"в сети":(u.lastSeen?"был(а) "+ago(ms(u.lastSeen)):"был(а) давно");
const fmtSize=n=>n>1048576?(n/1048576).toFixed(1)+" МБ":Math.max(1,Math.round(n/1024))+" КБ";
const fmtDur=s=>Math.floor(s/60)+":"+String(Math.round(s%60)).padStart(2,"0");
const rnd=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const hue=s=>{let x=0;for(const c of s)x=(x*31+c.charCodeAt(0))%360;return"hsl("+x+" 75% 65%)"};
const coarse=matchMedia("(pointer:coarse)").matches;
let tt;function toast(t,m=2400){const e=E("toast");clearTimeout(tt);if(!t){e.style.display="none";return}e.textContent=t;e.style.display="block";if(m)tt=setTimeout(()=>e.style.display="none",m)}
function lp(el,fn,tap){let t,f=false;const en=()=>clearTimeout(t);el.addEventListener("touchstart",()=>{f=false;t=setTimeout(()=>{f=true;fn();S.vib&&navigator.vibrate&&navigator.vibrate(15)},480)},{passive:true});el.addEventListener("touchend",en);el.addEventListener("touchmove",en);el.addEventListener("touchcancel",en);el.addEventListener("contextmenu",e=>{e.preventDefault();fn()});el.onclick=e=>{if(f){f=false;return}tap(e)}}
function rich(t,ce){
  if(t.startsWith("🚩 ЖАЛОБА")){const k=t.lastIndexOf("\nUID: ");if(k>0){const g=rich(t.slice(0,k),ce);g.append(h("small","repid",t.slice(k+1)));return g}}
  const f=document.createDocumentFragment(),re=/(https?:\/\/[^\s<]+)|\*\*([^*]+)\*\*|__([^_]+)__|`([^`]+)`|~~([^~]+)~~|\|\|([^|]+)\|\||(^|[^\w@\/.])@([a-zA-Z0-9_]{3,32})(?![\w@])|:(ce[a-z0-9]{3,12}):|\*(?=[^\s*])([^*\n]*[^\s*])\*/g;
  let i=0,m;
  while((m=re.exec(t))){
    if(m[8]!==undefined){
      const at=m.index+m[7].length;if(at>i)f.append(t.slice(i,at));
      const a=h("a","mn","@"+m[8]);a.dataset.mn=m[8].toLowerCase();a.href="#";f.append(a);i=re.lastIndex;continue;
    }
    if(m.index>i)f.append(t.slice(i,m.index));
    if(m[9]!==undefined){
      if(ce&&ce[m[9]]){const im=h("img","cemo");im.src=ce[m[9]];im.alt="";f.append(im)}
    }
    else if(m[1]){const a=h("a","",m[1]);a.href=m[1];a.target="_blank";a.rel="noopener noreferrer";f.append(a)}
    else if(m[2])f.append(h("b","",m[2]));else if(m[10])f.append(h("i","",m[10]));else if(m[3])f.append(h("u","",m[3]));else if(m[4]){const k=h("code","",m[4]);k.onclick=e=>{e.stopPropagation();navigator.clipboard?.writeText(k.textContent).then(()=>toast("Скопировано"))};f.append(k)}
    else if(m[5])f.append(h("s","",m[5]));
    else{const sp=h("span","spl",m[6]);sp.onclick=e=>{e.stopPropagation();sp.classList.toggle("on")};f.append(sp)}
    i=re.lastIndex;
  }
  if(i<t.length)f.append(t.slice(i));return f}
const b64b=s=>{const x=atob(s),a=new Uint8Array(x.length);for(let i=0;i<x.length;i++)a[i]=x.charCodeAt(i);return a};
const toB64=f=>new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result.split(",")[1]);r.onerror=rej;r.readAsDataURL(f)});
function pic(file,w,hh){return new Promise(r=>{const i=new Image();i.onload=()=>{const c=document.createElement("canvas");c.width=w;c.height=hh;const x=c.getContext("2d"),k=Math.max(w/i.width,hh/i.height),dw=i.width*k,dh=i.height*k;x.drawImage(i,(w-dw)/2,(hh-dh)/2,dw,dh);r(c.toDataURL("image/jpeg",.8))};i.src=URL.createObjectURL(file)})}
function compress(file,max=1280,q=.78){return new Promise((res,rej)=>{const i=new Image(),u=URL.createObjectURL(file);i.onload=()=>{URL.revokeObjectURL(u);const k=Math.min(1,max/Math.max(i.width,i.height));let w=Math.round(i.width*k),hh=Math.round(i.height*k),d;for(let n=0;n<6;n++){const c=document.createElement("canvas");c.width=w;c.height=hh;const x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,w,hh);x.drawImage(i,0,0,w,hh);d=c.toDataURL("image/jpeg",q);if(d.length<700000)break;q-=.1;w=Math.round(w*.8);hh=Math.round(hh*.8)}res({d,w,h:hh})};i.onerror=()=>rej(new Error("Не удалось открыть картинку"));i.src=u})}
let cropClose=null;
function cropImage(file,field,save,head){
  if(cropClose)cropClose();
  const av=field==="avatar",OW=av?512:1200,OH=av?512:600,url=URL.createObjectURL(file),img=new Image();
  img.onerror=()=>{URL.revokeObjectURL(url);toast("Не удалось открыть изображение")};
  img.onload=()=>{
    /* уменьшенная копия: большие фото не тормозят и не переполняют память телефона */
    const k=Math.min(1,2600/Math.max(img.naturalWidth,img.naturalHeight)),src=document.createElement("canvas");
    src.width=Math.max(1,Math.round(img.naturalWidth*k));src.height=Math.max(1,Math.round(img.naturalHeight*k));
    const sx=src.getContext("2d");sx.fillStyle="#000";sx.fillRect(0,0,src.width,src.height);sx.drawImage(img,0,0,src.width,src.height);
    URL.revokeObjectURL(url);
    const el=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt)n.textContent=txt;return n};
    const btn=(cls,txt,label,f)=>{const b=el("button",cls,txt);b.type="button";b.setAttribute("aria-label",label);b.onclick=f;return b};
    const title=head||(av?"Фото профиля":"Баннер профиля"),root=el("div","icrop"),top=el("div","icrop-top"),st=el("div","icrop-st"),fr=el("div","icrop-fr"),zr=el("input"),bar=el("div","icrop-bar"),cap=el("div","icrop-cap");
    root.setAttribute("role","dialog");root.setAttribute("aria-label",title);
    zr.type="range";zr.min=1;zr.max=3.5;zr.step=.01;zr.setAttribute("aria-label","Масштаб");
    let z=1,x=0,y=0,rot=0,cw=0,ch=0,tm,busy=false;
    const pts=new Map();
    const size=()=>rot%2?[src.height,src.width]:[src.width,src.height];
    const scale=()=>{const [w,h]=size();return Math.max(cw/w,ch/h)*z};
    const paint=()=>{
      const [w,h]=size(),s=scale(),mx=Math.max(0,(w*s-cw)/2),my=Math.max(0,(h*s-ch)/2);
      x=Math.min(mx,Math.max(-mx,x));y=Math.min(my,Math.max(-my,y));
      src.style.transform=`translate(-50%,-50%) translate(${x}px,${y}px) rotate(${rot*90}deg) scale(${s})`;
      zr.value=z;
    };
    const layout=()=>{
      const W=st.clientWidth,H=st.clientHeight,old=cw;
      if(av)cw=ch=Math.min(W*.85,340,H-16);
      else{cw=Math.min(W*.92,560,(H-16)*2);ch=cw/2}
      if(old){x*=cw/old;y*=cw/old}
      fr.style.width=cw+"px";fr.style.height=ch+"px";fr.style.borderRadius=av?"50%":"20px";paint();
    };
    /* (px,py) - точка относительно центра выреза, остаётся на месте при зуме */
    const zoom=(nz,px=0,py=0)=>{nz=Math.min(3.5,Math.max(1,nz));const q=nz/z;x=px-(px-x)*q;y=py-(py-y)*q;z=nz;paint()};
    const grid=()=>{clearTimeout(tm);fr.classList.add("grid")};
    const gridOff=(d=0)=>{clearTimeout(tm);tm=setTimeout(()=>fr.classList.remove("grid"),d)};
    const rel=(cx,cy)=>{const r=st.getBoundingClientRect();return[cx-r.left-r.width/2,cy-r.top-r.height/2]};
    st.onpointerdown=e=>{if(e.pointerType==="mouse"&&e.button)return;e.preventDefault();st.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY]);grid()};
    st.onpointermove=e=>{
      const p=pts.get(e.pointerId);if(!p)return;
      const before=[...pts.values()].slice(0,2);
      pts.set(e.pointerId,[e.clientX,e.clientY]);
      const after=[...pts.values()].slice(0,2);
      if(after.length<2){x+=e.clientX-p[0];y+=e.clientY-p[1];paint();return}
      const mid=a=>rel((a[0][0]+a[1][0])/2,(a[0][1]+a[1][1])/2),dist=a=>Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1])||1;
      const m0=mid(before),m1=mid(after);
      x+=m1[0]-m0[0];y+=m1[1]-m0[1];zoom(z*dist(after)/dist(before),m1[0],m1[1]);
    };
    st.onpointerup=st.onpointercancel=st.onlostpointercapture=e=>{pts.delete(e.pointerId);if(!pts.size)gridOff()};
    st.addEventListener("wheel",e=>{e.preventDefault();grid();zoom(z*Math.exp(-e.deltaY*(e.deltaMode?16:1)*.0015),...rel(e.clientX,e.clientY));gridOff(300)},{passive:false});
    st.addEventListener("touchmove",e=>e.preventDefault(),{passive:false});
    ["touchstart","touchmove","touchend"].forEach(n=>root.addEventListener(n,e=>e.stopPropagation(),{passive:true}));
    zr.oninput=()=>{grid();zoom(+zr.value);gridOff(400)};
    const close=()=>{clearTimeout(tm);removeEventListener("resize",layout);removeEventListener("popstate",close);root.remove();cropClose=null};
    const ok=btn("icrop-ok","✓","Сохранить",async()=>{
      if(busy)return;busy=true;ok.disabled=true;
      const c=document.createElement("canvas");c.width=OW;c.height=OH;
      const g=c.getContext("2d"),q=OW/cw,s=scale();
      g.imageSmoothingQuality="high";g.translate(OW/2,OH/2);g.scale(q,q);g.translate(x,y);g.rotate(rot*Math.PI/2);g.scale(s,s);
      g.drawImage(src,-src.width/2,-src.height/2);
      let quality=.85,data=c.toDataURL("image/jpeg",quality);
      /* запас до лимита документа Firestore в 1 МБ */
      while(data.length>420000&&quality>.45){quality-=.1;data=c.toDataURL("image/jpeg",quality)}
      if(await save(data)){if(cropClose===close)close()}else{busy=false;ok.disabled=false}
    });
    cap.append(btn("","↻","Повернуть на 90°",()=>{[x,y]=[-y,x];rot=(rot+1)%4;paint()}),btn("","Сбросить","Сбросить",()=>{z=1;x=y=rot=0;paint()}));
    top.append(el("div","",title),btn("icrop-x","✕","Отмена",close));
    st.append(src,fr);bar.append(cap,ok);root.append(top,st,zr,bar);document.body.append(root);
    cropClose=close;addEventListener("resize",layout);addEventListener("popstate",close);layout();
  };
  img.src=url;
}
async function memFile(file){
  if(file.size>250*1024*1024)return file;
  const ext=(file.name.split(".").pop()||"").toLowerCase(),type=file.type||({mp4:"video/mp4",mov:"video/quicktime",webm:"video/webm",mkv:"video/x-matroska","3gp":"video/3gpp",jpg:"image/jpeg",jpeg:"image/jpeg",png:"image/png",webp:"image/webp",gif:"image/gif"})[ext]||"";
  for(let n=0;;n++){
    try{return new File([await file.arrayBuffer()],file.name,{type})}
    catch(e){if(n>=2)throw e;await new Promise(r=>setTimeout(r,400))}
  }
}
const withFile=(file,cb)=>memFile(file).then(cb,()=>toast("Телефон не дал прочитать файл. Сохрани его в память устройства и выбери снова"));
function pickImg(cb){const f=E("fx");f.value="";f.onchange=()=>f.files[0]&&withFile(f.files[0],cb);f.click()}
function beep(){try{const a=beep.a||(beep.a=new(window.AudioContext||window.webkitAudioContext)()),o=a.createOscillator(),g=a.createGain();o.type="sine";o.frequency.value=880;g.gain.setValueAtTime(.001,a.currentTime);g.gain.exponentialRampToValueAtTime(.15,a.currentTime+.02);g.gain.exponentialRampToValueAtTime(.001,a.currentTime+.25);o.connect(g);g.connect(a.destination);o.start();o.stop(a.currentTime+.26)}catch{}}

/* ================= состояние ================= */
let uid="",prof=null,cur=null,mode="login",registering=false,unChats=null,hb=null,initial=true,flt="all",deep=false;
const cache={},chats=new Map(),urls=new Map(),seenAt={};let listData=[];
let Lx={pin:[],mute:[],clr:{},drafts:{},hm:{}};
const saveL=()=>LS.s("maqw_l_"+uid,Lx);
const CH=cid=>doc(db,"chats",cid);
/* ===== роли и права в группах и каналах ===== */
const DEFPERM={post:true,edit:false,del:true,pin:true,invite:true,ban:false,info:false};
const PERMS=[["post","Публиковать сообщения",1],["edit","Редактировать чужие сообщения",1],["del","Удалять чужие сообщения"],["pin","Закреплять сообщения"],["invite","Добавлять участников"],["ban","Исключать участников"],["info","Менять название, описание и аватар"]];
const isOwn=(d,id=uid)=>!!d&&d.owner===id;
const isAdm=(d,id=uid)=>!!d&&(d.owner===id||(d.admins||[]).includes(id));
const can=(d,p,id=uid)=>{if(!d)return false;if(d.owner===id)return true;if(!(d.admins||[]).includes(id))return false;const a=d.adm&&d.adm[id];return a?!!a[p]:!!DEFPERM[p]};
const roleOf=(d,id)=>d.owner===id?"владелец":(d.admins||[]).includes(id)?"админ":"";
async function setAdmin(c,id,perms){
  try{await updateDoc(CH(c.cid),perms?{admins:arrayUnion(id),["adm."+id]:perms}:{admins:arrayRemove(id),["adm."+id]:deleteField()});if(!perms)toast("Администратор снят");return true}
  catch(e){toast("Ошибка: "+(e.code||e.message));return false}
}
function adminPerms(c,d,u){
  closeOv();const val={...DEFPERM,...((d.adm&&d.adm[u.id])||{})};
  const b=h("div","glass mdl col");b.append(h("h3","","Права администратора"),urow(u,"@"+u.username));
  PERMS.forEach(([k,t,ch])=>{
    if(ch&&c.type!=="channel")return;
    const r=h("label","srow"),tt=h("div","grow");tt.append(h("b","",t));tt.firstChild.style.whiteSpace="normal";
    const i=h("input");i.type="checkbox";i.checked=!!val[k];i.onchange=()=>{val[k]=i.checked};
    const sw=h("span","sw");sw.append(i,h("i"));r.append(tt,sw);b.append(r)});
  const isA=(d.admins||[]).includes(u.id),go=h("button","btn",isA?"Сохранить":"Назначить администратором");
  go.onclick=async()=>{if(await setAdmin(c,u.id,val)){closeOv();toast(isA?"Права сохранены":"Администратор назначен")}};
  b.append(go);ov(b);
}
async function kick(c,id,ban){
  if(!await uiConfirm(ban?"Исключить и запретить повторный вход?":"Исключить участника?",{danger:1,ok:"Исключить"}))return;
  try{await updateDoc(CH(c.cid),{members:arrayRemove(id),admins:arrayRemove(id),["adm."+id]:deleteField(),...(ban?{banned:arrayUnion(id)}:{})});toast(ban?"Исключён, вход закрыт":"Исключён")}
  catch(e){toast("Ошибка: "+(e.code||e.message))}
}
async function unban(c,id){try{await updateDoc(CH(c.cid),{banned:arrayRemove(id)});toast("Доступ возвращён");closeOv()}catch(e){toast("Ошибка: "+(e.code||e.message))}}
function memberMenu(c,d,u){
  const items=[{i:"user",t:"Профиль",f:()=>openProfile(u.id)}];
  if(u.id!==uid&&u.id!==d.owner){
    const tA=(d.admins||[]).includes(u.id);
    if(isOwn(d)){items.push({i:"key",t:tA?"Права администратора":"Назначить администратором",f:()=>adminPerms(c,d,u)});if(tA)items.push({i:"userx",t:"Снять с админов",d:1,f:()=>setAdmin(c,u.id,null)})}
    if(can(d,"ban")&&(isOwn(d)||!tA)){items.push({i:"ban",t:"Исключить",d:1,f:()=>kick(c,u.id,false)});items.push({i:"userx",t:"Исключить и закрыть вход",d:1,f:()=>kick(c,u.id,true)})}
  }
  menu(items);
}

/* ===== реакции: контекстное меню как в Telegram ===== */
let popKey=null,cxEl=null;
function closeCx(){if(cxEl){cxEl.remove();cxEl=null}}
document.addEventListener("keydown",e=>{if(e.key==="Escape")closeCx()});
function burst(r,i){
  const e=h("div","rxfly");e.innerHTML=RXS[i]||'<span style="font-size:56px;line-height:80px;display:block;text-align:center">'+REACTS[i]+'</span>';
  e.style.left=(r.left+r.width/2-40)+"px";e.style.top=(r.top+r.height/2-40)+"px";
  for(let k=0;k<8;k++){const p=h("i","sp");p.style.setProperty("--a",(k*45)+"deg");p.style.setProperty("--d",(46+Math.random()*18)+"px");e.append(p)}
  document.body.append(e);setTimeout(()=>e.remove(),1100);
}
function ctxMenu(items,id){
  closeCx();
  {const d0=cur&&cur.docs.find(x=>x.id===id),mine=d0&&d0.data().from===uid;
   const dels=items.filter(i=>i.i==="trash"||i.i==="eyeoff");
   items=items.filter(i=>["Ответить","Копировать","Переслать","Закрепить","Открепить","Комментарии","Выбрать","Отправить сейчас","Изменить время","Перевести","Расшифровать"].includes(i.t)||(i.t==="Изменить"&&mine));
   if(dels.length)items.push({i:"trash",t:"Удалить",d:1,f:dels.length===1?dels[0].f:()=>menu(dels)})}
  if(cur&&cur.type==="channel"&&!isAdm(cur.data)){
    const d=cur.docs.find(x=>x.id===id),m=d?d.data():{},has=t=>items.some(i=>i.t===t);
    if(cur.data.cm!==false&&!has("Ответить"))items.unshift({i:"reply",t:"Ответить",f:()=>openComments(id)});
    items=items.filter(i=>i.t!=="Комментарии");
    const at=items.findIndex(i=>i.t==="Переслать");items.splice(at<0?items.length:at,0,{i:"link",t:"Копировать ссылку",f:()=>msgLink(id)},...(m.type==="image"?[{i:"download",t:"Скачать",f:()=>saveImg(m,id)}]:m.file&&m.file.id?[{i:"download",t:"Скачать",f:()=>saveFile(cur.cid,m)}]:[]));
  }
  {const d1=cur&&cur.docs.find(x=>x.id===id),m1=d1&&d1.data();if(m1&&m1.from!==uid)items.push({i:"ban",t:"Пожаловаться",d:1,f:()=>report(m1.from,(cur.type==="channel"?"Канал: "+cur.data.title+"\n":"")+"Сообщение: "+previewOf(m1).slice(0,300))})}
  const c=cur,w=c&&c.els.get(id),bub=w&&w.querySelector(".msg"),d=c&&c.docs.find(x=>x.id===id);
  if(!c||!d)return;
  if(c.data&&c.data.noFwd&&!isAdm(c.data))items=items.filter(i=>!["copy","forward","download","bookmark"].includes(i.i));
  const m=d.data({serverTimestamps:"estimate"}),me=m.from===uid,rx=m.reactions||{};
  if(m.ttl)items=items.filter(i=>!["copy","forward","download","bookmark"].includes(i.i));
  const mk=Object.keys(rx).find(k=>k[0]==="r"&&(rx[k]||[]).includes(uid)),myI=mk!=null?+mk.slice(1):-1;
  const VW=innerWidth,VH=innerHeight,r=bub?bub.getBoundingClientRect():null,fits=!!r&&r.height<VH*.45&&r.width>20;
  const cx=h("div","");cx.id="cx";if(!fits)cx.className="sheet";document.body.append(cx);cxEl=cx;
  const born=Date.now();cx.onclick=e=>{if(e.target===cx&&!lpHold&&Date.now()>lpUntil&&Date.now()-born>450)closeCx()};
  let cl=null;
  if(fits){cl=bub.cloneNode(true);cl.removeAttribute("data-id");cl.classList.add("cx-b");cl.querySelectorAll("video:not(.stkv):not(.pimg),audio").forEach(v=>v.remove());cl.style.cssText="left:"+r.left+"px;top:"+r.top+"px;width:"+r.width+"px;height:"+r.height+"px";cx.append(cl)}
  const pw=h("div","cx-p"),pill=h("div","rxp lq"),mw=h("div","cx-m"),mn=h("div","menu lq");
  pw.append(pill);mw.append(mn);
  items.forEach(i=>{const x=h("button","mi"+(i.d?" dng":""));const q=h("span","ic");if(ICONS[i.i])q.innerHTML=SV(i.i);else q.textContent=i.i||"";x.append(q,h("span","",i.t));x.onclick=()=>{if(lpHold||Date.now()<lpUntil)return;closeCx();i.f()};mn.append(x)});
  const pick=i=>{if(lpHold||Date.now()<lpUntil)return;closeCx();react(id,i)};
  const rb=(i,k)=>{const b=h("button","rxe"+(i===myI?" on":""));if(RXS[i])b.innerHTML=rxAni(i);else b.textContent=REACTS[i];b.style.setProperty("--i",k);b.onclick=()=>pick(i);return b};
  const setPill=exp=>{
    pill.replaceChildren();pill.className=exp?"rxg lq":"rxp lq"+(me?" r":"");
    if(cur&&cur.type==="channel"){chRx(cur.data).forEach((i,k)=>pill.append(rb(i,k)));return}
    if(!exp){QUICK.forEach((i,k)=>pill.append(rb(i,k)));
      const x=mkB("chevd","rxm","Ещё");x.onclick=()=>{if(lpHold||Date.now()<lpUntil)return;setPill(true);mw.style.display="none";requestAnimationFrame(()=>{if(!pw.isConnected)return;const W=pw.offsetWidth,H=pw.offsetHeight;Object.assign(pw.style,{position:"fixed",margin:"0",transition:"none",width:"max-content",left:Math.max(8,Math.min(me?r.right-W:r.left,innerWidth-W-8))+"px",top:Math.max(8,Math.min(r.top-H-8,innerHeight-H-8))+"px"})})};pill.append(x)}
    else PICK.forEach((i,k)=>pill.append(rb(i,k)));
  };
  cx.append(pw,mw);setPill(false);if(c.data&&c.data.noReact&&!isAdm(c.data))pw.style.display="none";
  {const crs=(plusOn(uid)&&c.type!=="channel")?crList():[];
   if(crs.length){const cp=h("div","rxp lq crp"+(me?" r":""));crs.forEach((x,k)=>{const b2=h("button","rxe"+((rx[x.k]||[]).includes(uid)?" on":""));const im=h("img","rcimg big");im.src=x.img;im.alt="";b2.append(im);b2.style.setProperty("--i",k);b2.onclick=()=>{if(lpHold||Date.now()<lpUntil)return;closeCx();reactC(id,x.k,x.img)};cp.append(b2)});pw.prepend(cp);pw.classList.add("hascr");pw.classList.toggle("meal",me)}}
  function layout(){
    const pww=pw.offsetWidth,ph=pw.offsetHeight,mww=mw.offsetWidth,mh=mw.style.display==="none"?0:mw.offsetHeight,minTop=14,maxB=VH-12;
    let sh=0;const pt=r.top-ph-8;if(pt<minTop)sh=minTop-pt;
    const bot=r.bottom+sh+8+mh;if(bot>maxB)sh-=bot-maxB;
    if(pt+sh<minTop)sh=minTop-pt;
    const cl2=(x,wd)=>Math.max(8,Math.min(x,VW-8-wd));
    cl.style.top=(r.top+sh)+"px";
    pw.style.top=(r.top+sh-ph-8)+"px";pw.style.left=cl2(me?r.right-pww:r.left,pww)+"px";
    mw.style.top=(r.bottom+sh+8)+"px";mw.style.left=cl2(me?r.right-mww:r.left,mww)+"px";
  }
  if(fits){pw.style.top=(r.top-60)+"px";mw.style.top=(r.bottom+8)+"px";layout()}
}

/* ===== друзья и приватность ===== */
/* ===== меню по удержанию сообщения ===== */
let lpHold=false,lpUntil=0;
(function(){
  const L=E("msgs");let t=null,sx=0,sy=0,fT=0;
  const rel=()=>{if(lpHold){lpHold=false;lpUntil=Date.now()+500}};
  document.addEventListener("touchend",rel,true);document.addEventListener("touchcancel",rel,true);
  const go=(el,tc)=>{fT=Date.now();if(tc)lpHold=true;S.vib&&navigator.vibrate&&navigator.vibrate(15);if(cur)msgMenu(el.dataset.id)};
  L.addEventListener("touchstart",e=>{const m=e.target.closest(".msg");if(!m||e.target.closest(".rc")||e.touches.length>1)return;const p=e.touches[0];sx=p.clientX;sy=p.clientY;clearTimeout(t);t=setTimeout(()=>go(m,true),460)},{passive:true});
  L.addEventListener("touchmove",e=>{const p=e.touches[0];if(Math.abs(p.clientX-sx)>10||Math.abs(p.clientY-sy)>10)clearTimeout(t)},{passive:true});
  ["touchend","touchcancel"].forEach(n=>L.addEventListener(n,()=>clearTimeout(t),{passive:true}));
  L.addEventListener("contextmenu",e=>{const m=e.target.closest(".msg");if(!m)return;e.preventDefault();if(Date.now()-fT>900)go(m)});
  L.addEventListener("click",e=>{if(Date.now()-fT<700){e.stopPropagation();e.preventDefault()}},true);
})();
function dl(url,name){const a=document.createElement("a");a.href=url;a.download=name;document.body.append(a);a.click();a.remove()}
function saveImg(m,id){dl(m.data,"maqw_"+id+(/^data:image\/gif/.test(m.data)?".gif":".jpg"))}
async function saveFile(cid,m){try{toast("Загрузка…",0);const u=await getBlobUrl(cid,m.file);toast("");dl(u,m.file.name||"maqw_file")}catch(e){toast("Ошибка: "+(e.message||e.code))}}

const isFriend=id=>(prof.friends||[]).includes(id);
function frState(id){
  const c=chats.get(dmId(id));
  if(isFriend(id)||(c&&c.fr&&c.fr.st==="a"))return"friend";
  if(c&&c.fr){if(c.fr.st==="p")return c.fr.by===uid?"out":"in";if(c.fr.st==="d"&&c.fr.by===uid)return"declined"}
  return"none";
}
const reqsIn=()=>[...chats.values()].filter(c=>c.type==="dm"&&c.fr&&c.fr.st==="p"&&c.fr.by&&c.fr.by!==uid&&!(c.blk&&c.blk[uid])).map(c=>({cid:c.id,id:c.fr.by}));
const reqsOut=()=>[...chats.values()].filter(c=>c.type==="dm"&&c.fr&&c.fr.st==="p"&&c.fr.by===uid).map(c=>({cid:c.id,id:(c.members||[]).find(x=>x!==uid)})).filter(r=>r.id);
const showBday=u=>okPriv(u,"pvBday");
async function dmAccess(id){
  if(!id||id===uid)return true;
  const t=await getUser(id,15000);
  if(!t.dmFriends)return true;
  if(isFriend(id))return true;
  const c=chats.get(dmId(id));
  if(c&&c.fr&&c.fr.st==="a")return true;
  return false;
}
async function sendFriendReq(id){
  try{
    const t=await getUser(id,0);
    if(iBlocked(id))return toast("Сначала разблокируй этого пользователя");
    if(blkBy(chats.get(dmId(id)),id))return toast("Этот пользователь ограничил вам доступ");
    if(t.reqOff)return toast("Этот пользователь не принимает заявки в друзья");
    const st=frState(id);
    if(st==="friend"||st==="out")return;
    if(st==="declined")return toast("Заявка уже была отклонена");
    if(st==="in")return acceptReq(id);
    await setDoc(CH(dmId(id)),{type:"dm",members:[uid,id].sort(),fr:{by:uid,st:"p"},frAt:serverTimestamp()},{merge:true});
    toast("Заявка отправлена");
  }catch(e){toast("Ошибка: "+(e.code||e.message))}
}
async function acceptReq(id){
  try{
    await updateDoc(CH(dmId(id)),{"fr.st":"a"});
    await updateDoc(doc(db,"users",uid),{friends:arrayUnion(id),contacts:arrayUnion(id)});
    prof.friends=[...new Set([...(prof.friends||[]),id])];prof.contacts=[...new Set([...(prof.contacts||[]),id])];
    toast("Вы теперь друзья");renderContacts();updReqBadge();
  }catch(e){toast("Ошибка: "+(e.code||e.message))}
}
async function declineReq(id){try{await updateDoc(CH(dmId(id)),{"fr.st":"d"});toast("Заявка отклонена");updReqBadge()}catch(e){toast("Ошибка: "+(e.code||e.message))}}
async function cancelReq(id){try{await updateDoc(CH(dmId(id)),{fr:deleteField()});toast("Заявка отменена")}catch(e){toast("Ошибка: "+(e.code||e.message))}}
async function removeFriend(id){
  if(!await uiConfirm("Удалить из друзей?",{danger:1,ok:"Удалить"}))return;
  try{
    await updateDoc(CH(dmId(id)),{"fr.st":"x"}).catch(()=>{});
    await updateDoc(doc(db,"users",uid),{friends:arrayRemove(id)});
    prof.friends=(prof.friends||[]).filter(x=>x!==id);toast("Удалён из друзей");renderContacts();
  }catch(e){toast("Ошибка: "+(e.code||e.message))}
}
function syncFriends(){
  const want=new Set(prof.friends||[]),add=[];let ch=false;
  chats.forEach(c=>{
    if(c.type!=="dm"||!c.fr)return;
    const o=(c.members||[]).find(x=>x!==uid);if(!o||o===uid)return;
    if(c.fr.st==="a"&&!want.has(o)){want.add(o);add.push(o);ch=true}
    if(c.fr.st==="x"&&want.has(o)){want.delete(o);ch=true}
  });
  if(!ch)return;
  const patch={friends:[...want]};if(add.length)patch.contacts=arrayUnion(...add);
  updateDoc(doc(db,"users",uid),patch).then(()=>{prof.friends=[...want];if(add.length)prof.contacts=[...new Set([...(prof.contacts||[]),...add])];renderContacts()}).catch(()=>{});
}
let frInit=true;const frSeen={};
function notifyFr(s){
  s.docChanges().forEach(x=>{
    if(x.type==="removed")return;
    const c=x.doc.data();if(c.type!=="dm"||!c.fr||(c.blk&&c.blk[uid]))return;
    const key=c.fr.st+":"+c.fr.by,prev=frSeen[x.doc.id];frSeen[x.doc.id]=key;
    if(frInit||prev===key)return;
    const o=(c.members||[]).find(y=>y!==uid);
    if(c.fr.st==="p"&&c.fr.by!==uid){getUser(c.fr.by,60000).then(u=>toast((u.name||"Кто-то")+" хочет добавить вас в друзья",4500));if(S.sound)beep()}
    else if(c.fr.st==="a"&&c.fr.by===uid&&o){getUser(o,60000).then(u=>toast((u.name||"Пользователь")+" принял(а) вашу заявку",4500))}
  });
  frInit=false;
}
function updReqBadge(){const n=reqsIn().length,b=E("cbc");if(!b)return;b.style.display=n?"grid":"none";b.textContent=n>9?"9+":n}
let reqTok=0;
async function renderReqs(){
  const box=E("creq");if(!box)return;const tok=++reqTok;
  const inc=reqsIn(),out=reqsOut();
  if(!inc.length&&!out.length){box.replaceChildren();return}
  const us=await Promise.all([...inc,...out].map(r=>getUser(r.id,60000)));
  if(tok!==reqTok)return;
  box.replaceChildren();
  if(inc.length){
    box.append(h("div","sub lbl","Заявки в друзья · "+inc.length));
    inc.forEach((r,i)=>{
      const u=us[i],row=urow(u,"@"+u.username+" · заявка");row.classList.add("urq");
      const ok=mkB("check","frb ok","Принять"),no=mkB("close","frb no","Отклонить");
      ok.onclick=e=>{e.stopPropagation();acceptReq(r.id)};no.onclick=e=>{e.stopPropagation();declineReq(r.id)};
      row.onclick=()=>openProfile(r.id);row.append(ok,no);box.append(row)});
  }
  if(out.length){
    box.append(h("div","sub lbl","Отправленные заявки · "+out.length));
    out.forEach((r,j)=>{
      const u=us[inc.length+j],row=urow(u,"@"+u.username+" · ждёт ответа");row.classList.add("urq");
      const no=mkB("close","frb no","Отменить заявку");no.onclick=e=>{e.stopPropagation();cancelReq(r.id)};
      row.onclick=()=>openProfile(r.id);row.append(no);box.append(row)});
  }
}
function ndBar(kind){
  const n=E("nd");if(!kind){n.style.display="none";return}
  const c=cur,id=c.ou,st=frState(id);n.replaceChildren();let b=null;
  if(kind==="blkme"){n.append(h("div","sub","Вы заблокировали этого пользователя"));b=mkBT("btn","check","Разблокировать");b.onclick=()=>unblockUser(id)}
  else if(kind==="blkthem")n.append(h("div","sub","Этот пользователь ограничил вам доступ"));
  else{
    n.append(h("div","sub","Этот человек принимает сообщения только от друзей"));
    if(st==="none"){const t=cache[id];if(t&&t.reqOff)n.append(h("div","sub","Он не принимает заявки в друзья"));else{b=mkBT("btn","userplus","Добавить в друзья");b.onclick=()=>sendFriendReq(id)}}
    else if(st==="out"){n.append(h("div","sub","Писать можно будет после того, как заявку примут"));b=mkBT("btn g","clock","Заявка отправлена · отменить");b.onclick=()=>cancelReq(id)}
    else if(st==="in"){b=mkBT("btn","check","Принять заявку");b.onclick=()=>acceptReq(id)}
    else if(st==="declined")n.append(h("div","sub","Заявка отклонена"));
  }
  if(b)n.append(b);
  n.style.display="flex";
}
const blkBy=(c,id)=>!!(c&&c.blk&&c.blk[id]);
const iBlocked=id=>blkBy(chats.get(dmId(id)),uid);
const blockedByMe=()=>[...chats.values()].filter(c=>c.type==="dm"&&c.blk&&c.blk[uid]).map(c=>(c.members||[]).find(x=>x!==uid)).filter(Boolean);
async function blockUser(id){
  if(id===uid)return;
  if(!await uiConfirm("Заблокировать пользователя? Он не сможет писать тебе и отправлять заявки в друзья.",{danger:1,ok:"Заблокировать"}))return;
  try{
    const st=frState(id),cid=dmId(id);
    await setDoc(CH(cid),{type:"dm",members:[uid,id].sort()},{merge:true});
    await updateDoc(CH(cid),{["blk."+uid]:true});
    if(st==="friend"){await updateDoc(CH(cid),{"fr.st":"x"}).catch(()=>{});await updateDoc(doc(db,"users",uid),{friends:arrayRemove(id)});prof.friends=(prof.friends||[]).filter(x=>x!==id)}
    else if(st==="in")await updateDoc(CH(cid),{"fr.st":"d"}).catch(()=>{});
    else if(st==="out")await updateDoc(CH(cid),{fr:deleteField()}).catch(()=>{});
    toast("Пользователь заблокирован");renderContacts();
  }catch(e){toast("Ошибка: "+(e.code||e.message))}
}
async function unblockUser(id){try{await updateDoc(CH(dmId(id)),{["blk."+uid]:deleteField()});toast("Пользователь разблокирован")}catch(e){toast("Ошибка: "+(e.code||e.message))}}
let att=[],attCid="";const ATT_MAX=10;
/* ===== несколько аккаунтов (до 3) ===== */
const ACC_MAX=3;
const accs=()=>LS.g("maqw_accs",[]),setAccs=a=>LS.s("maqw_accs",a);
const rawSet=(k,v)=>{try{localStorage.setItem(k,v)}catch{}},rawDel=k=>{try{localStorage.removeItem(k)}catch{}};
const thumb=src=>new Promise((res,rej)=>{const i=new Image();i.onload=()=>{const c=document.createElement("canvas");c.width=c.height=96;c.getContext("2d").drawImage(i,0,0,96,96);res(c.toDataURL("image/jpeg",.8))};i.onerror=rej;i.src=src});
let lastAv="";
async function saveAcc(){
  if(!uid||!prof)return;
  const av0=prof.avatar||"",key=av0.length+":"+av0.slice(-30);
  let th=(accs().find(a=>a.slot===SLOT)||{}).avatar||"";
  if(!av0)th="";else if(key!==lastAv||!th){try{th=await thumb(av0)}catch{th=""}lastAv=key}
  const a=accs().filter(x=>x.slot!==SLOT&&x.uid!==uid);
  a.push({slot:SLOT,uid,name:prof.name,username:prof.username,avatar:th});
  a.sort((x,y)=>x.slot-y.slot);setAccs(a);
}
function switchAcc(slot){rawDel("maqw_prev");rawDel("maqw_adding");rawSet("maqw_slot",String(slot));location.reload()}
async function addAcc(){
  await saveAcc();
  const l=accs();if(l.length>=ACC_MAX)return toast("Максимум "+ACC_MAX+" аккаунта");
  const used=new Set(l.map(a=>a.slot)),f=[0,1,2].find(i=>!used.has(i)&&i!==SLOT);
  if(f==null)return toast("Максимум "+ACC_MAX+" аккаунта");
  rawSet("maqw_prev",String(SLOT));rawSet("maqw_adding",String(f));rawSet("maqw_slot",String(f));location.reload();
}
function accSheet(){
  closeOv();const b=h("div","glass mdl col");b.append(h("h3","","Аккаунты"));
  const l=accs();
  l.forEach(a=>{
    const r=h("div","row glass acr"+(a.slot===SLOT?" cur":""));r.append(av({name:a.name,avatar:a.avatar},46));
    const m=h("div","grow");m.append(h("b","",a.name),h("div","sub","@"+a.username));r.append(m);
    if(a.slot===SLOT)r.append(mkI("check","okc"));else r.onclick=()=>switchAcc(a.slot);
    b.append(r)});
  if(l.length<ACC_MAX){const add=mkBT("btn g","plus","Добавить аккаунт");add.onclick=addAcc;b.append(add)}
  else b.append(h("div","sub hint","Максимум "+ACC_MAX+" аккаунта"));
  const pf=mkBT("btn g","user","Мой профиль");pf.onclick=()=>{closeOv();tab("profile")};b.append(pf);
  ov(b);
}
async function doLogout(){
  if(!await uiConfirm("Выйти из аккаунта @"+prof.username+"?",{danger:1,ok:"Выйти"}))return;
  const cs=SLOT;setAccs(accs().filter(a=>a.slot!==cs));rawDel("maqw_prev");rawDel("maqw_adding");
  try{await signOut(auth)}catch{}
  try{localStorage.removeItem("maqw_ut"+SLOT);localStorage.removeItem("maqw_st"+SLOT)}catch{}
  try{await terminate(db);await clearIndexedDbPersistence(db)}catch{}
  const o=accs()[0];if(o)rawSet("maqw_slot",String(o.slot));location.reload();
}
function showBack(){
  let p=null;try{p=localStorage.getItem("maqw_prev")}catch{}
  const has=p!=null&&accs().some(a=>a.slot===+p&&a.slot!==SLOT),b=E("acb");
  b.style.display=has?"block":"none";
  if(has){b.textContent="Вернуться к другому аккаунту";b.onclick=()=>switchAcc(+p)}
}

/* ===== смена юзернейма ===== */
async function changeUsername(nu){
  if(nu==="gamesbot"||nu==="ai_bot")throw new Error("taken");
  const old=prof.username;
  await runTransaction(db,async t=>{
    const r=doc(db,"usernames",nu);
    if((await t.get(r)).exists()||(await t.get(doc(db,"handles",nu))).exists())throw new Error("taken");
    t.set(r,{uid});
    t.update(doc(db,"users",uid),{username:nu});
  });
  prof.username=nu;
  await deleteDoc(doc(db,"usernames",old)).catch(()=>{});
}

const dmId=o=>[uid,o].sort().join("_");
const SELF=()=>({...prof,frame:undefined,verified:undefined,name:"Избранное",icon:"bookmark",self:true});

const USER_TTL=600000,uBusy={};let UT=null;
async function getUser(id,age=Infinity){
  if(id===uid&&prof)return prof;
  if(age>0)age=Math.max(age,USER_TTL);
  const c=cache[id];if(c&&Date.now()-c._t<age)return c;
  if(uBusy[id])return uBusy[id];
  return uBusy[id]=(async()=>{
    UT=UT||LS.g("maqw_ut"+SLOT,{});
    const r=doc(db,"users",id);let s=null,t=Date.now(),u;
    try{
      if(age>0&&t-(UT[id]||0)<age){try{s=await getDocFromCache(r);t=UT[id]||0}catch{}}
      if(!s){s=await getDoc(r);if(!s.metadata.fromCache){UT[id]=t;LS.s("maqw_ut"+SLOT,UT)}}
      u=s.exists()?{id,...s.data()}:{id,name:"Удалённый",username:"deleted"};
    }catch{u=c||{id,name:"Пользователь",username:"user"}}
    try{const p=(await rget(RR("presence/"+id))).val();if(p)u.lastSeen=p}catch{}
    u._t=t;return cache[id]=u;
  })().finally(()=>delete uBusy[id]);
}
async function ent(c){
  if(c.type==="dm"){const o=(c.members||[]).find(x=>x!==uid)||uid;if(o===uid)return{name:"Избранное",icon:"bookmark",dm:1,self:1,id:o,u:SELF()};const u=await getUser(o,60000);return{name:u.name,avatar:u.avatar,dm:1,id:o,u}}
  return{name:c.title||"Без названия",avatar:c.avatar||"",id:c.id,icon:c.avatar?"":(c.type==="channel"?"megaphone":"users")}}
function av(x,s=48,dot){const w=h("div","avw"),e=h("div","av");w.style.width=w.style.height=s+"px";e.style.fontSize=s*.4+"px";{const u0=x.u||x;if(!x.self&&u0.frame&&(FRAMES[u0.frame]||FRAMES_PLUS[u0.frame]))w.classList.add("fr","fr-"+u0.frame)}if(x.avatar&&avOk(x))e.style.backgroundImage="url("+x.avatar+")";else if(x.icon&&ICONS[x.icon])e.innerHTML=SV(x.icon);else e.textContent=x.icon||(x.name||"?")[0].toUpperCase();w.append(e);const u=x.u||x;if(dot&&u.lastSeen&&online(u))w.append(h("i","dot"));return w}
function urow(u,sub){const r=h("div","row glass");r.append(av(u,50,true));const m=h("div","grow");m.append(nmEl(u,"b"),h("div","sub",sub));r.append(m);return r}

/* ================= оверлеи ================= */
function ov(node,kind){stopComments();const o=E("ov");o.className=kind||"";o.firstChild.replaceChildren(node);o.style.display="flex"}
function closeOv(){stopComments();closeCx();if(dlgRes){const f=dlgRes;dlgRes=null;f()}const o=E("ov");o.style.display="none";o.firstChild.replaceChildren()}
E("ov").onclick=e=>{if(e.target===E("ov"))closeOv()};
const pcw=()=>matchMedia("(min-width:768px)").matches,pcm=()=>matchMedia("(min-width:768px) and (pointer:fine)").matches;
let rclick={x:0,y:0,t:0};
document.addEventListener("contextmenu",e=>{rclick={x:e.clientX,y:e.clientY,t:Date.now()}},true);
document.addEventListener("pointerdown",e=>{if(e.button===0)rclick.t=0},true);
const byMouse=()=>pcm()&&Date.now()-rclick.t<900;
const clampAt=(v,size,max)=>Math.max(8,Math.min(v,max-size-8));
function pcPlaceMenu(b){
  if(!byMouse())return;const o=E("ov");o.classList.add("pop");
  b.style.left=clampAt(rclick.x,b.offsetWidth,innerWidth)+"px";b.style.top=clampAt(rclick.y,b.offsetHeight,innerHeight)+"px";
}
function pcPlaceCx(){
  if(!cxEl||!byMouse())return;cxEl.className="pc";cxEl.querySelectorAll(".cx-b").forEach(n=>n.remove());
  const p=cxEl.querySelector(".cx-p"),m=cxEl.querySelector(".cx-m"),at={...rclick};
  const put=()=>{if(!p||!m||!m.isConnected)return;const ph=p.offsetHeight,y=clampAt(at.y,ph+m.offsetHeight+8,innerHeight);
    p.style.left=clampAt(at.x,p.offsetWidth,innerWidth)+"px";p.style.top=y+"px";m.style.left=clampAt(at.x,m.offsetWidth,innerWidth)+"px";m.style.top=y+ph+8+"px"};
  put();requestAnimationFrame(put);
}
/* ПК: перетаскивание файлов в открытый чат */
{const files=e=>e.dataTransfer&&[...e.dataTransfer.types].includes("Files");
addEventListener("dragover",e=>{if(files(e))e.preventDefault()});
addEventListener("drop",e=>{if(!files(e))return;e.preventDefault();const f=[...e.dataTransfer.files];if(f.length&&cur&&E("chatv").contains(e.target))addAtt(f)})}
/* Esc закрывает верхний слой */
addEventListener("keydown",e=>{
  if(e.key!=="Escape"||e.isComposing)return;
  const shown=id=>{const n=E(id);return n&&n.style.display&&n.style.display!=="none"},stop=()=>{e.preventDefault();e.stopImmediatePropagation()};
  if(shown("lock"))return;
  if(cropClose){cropClose();return stop()}
  if(cxEl){closeCx();return stop()}
  if(shown("ov")){closeOv();return stop()}
  if(shown("viewer")){E("viewer").style.display="none";return stop()}
  const ed=document.querySelector(".se-x");if(ed){ed.click();return stop()}
  if(document.querySelector(".svw"))return;
  if(shown("sp")){closePage();return stop()}
  if(cur&&cur.sel){selCancel();return stop()}
  if(shown("chatv")){back();return stop()}
},true);
/* колесо мыши листает горизонтальные ленты */
addEventListener("wheel",e=>{
  if(e.ctrlKey||Math.abs(e.deltaX)>Math.abs(e.deltaY))return;
  for(let n=e.target;n&&n!==document.body;n=n.parentElement){
    const cs=getComputedStyle(n);
    if(/auto|scroll/.test(cs.overflowY)&&n.scrollHeight>n.clientHeight+2)return;
    if(/auto|scroll/.test(cs.overflowX)&&n.scrollWidth>n.clientWidth+2){n.scrollLeft+=e.deltaY*(e.deltaMode?32:1);e.preventDefault();return}
  }
},{passive:false});
function menu(items,top){if(typeof top==="string"){ctxMenu(items.filter(Boolean),top);pcPlaceCx();return}const b=h("div","menu lq");if(top)b.append(top);items.filter(Boolean).forEach(i=>{const x=h("button","mi"+(i.d?" dng":""));const q=h("span","ic");if(ICONS[i.i])q.innerHTML=SV(i.i);else q.textContent=i.i||"";x.append(q,h("span","",i.t));x.onclick=()=>{closeOv();i.f()};b.append(x)});ov(b,"b");pcPlaceMenu(b)}
function viewImg(src){E("viewer").firstChild.src=src;E("vdl").href=src;E("viewer").style.display="flex"}
E("vx").onclick=()=>E("viewer").style.display="none";

/* ================= вход / регистрация ================= */
const aerr=t=>E("err").textContent=t||"";
function setMode(m){mode=m;E("regf").style.display=m==="reg"?"flex":"none";E("go").textContent=m==="reg"?"Создать аккаунт":"Войти";E("sw").textContent=m==="reg"?"Уже есть аккаунт? Войти":"Нет аккаунта? Регистрация";E("pw").autocomplete=m==="reg"?"new-password":"current-password";aerr("")}
setMode("login");
E("sw").onclick=()=>setMode(mode==="reg"?"login":"reg");
async function reg(em,pw){
  const un=E("un").value.trim().replace(/^@/,"").toLowerCase(),nm=E("nm").value.trim();
  if(!/^[a-z0-9_]{3,20}$/.test(un))throw"Юзернейм: 3–20 символов, латиница, цифры и _";
  if(un==="gamesbot")throw"Юзернейм @gamesbot занят ботом";if(un==="ai_bot")throw"Юзернейм @ai_bot занят ботом";
  registering=true;let c;
  try{c=await createUserWithEmailAndPassword(auth,em,pw)}catch(e){registering=false;throw e}
  try{
    await runTransaction(db,async t=>{
      const r=doc(db,"usernames",un);
      if((await t.get(r)).exists()||(await t.get(doc(db,"handles",un))).exists())throw new Error("taken");
      t.set(r,{uid:c.user.uid});
      t.set(doc(db,"users",c.user.uid),{username:un,name:nm||un,bio:"",bday:"",avatar:"",banner:"",contacts:[],hideSeen:false,lastSeen:serverTimestamp(),createdAt:serverTimestamp()});
    });
  }catch(e){await deleteUser(c.user).catch(()=>{});registering=false;throw e.message==="taken"?"Юзернейм @"+un+" уже занят":e}
  try{await sendEmailVerification(c.user)}catch{}
  registering=false;await boot(c.user);
}
E("authf").onsubmit=async ev=>{ev.preventDefault();
  const em=E("em").value.trim(),pw=E("pw").value;
  if(!em||!pw)return aerr("Введи почту и пароль");
  E("go").disabled=true;aerr("");
  if(isAddingAccount){isAddingAccount=false;rawDel("maqw_adding")}
  try{mode==="reg"?await reg(em,pw):await signInWithEmailAndPassword(auth,em,pw)}
  catch(e){aerr(typeof e==="string"?e:AE[e.code]||e.code||e.message)}
  E("go").disabled=false;
};
function teardown(){rtStop();gClose();unChats&&unChats();unChats=null;unOwner&&unOwner();unOwner=null;owT=0;stopComments();stLast=0;cur&&closeChat();clearInterval(hb);chats.clear();listData=[];Object.keys(cache).forEach(k=>delete cache[k]);uid="";prof=null;initial=true;deep=false;document.title="MAQW";E("app").style.display="none";E("chatv").style.display="none";closeOv();closePage();clearInterval(vt);E("ver").style.display="none";hideSplash();E("auth").style.display="flex";showBack()}
onAuthStateChanged(auth,u=>{if(registering)return;if(isAddingAccount&&u){signOut(auth).catch(()=>teardown());return}if(u)boot(u);else teardown()});
const NEWFROM=new Date("2026-10-27T00:00:00+03:00").getTime();
const needVer=u=>!u.emailVerified&&new Date(u.metadata.creationTime).getTime()>=NEWFROM;
let vt=null;
function showVer(u){
  hideSplash();E("auth").style.display="none";E("app").style.display="none";E("ver").style.display="flex";
  E("vtxt").textContent="Мы отправили письмо со ссылкой на "+u.email+". Нажми на ссылку в письме (загляни и в «Спам»), потом вернись сюда.";
  E("verr").textContent="";clearInterval(vt);vt=setInterval(()=>chk(u,true),4000);
}
async function chk(u,quiet){
  try{await u.reload();if(u.emailVerified){clearInterval(vt);E("ver").style.display="none";await boot(u)}else if(!quiet)E("verr").textContent="Почта пока не подтверждена. Нажми на ссылку в письме."}
  catch(e){if(!quiet)E("verr").textContent="Ошибка: "+(e.code||e.message)}
}
E("vchk").onclick=()=>auth.currentUser&&chk(auth.currentUser);
E("vres").onclick=async()=>{try{await sendEmailVerification(auth.currentUser);E("verr").textContent="Письмо отправлено ещё раз."}catch(e){E("verr").textContent=e.code==="auth/too-many-requests"?"Слишком часто. Подожди пару минут.":"Ошибка: "+e.code}};
E("vout").onclick=()=>{clearInterval(vt);E("ver").style.display="none";signOut(auth)};
async function boot(u){
  if(needVer(u)){showVer(u);return}
  uid=u.uid;
  let s;try{s=await getDoc(doc(db,"users",uid))}catch(e){hideSplash();E("auth").style.display="flex";aerr("Не удалось загрузить аккаунт ("+(e.code||e.message)+"). Проверь интернет и обнови страницу.");return}
  if(!s.exists()){await signOut(auth);return}
  prof=cache[uid]={id:uid,...s.data(),_t:Date.now()};rawDel("maqw_prev");loadOwner();
  Lx={pin:[],mute:[],clr:{},drafts:{},hm:{},...LS.g("maqw_l_"+uid,{})};
  E("auth").style.display="none";hideSplash();E("ver").style.display="none";E("app").style.display="block";
  renderProfile();renderContacts();buildSettings();listenChats();rtStart();tab("chats");
  clearInterval(hb);hb=setInterval(()=>{beat();if(E("v-chats").classList.contains("on"))drawList()},45000);beat();
  if(!deep){deep=true;const gq=new URLSearchParams(location.search).get("game");const gs=gq||localStorage.getItem("maqw_game_"+u.uid);if(gs){history.replaceState(history.state,"",location.pathname+location.hash);setTimeout(()=>gJoin(gs),300)}{const mm=location.hash.match(/^#m=([A-Za-z0-9_]+)\.([A-Za-z0-9]+)/);if(mm)setTimeout(()=>openMsgLink(mm[1],mm[2]),700)}const m=location.hash.match(/^#u=([a-z0-9_]+)/);if(m){try{const r=await getDoc(doc(db,"usernames",m[1]));if(r.exists())openProfile(r.data().uid)}catch{}}const g=location.hash.match(/^#g=([a-z0-9_]+)/);if(g){try{const r=await getDoc(doc(db,"handles",g[1]));if(r.exists()&&r.data().cid)joinOrOpen(r.data().cid)}catch{}}}
}
function beat(){if(!uid||!prof||prof.hideSeen||document.hidden)return;rset(RR("presence/"+uid),rNow()).catch(()=>{});if(Date.now()-lsT>18e5){lsT=Date.now();updateDoc(doc(db,"users",uid),{lastSeen:serverTimestamp()}).catch(()=>{})}}
document.addEventListener("visibilitychange",()=>{beat();markRead()});

/* ================= вкладки ================= */
function tab(t){
  {const l=E(t==="chats"?"chatlist":t==="contacts"?"clist":"");if(l){l.classList.add("stag");clearTimeout(l._st);l._st=setTimeout(()=>l.classList.remove("stag"),900)}}
  document.querySelectorAll(".view").forEach(v=>v.classList.toggle("on",v.id==="v-"+t));
  document.querySelectorAll("#nav button").forEach(b=>b.classList.toggle("on",b.dataset.t===t));
  E("fab").style.display=t==="chats"?"block":"none";E("top").style.display=t==="chats"?"flex":"none";closePage();
  if(t==="contacts")renderContacts();
}
E("nav").onclick=e=>{const b=e.target.closest("button");if(b)tab(b.dataset.t)};
E("hs").onclick=()=>{tab("chats");E("cs").focus()};
E("hm").onclick=()=>menu([{i:"users",t:"Новая группа",f:()=>openNew("group")},{i:"megaphone",t:"Новый канал",f:()=>openNew("channel")},{i:"bookmark",t:"Мой QR-код",f:openQR}]);
E("fab2").onclick=()=>menu([{i:"camera",t:"Новая история",f:storyCreate},{i:"megaphone",t:"Пост в канал",f:()=>{document.querySelector('#chips [data-f="channel"]').click();toast("Открой свой канал и напиши пост")}}]);
E("fab").onclick=()=>menu([{i:"chat",t:"Написать человеку",f:()=>tab("contacts")},{i:"users",t:"Новая группа",f:()=>openNew("group")},{i:"megaphone",t:"Новый канал",f:()=>openNew("channel")}]);
E("chips").onclick=e=>{const b=e.target.closest("button");if(!b)return;flt=b.dataset.f;E("chips").querySelectorAll("button").forEach(x=>x.classList.toggle("on",x===b));drawList()};
E("cs").oninput=async()=>{const q=E("cs").value.trim();if(/^\d{4}$/.test(q)&&pinOn()&&(Lx.hid||[]).length&&!hidShow&&await pinCheck(q)){E("cs").value="";hidReveal();toast("Скрытые чаты показаны на 2 минуты")}drawList()};

/* ================= список чатов ================= */
function previewOf(m){
  const t=m.type;if(t==="gameinv")return "Вызов в Games";if(t==="sticker")return "Стикер";if(t==="poll")return "Опрос: "+(m.q||"");if(t==="stickerpack")return "Набор стикеров: "+(m.name||"");if(t==="vcircle")return "Видеосообщение";if(t==="geo")return "Геопозиция";
  if(t==="image"||t==="video"||t==="voice"||t==="audio"||t==="file"){
    const l=t==="image"?(m.gif?"GIF":"Фото"):t==="video"?"Видео":t==="voice"?"Голосовое сообщение":t==="audio"?"Музыка":"Файл";
    if(m.text)return l+": "+fmtStrip(m.text);
    return t==="audio"||t==="file"?((m.file&&m.file.name)||(t==="audio"?"Аудио":"Файл")):l}
  return fmtStrip(m.text||"")}
let chatsUid="",bootT=0;
function listenChats(){
  if(unChats&&chatsUid===uid)return;
  unChats&&unChats();chatsUid=uid;bootT=Date.now();
  unChats=onSnapshot(query(collection(db,"chats"),where("members","array-contains",uid)),{includeMetadataChanges:true},async s=>{
    chats.clear();s.docs.forEach(d=>{const x={id:d.id,...d.data({serverTimestamps:"estimate"})};if(!x.type)x.type="dm";x.typing=typ[d.id]||{};chats.set(d.id,x)});tySync();
    notify(s);notifyFr(s);if(!s.metadata.fromCache)syncFriends();updReqBadge();
    if(!s.docChanges().length&&listData.length)return;
    const seq=++lcSeq,ld=await Promise.all([...chats.values()].filter(c=>!c.story).map(async c=>({c,e:await ent(c)})));
    if(seq!==lcSeq)return;listData=ld;
    drawList();renderReqs();if(cur&&cur.type==="dm"){cur.acT=0;bars()}
  },e=>{unChats=null;E("chatlist").replaceChildren(stateBox("refresh","Не удалось загрузить чаты ("+e.code+").","Повторить",()=>{E("chatlist").replaceChildren(stateBox("clock","Загрузка…"));renderReqs()}))});
}
function notify(s){
  s.docChanges().forEach(x=>{
    if(x.type==="removed")return;
    const c=x.doc.data({serverTimestamps:"estimate"}),t=ms(c.lastAt),prev=seenAt[x.doc.id];seenAt[x.doc.id]=t;
    if(initial||t<bootT-60000||(prev!=null&&t<=prev))return;
    if(c.lastFrom===uid||x.doc.metadata.hasPendingWrites||!c.last||(c.blk&&c.blk[uid]))return;
    if(c.story||isHid(x.doc.id))return;
    const men=hasMention(c),mu=isMuted(x.doc.id);if(mu&&!men)return;
    if(cur&&cur.cid===x.doc.id&&!document.hidden)return;
    if(!document.hidden&&!dndNow())banner(x.doc.id,c,men);
    if(mu)return;
    if(!dndNow()){if(S.sound)beep();if(S.vib&&navigator.vibrate)navigator.vibrate(60)}
    if(document.hidden&&S.notif&&window.Notification&&Notification.permission==="granted"){try{const n=(cache[c.lastFrom]||{}).name||c.title||"MAQW",o={body:c.last,icon:"icons/icon-192.png?v=6",badge:"icons/favicon-64.png?v=6",tag:"maqw-"+x.doc.id,silent:dndNow()};if(navigator.serviceWorker&&navigator.serviceWorker.ready)navigator.serviceWorker.ready.then(r=>r.showNotification(n,o)).catch(()=>{try{new Notification(n,o)}catch{}});else new Notification(n,o)}catch{}}
  });
  initial=false;
}
const hasMention=c=>!!(c.type&&c.type!=="dm"&&prof&&prof.username&&new RegExp("(^|[^a-zA-Z0-9_])@"+prof.username+"(?![a-zA-Z0-9_])","i").test(c.last||""));
let bnT;
function bnHide(){clearTimeout(bnT);const b=E("m5n");b&&b.remove()}
async function banner(cid,c,men){
  const me=uid,u=c.lastFrom?await getUser(c.lastFrom,600000).catch(()=>null):null;
  if(me!==uid||(cur&&cur.cid===cid))return;
  bnHide();const dm=(c.type||"dm")==="dm",who=(u&&u.name)||"MAQW",b=h("button","lq");b.id="m5n";b.type="button";if(men)b.className="lq men";
  const t=h("span","grow");t.append(h("b","",men?who+" упоминает вас":(dm?who:c.title||"Чат")),h("span","",(dm||men?"":who+": ")+(c.last||"")));
  b.append(av(dm?(u||{name:who}):{name:c.title,avatar:c.avatar,icon:c.avatar?"":(c.type==="channel"?"megaphone":"users")},42),t);
  let y=null;b.onpointerdown=e=>y=e.clientY;b.onpointerup=e=>{if(y!=null&&y-e.clientY>20)bnHide()};
  b.onclick=()=>{bnHide();closeOv();closePage();openChat(cid,dm?(c.members||[]).find(i=>i!==uid)||uid:undefined)};
  document.body.append(b);bnT=setTimeout(bnHide,4500);
}
let typT=0,lcSeq=0;
function drawList(){
  const box=E("chatlist"),q=E("cs").value.trim().toLowerCase();
  drawFolders();stSched();
  {const fa=E("fArch");if(fa){const n=arch().length;fa.style.display=n?"":"none";fa.textContent="Архив"+(n?" · "+n:"");if(!n&&flt==="arch"){flt="all";E("chips").querySelectorAll("button").forEach(x=>x.classList.toggle("on",x.dataset.f==="all"))}}}
  let tot=0;listData.forEach(({c})=>{if(!isMuted(c.id)&&!arch().includes(c.id)&&(!isHid(c.id)||hidShow))tot+=(c.unread&&c.unread[uid])||0});
  {const n={all:0,dm:0,channel:0,group:0};listData.forEach(({c})=>{const u=(c.unread&&c.unread[uid])||0;if(u&&!arch().includes(c.id)&&!isHid(c.id)){n.all++;if(c.type in n)n[c.type]++}});
    document.querySelectorAll("#chips button").forEach(b=>{const k=b.dataset.f;if(!(k in n))return;let i=b.querySelector("i");if(!i){i=document.createElement("i");b.append(i)}i.textContent=n[k]||""})}
  const nb=E("nbc");nb.style.display=tot?"grid":"none";nb.textContent=tot>99?"99+":tot;document.title=(tot?"("+tot+") ":"")+"MAQW";
  const arr=listData.filter(({c,e})=>{if(c.type==="dm"&&!c.last)return false;if(isHid(c.id)&&!hidShow)return false;{const ar=arch().includes(c.id);if(flt==="arch"?!ar:ar)return false}if(Lx.clr[c.id]&&ms(c.lastAt)<=Lx.clr[c.id]&&c.type==="dm")return false;if(flt.startsWith("f:")){const fo=(Lx.fld||[]).find(x=>"f:"+x.id===flt);if(!fo||!fo.ids.includes(c.id))return false}else if(flt!=="all"&&flt!=="arch"&&c.type!==flt)return false;if(q&&!e.name.toLowerCase().includes(q))return false;return true});
  const pn=c=>Lx.pin.includes(c.id)?1:0;
  arr.sort((a,b)=>(pn(b.c)-pn(a.c))||(ms(b.c.lastAt)-ms(a.c.lastAt)));
  const sc=box.closest(".view"),top0=sc?sc.scrollTop:0,top1=box.scrollTop;
  const keepScroll=()=>{if(sc&&sc.scrollTop!==top0)sc.scrollTop=top0;if(box.scrollTop!==top1)box.scrollTop=top1};
  clearTimeout(typT);
  if(!arr.length){const fc=document.querySelector("#chips .on"),f=fc?fc.dataset.f:"all",
txt=q?"Ничего не найдено. Проверьте запрос.":f!=="all"?"В этой вкладке пока нет чатов.":"Чатов пока нет. Найдите человека во вкладке «Контакты» или создайте чат кнопкой внизу справа.",key=f+txt;
if(box.firstChild&&box.firstChild.dataset.k===key&&box.childElementCount===1)return;
const em=h("div","empty em5");em.dataset.k=key;em.append(mkI(q?"search":"chat","emi"),h("p","",txt));
if(!q&&f!=="all"){const bt=h("button","btn g","Показать все чаты");bt.onclick=()=>document.querySelector('#chips [data-f="all"]').click();em.append(bt)}
box.replaceChildren(em);return}
  const old=new Map();[...box.children].forEach(x=>{if(x.dataset.chatId)old.set(x.dataset.chatId,x);else x.remove()});
  let anyTyp=false;
  const next=arr.map(({c,e})=>{
    const pinned=Lx.pin.includes(c.id),muted=isMuted(c.id),mine=c.lastFrom===uid&&!!c.last;
    let r=h("div","row glass"+(pinned?" pinned":""));r.dataset.chatId=c.id;r.append(av(e,56));
    const m=h("div","grow cm"),l1=h("div","cl"),l2=h("div","cl");
    l1.append(e.dm&&e.u&&!e.self?nmEl(e.u,"b","cn"):h("b","cn",e.name));l1.lastChild.append(chTick(c.id));
    if(muted)l1.append(mkI("bellx","ct"));
    if(!mine&&(c.unread&&c.unread[uid])&&hasMention(c))l1.append(h("span","mnb","@"));
    if(mine&&c.type==="dm"&&!e.self){const rd=((c.reads||{})[e.id]||0)>=ms(c.lastAt),k=h("span","tk"+(rd?" rd":""));k.innerHTML=tickSvg(rd);l1.append(k)}
    if(c.lastAt&&c.last)l1.append(h("small","ct",tm(ms(c.lastAt))));
    const text=(mine?"Вы: ":"")+(lastTxt(c)||"Нет сообщений");
    l2.append(h("div","cp",text));
    const un=(c.unread&&c.unread[uid])||0,um=(Lx.um||[]).includes(c.id);
    if(un||um)l2.append(h("span","badge"+(muted?" m":""),un>99?"99+":un||"•"));else if(pinned)l2.append(mkI("pin","pinic"));
    m.append(l1,l2);r.append(m);
    const sig=r.outerHTML,prev=old.get(c.id);
    if(prev&&prev._sig===sig)r=prev;
    else{
      r._sig=sig;const n=r;
      swipeRow(n);lp(n,()=>chatMenu(n._d.c,n._d.e),()=>openChat(n._d.c.id,n._d.e.dm?n._d.e.id:null));
      n.addEventListener("animationend",ev=>{if(ev.target===n)n.classList.add("still")});
      if(prev){n.classList.add("still");prev.replaceWith(n)}
    }
    old.delete(c.id);r._d={c,e};
    /* «печатает» и «в сети» обновляются точечно, без пересоздания карточки */
    const typ=Object.entries(c.typing||{}).some(([k,v])=>k!==uid&&Date.now()-v<5000);if(typ)anyTyp=true;
    const cp=r.querySelector(".cp"),want=typ?"печатает…":text;if(cp.textContent!==want)cp.textContent=want;cp.classList.toggle("tp",typ);
    const w=r.querySelector(".avw"),dot=w.querySelector(":scope>i.dot"),u=e.u||e,on=!!(e.dm&&!e.self&&u.lastSeen&&online(u));
    if(on&&!dot)w.append(h("i","dot"));else if(!on&&dot)dot.remove();
    return r;
  });
  old.forEach(x=>x.remove());
  let at=box.firstElementChild;
  next.forEach(n=>{if(n===at)at=at.nextElementSibling;else{if(n.isConnected)n.classList.add("still");box.insertBefore(n,at)}});
  if(anyTyp)typT=setTimeout(drawList,5200);
  keepScroll();
}
function chatMenu(c,e){
  const pin=Lx.pin.includes(c.id),mu=isMuted(c.id),ar=arch().includes(c.id);
  menu([{i:"pin",t:pin?"Открепить":"Закрепить",f:()=>{Lx.pin=pin?Lx.pin.filter(x=>x!==c.id):[...Lx.pin,c.id];saveL();drawList()}},
   {i:mu?"bell":"bellx",t:mu?"Включить звук":"Без звука",f:()=>muteMenu(c.id,drawList)},
{i:"chat",t:(Lx.um||[]).includes(c.id)?"Снять метку «непрочитано»":"Отметить непрочитанным",f:()=>umToggle(c.id)},
   {i:"archive",t:ar?"Из архива":"В архив",f:()=>arToggle(c.id)},
   {i:"lock",t:isHid(c.id)?"Больше не скрывать":"Скрыть за код-паролем",f:()=>hidToggle(c)},
   {i:"check",t:"Прочитать все чаты",f:markAllRead},
   {i:"trash",t:"Удалить чат у меня",d:1,f:()=>{Lx.clr[c.id]=Date.now();saveL();drawList();toast("Чат очищен только у тебя")}}]);
}

/* ================= чат ================= */
const tgt=c=>({cid:c.cid,type:c.type,members:c.type==="dm"?[...new Set([uid,c.ou])].sort():((c.data&&c.data.members)||[uid])});
function umToggle(id,off){const a=Lx.um||[],on=a.includes(id);if(off&&!on)return;Lx.um=on?a.filter(x=>x!==id):[...a,id];saveL();drawList()}
// Свайп по чату: вправо закрепить или отметить, влево выключить звук или в архив
function swipeRow(r){let x=null,y,dx=0,on=false,swiped=false,tag;
const reset=()=>{r.style.transform="";tag&&tag.remove();tag=null;x=null;on=false};
const act=()=>Math.abs(dx)<70?null:dx>0?(dx<150?"Закрепить":"Непрочитано"):(dx>-150?"Звук":"Архив");
r.addEventListener("touchstart",e=>{swiped=false;dx=0;if(e.touches.length>1)return reset();x=e.touches[0].clientX;y=e.touches[0].clientY},{passive:true});
r.addEventListener("touchmove",e=>{if(x===null)return;const a=e.touches[0].clientX-x,b=e.touches[0].clientY-y;
if(!on){if(Math.abs(b)>10)return reset();if(Math.abs(a)<14)return;on=swiped=true;tag=h("span","swtag");r.append(tag)}
e.preventDefault();dx=Math.max(-200,Math.min(200,a));r.style.transform="translateX("+dx*.5+"px)";tag.textContent=act()||"…";tag.classList.toggle("l",dx<0)},{passive:false});
r.addEventListener("touchend",e=>{const k=on&&act(),c=r._d&&r._d.c;if(swiped)e.preventDefault();reset();if(!k||!c)return;
if(k==="Закрепить"){const p=Lx.pin.includes(c.id);Lx.pin=p?Lx.pin.filter(i=>i!==c.id):[...Lx.pin,c.id];saveL();drawList();toast(p?"Чат откреплён":"Чат закреплён")}
else if(k==="Непрочитано")umToggle(c.id);else if(k==="Архив")arToggle(c.id);else muteMenu(c.id,drawList)});
r.addEventListener("touchcancel",reset)}
async function openChat(cid,ou){umToggle(cid,true);
  closeOv();
  if(cur&&cur.cid===cid&&E("chatv").style.display==="flex")return;
  if(cur)leaveChat();
  const d=chats.get(cid)||null,type=d?d.type:"dm";
  cur={cid,ou:type==="dm"?(ou||(d&&d.members.find(x=>x!==uid))||uid):null,type,data:d,lim:35,els:new Map(),tk:new Map(),docs:[],reply:null,edit:null,first:true,fu:(d&&d.unread&&d.unread[uid])||0,lt:0,newCnt:0,keep:0};
  const c=cur;c.t0=Date.now();c.rxp=new Map();
  if(history.state&&history.state.chat)history.replaceState({chat:1},"");else history.pushState({chat:1},"");
  E("msgs").replaceChildren();E("chatv").style.display="flex";E("sq").value="";E("sbar").style.display="none";E("emo").style.display="none";E("tobtm").style.display="none";
  E("mt").value=Lx.drafts[cid]||"";grow();toggleSend();cancelRE();head();
  try{
    if(c.type==="dm"){
      let s0=null;
      if(!d)try{s0=await getDoc(CH(cid))}catch(e){if(e.code!=="permission-denied")throw e}
      if(cur!==c)return;
      if(d){}
      else if(s0&&s0.exists())c.data={id:cid,...s0.data()};
      else await setDoc(CH(cid),{type:"dm",members:[...new Set([uid,c.ou])].sort()},{merge:true});
      if(cur!==c)return;
      if(c.ou!==uid){c.user=cache[c.ou];subUser(c)}
      head();
    }
  }catch(e){if(cur!==c)return;toast("Ошибка: "+(e.code||e.message))}
  if(cur!==c)return;
  attachChat(c);subMsgs();
}
function subUser(c){
  c.unUser&&c.unUser();c.unUser=null;
  if(c.type!=="dm"||!c.ou||c.ou===uid)return;
  let pv=0;
  const a=onSnapshot(doc(db,"users",c.ou),x=>{if(x.exists()){cache[c.ou]={id:c.ou,...x.data(),_t:Date.now()};if(pv)cache[c.ou].lastSeen=pv;c.user=cache[c.ou];head()}},()=>{});
  const b=onValue(RR("presence/"+c.ou),x=>{pv=x.val()||0;if(pv&&c.user){c.user.lastSeen=pv;head()}},()=>{});
  c.unUser=()=>{a();b()};
}
function attachChat(c){
  c.unChat&&c.unChat();
  c.unChat=onSnapshot(CH(c.cid),{includeMetadataChanges:true},s=>{
    if(cur!==c)return;
    if(!s.exists()){if(s.metadata.fromCache)return;if(c.type!=="dm"){toast("Чат удалён");back()}return}
    c.data={id:c.cid,...s.data()};head();bars();ticks();markRead();
  },e=>retryOrToast(c,e,()=>attachChat(c)));
}
function retryOrToast(c,e,fn){
  if(e&&e.code==="permission-denied"&&cur===c&&(c.rt=(c.rt||0)+1)<=4){setTimeout(()=>{if(cur===c)fn()},600*c.rt);return}
  toast("Ошибка: "+((e&&e.code)||(e&&e.message)||"неизвестная"));
}
function subMsgs(){
  const c=cur;c.unMsg&&c.unMsg();
  E("msgs").classList.remove("m5e");
  c.unMsg=onSnapshot(query(collection(db,"chats",c.cid,"messages"),orderBy("createdAt"),limitToLast(c.lim)),{includeMetadataChanges:true},s=>{if(cur!==c||(c.first&&s.metadata.fromCache&&navigator.onLine&&(c.fu>0||!s.size)))return;drawMsgs(s);E("msgs").classList.toggle("m5e",!s.size)},e=>retryOrToast(c,e,subMsgs));
}
function leaveChat(){const c=cur;if(!c)return;attReset();mnHide();{const tb=E("ttlbar");if(tb)tb.style.display="none"}E("selbar").style.display="none";E("msgs").classList.remove("selmode");E("chatv").classList.remove("selmode");c.unChat&&c.unChat();c.unMsg&&c.unMsg();c.unUser&&c.unUser();clearTimeout(c.tt);if(rec)recStop(true);saveDraft();cur=null}
function closeChat(){leaveChat();E("chatv").style.display="none";closeOv();E("viewer").style.display="none"}
function back(){if(history.state&&history.state.chat)history.back();else closeChat()}
window.addEventListener("popstate",()=>{if(cur)closeChat()});
/* свёрнутое приложение: через минуту отключаем слушатели открытого чата */
let hidTm=0;
document.addEventListener("visibilitychange",()=>{
  clearTimeout(hidTm);
  if(document.hidden)hidTm=setTimeout(()=>{const c=cur;if(!c||!c.unMsg)return;c.unChat&&c.unChat();c.unMsg();c.unUser&&c.unUser();c.unChat=c.unMsg=c.unUser=null;c.paused=true},60000);
  else if(cur&&cur.paused){cur.paused=false;attachChat(cur);subMsgs();subUser(cur)}
});
function saveDraft(){if(!cur)return;const v=E("mt").value;if(v)Lx.drafts[cur.cid]=v;else delete Lx.drafts[cur.cid];saveL()}

function typingNames(){const c=cur,t=typ[c.cid]||{};const a=Object.entries(t).filter(([k,v])=>k!==uid&&Date.now()-v<5000).map(([k])=>k);if(!a.length)return"";const act=k=>t[k]%1?"записывает голосовое":"печатает";if(c.type==="dm")return act(a[0])+"...";if(t[a[0]]%1)return((cache[a[0]]||{}).name||"кто-то").split(" ")[0]+" "+act(a[0])+"...";return a.slice(0,2).map(k=>((cache[k]||{}).name||"кто-то").split(" ")[0]).join(", ")+" печатает"}
function head(){
  const c=cur;if(!c)return;
  if(c.ttl===undefined){c.ttl=(Lx.ttlDef||{})[c.cid]||0;drawTtlBar()}drawNote();applyWall();const hd=E("chead");let e,sub,on=false;
  if(c.type==="dm"){if(c.ou===uid){e={name:"Избранное",icon:"bookmark"};sub="сохранённые сообщения"}else{const u=c.user||{name:"…"};e={name:u.name,avatar:u.avatar,u};sub=u.username?seen(u):"";on=online(u)}}
  else{const d=c.data||{},n=d.members?d.members.length:0;e={name:d.title||"…",avatar:d.avatar,icon:d.avatar?"":(c.type==="channel"?"megaphone":"users")};sub=(c.type==="channel"?"Канал · ":"Группа · ")+n+" уч."}
  const tn=typingNames();{const t=E("tyb"),m=E("msgs"),low=m.scrollHeight-m.scrollTop-m.clientHeight<110;t.classList.toggle("on",!!tn);if(low)m.scrollTop=m.scrollHeight}if(tn){sub=tn;clearTimeout(c.tt);c.tt=setTimeout(head,5200)}
  hd.replaceChildren();
  const b=mkB("back","back","Назад");b.onclick=back;
  const t=h("div","grow hinfo");t.append(e.u&&!e.self?nmEl(e.u,"b"):h("b","",e.name),chTick(cur.cid),h("div","sub"+(tn?" tp":on?" on":""),sub));
  t.onclick=()=>c.type==="dm"?(c.ou!==uid&&openProfile(c.ou)):openInfo();
  const s=mkB("search","ibtn","Поиск");s.onclick=()=>{const x=E("sbar");x.style.display=x.style.display==="flex"?"none":"flex";if(x.style.display==="flex")E("sq").focus();else{E("sq").value="";applyFilter()}};
  const m=mkB("more","ibtn","Меню");m.onclick=headMenu;
  const a=av(e,42,true);a.onclick=t.onclick;
  hd.append(b,a,t,s,m);
}
function bars(){
  const c=cur,d=c.data||{},p=E("pin");
  if(d.pinned){p.style.display="flex";p.replaceChildren(mkI("pin","pb"),h("span","grow",d.pinned.text||"Сообщение"));p.onclick=()=>jump(d.pinned.id)}else p.style.display="none";
  const ro=(c.type==="channel"&&!!d.owner&&!can(d,"post"))||(c.type==="group"&&!!d.lock&&!isAdm(d));
  if(c.type==="dm"&&c.ou&&c.ou!==uid&&Date.now()-(c.acT||0)>1200){c.acT=Date.now();dmAccess(c.ou).then(ok=>{if(cur===c&&!!c.noDm===ok){c.noDm=!ok;bars()}}).catch(()=>{})}
  const bm=c.type==="dm"&&!!(c.data&&c.data.blk&&c.data.blk[uid]),bt=c.type==="dm"&&!!(c.data&&c.data.blk&&c.ou&&c.data.blk[c.ou]),nd=bm?"blkme":bt?"blkthem":(c.noDm?"friends":"");
  E("mf").style.display=(ro||rec||!!nd)?"none":"flex";E("ro").style.display=ro?"flex":"none";ndBar(nd);
  E("ro").classList.toggle("chbar",c.type==="channel");
  {const m2=Lx.mute.includes(c.cid);E("rom").replaceChildren(mkI(m2?"bell":"bellx"),document.createTextNode(m2?"Включить звук":"Выключить звук"))}
}
E("ros").innerHTML=SV("search");E("rod").innerHTML=SV("chat");
E("ros").onclick=()=>{E("sbar").style.display="flex";E("sq").focus()};
E("rod").onclick=()=>{const c=cur;if(!c.data||c.data.cm===false)return toast("Комментарии в этом канале выключены");const l=[...c.docs].reverse(),d=l.find(x=>cmCount(x.data()))||l[0];d?openComments(d.id):toast("Постов пока нет")};
E("rom").onclick=()=>{const id=cur.cid;Lx.mute=Lx.mute.includes(id)?Lx.mute.filter(x=>x!==id):[...Lx.mute,id];saveL();bars()};
function headMenu(){
  const c=cur,pin=Lx.pin.includes(c.cid),mu=isMuted(c.cid),own=c.data&&c.data.owner===uid;
  const dm=c.type==="dm",ch=c.type==="channel",D=c.data||{},adm=!dm&&isAdm(D);
  menu([
    !dm&&{i:"info",t:ch&&adm?"Управление каналом":"Информация",f:openInfo},
    {i:"search",t:"Поиск",f:()=>{E("sbar").style.display="flex";E("sq").focus()}},
    {i:mu?"bell":"bellx",t:mu?"Включить звук":"Без звука",f:()=>muteMenu(c.cid,()=>{bars()})},
    ch&&D.handle&&{i:"link",t:"Поделиться ссылкой",f:()=>share(location.origin+location.pathname+"#g="+D.handle,"«"+D.title+"» в MAQW")},
    !ch&&{i:"image",t:"Медиа и файлы",f:openMedia},
    (!ch||adm)&&{i:"image",t:"Фон чата",f:wallMenu},
    !ch&&{i:"timer",t:"Автоудаление",f:ttlDefMenu},
    !ch&&{i:"eraser",t:"Очистить историю",f:()=>{Lx.clr[c.cid]=Date.now();saveL();c.els.clear();c.tk.clear();E("msgs").replaceChildren();toast("История очищена только у тебя")}},
    dm&&c.ou!==uid&&{i:iBlocked(c.ou)?"check":"ban",t:iBlocked(c.ou)?"Разблокировать":"Заблокировать",d:!iBlocked(c.ou),f:()=>iBlocked(c.ou)?unblockUser(c.ou):blockUser(c.ou)},
    !dm&&(own?{i:"trash",t:"Удалить "+(ch?"канал":"группу"),d:1,f:delChat}:{i:"logout",t:ch?"Отписаться":"Покинуть группу",d:1,f:leaveGroup})]);
}
async function leaveGroup(){const id=cur.cid;try{await updateDoc(CH(id),{members:arrayRemove(uid),admins:arrayRemove(uid),["adm."+uid]:deleteField()});chats.delete(id);back();toast("Вы вышли")}catch(e){toast("Ошибка: "+e.code)}}
async function delChat(){
  if(!await uiConfirm("Удалить безвозвратно для всех?",{danger:1,ok:"Удалить"}))return;
  const c=cur,id=c.cid,hd=c.data&&c.data.handle;
  try{if(hd)await deleteDoc(doc(db,"handles",hd)).catch(()=>{});await deleteDoc(CH(id));chats.delete(id);back();toast("Удалено")}catch(e){toast("Ошибка: "+e.code)}
}

/* --- сообщения --- */
function drawMsgs(s){
  const c=cur,l=E("msgs"),atB=c.first||l.scrollHeight-l.scrollTop-l.clientHeight<140;
  /* пришло только подтверждение сервера: меняем часики на галочку без перерисовки */
  if(s.metadata&&"fromCache" in s.metadata&&!c.first&&!s.docChanges().length&&c.raw&&c.raw.length===s.docs.length){c.raw=s.docs;s.docs.forEach(d=>{const x=c.tk.get(d.id);if(x)x.p=d.metadata.hasPendingWrites});ticks();return}
  const ch=new Set(),nw=new Set();let incoming=0;
  s.docChanges().forEach(x=>{if(x.type!=="removed"){ch.add(x.doc.id);const isNew=x.type==="added"&&!c.els.has(x.doc.id);if(isNew)nw.add(x.doc.id);if(isNew&&!c.first&&x.doc.data({serverTimestamps:"estimate"}).from!==uid)incoming++}});
  const clr=Lx.clr[c.cid]||0,hm=Lx.hm[c.cid]||[];
  const nowT=Date.now(),seeAll=isAdm(c.data||{})||can(c.data||{},"post");let nextDue=0;c.raw=s.docs;
    const docs=s.docs.filter(d=>{const m0=d.data({serverTimestamps:"estimate"}),t0=ms(m0.createdAt);if(t0<=clr||hm.includes(d.id))return false;if(m0.sched&&t0>nowT){nextDue=nextDue?Math.min(nextDue,t0):t0;if(m0.from!==uid&&!seeAll)return false}if(m0.ttl){const v0=viewTs(m0,d.id);if(v0){const ex=v0+m0.ttl*1000;if(ex<=nowT){ttlClean(c,d,m0);return false}nextDue=nextDue?Math.min(nextDue,ex):ex}}return true});
    clearTimeout(c.schT);if(nextDue){const cc=c;c.schT=setTimeout(()=>{if(cur!==cc)return;const due=cc.raw.filter(d=>{const m1=d.data({serverTimestamps:"estimate"});return m1.sched&&ms(m1.createdAt)<=Date.now()});drawMsgs({docs:cc.raw,size:cc.raw.length,metadata:{},docChanges:()=>due.map(d=>({type:"modified",doc:d}))})},Math.min(2147000000,nextDue-nowT+400))}
  c.docs=docs;c.lastId=docs.length?docs[docs.length-1].id:null;
  const frag={list:[],append(...x){this.list.push(...x)}},live=new Set(),n=docs.length;let ld="",mark=null;
  if(s.size>=c.lim){const mb=h("button","more","Загрузить ещё");mb.onclick=()=>{c.keep=l.scrollHeight-l.scrollTop;c.lim+=35;subMsgs()};frag.append(mb)}
  docs.forEach((d,i)=>{
    const m=d.data({serverTimestamps:"estimate"}),t=ms(m.createdAt)||Date.now(),dk=dayKey(t);
    if(dk!==ld){ld=dk;frag.append(h("div","dsep",dayLabel(t)))}
    if(c.first&&c.fu>0&&i===n-c.fu){mark=h("div","usep","Новые сообщения");frag.append(mark)}
    let el=c.els.get(d.id);const sig=ch.has(d.id)||!el?msgSig(m):"";
    if(el&&ch.has(d.id)&&el._sig===sig)patchRx(c,el,m,d.id);
    else if(!el||ch.has(d.id)){const old=el;el=buildMsg(d,m,t);el._sig=sig;if(old&&old.isConnected)old.replaceWith(el);c.els.set(d.id,el)}
    if(nw.has(d.id)&&!c.first&&Date.now()-c.t0>1200){el.classList.add("mnew");const rm=ev=>{if(ev.target===el){el.classList.remove("mnew");el.removeEventListener("animationend",rm)}};el.addEventListener("animationend",rm)}
    {const x=c.tk.get(d.id);if(x)x.p=d.metadata.hasPendingWrites}
    live.add(d.id);frag.append(el);
  });
  for(const k of [...c.els.keys()])if(!live.has(k)){c.els.delete(k);c.tk.delete(k)}
  {const next=frag.list,keep=new Set(next),sep=x=>x.className==="dsep"||x.className==="usep";
    [...l.children].forEach(x=>{if(!keep.has(x)&&!sep(x))x.remove()});
    let at=l.firstChild;
    for(let node of next){
      if(at&&node!==at&&sep(node)&&at.className===node.className&&at.textContent===node.textContent){if(node===mark)mark=at;node=at}
      if(node===at)at=at.nextSibling;else l.insertBefore(node,at);
    }
    while(at){const x=at.nextSibling;at.remove();at=x}}
  applyFilter();ticks();
  if(c.keep){l.scrollTop=l.scrollHeight-c.keep;c.keep=0}
  else if(c.first){if(mark)l.scrollTop=Math.max(0,mark.offsetTop-70);else l.scrollTop=l.scrollHeight}
  else if(atB)l.scrollTop=l.scrollHeight;
  else if(incoming){c.newCnt+=incoming;showDown()}
  c.first=false;markRead();
}
function showDown(){const b=E("tobtm"),c=cur;b.style.display="grid";E("tobn").style.display=c.newCnt?"grid":"none";E("tobn").textContent=c.newCnt}
E("msgs").onscroll=()=>{const l=E("msgs");if(l.scrollHeight-l.scrollTop-l.clientHeight>300){showDown()}else{E("tobtm").style.display="none";if(cur)cur.newCnt=0}};
E("tobtm").onclick=()=>{const l=E("msgs");l.scrollTo({top:l.scrollHeight,behavior:"smooth"})};
function applyFilter(){const q=E("sq").value.trim().toLowerCase();E("msgs").querySelectorAll(".mrow").forEach(r=>r.style.display=!q||r.dataset.t.includes(q)?"":"none")}
E("sq").oninput=applyFilter;E("sx").onclick=()=>{E("sq").value="";E("sbar").style.display="none";applyFilter()};
function jump(id){const el=cur&&cur.els.get(id);if(el){el.scrollIntoView({block:"center",behavior:"smooth"});el.classList.add("flash");setTimeout(()=>el.classList.remove("flash"),1300)}else toast("Сообщение выше — загрузи историю")}
const tickSvg=two=>'<svg class="tki" viewBox="0 0 18 15" aria-label="'+(two?"Прочитано":"Отправлено")+'">'+(two?'<path d="M1.2 8l3.6 3.6L12.4 4"/><path d="M8.6 11.2l.4.4L16.6 4"/>':'<path d="M3.5 8l3.6 3.6L14.7 4"/>')+'</svg>';
function ticks(){const c=cur;if(!c)return;const rd=(c.data&&c.data.reads&&c.data.reads[c.ou])||0;c.tk.forEach(x=>{const ok=!x.p&&c.type==="dm"&&c.ou!==uid&&x.t<=rd,st=x.p?"p":ok?"r":"s";if(x.el._st===st)return;x.el._st=st;x.el.innerHTML=x.p?SV("clock"):tickSvg(ok);x.el.className="tkw"+(ok?" rd":"")})}
function rxRow(c,m,id){
  if(m.reactions){const rc=h("div","rcs");REACTS.forEach((e,i)=>{const a=m.reactions["r"+i],key=id+":"+i,prev=c.rxp.get(key)||0;c.rxp.set(key,a?a.length:0);if(a&&a.length){const pop=popKey&&popKey.id===id&&popKey.i===i&&!popKey.d&&Date.now()-popKey.t<2500,fresh=!pop&&Date.now()-c.t0>1500&&a.length>prev,x=h("button","rc"+(a.includes(uid)?" mine":"")+(prev!==a.length&&Date.now()-c.t0>1500?" bump":""));x.dataset.i=i;x.append(rxNode(i),h("span","n",String(a.length)));x.onclick=ev=>{ev.stopPropagation();react(id,i)};rc.append(x);if(pop){popKey.d=1;setTimeout(()=>fxChip(x,true),40)}else if(fresh)setTimeout(()=>fxChip(x,false),40)}});
    Object.keys(m.reactions).filter(k=>k[0]==="c").forEach(k=>{
      const arr=m.reactions[k]||[],img=(arr.find(x=>typeof x==="string"&&x.startsWith("i:"))||"").slice(2),us=arr.filter(x=>typeof x==="string"&&!x.startsWith("i:"));
      if(!img||!us.length)return;
      const key=id+":"+k,prev=c.rxp.get(key)||0;c.rxp.set(key,us.length);
      const pop=popKey&&popKey.id===id&&popKey.i===k&&!popKey.d&&Date.now()-popKey.t<2500,fresh=!pop&&Date.now()-c.t0>1500&&us.length>prev,x=h("button","rc"+(us.includes(uid)?" mine":"")+(prev!==us.length&&Date.now()-c.t0>1500?" bump":""));
      x.dataset.i=k;const im=h("img","rcimg");im.src=img;im.alt="";x.append(im,h("span","n",String(us.length)));x.onclick=ev=>{ev.stopPropagation();reactC(id,k,img)};rc.append(x);
      if(pop){popKey.d=1;setTimeout(()=>fxChip(x,true),40)}else if(fresh)setTimeout(()=>fxChip(x,false),40);
    });
    return rc.childNodes.length?rc:null}
  return null;
}
const msgSig=m=>JSON.stringify(m,(k,v)=>k==="reactions"||k==="createdAt"?undefined:(k==="data"&&typeof v==="string"?v.length+v.slice(-40):v));
function patchRx(c,el,m,id){
  const b=el.querySelector(".msg"),nw=rxRow(c,m,id),old=b.querySelector(":scope>.rcs");
  const vn=b.querySelector(".chv>span:last-child");if(vn)vn.textContent=viewsOf(m);
  const sn=el.querySelector(".stcm>small");if(sn){const n=cmCount(m);sn.textContent=n?String(n):""}
  const of=b.querySelector(":scope>.chf"),nf=of&&chFoot(c,id,m);if(nf)of.replaceWith(nf);
  if(!nw){old&&old.remove();return}
  if(!old){b.insertBefore(nw,el.classList.contains("chst")?null:b.querySelector(":scope>.meta")||b.querySelector(":scope>.chf"));return}
  const key=x=>x.dataset.i+"|"+x.className+"|"+x.textContent+"|"+((x.querySelector("img")||{}).src||"");
  const list=[...nw.children].map(n=>[...old.children].find(o=>key(o)===key(n))||n);
  [...old.children].forEach(x=>{if(!list.includes(x))x.remove()});
  list.forEach((n,k)=>{if(old.children[k]!==n)old.insertBefore(n,old.children[k]||null)});
}
function buildMsg(d,m,t){
  const c=cur,id=d.id,me=m.from===uid,w=h("div","mrow"+(me?" me":"")),b=h("div","msg"+(me?" me":"")+(m.type==="image"?" im":"")+(m.type==="sticker"?" skm":""));
  b.dataset.id=id;w.append(h("i","selck"));if(c.sel&&c.sel.has(id))w.classList.add("sel");if(m.sched&&ms(m.createdAt)>Date.now()){b.classList.add("sch");b.append(mkL("clock","Запланировано на "+new Date(ms(m.createdAt)).toLocaleString("ru-RU",{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"}),"schl"))}w.dataset.t=((m.text||"")+" "+(m.file?m.file.name:"")).toLowerCase();
  if(c.type!=="dm"&&c.type!=="channel"&&!me){const u=cache[m.from],chn=c.type==="channel"&&!(c.data&&c.data.sign),nm=h("div","an"),nn=h("span","",chn?((c.data&&c.data.title)||"Канал"):(u?u.name:"…")),rl=chn?"":roleOf(c.data||{},m.from);nm.style.color=hue(m.from);nm.append(nn);{const bg=chn?null:bdgGroup(m.from);if(bg)nm.append(bg)}if(rl)nm.append(h("span","rl",rl));if(!u&&!chn)getUser(m.from).then(x=>nn.textContent=x.name);b.append(nm)}
  if(m.fwd)b.append(mkL("forward","Переслано от "+m.fwd,"fwdl"));if(m.fwd)b.classList.add("fwded");
  if(m.sr){const r=m.sr,q=h("button","srq"),tx=h("span","srq-t");q.type="button";
    if(r.th){const i=h("img");i.src=r.th;i.alt="";q.append(i)}
    tx.append(h("b","",r.n?"История · "+r.n:"История"),h("small","",r.cap||(r.k==="vid"?"Видео":"Фото")));q.append(tx);
    q.onclick=e=>{e.stopPropagation();if(c.sel)return selToggle(id);openStoryRef(r)};b.append(q)}
  if(m.reply){const q=h("div","rq");q.append(h("b","",m.reply.name),h("span","",m.reply.text));q.onclick=e=>{e.stopPropagation();jump(m.reply.id)};b.append(q)}
  const tv0=m.ttl?viewTs(m,id):0,cover=!!m.ttl&&m.from!==uid&&!tv0&&["image","video","voice","audio","file","geo"].includes(m.type);
  if(m.ttl&&m.from!==uid&&!tv0&&!cover)setTimeout(()=>ttlView(c,id),500);
  if(cover)b.append(ttlCover(c,id,m));
  else if(m.type==="image"){
    let i;
    if(m.video){i=document.createElement("video");i.src=m.data;i.muted=true;i.defaultMuted=true;i.loop=true;i.autoplay=true;i.playsInline=true;i.setAttribute("playsinline","");i.setAttribute("muted","");i.className="pimg";i.play&&i.play().catch(()=>{})}
    else{i=h("img","pimg");i.loading="lazy";i.src=m.data;i.onclick=()=>viewImg(m.data)}
     if(isGif(m))tapMedia(i,c,id,()=>gifSheet(m));
    if(m.w&&m.h){i.width=m.w;i.height=m.h;i.style.aspectRatio=m.w+"/"+m.h}
    b.append(i);if(m.text){const p=h("div","tx");p.append(rich(m.text,m.ce));b.append(p)}
  }
  else if(m.type==="poll"){b.classList.add("plm");b.append(pollCard(c.cid,m,id))}
  else if(m.type==="gameinv"){b.append(gCard(m.room))}
  else if(m.type==="stickerpack"){b.classList.add("plm");b.append(packCard(m))}
  else if(m.type==="vcircle"){b.append(h("div","tx gone","Видеосообщение больше не поддерживается"))}
  else if(m.type==="geo"){b.append(geoCard(m))}
  else if(m.type==="sticker"){const se=stkEl({data:m.data,video:m.video,shp:m.shp},"stkimg");tapMedia(se,c,id,()=>stickerSheet(m));b.append(se)}
  else if(m.type==="text"||!m.type){const p=h("div","tx");if(isEmo1(m.text)){p.classList.add("bigemo");b.classList.add("emo1")}p.append(rich(m.text||"",m.ce));b.append(p)}
  else{b.append(m.type==="voice"?voiceCard(c.cid,m,id):m.type==="audio"?audioCard(c.cid,m,id):fileCard(c.cid,m,id));if(m.text){const p=h("div","tx");p.append(rich(m.text,m.ce));b.append(p)}}
  {const rc=rxRow(c,m,id);if(rc)b.append(rc)}
  const mt=h("div","meta");if(m.fx){mt.append(mkI("sparkle","fxi"));c.fxd=c.fxd||new Set();if(!c.fxd.has(id)){c.fxd.add(id);if(Date.now()-ms(m.createdAt)<9000)setTimeout(()=>fxPlay(m.fx),250)}}if(m.ttl){b.classList.add("ttlm");mt.append(ttlLabel(m,id))}if(m.edited)mt.append(h("span","","изм."));mt.append(h("span","",tm(t)));
  if(me){const tk=h("span","tkw");tk.innerHTML=tickSvg(false);mt.append(tk);c.tk.set(id,{el:tk,t,p:d.metadata.hasPendingWrites})}
  if(c.type==="channel"){const v=h("span","chv");v.title="Просмотры";v.append(mkI("eye"),h("span","",String(viewsOf(m))));mt.prepend(v);w.classList.add("chp");
    /* автор: у постов не владельца, а при включённых подписях у всех */
    if(m.from&&(m.from!==(c.data&&c.data.owner)||(c.data&&c.data.sign))){const u=cache[m.from],nm=h("span","chau",u?u.name:"…");if(!u)getUser(m.from).then(x=>nm.textContent=x.name);mt.prepend(nm,h("span","","•"))}}
  if(m.from!==uid&&c.type==="channel"&&!ghostOn(prof)&&!(Lx.vw2||{})[id])queueMicrotask(()=>viewObs(c).observe(b));b.append(mt);if(m.type==="image"&&!m.text){const im=b.querySelector(":scope>.pimg");if(im){const box=h("div","imw");im.before(box);box.append(im,mt)}}
  const stk=c.type==="channel"&&m.type==="sticker";
  {const ft=!stk&&chFoot(c,id,m);if(ft)b.append(ft)}w.append(b);if(c.type==="channel"&&["text","image","sticker"].includes(m.type)){const sh=mkB("forward","psh","Переслать");sh.onclick=e=>{e.stopPropagation();fwd(m)};const line=h("div","pline");b.replaceWith(line);
    if(!stk)line.append(b,sh);
    else{w.classList.add("chst");const side=h("div","stside"),rc=b.querySelector(":scope>.rcs");if(rc)b.append(rc);
      if(c.data&&c.data.cm!==false){const n=cmCount(m),cb=mkB("chat","psh stcm","Комментарии");cb.append(h("small","",n?String(n):""));cb.onclick=e=>{e.stopPropagation();openComments(id)};side.append(cb)}
      side.append(sh);line.append(b,side)}}if(c.trs&&c.trs.has(id))queueMicrotask(()=>translateMsg(id,m,true));if(c.trs&&c.trs.has("t"+id))queueMicrotask(()=>transcribeMsg(c.cid,m,id,true));return w;
}
async function getBlobUrl(cid,f,prog){
  if(urls.has(f.id))return urls.get(f.id);
  let k=0;const parts=await Promise.all(Array.from({length:f.n},(_,i)=>getDoc(doc(db,"chats",cid,"blobs",f.id+"_"+i)).then(s=>{if(!s.exists())throw new Error("нет данных");prog&&prog(++k,f.n);return b64b(s.data().d)})));
  const u=URL.createObjectURL(new Blob(parts,{type:f.mime||"application/octet-stream"}));urls.set(f.id,u);return u}
function fileCard(cid,m){
  const f=m.file||{},box=h("div","fc"),slot=h("div","fslot");
  const ic=h("button","fic");ic.innerHTML=SV(m.type==="audio"?"music":m.type==="file"?"file":"play");
  const info=h("div","fi");
  if(m.type==="voice"){const wv=h("div","wv");let x=0;for(const ch of f.id)x=(x*7+ch.charCodeAt(0))%97;for(let i=0;i<22;i++){const b=h("i");b.style.height=(6+((x*(i+3)*31)%20))+"px";wv.append(b)}info.append(wv,h("span","sub",fmtDur(f.dur||0)))}
  else info.append(h("b","",f.name||"файл"),h("span","sub",fmtSize(f.size||0)+(f.dur?" · "+fmtDur(f.dur):"")));
  box.append(ic,info);
  ic.onclick=async e=>{
    e.stopPropagation();ic.textContent="…";
    try{
      const u=await getBlobUrl(cid,f,(a,n)=>ic.textContent=a+"/"+n);ic.innerHTML=SV(m.type==="audio"?"music":m.type==="file"?"file":"play");
      if(m.type==="file"){const a=h("a");a.href=u;a.download=f.name||"file";document.body.append(a);a.click();a.remove()}
      else{const el=document.createElement(m.type==="video"?"video":"audio");el.src=u;el.controls=true;el.autoplay=true;el.playsInline=true;slot.replaceChildren(el);if(m.type!=="video")box.style.display="none"}
    }catch(err){ic.innerHTML=SV("alert");toast("Не загрузилось: "+(err.code||err.message))}
  };
  const wrap=h("div");wrap.append(box,slot);return wrap;
}

/* --- действия с сообщением --- */
E("msgs").onclick=e=>{if(e.target.closest("a,button,audio,video,img,.rq"))return;const m=e.target.closest(".msg");if(m&&(!pcm()||(cur&&cur.sel)))msgMenu(m.dataset.id)};
function msgMenu(id){
  if(cur&&cur.sel)return selToggle(id);
  const c=cur,d=c.docs.find(x=>x.id===id);if(!d)return;
  const m=d.data({serverTimestamps:"estimate"}),me=m.from===uid,D=c.data||{},ro=(c.type==="channel"&&!can(D,"post"))||(c.type==="group"&&!!D.lock&&!isAdm(D)),own=c.type!=="dm"&&can(D,"del"),pn=c.type==="dm"||can(D,"pin"),ed=me||(c.type==="channel"&&can(D,"edit"));
  const top=id;
  const pinned=c.data&&c.data.pinned&&c.data.pinned.id===id;
  menu([
    !ro&&{i:"reply",t:"Ответить",f:()=>setReply(id,m)},
    m.text&&{i:"copy",t:"Копировать",f:()=>{navigator.clipboard?navigator.clipboard.writeText(m.text).then(()=>toast("Скопировано")):toast("Не удалось скопировать")}},
    ed&&(m.type==="text"||m.type==="image"||m.type==="video"||m.type==="audio"||m.type==="file")&&{i:"edit",t:"Изменить",f:()=>setEdit(id,m)},
    (m.type==="text"||m.type==="image"||m.type==="sticker")&&{i:"forward",t:"Переслать",f:()=>fwd(m)},
    m.type==="sticker"&&{i:"plus",t:"Добавить в мои стикеры",f:()=>addStk(m)},
    m.type==="image"&&isGif(m)&&{i:"plus",t:"Сохранить в мои GIF",f:()=>saveGifFrom(m)},
    m.type==="image"&&!isGif(m)&&{i:"smile",t:"Сделать стикер",f:()=>stickerEditor(m.data)},
    m.type==="geo"&&{i:"copy",t:"Копировать координаты",f:()=>copyTxt(m.lat+", "+m.lon)},
    (m.type==="text"||m.type==="image"||m.type==="sticker")&&!(c.type==="dm"&&c.ou===uid)&&{i:"bookmark",t:"В избранное",f:()=>fwdTo({cid:dmId(uid),type:"dm",members:[uid]},m)},
    (m.sched&&ms(m.createdAt)>Date.now())&&{i:"clock",t:"Отправить сейчас",f:()=>schedNow(id,m)},
    (m.sched&&ms(m.createdAt)>Date.now())&&{i:"edit",t:"Изменить время",f:()=>schedMove(id,m)},
    m.type==="stickerpack"&&{i:"plus",t:"Добавить набор стикеров",f:()=>importPack(m)},
    ((m.text&&m.type!=="poll")&&{i:"globe",t:"Перевести",f:()=>translateMsg(id,m)}),
    (m.type==="voice"&&{i:"lines",t:"Расшифровать",f:()=>transcribeMsg(c.cid,m,id)}),
    ((c.type==="channel"&&c.data&&c.data.cm!==false)&&{i:"chat",t:"Комментарии",f:()=>openComments(id)}),
    {i:"timer",t:"Напомнить",f:()=>remMenu(id,m)},
    {i:"link",t:"Копировать ссылку",f:()=>msgLink(id)},
    {i:"check",t:"Выбрать",f:()=>selStart(id)},
    m.type==="image"&&{i:"download",t:"Сохранить фото",f:()=>saveImg(m,id)},
    (m.file&&m.file.id)&&{i:"download",t:"Скачать",f:()=>saveFile(c.cid,m)},
    pn&&{i:"pin",t:pinned?"Открепить":"Закрепить",f:()=>pin(id,m,pinned)},
    {i:"eyeoff",t:"Удалить у меня",f:()=>hideForMe(c,id)},
    (me||own)&&{i:"trash",t:"Удалить у всех",d:1,f:()=>delMsg(id,m)}],top);
}
/* разрешённые реакции канала: если владелец их не настраивал, доступны базовые */
const chRx=d=>d&&Array.isArray(d.rx)?d.rx:QUICK;
/* только ключи самих реакций: в reactions лежат ещё просмотры (w), комментарии (n, nu, q), голоса (v0…) и таймер (t) */
const RXK=/^(r\d+|c[a-z0-9]+)$/;
/* мгновенная перерисовка реакций под постом, не дожидаясь сервера */
function paintRx(c,id,reactions){
  const d=c.docs.find(x=>x.id===id),el=c.els.get(id);if(cur!==c||!d||!el)return;
  const l=E("msgs"),atB=l.scrollHeight-l.scrollTop-l.clientHeight<140;
  patchRx(c,el,{...d.data({serverTimestamps:"estimate"}),reactions},id);
  if(atB)l.scrollTop=l.scrollHeight;
}
async function react(id,i){
  const c=cur,d=c&&c.docs.find(x=>x.id===id);if(!d)return;
  if(c.data&&c.data.noReact&&!isAdm(c.data))return toast("Реакции в этом чате отключены");
  const rx=d.data().reactions||{},key="r"+i,arr=rx[key]||[],had=arr.includes(uid),up={},next={...rx};
  if(!had&&c.type==="channel"&&!chRx(c.data).includes(i))return toast("Эта реакция в канале отключена");
  Object.keys(rx).forEach(k=>{if(k!==key&&RXK.test(k)&&Array.isArray(rx[k])&&rx[k].includes(uid)){up["reactions."+k]=arrayRemove(uid);next[k]=rx[k].filter(x=>x!==uid)}});
  up["reactions."+key]=had?arrayRemove(uid):arrayUnion(uid);
  next[key]=had?arr.filter(x=>x!==uid):[...arr,uid];
  if(!had)popKey={id,i,t:Date.now()};S.vib&&navigator.vibrate&&navigator.vibrate(10);
  paintRx(c,id,next);
  try{await updateDoc(doc(db,"chats",c.cid,"messages",id),up)}
  catch(err){
    console.warn("Реакция не записана:",err);popKey=null;
    const f=c.docs.find(x=>x.id===id);if(f)paintRx(c,id,f.data().reactions||{});
    toast(err.code==="permission-denied"?"Реакция не сохранена: нет доступа (permission-denied). Проверьте правила Firestore":"Реакция не сохранена: "+(err.code||err.message),5000);
  }
}
function setReply(id,m){const c=cur;c.edit=null;c.reply={id,name:m.from===uid?"Вы":((cache[m.from]||{}).name||"…"),text:previewOf(m).slice(0,80)};showRE("Ответ: "+c.reply.name,c.reply.text);E("mt").focus()}
function setEdit(id,m){const c=cur;c.reply=null;c.edit=id;showRE("Редактирование",(m.text||"").slice(0,80));E("mt").value=m.text||"";grow();toggleSend();E("mt").focus()}
function showRE(a,b){const r=E("rbar");r.style.display="flex";r.replaceChildren();const d=h("div","grow");d.append(h("b","",a),h("div","sub",b));const x=mkB("close","","Отмена");x.onclick=()=>{if(cur&&cur.edit)E("mt").value="";cancelRE();grow();toggleSend()};r.append(d,x)}
function cancelRE(){if(cur){cur.reply=null;cur.edit=null}E("rbar").style.display="none"}
async function pin(id,m,un){try{await updateDoc(CH(cur.cid),{pinned:un?deleteField():{id,text:previewOf(m).slice(0,80),by:uid}})}catch(e){toast("Ошибка: "+e.code)}}
async function delMsg(id,m){
  const c=cur,wasLast=c.lastId===id;if(!await uiConfirm("Удалить сообщение у всех?",{danger:1,ok:"Удалить"}))return;
  try{
    await deleteDoc(doc(db,"chats",c.cid,"messages",id));
    if(m.file&&m.file.n){const b=writeBatch(db);for(let i=0;i<m.file.n;i++)b.delete(doc(db,"chats",c.cid,"blobs",m.file.id+"_"+i));b.commit().catch(()=>{})}
    await fixLast(c,new Set([id]),wasLast);
  }catch(e){toast("Ошибка: "+e.code)}
}
async function fwdTo(T,m,quiet){
  const au=m.from===uid?prof:(cache[m.from]||(m.from?await getUser(m.from).catch(()=>({})):{})),nm=m.fwd||m.src||(au.hideFwd?"скрытого пользователя":(m.from===uid?prof.name:(au.name||"пользователя")));
  const x={type:m.type,text:m.text||""};if(!S.fwdNoAuth)x.fwd=nm;if(m.ce)x.ce=m.ce;if(m.type==="image"||m.type==="sticker"){x.data=m.data;x.w=m.w;x.h=m.h;if(m.gif)x.gif=true;if(m.video)x.video=m.video;if(m.shp)x.shp=m.shp}
  try{await post(T,x,previewOf(m).slice(0,80));if(!quiet)toast("Переслано")}catch(e){if(quiet)throw e;toast("Ошибка: "+(e.code||e.message))}
}

/* --- отправка --- */
async function post(T,m,prev,at){
  if(cur&&cur.ttl&&T.cid===cur.cid&&m.type!=="poll"&&m.type!=="stickerpack"&&!at){m={...m,ttl:cur.ttl};prev="Исчезающее сообщение"}
  if(T.type==="dm"){const o=T.members.find(x=>x!==uid);if(o&&o!==uid){const cc=chats.get(T.cid);if(cc&&cc.blk){if(cc.blk[uid])throw new Error("Вы заблокировали этого пользователя. Сначала разблокируйте его");if(cc.blk[o])throw new Error("Этот пользователь ограничил вам доступ")}if(!(await dmAccess(o)))throw new Error("Этот человек принимает сообщения только от друзей")}}
  if(T.type==="channel"||T.type==="group"){const cc=chats.get(T.cid);if(cc){if(T.type==="channel"&&!can(cc,"post"))throw new Error("В этом канале пишут только администраторы");if(T.type==="group"&&cc.lock&&!isAdm(cc))throw new Error("В этой группе пишут только администраторы");if(T.type==="group"&&!isAdm(cc))grpGuard(cc,T,m)}}
  const others=T.members.filter(x=>x!==uid),un={};if(others.length<=200)others.forEach(x=>un[x]=increment(1));
  const base={last:prev,lastAt:serverTimestamp(),lastFrom:uid,unread:un};tyW(T.cid,0);
  if(T.type==="dm"){base.type="dm";base.members=T.members}
  const sch=at&&at>Date.now()+30000;if(!sch)await setDoc(CH(T.cid),base,{merge:true});await addDoc(collection(db,"chats",T.cid,"messages"),sch?{from:uid,createdAt:new Date(at),sched:true,...m}:{from:uid,createdAt:serverTimestamp(),...m});if(cur&&cur.cid===T.cid&&!sch)toEnd();
}
const mt=E("mt");
function grow(){}
window.__ceImg=k=>(ceList().find(y=>y.k===k)||{}).img;
function toggleSend(){const has=mt.value.trim().length>0||(cur&&cur.edit)||att.length>0;E("snd").classList.toggle("mic",!has)}
mt.oninput=()=>{grow();toggleSend();saveDraft();const c=cur;if(c&&c.type!=="channel"&&!ghostOn(prof)&&Date.now()-c.lt>2500){c.lt=Date.now();tyW(c.cid,Date.now())}};
const fb=h("div","fmtpill");document.body.append(fb);
const wrapSel=k=>{const a=mt.selectionStart,z=mt.selectionEnd;if(z<=a)return;mt.setRangeText(k+mt.value.slice(a,z)+k,a,z);mt.setSelectionRange(a+k.length,z+k.length);fb.style.display="none";mt.dispatchEvent(new Event("input"))};
[["B","**"],["I","*"],["U","__"],["S","~~"],["</>","`"],["▒","||"]].forEach(([t,k],n)=>{const x=h("button","f"+n,t);x.type="button";x.setAttribute("aria-label",["Жирный","Курсив","Подчёркнутый","Зачёркнутый","Код","Спойлер"][n]);x.onclick=()=>wrapSel(k);fb.append(x)});
mt.addEventListener("keydown",e=>{const k=(e.ctrlKey||e.metaKey)&&{KeyB:"**",KeyI:"*",KeyU:"__"}[e.code];if(k){e.preventDefault();wrapSel(k)}});
fb.onpointerdown=e=>e.preventDefault();let fbRaf=0;
const fbOk=()=>{const q=getSelection();return document.activeElement===mt&&mt.getClientRects().length>0&&E("chatv").style.display==="flex"&&E("ov").style.display!=="flex"&&!q.isCollapsed&&mt.contains(q.anchorNode)&&mt.contains(q.focusNode)&&mt.selectionEnd>mt.selectionStart};
const fbHide=()=>{fb.style.display="none";cancelAnimationFrame(fbRaf);fbRaf=0};
const fbSync=()=>{if(!fbOk())return fbHide();fb.style.display="flex";fb.style.top=(E("mf").getBoundingClientRect().top-50)+"px";cancelAnimationFrame(fbRaf);fbRaf=requestAnimationFrame(fbSync)};
document.addEventListener("selectionchange",fbSync);mt.addEventListener("input",fbSync);mt.addEventListener("blur",fbHide);
document.addEventListener("pointerdown",e=>{if(!mt.contains(e.target)&&!fb.contains(e.target))fbHide()},true);
["popstate","hashchange","pagehide"].forEach(n=>addEventListener(n,fbHide));
mt.onkeydown=e=>{if(e.key==="Enter"&&!e.shiftKey&&!e.isComposing&&(S.enter||pcw())&&!coarse){e.preventDefault();submit()}};
E("snd").onclick=()=>{if(mt.value.trim()||(cur&&cur.edit)||att.length)submit();else recStart()};
async function submit(){
  const c=cur;if(!c)return;const t=mt.value.trim();if(!t&&!(att.length&&!c.edit))return;
  if(c.edit){
    const id=c.edit;mt.value="";cancelRE();grow();toggleSend();saveDraft();
    try{await updateDoc(doc(db,"chats",c.cid,"messages",id),{text:t,edited:true,editedAt:serverTimestamp()});if(c.lastId===id)await updateDoc(CH(c.cid),{last:t.slice(0,80)})}catch(e){toast("Не изменилось: "+e.code)}
    return;
  }
  if(att.length&&attCid===c.cid){const files=att.map(x=>x.f);attReset();mt.value="";grow();toggleSend();saveDraft();await sendFiles(files,t);return}
  const reply=c.reply;mt.value="";cancelRE();grow();toggleSend();saveDraft();
  try{const ca=ceAttach(t);if(!ca.text.trim()&&!ca.ce)return;await post(tgt(c),{type:"text",text:ca.text,...(ca.ce?{ce:ca.ce}:{}),...(reply?{reply}:{})},fmtStrip(ca.text).slice(0,80))}catch(e){toast("Не отправилось: "+(e.code||e.message));mt.value=t;grow();toggleSend()}
}
async function uploadBlob(cid,file,onp,name){
  const fid=rnd(),b64=await toB64(file),n=Math.ceil(b64.length/CHSZ);
  for(let i=0;i<n;i++){await setDoc(doc(db,"chats",cid,"blobs",fid+"_"+i),{d:b64.slice(i*CHSZ,(i+1)*CHSZ),i,fid});onp&&onp(i+1,n)}
  return{id:fid,n,name:name||file.name,size:file.size,mime:file.type}
}
async function sendFiles(list,cap){
  const c=cur;if(!c)return;const T=tgt(c);let used=!cap,capSent=!cap;
  for(const f of list){
    try{
      if(f.size>MAXF){toast(f.name+": больше 6 МБ");continue}
      let m,prev,lab;
      if(f.type.startsWith("image/")&&!(f.type==="image/gif"&&f.size<500000)){toast("Обработка фото…",0);const r=await compress(f);m={type:"image",data:r.d,w:r.w,h:r.h};prev=lab="Фото"}
      else if(f.type==="image/gif"){m={type:"image",data:"data:image/gif;base64,"+await toB64(f)};prev=lab="Фото"}
      else{const k=f.type.startsWith("video/")?"video":f.type.startsWith("audio/")?"audio":"file";toast("Загрузка…",0);const fl=await uploadBlob(T.cid,f,(a,n)=>toast("Загрузка "+a+"/"+n+"…",0));m={type:k,file:fl};lab=k==="video"?"Видео":k==="audio"?"Музыка":"Файл";prev=k==="video"?"Видео":f.name}
      const hasCap=!used;if(hasCap){m.text=cap;prev=lab+": "+cap}
      if(c.reply){m.reply=c.reply;cancelRE()}
      await post(T,m,prev.slice(0,80));if(hasCap){used=true;capSent=true}toast("")
    }catch(e){toast("Не отправилось: "+(e.code||e.message),4000)}
  }
  if(!capSent&&!mt.value&&cur&&cur.cid===c.cid){mt.value=cap;grow();toggleSend()}
}
/* --- вложения перед отправкой --- */
function attReset(){att.forEach(x=>x.u&&URL.revokeObjectURL(x.u));att=[];attCid="";renderAtt()}
function addAtt(files){
  const c=cur;if(!c)return;if(attCid!==c.cid)attReset();attCid=c.cid;
  for(const f of files){
    if(att.length>=ATT_MAX){toast("Максимум "+ATT_MAX+" файлов за раз");break}
    if(f.size>MAXF){toast(f.name+": больше 6 МБ");continue}
    const k=f.type.startsWith("image/")?"image":f.type.startsWith("video/")?"video":f.type.startsWith("audio/")?"audio":"file";
    att.push({f,k,u:(k==="image"||k==="video")?URL.createObjectURL(f):""});
  }
  renderAtt();toggleSend();if(!coarse)mt.focus();
}
function renderAtt(){
  const a=E("abar");if(!a)return;a.replaceChildren();
  if(!att.length){a.style.display="none";return}
  att.forEach((x,i)=>{
    const t=h("div","ai");
    if(x.k==="image"){const im=h("img");im.src=x.u;im.alt="";t.append(im)}
    else if(x.k==="video"){const v=h("video");v.src=x.u+"#t=0.1";v.muted=true;v.preload="metadata";v.playsInline=true;const p=h("div","pl");p.innerHTML=SV("play");t.append(v,p)}
    else t.append(mkI(x.k==="audio"?"music":"file"),h("span","",x.f.name));
    const rm=mkB("close","rm","Убрать");rm.onclick=e=>{e.stopPropagation();const r=att.splice(i,1)[0];r&&r.u&&URL.revokeObjectURL(r.u);renderAtt();toggleSend()};
    t.append(rm);a.append(t)});
  a.style.display="flex";
}
mt.addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.isComposing){if(!e.defaultPrevented){e.preventDefault();document.execCommand("insertLineBreak")}}});
mt.addEventListener("paste",e=>{const fs=[...((e.clipboardData&&e.clipboardData.files)||[])];if(fs.length){e.preventDefault();addAtt(fs)}});
E("att").onclick=()=>{menu([{i:"image",t:"Фото/видео",f:()=>{E("fimg").value="";E("fimg").click()}},{i:"camera",t:"Камера",f:()=>{E("fcam").value="";E("fcam").click()}},{i:"music",t:"Музыка",f:()=>{E("faud").value="";E("faud").click()}},{i:"file",t:"Файл",f:()=>{E("ffile").value="";E("ffile").click()}},{i:"poll",t:"Опрос",f:pollNew},{i:"geo",t:"Геопозиция",f:sendGeo},{i:"timer",t:"Таймер",f:ttlMenu}]);E("ov").querySelector(".menu").classList.add("agrid");const o=E("ov"),m=o.querySelector(".menu"),r=E("att").getBoundingClientRect();o.classList.remove("pop");o.classList.add("sheet","att");m.style.left=m.style.top="";
  o.style.setProperty("--ax",Math.max(8,Math.min(r.left,innerWidth-328))+"px");o.style.setProperty("--ab",(innerHeight-r.top+12)+"px");E("mt").blur()};
["fimg","ffile","faud","fcam"].forEach(id=>E(id).onchange=e=>{addAtt([...e.target.files]);e.target.value=""});
/* эмодзи */
/* ===== архив и отключение звука на время ===== */
const arch=()=>Lx.arch||(Lx.arch=[]);
const isMuted=id=>Lx.mute.includes(id)||((Lx.muteU||{})[id]>Date.now());
function muteMenu(cid,after){
  if(isMuted(cid)){Lx.mute=Lx.mute.filter(x=>x!==cid);if(Lx.muteU)delete Lx.muteU[cid];saveL();after&&after();toast("Звук включён");return}
  const set=t=>{if(t)(Lx.muteU||(Lx.muteU={}))[cid]=Date.now()+t;else Lx.mute=[...Lx.mute,cid];saveL();after&&after();toast(t?"Звук отключён на время":"Звук отключён")};
  menu([{i:"bellx",t:"На 1 час",f:()=>set(36e5)},{i:"bellx",t:"На 8 часов",f:()=>set(288e5)},{i:"bellx",t:"На 1 неделю",f:()=>set(6048e5)},{i:"bellx",t:"Навсегда",f:()=>set(0)}]);
}
function arToggle(id){const a=arch(),on=a.includes(id);Lx.arch=on?a.filter(x=>x!==id):[...a,id];saveL();drawList();toast(on?"Чат возвращён из архива":"Чат в архиве")}

/* ===== приватность: проверки ===== */
const hideS=u=>{if(!u||u.id===uid)return false;if(u.hideSeen||ghostOn(u))return true;const v=u.pvSeen||"all";return v==="none"||(v==="friends"&&!isFriend(u.id))};
const okPriv=(u,k)=>{if(!u||u.id===uid)return true;const v=u[k]||"all";return v==="all"||(v==="friends"&&isFriend(u.id))};
const avOk=x=>okPriv(x.u||x,"pvAvatar");
const inviteOk=u=>{const v=u.pvInvite||"all";return v==="all"||(v==="friends"&&(isFriend(u.id)||(u.friends||[]).includes(uid)))};
const plAge=n=>{const a=n%10,b=n%100;return n+" "+(b>10&&b<15?"лет":a===1?"год":a>1&&a<5?"года":"лет")};

/* ===== опросы (голоса хранятся в reactions.v0, v1…) ===== */
function pollNew(){
  closeOv();
  const b=h("div","glass mdl col");b.append(h("h3","","Новый опрос"));
  const q=h("input","in");q.placeholder="Вопрос";q.maxLength=200;
  const opts=[],box=h("div","col");
  const add=()=>{if(opts.length>=8)return toast("Максимум 8 вариантов");const i=h("input","in");i.placeholder="Вариант "+(opts.length+1);i.maxLength=80;opts.push(i);box.append(i)};
  add();add();
  const more=mkBT("btn g","plus","Добавить вариант");more.onclick=add;
  const mr=h("label","srow"),mtx=h("div","grow");mtx.append(h("b","","Несколько ответов"));
  const mi=h("input");mi.type="checkbox";const mk=h("span","sw");mk.append(mi,h("i"));mr.append(mtx,mk);
  const go=h("button","btn","Отправить");
  go.onclick=async()=>{
    const qq=q.value.trim(),oo=opts.map(i=>i.value.trim()).filter(Boolean),c=cur;
    if(!qq)return toast("Введи вопрос");if(oo.length<2)return toast("Нужно минимум 2 варианта");if(!c)return;
    go.disabled=true;
    try{const m={type:"poll",q:qq,opts:oo,multi:mi.checked};if(c.reply){m.reply=c.reply;cancelRE()}await post(tgt(c),m,"Опрос: "+qq.slice(0,60));closeOv()}
    catch(e){go.disabled=false;toast("Ошибка: "+(e.code||e.message))}
  };
  b.append(q,box,more,mr,go);ov(b);
}
function pollCard(cid,m,id){
  const box=h("div","poll"),rx=m.reactions||{},opts=m.opts||[],vs=opts.map((_,i)=>rx["v"+i]||[]),voters=new Set();
  vs.forEach(a=>a.forEach(x=>voters.add(x)));const tot=voters.size;
  box.append(h("div","pq",m.q||""),h("div","ps",m.multi?"Опрос · можно несколько ответов":"Опрос"));
  opts.forEach((t,i)=>{
    const a=vs[i],mine=a.includes(uid),pc=tot?Math.round(a.length/tot*100):0;
    const r=h("button","po"+(mine?" my":""));r.type="button";
    const bar=h("i","pbar"),ck=h("span","pck");if(mine)ck.innerHTML=SV("check");
    r.append(bar,ck,h("span","ptx",t),h("b","ppc",tot?pc+"%":""));
    r.onclick=e=>{e.stopPropagation();vote(cid,id,i)};
    requestAnimationFrame(()=>requestAnimationFrame(()=>{bar.style.width=pc+"%"}));
    box.append(r);
  });
  box.append(h("div","ps",tot?("Проголосовало: "+tot):"Пока никто не проголосовал"));
  return box;
}
async function vote(cid,id,i){
  const c=cur,d=c&&c.docs.find(x=>x.id===id);if(!d)return;
  const m=d.data({serverTimestamps:"estimate"}),rx=m.reactions||{},mine=k=>(rx["v"+k]||[]).includes(uid),up={};
  if(!m.multi)(m.opts||[]).forEach((_,k)=>{if(k!==i&&mine(k))up["reactions.v"+k]=arrayRemove(uid)});
  up["reactions.v"+i]=mine(i)?arrayRemove(uid):arrayUnion(uid);
  S.vib&&navigator.vibrate&&navigator.vibrate(10);
  try{await updateDoc(doc(db,"chats",cid,"messages",id),up)}catch(e){toast("Ошибка: "+(e.code||e.message))}
}

/* ===== геопозиция ===== */
function geoCard(m){
  const lat=+m.lat,lon=+m.lon,z=15,n=2**z,la=lat*Math.PI/180;
  const fx=(lon+180)/360*n,fy=(1-Math.log(Math.tan(la)+1/Math.cos(la))/Math.PI)/2*n;
  const tx=Math.floor(fx),ty=Math.floor(fy),ox=fx-tx,oy=fy-ty,sx=ox<.5?tx-1:tx,sy=oy<.5?ty-1:ty;
  const a=h("a","geo");a.href="https://www.openstreetmap.org/?mlat="+lat+"&mlon="+lon+"#map=16/"+lat+"/"+lon;a.target="_blank";a.rel="noopener noreferrer";
  const bx=h("div","gbox"),map=h("div","gmap");
  for(let j=0;j<2;j++)for(let i=0;i<2;i++){const im=h("img");im.src="https://tile.openstreetmap.org/"+z+"/"+(sx+i)+"/"+(sy+j)+".png";im.alt="";im.draggable=false;im.style.left=(i*256)+"px";im.style.top=(j*256)+"px";map.append(im)}
  const px=(tx-sx+ox)*256,py=(ty-sy+oy)*256;map.style.transform="translate("+(120-px)+"px,"+(65-py)+"px)";
  const pin=h("div","gpin");pin.innerHTML=SV("geo");bx.append(map,pin);
  a.append(bx,h("div","gt","Геопозиция"),h("div","gs",lat.toFixed(5)+", "+lon.toFixed(5)+" · открыть карту"));
  return a;
}
function sendGeo(){
  const c=cur;if(!c)return;
  if(!navigator.geolocation)return toast("Геолокация недоступна на этом устройстве");
  toast("Определяю позицию…",0);
  navigator.geolocation.getCurrentPosition(p=>{
    toast("");
    const m={type:"geo",lat:+p.coords.latitude.toFixed(5),lon:+p.coords.longitude.toFixed(5)};
    closeOv();const b=h("div","glass mdl col");b.append(h("h3","","Отправить геопозицию?"),geoCard(m));
    const ok=h("button","btn","Отправить"),no=h("button","btn g","Отмена");
    ok.onclick=async()=>{ok.disabled=true;try{if(c.reply){m.reply=c.reply;cancelRE()}await post(tgt(c),m,"Геопозиция");closeOv()}catch(e){ok.disabled=false;toast("Не отправилось: "+(e.code||e.message))}};
    no.onclick=closeOv;b.append(ok,no);ov(b);
  },e=>toast(e.code===1?"Нет доступа к геопозиции. Разреши её в настройках браузера":"Не удалось определить позицию"),{enableHighAccuracy:true,timeout:12000,maximumAge:30000});
}

/* ===== выбор нескольких сообщений ===== */
function selUi(){
  const c=cur;if(!c)return;const on=!!c.sel;
  E("msgs").classList.toggle("selmode",on);E("chatv").classList.toggle("selmode",on);
  E("selbar").style.display=on?"flex":"none";
  if(on)E("selc").textContent="Выбрано: "+c.sel.size;
  c.els.forEach((el,id)=>el.classList.toggle("sel",on&&c.sel.has(id)));
}
function selStart(id){const c=cur;if(!c)return;c.sel=new Set([id]);selUi();S.vib&&navigator.vibrate&&navigator.vibrate(10)}
function selToggle(id){const c=cur;if(!c||!c.sel)return;if(c.sel.has(id))c.sel.delete(id);else c.sel.add(id);if(!c.sel.size)c.sel=null;selUi()}
function selCancel(){const c=cur;if(!c)return;c.sel=null;selUi()}
const selMsgs=()=>{const c=cur;return c.docs.filter(d=>c.sel&&c.sel.has(d.id)).map(d=>({id:d.id,m:d.data({serverTimestamps:"estimate"})}))};
function fwdMany(list){openFwd(list,selCancel)}
E("selx").onclick=selCancel;
E("selcp").onclick=()=>{if(cur.data&&cur.data.noFwd&&!isAdm(cur.data))return toast("Копирование запрещено администраторами");const t=selMsgs().map(x=>x.m.text||previewOf(x.m)).join("\n");copyTxt(t);selCancel()};
E("selfw").onclick=()=>{if(cur.data&&cur.data.noFwd&&!isAdm(cur.data))return toast("Пересылка запрещена администраторами");const l=selMsgs().map(x=>x.m).filter(m=>m.type==="text"||m.type==="image"||m.type==="sticker"||!m.type);if(!l.length)return toast("Эти сообщения нельзя переслать");fwdMany(l)};
E("seldl").onclick=async()=>{
  const c=cur,l=selMsgs();if(!c||!l.length)return;
  const D=c.data||{},okAll=l.every(x=>x.m.from===uid||(c.type!=="dm"&&can(D,"del")));
  if(!okAll)return toast("Часть сообщений нельзя удалить у всех");
  if(!await uiConfirm("Удалить сообщений: "+l.length+" (у всех)?",{danger:1,ok:"Удалить"}))return;
  const ids=new Set(l.map(x=>x.id)),wasLast=ids.has(c.lastId);selCancel();
  try{
    for(const x of l){await deleteDoc(doc(db,"chats",c.cid,"messages",x.id));if(x.m.file&&x.m.file.n){const b=writeBatch(db);for(let i=0;i<x.m.file.n;i++)b.delete(doc(db,"chats",c.cid,"blobs",x.m.file.id+"_"+i));b.commit().catch(()=>{})}}
    await fixLast(c,ids,wasLast);
    toast("Удалено")
  }catch(e){toast("Ошибка: "+(e.code||e.message))}
};
E("msgs").addEventListener("click",e=>{const c=cur;if(!c||!c.sel)return;const r=e.target.closest(".mrow"),m=r&&r.querySelector(".msg");e.stopPropagation();e.preventDefault();if(m&&m.dataset.id)selToggle(m.dataset.id)},true);

/* ===== медиа, файлы и ссылки чата ===== */
function openMedia(){
  const c=cur;if(!c)return;closeOv();
  const L=c.docs.map(d=>({id:d.id,m:d.data({serverTimestamps:"estimate"})}));
  const media=L.filter(x=>x.m.type==="image"||x.m.type==="video"),files=L.filter(x=>x.m.type==="file"||x.m.type==="audio"),voices=L.filter(x=>x.m.type==="voice"),links=[];
  L.forEach(x=>{if(x.m.text)(x.m.text.match(/https?:\/\/[^\s<]+/g)||[]).forEach(u=>links.push({id:x.id,u}))});
  const b=h("div","glass mdl col"),tabs=h("div","seg"),body=h("div","mbody");b.append(h("h3","","Медиа, файлы и ссылки"));
  const go=id=>{closeOv();setTimeout(()=>jump(id),80)},when=m=>new Date(ms(m.createdAt)).toLocaleDateString("ru-RU",{day:"numeric",month:"short"});
  const row=(ic,t,s,f)=>{const r=h("div","mrowf"),i=mkI(ic,"mic"),x=h("div","grow");x.append(h("b","",t),h("div","sub",s));r.append(i,x);r.onclick=f;return r};
  const draw=k=>{
    body.replaceChildren();
    if(k==="m"){const g=h("div","mgrid");media.slice().reverse().forEach(x=>{const t=h("div","mt");if(x.m.type==="image"){const i=h("img");i.src=x.m.data;i.alt="";i.loading="lazy";t.append(i);t.onclick=()=>viewImg(x.m.data)}else{t.innerHTML=SV("play");t.onclick=()=>go(x.id)}g.append(t)});if(media.length)body.append(g)}
    else if(k==="f")files.slice().reverse().forEach(x=>body.append(row(x.m.type==="audio"?"music":"file",(x.m.file&&x.m.file.name)||"Файл",fmtSize((x.m.file&&x.m.file.size)||0)+" · "+when(x.m),()=>go(x.id))));
    else if(k==="l")links.slice().reverse().forEach(x=>{const r=row("link",x.u.replace(/^https?:\/\//,"").slice(0,60),"открыть ссылку",()=>window.open(x.u,"_blank","noopener"));body.append(r)});
    else voices.slice().reverse().forEach(x=>body.append(row("play","Голосовое · "+fmtDur((x.m.file&&x.m.file.dur)||0),when(x.m),()=>go(x.id))));
    if(!body.childNodes.length)body.append(h("div","ehint","Здесь пока пусто"));
  };
  [["m","Медиа "+media.length],["f","Файлы "+files.length],["l","Ссылки "+links.length],["v","Голос "+voices.length]].forEach(([k,t],i)=>{const x=h("button",i?"":"on",t);x.type="button";x.onclick=()=>{tabs.querySelectorAll("button").forEach(y=>y.classList.toggle("on",y===x));draw(k)};tabs.append(x)});
  b.append(tabs,body,h("div","ehint","Показаны сообщения, загруженные в этом чате"));ov(b);draw("m");
}
function exportChat(){
  const c=cur;if(!c)return;
  const lines=c.docs.map(d=>{const m=d.data({serverTimestamps:"estimate"}),n=m.from===uid?prof.name:((cache[m.from]||{}).name||m.from),t=new Date(ms(m.createdAt)).toLocaleString("ru-RU");return"["+t+"] "+n+": "+((m.type==="text"||!m.type)?m.text:previewOf(m))});
  const u=URL.createObjectURL(new Blob([lines.join("\n")],{type:"text/plain;charset=utf-8"}));dl(u,"maqw_chat_"+c.cid+".txt");setTimeout(()=>URL.revokeObjectURL(u),4000);toast("Экспортировано сообщений: "+lines.length);
}

/* ===== код-пароль ===== */
const PINK="maqw_pin",PINT="maqw_pint";
const pinData=()=>{try{return JSON.parse(localStorage.getItem(PINK)||"null")}catch{return null}};
const pinOn=()=>!!pinData();
const lockSec=()=>{const v=localStorage.getItem(PINT);return v==null?60:+v};
async function sha(t){const b=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(t));return[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join("")}
async function pinSet(p){const s=rnd();localStorage.setItem(PINK,JSON.stringify({s,h:await sha(s+p)}))}
async function pinCheck(p){const d=pinData();return !!d&&d.h===await sha(d.s+p)}
let pinBuf="",pinCb=null,pinFails=0,pinUntil=0,hidAt=0;
const pinDots=()=>[...E("lkd").children].forEach((d,i)=>d.classList.toggle("on",i<pinBuf.length));
function askPin(title,validate,cancelable){
  return new Promise(res=>{pinBuf="";E("lock").style.display="flex";E("lkt").textContent=title;E("lke").textContent="";E("lkc").style.display=cancelable?"block":"none";pinDots();pinCb={validate,res}});
}
function pinClose(v){E("lock").style.display="none";pinBuf="";const cb=pinCb;pinCb=null;cb&&cb.res(v)}
async function pinKey(k){
  if(!pinCb)return;
  if(k==="del"){pinBuf=pinBuf.slice(0,-1);pinDots();return}
  if(pinBuf.length>=4)return;pinBuf+=k;pinDots();if(pinBuf.length<4)return;
  const cb=pinCb,ok=await cb.validate(pinBuf);
  if(ok)return pinClose(true);
  const pad=E("lock").querySelector(".lk-in");pad.classList.remove("shake");void pad.offsetWidth;pad.classList.add("shake");
  navigator.vibrate&&navigator.vibrate(60);setTimeout(()=>{pinBuf="";pinDots()},260);
}
E("lkp").onclick=e=>{const b=e.target.closest("button");if(b)pinKey(b.dataset.k)};
E("lkc").onclick=()=>pinClose(false);
document.addEventListener("keydown",e=>{if(!pinCb)return;if(/^\d$/.test(e.key))pinKey(e.key);else if(e.key==="Backspace")pinKey("del")});
function lockApp(){
  if(!pinOn()||E("lock").style.display==="flex")return;
  askPin("Введите код-пароль",async p=>{
    if(Date.now()<pinUntil){E("lke").textContent="Подождите "+Math.ceil((pinUntil-Date.now())/1000)+" с";return false}
    const ok=await pinCheck(p);
    if(!ok){pinFails++;E("lke").textContent="Неверный код";if(pinFails>=5){pinFails=0;pinUntil=Date.now()+30000;E("lke").textContent="Слишком много попыток. Подождите 30 с"}}else pinFails=0;
    return ok;
  },false);
}
document.addEventListener("visibilitychange",()=>{
  if(document.hidden){hidAt=Date.now();return}
  if(pinOn()&&hidAt&&Date.now()-hidAt>=lockSec()*1000)lockApp();
});
if(pinOn())lockApp();


/* ===== красивые диалоги вместо системных ===== */
var dlgRes=null;
function uiDlg(dflt,build){
  return new Promise(res=>{
    closeOv();
    const b=h("div","glass mdl col dlg"),done=v=>{dlgRes=null;closeOv();res(v)};
    build(b,done);ov(b);dlgRes=()=>res(dflt);
  });
}
function uiConfirm(text,o){
  o=o||{};
  return uiDlg(false,(b,done)=>{
    const ic=h("div","dlg-ic"+(o.danger?" dng":""));ic.innerHTML=SV(o.danger?"alert":"info");
    b.append(ic,h("h3","",o.title||(o.danger?"Подтверждение":"Вопрос")),h("div","sub dlg-t",text));
    const row=h("div","dlg-r"),no=h("button","btn g",o.cancel||"Отмена"),ok=h("button","btn"+(o.danger?" danger":""),o.ok||"Да");
    no.onclick=()=>done(false);ok.onclick=()=>done(true);row.append(no,ok);b.append(row);
  });
}
function uiPrompt(title,value,o){
  o=o||{};
  return uiDlg(null,(b,done)=>{
    b.append(h("h3","",title));if(o.hint)b.append(h("div","sub dlg-t",o.hint));
    const i=h("input","in");i.type=o.type||"text";i.value=value||"";if(o.max)i.maxLength=o.max;if(o.ph)i.placeholder=o.ph;
    const row=h("div","dlg-r"),no=h("button","btn g","Отмена"),ok=h("button","btn",o.ok||"Готово");
    no.onclick=()=>done(null);ok.onclick=()=>done(i.value);i.onkeydown=e=>{if(e.key==="Enter")done(i.value)};
    row.append(no,ok);b.append(i,row);setTimeout(()=>{i.focus();i.select&&i.select()},140);
  });
}

/* ===== галочки, рамки аватара, статусы ===== */
const OWNER_USERNAME="milky",OWNER_UID="";   /* владелец MAQW: может выдавать галочки */
let ownerUid=OWNER_UID,VER={},COO={};
const isOwner=()=>!!uid&&uid===ownerUid;
(function(){const d=E("rxdefs"),g=d&&d.querySelector("defs");if(g)g.insertAdjacentHTML("beforeend",
 '<linearGradient id="rg-vb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#67e8f9"/><stop offset=".5" stop-color="#8b5cf6"/><stop offset="1" stop-color="#e879f9"/></linearGradient>'+
 '<linearGradient id="rg-vo" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fef08a"/><stop offset=".5" stop-color="#fbbf24"/><stop offset="1" stop-color="#ea580c"/></linearGradient>'+
 '<linearGradient id="rg-vc" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f472b6"/><stop offset=".5" stop-color="#a855f7"/><stop offset="1" stop-color="#fb923c"/></linearGradient>')})();
const SEAL=g=>'<rect x="4.4" y="4.4" width="15.2" height="15.2" rx="4.4" fill="url(#'+g+')"/><rect x="4.4" y="4.4" width="15.2" height="15.2" rx="4.4" fill="url(#'+g+')" transform="rotate(45 12 12)"/>';
const VBSVG={
  v:'<svg viewBox="0 0 24 24" aria-hidden="true">'+SEAL("rg-vb")+'<path d="M8.3 12.4l2.5 2.5 5-5.4" fill="none" stroke="#fff" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  o:'<svg viewBox="0 0 24 24" aria-hidden="true">'+SEAL("rg-vo")+'<path d="M12 7.4l1.4 2.9 3.1.4-2.3 2.2.6 3.1-2.8-1.5-2.8 1.5.6-3.1-2.3-2.2 3.1-.4z" fill="#fff"/></svg>',
  c:'<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#fff" d="M3.200 17 2 6.500l5.600 4L12 3.500l4.400 7 5.600-4L20.800 17zM4 18.500h16v3H4z"/></svg>'};
const VKINDS={v:["Подтверждённая личность","аккаунт подтверждён командой MAQW"],o:["Официальный аккаунт","официальный аккаунт проекта или организации"],c:["Основатель MAQW","создатель мессенджера"]};
const verKind=id=>id&&id===ownerUid?"c":(id&&VER[id])||null;
function vbadge(id){
  const k=verKind(id);if(!k||!VKINDS[k])return null;
  const e=h("span","vb vb-"+k);e.innerHTML=VBSVG[k];e.title=VKINDS[k][0];
  e.onclick=ev=>{ev.stopPropagation();toast(VKINDS[k][0]+": "+VKINDS[k][1],3500)};
  return e;
}
const COOSVG='<svg viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="rg-coo" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5eead4"/><stop offset=".55" stop-color="#06b6d4"/><stop offset="1" stop-color="#2563eb"/></linearGradient></defs><rect x="2" y="2" width="20" height="20" rx="6.5" fill="url(#rg-coo)" stroke="#e2f8ff" stroke-width="1"/><path d="M13.6 4.800 7.300 13.300h4l-1 5.900 6.400-8.600h-4z" fill="#fff"/></svg>';
function cooBadge(id){
  if(!id||id===ownerUid||!COO[id])return null;
  const t="COO MAQW: заместитель основателя",e=h("span","vb vb-coo");e.innerHTML=COOSVG;e.title=t;
  e.onclick=ev=>{ev.stopPropagation();toast(t,3500)};return e;
}
async function giveCoo(tid,on){
  try{
    await updateDoc(doc(db,"users",uid),{["coo."+tid]:on?true:deleteField()});
    if(on)COO[tid]=true;else delete COO[tid];
    toast(on?"Статус COO выдан":"Статус COO снят");drawList();if(cur&&cur.data)head();renderProfile();return true;
  }catch(e){toast("Ошибка: "+(e.code||e.message));return false}
}
const FRAMES={
  neon:"Неон",
  aurora:"Аврора",
  flame:"Пламя",
  ice:"Лёд",
  rubin:"Рубин",
  mint:"Мята",
  ember:"Угли",
  cyber:"Киберпанк",
  rosegold:"Розовое золото"
};
const FRAMES_PLUS={
  gold:"Золото",
  sakura:"Сакура",
  cosmos:"Космос",
  rainbow:"Радуга",
  matrix:"Матрица",
  lavender:"Лаванда",
};
let BAN={};
const ROSE=(()=>{const p=(r,i)=>{const a=i*Math.PI/12;return(12+r*Math.cos(a)).toFixed(2)+" "+(12+r*Math.sin(a)).toFixed(2)};let d="M"+p(9.6,0);for(let i=1;i<=23;i+=2)d+="Q"+p(12.4,i)+" "+p(9.6,i+1);return'<svg viewBox="0 0 24 24"><path fill="#2aabee" d="'+d+'Z"/><path d="M7.4 12.3l3.1 3.1 6-6.3" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>'})();
function chTick(id){if(VER[id]!=="ch")return"";const e=h("span","chtick");e.innerHTML=ROSE;e.title="Подтверждённый канал";return e}
const REP="🚩 ЖАЛОБА";
function report(bad,info){
  menu(["Спам","Оскорбления","Запрещённый контент","Другое"].map(why=>({i:"ban",t:why,f:async()=>{
    const u=await getUser(bad,0).catch(()=>({}))||{};
    const text=(REP+": "+why+"\nОт: "+prof.name+" (@"+prof.username+")\nНарушитель: "+(u.name||"без имени")+(u.username?" (@"+u.username+")":"")+(info?"\n"+info:"")).slice(0,840)+"\nUID: "+bad;let admin="",sent=0;
    try{const r=await getDoc(doc(db,"usernames","admin"));if(r.exists())admin=r.data().uid}catch{}
    for(const to of new Set([admin,ownerUid].filter(x=>x&&x!==uid))){try{await post({cid:dmId(to),type:"dm",members:[uid,to]},{type:"text",text},"Жалоба");sent++}catch{}}
    toast(sent?"Жалоба отправлена":"Не удалось отправить жалобу")}})));
}
function ownerTools(b){
  const box=(title,ph,label,run)=>{const s=secBox(b,title),w=h("div","col"),q=h("input","in"),res=h("div","col"),go=mkBT("btn","search",label);q.placeholder=ph;q.autocapitalize="none";
    go.onclick=async()=>{const n=q.value.trim().replace(/^@/,"");if(!n)return;res.replaceChildren();try{await run(n,res)}catch(e){toast("Ошибка: "+(e.code||e.message))}};w.append(q,go,res);s.append(w)};
  const toggle=(res,label,on,offT,onT,f)=>{const bt=h("button","btn"+(on()?" g dng":""),label+": "+(on()?offT:onT));bt.type="button";bt.onclick=async()=>{await f(!on());bt.textContent=label+": "+(on()?offT:onT);bt.className="btn"+(on()?" g dng":"")};res.append(bt)};
  box("Галочка каналов","название или @username канала","Найти канал",async(n,res)=>{
    const found=new Map();chats.forEach(c=>{if(c.type==="channel"&&(c.title||"").toLowerCase().includes(n.toLowerCase()))found.set(c.id,c.title)});
    const r=await getDoc(doc(db,"handles",n.toLowerCase()));if(r.exists()){const d=r.data(),id=d.cid||d.chat||d.id;if(id){const c=await getDoc(doc(db,"chats",id));if(c.exists()&&c.data().type==="channel")found.set(id,c.data().title)}}
    if(!found.size)return toast("Канал не найден");
    found.forEach((title,id)=>toggle(res,title,()=>VER[id]==="ch","снять галочку","выдать галочку",v=>giveVer(id,v?"ch":null)));
  });
  box("Блокировка аккаунтов","@юзернейм","Найти",async(n,res)=>{
    const r=await getDoc(doc(db,"usernames",n.toLowerCase()));if(!r.exists())return toast("Такого юзернейма нет");const id=r.data().uid;if(id===uid)return toast("Это твой аккаунт");
    toggle(res,"@"+n,()=>!!BAN[id],"разбанить","забанить",async v=>{try{await updateDoc(doc(db,"users",uid),{["banned."+id]:v?true:deleteField()});if(v)BAN[id]=true;else delete BAN[id];rset(RR("banned/"+id),v||null).catch(()=>{})}catch(e){toast("Ошибка: "+(e.code||e.message))}});
  });
  const s=secBox(b,"Жалобы"),list=h("div","col"),lb=mkBT("btn g","search","Показать жалобы");s.append(lb,list);
  lb.onclick=()=>{list.replaceChildren(h("div","sub","Загрузка…"));
  Promise.all([...chats.values()].filter(c=>c.type==="dm").sort((x,y)=>ms(y.lastAt)-ms(x.lastAt)).slice(0,30).map(c=>getDocs(query(collection(db,"chats",c.id,"messages"),orderBy("createdAt","desc"),limit(20))).then(r=>r.docs.map(d=>d.data({serverTimestamps:"estimate"}))).catch(()=>[]))).then(a=>{
    const l=a.flat().filter(m=>m.from!==uid&&typeof m.text==="string"&&m.text.startsWith(REP));
    list.replaceChildren(...l.map(m=>{const d=h("div","rep"),id=(m.text.match(/\nUID: (\S+)$/)||[])[1];d.append(rich(m.text));
      if(id){const p=h("button","btn g","Профиль нарушителя");p.type="button";p.onclick=()=>openProfile(id);d.append(p)}return d}));if(!l.length)list.append(h("div","sub","Жалоб нет"))});};
}
function rxSettings(c){
  closeOv();const set=new Set(c.data.rx||QUICK),b=h("div","glass mdl col"),g=h("div","rxset");
  b.append(h("h3","","Реакции канала"),h("div","sub",plusOn(uid)?"Отметь, что можно ставить под постами":"Фирменные реакции сверх базовых доступны с MAQW+"),g);
  Object.keys(CRM).map(k=>REACTS.indexOf(CRM[k])).filter(i=>i>=0).forEach(i=>{const x=h("button",set.has(i)?"on":"");x.type="button";x.innerHTML=RXS[i];x.disabled=!QUICK.includes(i)&&!plusOn(uid);x.onclick=()=>{set.has(i)?set.delete(i):set.add(i);x.classList.toggle("on")};g.append(x)});
  const ok=h("button","btn","Сохранить");ok.type="button";ok.onclick=async()=>{try{await updateDoc(doc(db,"chats",c.cid),{rx:[...set]});c.data.rx=[...set];closeOv();toast("Сохранено")}catch(e){toast("Ошибка: "+(e.code||e.message))}};
  b.append(ok);ov(b);
}
function nmEl(u,tag,cls){
  const e=h(tag||"b",(cls?cls+" ":"")+"nm");e.append(h("span","nt",u.name||""));
  const bg=bdgGroup(u.id);if(bg)e.append(bg);
  return e;
}
async function uStyle(key,val){
  try{
    await updateDoc(doc(db,"users",uid),{[key]:val===null?deleteField():val});
    if(val===null)delete prof[key];else prof[key]=val;
    cache[uid]=prof;renderProfile();buildSettings();drawList();return true;
  }catch(e){toast("Ошибка: "+(e.code||e.message));return false}
}
function openStyle(){
  closeOv();
  const b=h("div","glass mdl col frm");b.append(h("h3","","Рамка аватара"));
  const on=plusOn(uid),show=h("div","frshow"),big=av(prof,68),tag=h("div","frtag"),cells=new Map();
  show.append(big,nmEl(prof,"h3"));const pl=plusLbl(uid);if(pl)show.append(pl);show.append(tag);b.append(show);
  /* меняются только классы и подпись: окно не пересоздаётся и не прыгает */
  const paint=id=>{
    big.classList.remove(...[...big.classList].filter(c=>c==="fr"||c.startsWith("fr-")));
    if(id)big.classList.add("fr","fr-"+id);
    show.style.setProperty("--glow",(id&&getComputedStyle(big).getPropertyValue("--frg").trim())||"rgba(139,92,246,.25)");
    tag.textContent=!id?"Без рамки":"Рамка: "+(FRAMES[id]||FRAMES_PLUS[id]||id)+(FRAMES_PLUS[id]?" • Эксклюзив MAQW+":"");
    cells.forEach((c,k)=>{c.classList.toggle("on",k===id);c.setAttribute("aria-pressed",k===id)});
  };
  let want=prof.frame||"",queue=Promise.resolve();
  const cell=(id,label,plus)=>{
    const c=h("button","frc");c.type="button";c.title=label;
    const w=h("div","fric");w.append(av({...prof,frame:id||undefined,u:undefined},42));
    if(plus&&!on){const l=h("span","frlk");l.innerHTML=SV("lock");w.append(l)}
    c.append(w,h("span","frnm",label));cells.set(id,c);
    c.onclick=()=>{
      if(plus&&!on)return plusModal("Эксклюзивные рамки");
      want=id;paint(id);
      /* сохраняем по очереди, чтобы быстрые нажатия не перепутались */
      queue=queue.then(async()=>{if(id!==want)return;if(!await uStyle("frame",id||null)&&id===want){want=prof.frame||"";paint(want)}});
    };
    return c;
  };
  const g=h("div","frgrid");g.append(cell("","Без рамки",false));
  Object.keys(FRAMES).forEach(k=>g.append(cell(k,FRAMES[k],false)));
  const g2=h("div","frgrid");Object.keys(FRAMES_PLUS).forEach(k=>g2.append(cell(k,FRAMES_PLUS[k],true)));
  const ok=h("button","frok","Готово");ok.type="button";ok.onclick=closeOv;
  const sc=h("div","frsc");sc.append(g,h("div","frsec","✦ Эксклюзив MAQW+"),g2);b.append(sc,ok);
  ov(b,"frmo");paint(want);
}

/* ===== владелец: выдача галочек ===== */
function applyOwner(s){VER=(s.exists()&&s.data().verified)||{};COO=(s.exists()&&s.data().coo)||{};PLUS=(s.exists()&&s.data().plus)||{};BAN=(s.exists()&&s.data().banned)||{};if(BAN[uid]&&!E("banned")){const o=h("div","","Аккаунт заблокирован администрацией MAQW");o.id="banned";document.body.append(o)}else if(!BAN[uid])E("banned")?.remove();try{localStorage.setItem("maqw_plus_last",plusOn(uid)?"1":"0")}catch{}applyS();drawList();if(cur&&cur.data)head();renderProfile();if(isOwner())buildSettings()}
async function refreshOwner(){
  if(!uid||!ownerUid||isOwner()||Date.now()-owT<900000)return;owT=Date.now();
  try{applyOwner(await getDoc(doc(db,"users",ownerUid)))}catch{}
}
setInterval(()=>{if(!document.hidden)refreshOwner()},60000);
document.addEventListener("visibilitychange",()=>{if(!document.hidden)refreshOwner()});
async function loadOwner(){
  try{
    if(!ownerUid){const r=await getDoc(doc(db,"usernames",OWNER_USERNAME));if(r.exists())ownerUid=r.data().uid||""}
    if(!ownerUid)return;
    if(isOwner())buildSettings();
    unOwner&&unOwner();unOwner=null;
    if(isOwner())unOwner=onSnapshot(doc(db,"users",ownerUid),applyOwner,()=>{});
    else await refreshOwner();
  }catch{}
}
async function giveVer(tid,k){
  try{
    await updateDoc(doc(db,"users",uid),{["verified."+tid]:k===null?deleteField():k});
    if(k===null)delete VER[tid];else VER[tid]=k;
    toast(k?"Галочка выдана":"Галочка снята");drawList();if(cur&&cur.data)head();return true;
  }catch(e){toast("Ошибка: "+(e.code||e.message));return false}
}
function verMenu(id){
  menu([{i:"check",t:"Подтверждённая личность",f:()=>giveVer(id,"v").then(()=>openProfile(id))},
        {i:"check",t:"Официальный аккаунт",f:()=>giveVer(id,"o").then(()=>openProfile(id))},
        VER[id]&&{i:"close",t:"Снять галочку",d:1,f:()=>giveVer(id,null).then(()=>openProfile(id))}].filter(Boolean));
}
async function fetchChannels(){
  try{const r=await getDocs(query(collection(db,"chats"),where("type","==","channel"),limit(200)));
    return{list:r.docs.map(d=>({id:d.id,...d.data({serverTimestamps:"estimate"})})),full:true}}
  catch(e){
    /* правила не дают читать все каналы: показываем публичные и свои */
    const found=new Map();chats.forEach(c=>{if(c.type==="channel")found.set(c.id,c)});
    const r=await getDocs(query(collection(db,"handles"),where("kind","==","channel"),limit(200)));
    await Promise.all(r.docs.map(async d=>{const id=d.data().cid;if(!id||found.has(id))return;try{const x=await getDoc(CH(id));if(x.exists())found.set(id,{id,...x.data()})}catch{}}));
    return{list:[...found.values()],full:false}
  }
}
function ownerChannels(box){
  const s=secBox(box,"Каналы мессенджера"),w=h("div","col"),q=h("input","in"),info=h("div","sub"),lst=h("div"),re=mkBT("btn g","rotate","Обновить список"),more=h("button","btn g","Показать ещё");
  q.placeholder="Поиск по названию или @username";q.autocapitalize="none";q.autocomplete="off";more.type="button";
  w.append(q,info,lst,more,re);s.append(w);
  let all=[],full=true,lim=50;
  const draw=()=>{
    const t=q.value.trim().replace(/^@/,"").toLowerCase(),l=all.filter(c=>!t||(c.title||"").toLowerCase().includes(t)||(c.handle||"").includes(t));
    info.textContent=(t?"Найдено: ":"Всего каналов: ")+l.length+(full?"":" (только публичные и твои: правила Firestore не разрешают читать все)");
    lst.replaceChildren();more.style.display=l.length>lim?"":"none";
    if(!l.length)lst.append(h("div","sub hint",all.length?"Ничего не найдено":"Каналов пока нет"));
    l.slice(0,lim).forEach(c=>{
      const row=h("div","och"),hd=h("div","och-h"),m=h("div","grow"),nm=h("b"),acts=h("div","och-a"),ver=VER[c.id]==="ch",n=(c.members||[]).length;
      nm.append(h("span","nt",c.title||"Без названия"),chTick(c.id));
      const d=ms(c.createdAt);
      m.append(nm,h("div","sub",(c.handle?"@"+c.handle:"приватный")+" · подписчиков: "+n),h("div","sub",(d?"Создан "+new Date(d).toLocaleDateString("ru-RU"):"Дата создания неизвестна")+" · "+(ver?"с синей галочкой":"без галочки")));
      hd.append(av({name:c.title,avatar:c.avatar,icon:c.avatar?"":"megaphone"},48),m);
      const act=(label,cls,f)=>{const x=h("button","btn "+cls,label);x.type="button";x.onclick=async()=>{x.disabled=true;try{await f()}finally{x.disabled=false}};acts.append(x)};
      act("Перейти","g",async()=>{closePage();await joinOrOpen(c.id,c.handle?{cid:c.id,h:c.handle,kind:"channel",name:c.title}:null)});
      act(ver?"Снять галочку":"Выдать галочку","g",async()=>{if(await giveVer(c.id,ver?null:"ch"))draw()});
      act("Удалить","g dng",async()=>{
        if(!await uiConfirm("Удалить канал «"+(c.title||"")+"» безвозвратно для всех?",{danger:1,ok:"Удалить"}))return;
        try{
          await deleteDoc(CH(c.id));
          if(c.handle)await deleteDoc(doc(db,"handles",c.handle)).catch(()=>toast("Канал удалён, но ссылка @"+c.handle+" не освободилась"));
          if(VER[c.id])await giveVer(c.id,null);
          chats.delete(c.id);listData=listData.filter(x=>x.c.id!==c.id);drawList();all=all.filter(x=>x.id!==c.id);draw();toast("Канал удалён");
        }catch(e){toast("Не удалось удалить: "+(e.code||e.message),4000)}
      });
      row.append(hd,acts);lst.append(row);
    });
  };
  const load=async()=>{
    info.textContent="Загрузка…";lst.replaceChildren();more.style.display="none";
    try{const r=await fetchChannels();full=r.full;all=r.list.filter(c=>!c.story).sort((a,b)=>ms(b.createdAt)-ms(a.createdAt));draw()}
    catch(e){info.textContent="Не удалось загрузить каналы: "+(e.code||e.message)}
  };
  q.oninput=()=>{lim=50;draw()};more.onclick=()=>{lim+=50;draw()};re.onclick=load;load();
}
function pgOwner(){page("Панель владельца",root=>{
  if(!isOwner())return;
  const seg=h("div","seg"),b=h("div","col"),chp=h("div","col");chp.style.display="none";let loaded=false;
  [["Обзор",b],["Каналы мессенджера",chp]].forEach(([t,pane],n)=>{const x=h("button",n?"":"on",t);x.type="button";x.onclick=()=>{[...seg.children].forEach(y=>y.classList.toggle("on",y===x));b.style.display=pane===b?"":"none";chp.style.display=pane===chp?"":"none";if(pane===chp&&!loaded){loaded=true;ownerChannels(chp)}};seg.append(x)});
  root.append(seg,b,chp);
  statsBlock(b);ownerTools(b);
  b.append(h("p","sub hint","Галочки хранятся в твоём аккаунте, поэтому подделать их никто не сможет. Найди человека по @юзернейму и выдай нужную."));
  const s1=secBox(b,"Выдать галочку"),w1=h("div","col");
  const q=h("input","in");q.placeholder="@юзернейм человека";q.autocapitalize="none";q.autocomplete="off";
  const res=h("div","col"),go=mkBT("btn","search","Найти");
  const show=u=>{
    res.replaceChildren();res.append(urow(u,"@"+u.username+(verKind(u.id)?" · "+VKINDS[verKind(u.id)][0]:"")));
    [["v","Подтверждённая личность"],["o","Официальный аккаунт"]].forEach(([k,t])=>{const bt=mkBT("btn"+(VER[u.id]===k?"":" g"),"check",t);bt.onclick=async()=>{if(await giveVer(u.id,k)){show(u);drawLst()}};res.append(bt)});
    if(u.id!==ownerUid){const on=!!COO[u.id],bt=mkBT("btn"+(on?" g dng":""),"bolt",on?"Снять статус COO":"Выдать статус COO");bt.onclick=async()=>{bt.disabled=true;await giveCoo(u.id,!on);show(u)};res.append(bt)}
    if(VER[u.id]){const bt=mkBT("btn g dng","close","Снять галочку");bt.onclick=async()=>{if(await giveVer(u.id,null)){show(u);drawLst()}};res.append(bt)}
  };
  go.onclick=async()=>{
    const n=q.value.trim().replace(/^@/,"").toLowerCase();if(!n)return;
    try{const r=await getDoc(doc(db,"usernames",n));if(!r.exists())return toast("Такого юзернейма нет");show(await getUser(r.data().uid,0))}
    catch(e){toast("Ошибка: "+(e.code||e.message))}
  };
  w1.append(q,go,res);s1.append(w1);
  const s2=secBox(b,"Выданные галочки"),lst=h("div","col");s2.append(lst);
  const drawLst=async()=>{
    lst.replaceChildren();const ids=Object.keys(VER).filter(i=>VER[i]!=="ch");
    if(!ids.length){lst.append(h("div","sub","Пока никому не выдано"));return}
    const us=await Promise.all(ids.map(i=>getUser(i,60000)));
    us.forEach(u=>{const r=urow(u,VKINDS[VER[u.id]||"v"][0]);r.onclick=()=>show(u);lst.append(r)});
  };drawLst();
  const s4=secBox(b,"Подписка MAQW+"),w4=h("div","col");
  const q2=h("input","in");q2.placeholder="@юзернейм человека";q2.autocapitalize="none";q2.autocomplete="off";
  const res2=h("div","col"),go2=mkBT("btn","search","Найти");
  const showP=u=>{
    res2.replaceChildren();res2.append(urow(u,"@"+u.username+(plusOn(u.id)?" · MAQW+ "+plusUntil(u.id):" · без подписки")));
    [[30,"1 месяц"],[90,"3 месяца"],[365,"1 год"],[0,"Навсегда"]].forEach(([d,t])=>{const bt=mkBT("btn g","sparkle","Выдать: "+t);bt.onclick=async()=>{if(await givePlus(u.id,d)){showP(u);drawPl()}};res2.append(bt)});
    if(PLUS[u.id]!==undefined){const bt=mkBT("btn g dng","close","Снять MAQW+");bt.onclick=async()=>{if(await givePlus(u.id,null)){showP(u);drawPl()}};res2.append(bt)}
  };
  go2.onclick=async()=>{const n=q2.value.trim().replace(/^@/,"").toLowerCase();if(!n)return;try{const r=await getDoc(doc(db,"usernames",n));if(!r.exists())return toast("Такого юзернейма нет");showP(await getUser(r.data().uid,0))}catch(e){toast("Ошибка: "+(e.code||e.message))}};
  w4.append(q2,go2,res2);s4.append(w4);
  const s5=secBox(b,"Активные MAQW+"),lst2=h("div","col");s5.append(lst2);
  const drawPl=async()=>{lst2.replaceChildren();const ids=Object.keys(PLUS).filter(i=>plusOn(i));if(!ids.length){lst2.append(h("div","sub","Пока никому не выдано"));return}const us=await Promise.all(ids.map(i=>getUser(i,60000)));us.forEach(u=>{const r=urow(u,"MAQW+ "+plusUntil(u.id));r.onclick=()=>showP(u);lst2.append(r)})};drawPl();
  const s3=secBox(b,"Служебное"),w3=h("div","col");
  w3.append(h("div","sub","Твой ID: "+uid));const cp=mkBT("btn g","copy","Скопировать ID");cp.onclick=()=>{copyTxt(uid);toast("ID скопирован")};w3.append(cp);
  s3.append(w3);
})}

/* ===== профиль: карточка ===== */
function pcard(u){
  const c=h("div","pc pcx glass"),b=h("div","banner"),bi=h("div","bimg");
  if(u.banner)bi.style.backgroundImage="url("+u.banner+")";b.append(bi);
  c.append(b,av(u,92,1),nmEl(u,"h3"),...(plusLbl(u.id)?[plusLbl(u.id)]:[]),h("div","sub","@"+u.username));
  c.append(h("div","sub "+(online(u)?"on":""),u.id===uid?"это ты":seen(u)));
  if(u.bio&&okPriv(u,"pvBio"))c.append(h("p","",u.bio));
  const ch=h("div","pchips");
  if(u.bday&&showBday(u)){const d=new Date(u.bday.length===10?u.bday+"T12:00:00":u.bday);if(!isNaN(d)){const age=Math.floor((Date.now()-d)/31557600000);ch.append(mkL("cake",d.toLocaleDateString("ru-RU",{day:"numeric",month:"long",year:"numeric"})+(age>=0&&age<130?" · "+plAge(age):""),"pchip"))}}
  if(u.city)ch.append(mkL("geo",u.city,"pchip"));
  if(u.createdAt)ch.append(mkL("clock","В MAQW с "+(d0=>d0.toLocaleDateString("ru-RU",{day:"numeric",month:"long"}).replace(/^\d+\s*/,"")+" "+d0.getFullYear())(new Date(ms(u.createdAt))),"pchip"));
  if(ch.childNodes.length)c.append(ch);
  return c;
}

/* ===== группы и каналы: защита, ограничения, расписание ===== */
function grpGuard(cc,T,m){
  const dn=cc.deny||{},k=m.type;
  if(((k==="image"&&!m.gif)||k==="video"||k==="audio"||k==="file"||k==="voice"||k==="geo")&&dn.media)throw new Error("Админы запретили отправлять медиа и файлы");
  if((k==="sticker"||k==="stickerpack"||(k==="image"&&m.gif))&&dn.stk)throw new Error("Админы запретили стикеры и GIF");
  if(k==="poll"&&dn.poll)throw new Error("Админы запретили опросы");
  const sl=+cc.slow||0;
  if(sl){const last=(Lx.sl||(Lx.sl={}))[T.cid]||0,left=Math.ceil((last+sl*1000-Date.now())/1000);if(left>0)throw new Error("Медленный режим: подожди ещё "+left+" с");Lx.sl[T.cid]=Date.now()}
}
async function bumpChat(T,prev){
  const others=T.members.filter(x=>x!==uid),un={};if(others.length<=200)others.forEach(x=>un[x]=increment(1));
  try{await setDoc(CH(T.cid),{last:prev,lastAt:serverTimestamp(),lastFrom:uid,unread:un},{merge:true})}catch{}
}
function schedDialog(cb,init){
  closeOv();
  const b=h("div","glass mdl col dlg"),pad=n=>String(n).padStart(2,"0");
  const fmt=x=>x.getFullYear()+"-"+pad(x.getMonth()+1)+"-"+pad(x.getDate())+"T"+pad(x.getHours())+":"+pad(x.getMinutes());
  const ic=h("div","dlg-ic");ic.innerHTML=SV("clock");
  b.append(ic,h("h3","","Запланировать"),h("div","sub dlg-t","Когда отправить?"));
  const d0=new Date(init||Date.now()+3600e3);d0.setSeconds(0,0);
  const i=h("input","in");i.type="datetime-local";i.value=fmt(d0);i.min=fmt(new Date(Date.now()+60000));
  const qk=h("div","dlg-r");
  const at=(dh,hh)=>()=>{const d=new Date();d.setDate(d.getDate()+dh);if(hh!=null)d.setHours(hh,0,0,0);else d.setTime(Date.now()+3600e3);i.value=fmt(d)};
  [["Через час",at(0,null)],["Сегодня 20:00",at(0,20)],["Завтра 9:00",at(1,9)]].forEach(([t,f])=>{const x=h("button","btn g",t);x.type="button";x.onclick=f;x.style.cssText="padding:9px 4px;font-size:.82em";qk.append(x)});
  qk.style.gridTemplateColumns="repeat(3,1fr)";
  const row=h("div","dlg-r"),no=h("button","btn g","Отмена"),ok=h("button","btn","Запланировать");
  no.onclick=closeOv;
  ok.onclick=()=>{const t=new Date(i.value).getTime();if(!(t>Date.now()+30000))return toast("Выбери время в будущем, минимум через минуту");closeOv();cb(t)};
  row.append(no,ok);b.append(i,qk,row);ov(b);
}
async function schedSend(c,text,at){
  try{
    mt.value="";grow();toggleSend();saveDraft();
    const T=tgt(c),prev=text.slice(0,80);
    await post(T,{type:"text",text},prev,at);
    const d=at-Date.now();if(d<2147000000)setTimeout(()=>bumpChat(T,prev),d+600);
    toast("Запланировано на "+new Date(at).toLocaleString("ru-RU",{day:"numeric",month:"long",hour:"2-digit",minute:"2-digit"}),4000);
  }catch(e){mt.value=text;grow();toggleSend();toast("Не удалось запланировать: "+(e.code||e.message))}
}
function openSched(){const c=cur,text=mt.value.trim();if(!c||!text)return;menu([{i:"timer",t:"Отправить позже",f:()=>schedDialog(at=>schedSend(c,text,at))},{i:"sparkle",t:"Отправить с эффектом",f:fxMenu}])}
async function schedNow(id,m){
  const c=cur;if(!c)return;
  try{await updateDoc(doc(db,"chats",c.cid,"messages",id),{createdAt:serverTimestamp(),sched:deleteField()});bumpChat(tgt(c),previewOf(m).slice(0,80));toast("Отправлено")}
  catch(e){toast("Ошибка: "+(e.code||e.message))}
}
function schedMove(id,m){
  const c=cur;if(!c)return;
  schedDialog(async at=>{try{await updateDoc(doc(db,"chats",c.cid,"messages",id),{createdAt:new Date(at)});toast("Время изменено")}catch(e){toast("Ошибка: "+(e.code||e.message))}},ms(m.createdAt));
}
(function(){
  const b=E("snd");let tm=null,fired=false;
  const ok=()=>{const c=cur,D=c&&c.data;return !!c&&(c.type==="channel"||c.type==="group")&&isAdm(D||{})&&can(D||{},"post")&&!!mt.value.trim()&&!att.length&&!c.edit};
  b.addEventListener("pointerdown",()=>{fired=false;clearTimeout(tm);if(!ok())return;tm=setTimeout(()=>{fired=true;openSched()},550)});
  const up=()=>clearTimeout(tm);b.addEventListener("pointerup",up);b.addEventListener("pointercancel",up);b.addEventListener("pointerleave",up);
  const oc=b.onclick;b.onclick=e=>{if(fired){fired=false;return}oc&&oc(e)};
  b.addEventListener("contextmenu",e=>{if(ok()){e.preventDefault();fired=true;openSched()}});
})();

/* ===== информация о группе или канале ===== */
async function openInfo(){
  const c=cur;if(!c||!c.data)return;const d=c.data,own=isOwn(d),adm=isAdm(d),isCh=c.type==="channel";closeOv();
  const b=h("div","glass mdl col"),top=h("div");top.style.textAlign="center";
  const a=av({name:d.title,avatar:d.avatar,icon:d.avatar?"":(isCh?"megaphone":"users")},84);a.style.margin="0 auto 8px";top.append(a,h("h3","",d.title));top.lastChild.append(chTick(c.cid));
  if(d.handle)top.append(h("div","sub","@"+d.handle+" · публичный"));
  if(d.desc)top.append(h("p","",d.desc));
  top.append(h("div","sub",(isCh?"Подписчиков: ":"Участников: ")+d.members.length));b.append(top);{const g=mkBT("btn g","image","Медиа, файлы и ссылки");g.onclick=()=>{closeOv();pgGallery()};b.append(g)}if(isCh&&d.owner===uid){const r=mkBT("btn g","smile","Реакции");r.onclick=()=>rxSettings(c);b.append(r)}
  if(d.handle){const lk=mkBT("btn g","link","Поделиться ссылкой");lk.onclick=()=>share(location.origin+location.pathname+"#g="+d.handle,"«"+d.title+"» в MAQW");b.append(lk)}
  if(can(d,"info")){
    const x=mkBT("btn g","image","Сменить аватар");x.onclick=()=>pickImg(f=>cropImage(f,"avatar",async data=>{try{await updateDoc(CH(c.cid),{avatar:data});closeOv();toast("Готово");return true}catch(e){toast("Ошибка: "+(e.code||e.message));return false}},c.type==="channel"?"Фото канала":"Фото группы"));
    const y=mkBT("btn g","edit","Изменить название");y.onclick=async()=>{closeOv();const t=await uiPrompt("Название",d.title,{max:60,ok:"Сохранить"});if(t&&t.trim()&&t.trim()!==d.title)updateDoc(CH(c.cid),{title:t.trim().slice(0,60)}).catch(e=>toast("Ошибка: "+e.code))};
    const y2=mkBT("btn g","edit","Изменить описание");y2.onclick=async()=>{closeOv();const t=await uiPrompt("Описание",d.desc||"",{max:200,ok:"Сохранить"});if(t!=null)updateDoc(CH(c.cid),{desc:t.trim().slice(0,200)}).catch(e=>toast("Ошибка: "+e.code))};
    b.append(x,y,y2);
  }
  if(can(d,"invite")||(c.type==="group"&&!d.lock)){const z=mkBT("btn g","plus","Добавить участников");z.onclick=addMembers;b.append(z)}
  if(can(d,"info")){
    b.append(h("div","sub lbl","Настройки"));
    const up=o=>updateDoc(CH(c.cid),o);
    const tg=(label,desc,get,set)=>{
      const r=h("label","srow"),t=h("div","grow");t.append(h("b","",label));if(desc)t.append(h("div","sub wrap",desc));t.firstChild.style.whiteSpace="normal";
      const i=h("input");i.type="checkbox";i.checked=get();
      i.onchange=()=>set(i.checked).catch(e=>{i.checked=!i.checked;toast("Ошибка: "+(e.code||e.message))});
      const k=h("span","sw");k.append(i,h("i"));r.append(t,k);b.append(r)};
    tg(isCh?"Скрыть подписчиков":"Скрыть участников","Обычные "+(isCh?"подписчики":"участники")+" увидят только число и администраторов.",()=>!!d.hideMem,v=>up({hideMem:v}));
    tg("Защита от копирования и пересылки","Сообщения нельзя копировать, пересылать и сохранять. Администраторов это не касается.",()=>!!d.noFwd,v=>up({noFwd:v}));
    tg("Разрешить реакции",null,()=>!d.noReact,v=>up({noReact:!v}));
    if(isCh){tg("Подписывать посты автором","В постах будет имя того, кто их опубликовал, а не название канала.",()=>!!d.sign,v=>up({sign:v}));tg("Комментарии к постам","Подписчики смогут писать комментарии под постами.",()=>d.cm!==false,v=>up({cm:v}));const sb=mkBT("btn g","lines","Статистика канала");sb.onclick=chStats;b.append(sb)}
    else{
      tg("Только админы пишут","Остальные участники смогут только читать.",()=>!!d.lock,v=>up({lock:v}));
      const r=h("div","srow col2");r.append(h("b","","Медленный режим"),h("div","sub wrap","Как часто участник может отправлять сообщения."));
      const g=h("div","seg");
      [[0,"Выкл"],[10,"10 с"],[30,"30 с"],[60,"1 мин"],[300,"5 мин"],[900,"15 мин"]].forEach(([v,t])=>{const bt=h("button",(+d.slow||0)===v?"on":"",t);bt.type="button";bt.onclick=()=>up({slow:v}).then(()=>g.querySelectorAll("button").forEach(x=>x.classList.toggle("on",x===bt))).catch(e=>toast("Ошибка: "+(e.code||e.message)));g.append(bt)});
      r.append(g);b.append(r);
      b.append(h("div","sub lbl","Что разрешено участникам"));
      [["media","Медиа, файлы, голосовые"],["stk","Стикеры и GIF"],["poll","Опросы"]].forEach(([k,t])=>tg(t,null,()=>!(d.deny&&d.deny[k]),v=>up({["deny."+k]:!v})));
    }
  }
  const hide=!!d.hideMem&&!adm;
  b.append(h("div","sub lbl",hide?"Администраторы":"Участники"));
  let ids=[...new Set([d.owner,...(d.admins||[]),...d.members])].filter(i=>d.members.includes(i));
  if(hide)ids=ids.filter(i=>isAdm(d,i));
  const us=await Promise.all(ids.slice(0,60).map(i=>getUser(i,60000)));
  us.forEach(u=>{const role=roleOf(d,u.id),r=urow(u,role?role+" · "+seen(u):seen(u));r.style.marginBottom="6px";r.onclick=()=>memberMenu(c,d,u);b.append(r)});
  if(hide)b.append(h("div","sub hint","Администраторы скрыли список "+(isCh?"подписчиков":"участников")));
  if(can(d,"ban")&&(d.banned||[]).length){
    b.append(h("div","sub lbl","Закрыт вход"));
    const bu=await Promise.all(d.banned.slice(0,30).map(i=>getUser(i,60000)));
    bu.forEach(u=>{const r=urow(u,"@"+u.username),bt=h("button","btn g","Вернуть");bt.style.cssText="width:auto;padding:8px 14px;flex:none";bt.onclick=e=>{e.stopPropagation();unban(c,u.id)};r.append(bt);r.style.marginBottom="6px";b.append(r)});
  }
  ov(b);
}

/* ===== удалённые сообщения и список чатов ===== */
async function fixLast(c,ids,was){
  if(!(was===undefined?ids.has(c.lastId):was))return;
  const rest=c.docs.filter(d=>{if(ids.has(d.id))return false;const m=d.data({serverTimestamps:"estimate"});return !(m.sched&&ms(m.createdAt)>Date.now())});
  const pv=rest.length?rest[rest.length-1]:null;let upd;
  if(pv){const m=pv.data({serverTimestamps:"estimate"});upd={last:previewOf(m).slice(0,80),lastAt:pv.data().createdAt||serverTimestamp(),lastFrom:m.from}}
  else upd={last:"",lastFrom:""};
  try{await updateDoc(CH(c.cid),upd)}catch{}
}
function hideForMe(c,id){
  const a=Lx.hm[c.cid]||[];Lx.hm[c.cid]=[...a,id].slice(-500);
  if(id===c.lastId){
    const rest=c.docs.filter(d=>d.id!==id),pv=rest.length?rest[rest.length-1].data({serverTimestamps:"estimate"}):null;
    (Lx.lp||(Lx.lp={}))[c.cid]={base:(c.data&&c.data.last)||"",text:pv?previewOf(pv).slice(0,80):""};
  }
  saveL();const el=c.els.get(id);el&&el.remove();c.els.delete(id);c.tk&&c.tk.delete&&c.tk.delete(id);drawList();
}
const lastTxt=c=>{const o=(Lx.lp||{})[c.id];return o&&o.base===c.last?o.text:c.last};

/* ===== анимированные стикеры MAQW ===== */
const ANI={heart:["pulse"],love:["pulse"],like:["bounce"],laugh:["bounce"],party:["wiggle"],fire:["flicker"],wow:["pop"],sad:["sway"],cool:["bounce"],think:["sway"],eyes:["look"],ghost:["float"],angry:["shake"],bolt:["flash","pulse"],star:["spin","pulse"],diamond:["pulse"],crown:["bounce"],dislike:["sway"]};
const ANIMS={
  pulse:'<animateTransform attributeName="transform" type="scale" values="1;1.14;1;1.08;1" dur="1.4s" repeatCount="indefinite"/>',
  bounce:'<animateTransform attributeName="transform" type="translate" values="0 0;0 -2.8;0 0;0 -1.3;0 0" dur="1.1s" repeatCount="indefinite"/>',
  wiggle:'<animateTransform attributeName="transform" type="rotate" values="0;-10;0;10;0" dur="1.2s" repeatCount="indefinite"/>',
  flicker:'<animateTransform attributeName="transform" type="scale" values="1 1;.94 1.08;1.04 .96;.97 1.05;1 1" dur=".9s" repeatCount="indefinite"/>',
  pop:'<animateTransform attributeName="transform" type="scale" values="1;1.2;.95;1.1;1" dur="1.3s" repeatCount="indefinite"/>',
  sway:'<animateTransform attributeName="transform" type="rotate" values="0;-6;0;6;0" dur="2s" repeatCount="indefinite"/>',
  look:'<animateTransform attributeName="transform" type="translate" values="0 0;-2.4 0;2.4 0;0 -1.6;0 0" dur="2.4s" repeatCount="indefinite"/>',
  float:'<animateTransform attributeName="transform" type="translate" values="0 0;0 -3.4;0 0" dur="2.4s" repeatCount="indefinite"/>',
  shake:'<animateTransform attributeName="transform" type="translate" values="0 0;-1.5 0;1.5 0;-1.5 0;0 0" dur=".5s" repeatCount="indefinite"/>',
  flash:'<animate attributeName="opacity" values="1;.5;1;.8;1" dur="1s" repeatCount="indefinite"/>',
  spin:'<animateTransform attributeName="transform" type="rotate" values="0;360" dur="7s" repeatCount="indefinite"/>'};
function aniWrap(k,inner){
  let g='<g transform="translate(-16 -16)">'+inner+'</g>';
  (ANI[k]||[]).forEach(a=>{g='<g>'+ANIMS[a]+g+'</g>'});
  return '<g transform="translate(16 16)">'+g+'</g>';
}
function svgUri(k){const gd=document.getElementById("rxdefs").innerHTML;return"data:image/svg+xml;charset=utf-8,"+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="-3 -3 38 38">'+gd+aniWrap(k,RXI[k])+'</svg>')}

/* ===== стикеры: картинка или зацикленное видео ===== */
function stkEl(s,cls){
  if(s.video){
    const v=document.createElement("video");v.src=s.data;v.muted=true;v.defaultMuted=true;v.loop=true;v.autoplay=true;v.playsInline=true;v.setAttribute("playsinline","");v.setAttribute("muted","");v.disablePictureInPicture=true;
    v.className=(cls?cls+" ":"")+"stkv"+(s.shp?" shp-"+s.shp:"");v.play&&v.play().catch(()=>{});return v;
  }
  const i=document.createElement("img");i.src=s.data;i.alt="";if(cls)i.className=cls;i.draggable=false;return i;
}
function pickVideo(cb){
  const f=document.createElement("input");f.type="file";f.accept="video/*";
  f.onchange=()=>{const x=f.files[0];if(x)cb(x)};f.click();
}
function addStickerMenu(pid){
  menu([{i:"image",t:"Из фото",f:()=>pickImg(f=>stickerEditor(f,pid))},
        {i:"play",t:"Из видео (анимированный)",f:()=>pickVideo(f=>videoStickerEditor(f,pid))}]);
}
function fixDur(v){
  return new Promise(res=>{
    if(isFinite(v.duration)&&v.duration>0)return res();
    let done=false;const fin=()=>{if(done)return;done=true;v.removeEventListener("timeupdate",f);try{v.currentTime=0}catch{}res()};
    const f=()=>{if(isFinite(v.duration)&&v.duration>0)fin()};
    v.addEventListener("timeupdate",f);try{v.currentTime=1e101}catch{}setTimeout(fin,2000);
  });
}
/* ===== самоуничтожающиеся сообщения ===== */
const fmtTtl=s=>s<60?s+" с":s<3600?Math.round(s/60)+" мин":s<86400?Math.round(s/3600)+" ч":Math.round(s/86400)+" дн";
const fmtLeft=ms=>{const s=Math.ceil(ms/1000);if(s>=3600)return Math.floor(s/3600)+" ч "+Math.floor(s%3600/60)+" м";if(s>=60)return Math.floor(s/60)+":"+String(s%60).padStart(2,"0");return s+" с"};
const viewTs=(m,id)=>{
  const a=m.reactions&&m.reactions.t,arr=Array.isArray(a)?a.filter(x=>typeof x==="number"):[],lv=(Lx.ttlv||{})[id];
  if(lv&&m.from!==uid)arr.push(lv);return arr.length?Math.min(...arr):0;
};
function ttlView(c,id){
  if(!c||(Lx.ttlv||{})[id]||document.visibilityState!=="visible")return;
  const t=Date.now();(Lx.ttlv||(Lx.ttlv={}))[id]=t;trimObj(Lx.ttlv,300);saveL();
  updateDoc(doc(db,"chats",c.cid,"messages",id),{"reactions.t":arrayUnion(t)}).catch(()=>{});
  if(cur===c&&c.raw){const d=c.raw.find(x=>x.id===id);if(d)drawMsgs({docs:c.raw,size:c.raw.length,metadata:{},docChanges:()=>[{type:"modified",doc:d}]})}
}
function trimObj(o,n){const k=Object.keys(o);if(k.length>n)k.slice(0,k.length-n).forEach(x=>delete o[x])}
function ttlSweep(){const c=cur;if(c&&c.raw)drawMsgs({docs:c.raw,size:c.raw.length,metadata:{},docChanges:()=>[]})}
function ttlClean(c,d,m){
  if(m.from!==uid)return;c.cl=c.cl||new Set();if(c.cl.has(d.id))return;c.cl.add(d.id);
  const wasLast=!!(c.raw&&c.raw.length&&c.raw[c.raw.length-1].id===d.id);
  deleteDoc(doc(db,"chats",c.cid,"messages",d.id)).then(()=>{
    if(m.file&&m.file.n){const b=writeBatch(db);for(let i=0;i<m.file.n;i++)b.delete(doc(db,"chats",c.cid,"blobs",m.file.id+"_"+i));b.commit().catch(()=>{})}
    return fixLast(c,new Set([d.id]),wasLast);
  }).catch(()=>{});
}
function ttlLabel(m,id){
  const e=h("span","ttlt"),v=viewTs(m,id),t=h("span","");e.innerHTML=SV("timer");e.append(t);
  if(v){e.dataset.exp=v+m.ttl*1000;t.textContent=fmtLeft(v+m.ttl*1000-Date.now())}
  else t.textContent=m.from===uid?"после просмотра · "+fmtTtl(m.ttl):fmtTtl(m.ttl);
  return e;
}
function ttlCover(c,id,m){
  const b=h("button","ttlc"),nm={image:"Фото",video:"Видео",voice:"Голосовое сообщение",audio:"Аудио",file:"Файл",geo:"Геопозиция"}[m.type]||"Сообщение";
  b.type="button";b.append(mkI("timer","ttli"));
  const t=h("div","");t.append(h("b","",nm),h("div","sub","Нажми, чтобы открыть. Исчезнет через "+fmtTtl(m.ttl)));b.append(t);
  b.onclick=e=>{e.stopPropagation();ttlView(c,id)};return b;
}
setInterval(()=>{const now=Date.now();let sweep=false;document.querySelectorAll(".ttlt[data-exp]").forEach(e=>{const x=+e.dataset.exp-now;if(x<=0)sweep=true;else e.lastChild.textContent=fmtLeft(x)});if(sweep)ttlSweep()},1000);
function ttlMenu(){
  menu([[0,"Выключить"],[5,"5 секунд"],[30,"30 секунд"],[60,"1 минута"],[3600,"1 час"],[86400,"1 день"],[604800,"1 неделя"]].map(([s,t])=>({i:s?"timer":"close",t,f:()=>setTtl(s)})));
}
function setTtl(s){const c=cur;if(!c)return;c.ttl=s||0;drawTtlBar();if(s)toast("Новые сообщения исчезнут через "+fmtTtl(s)+" после просмотра",3500)}
function drawTtlBar(){
  const bar=E("ttlbar"),c=cur;if(!bar)return;
  if(!c||!c.ttl){bar.style.display="none";return}
  bar.replaceChildren();bar.append(mkI("timer","tti"),h("span","tt","Исчезающие сообщения: "+fmtTtl(c.ttl)));
  const x=mkB("close","ibtn","Выключить");x.onclick=()=>setTtl(0);bar.append(x);bar.style.display="flex";
}

/* ===== видео для стикеров и GIF (до 5 секунд) ===== */
function videoStickerEditor(file,pid){return videoClipEditor(file,{kind:"sticker",pid})}
function videoGifEditor(file){return videoClipEditor(file,{kind:"gif"})}
function addGifMenu(){
  menu([{i:"file",t:"Файл GIF с устройства",f:addGifFile},{i:"play",t:"Из видео (до 5 секунд)",f:()=>pickVideo(videoGifEditor)}]);
}
function videoClipEditor(file,opt){
  closeOv();
  const isG=opt.kind==="gif",MAXLEN=5,url=URL.createObjectURL(file),v=document.createElement("video");
  v.src=url;v.muted=true;v.defaultMuted=true;v.playsInline=true;v.setAttribute("playsinline","");v.preload="auto";
  let alive=true,busy=false;const o={shape:"round",z:1,ox:0,oy:0,st:0};
  const stop=()=>{alive=false;try{v.pause()}catch{}URL.revokeObjectURL(url)};
  v.onerror=()=>{alive=false;toast("Не удалось открыть это видео")};
  v.onloadedmetadata=async()=>{
    await fixDur(v);
    if(!isFinite(v.duration)||v.duration<.3||!v.videoWidth){alive=false;return toast("Не удалось прочитать видео")}
    build();
  };
  function build(){
    const dur=v.duration,len=()=>Math.min(MAXLEN,Math.max(.3,dur-o.st)),vw=v.videoWidth,vh=v.videoHeight;
    let W=256,H=256;
    if(isG){const k=Math.min(1,360/Math.max(vw,vh));W=Math.max(120,Math.round(vw*k/2)*2);H=Math.max(120,Math.round(vh*k/2)*2)}
    const b=h("div","glass mdl col sed"),cv=document.createElement("canvas");cv.width=W;cv.height=H;
    b.append(h("h3","",isG?"GIF из видео":"Стикер из видео"),cv);
    if(isG)cv.style.aspectRatio=W+"/"+H;
    const apply=()=>{if(!isG)cv.className="shp-"+o.shape};apply();
    const seg=h("div","seg");
    if(!isG)[["round","Скругл."],["circle","Круг"],["square","Квадрат"]].forEach(([k,t])=>{const x=h("button",o.shape===k?"on":"",t);x.type="button";x.onclick=()=>{o.shape=k;seg.querySelectorAll("button").forEach(y=>y.classList.toggle("on",y===x));apply()};seg.append(x)});
    const zr=h("input");zr.type="range";zr.min=1;zr.max=2.5;zr.step=.02;zr.value=1;zr.oninput=()=>{o.z=+zr.value};
    const sl=h("div","sub"),upl=()=>{sl.textContent="Начало: "+o.st.toFixed(1)+" с · длина: "+len().toFixed(1)+" с"};upl();
    const sr=h("input");sr.type="range";sr.min=0;sr.max=Math.max(0,dur-.5).toFixed(2);sr.step=.1;sr.value=0;
    sr.oninput=()=>{o.st=+sr.value;try{v.currentTime=o.st}catch{}upl()};
    if(!isG)b.append(seg,h("div","sub","Масштаб. Кадр можно двигать пальцем"),zr);
    b.append(sl,sr,h("div","sub hint","Получится зацикленный клип до 5 секунд. Чем короче фрагмент, тем он легче."));
    let dr=null;
    if(!isG){
      cv.onpointerdown=e=>{dr={x:e.clientX,y:e.clientY,ox:o.ox,oy:o.oy};cv.setPointerCapture(e.pointerId)};
      cv.onpointermove=e=>{if(!dr)return;const k=256/cv.getBoundingClientRect().width;o.ox=dr.ox+(e.clientX-dr.x)*k;o.oy=dr.oy+(e.clientY-dr.y)*k};
      cv.onpointerup=cv.onpointercancel=()=>{dr=null};
    }
    const ok=h("button","btn",isG?"Создать GIF":"Создать стикер"),no=h("button","btn g","Отмена"),x=cv.getContext("2d");
    const draw=()=>{
      if(!alive)return;
      try{
        if(isG)x.drawImage(v,0,0,W,H);
        else{const sc=Math.max(256/vw,256/vh)*o.z,w=vw*sc,hh=vh*sc;x.fillStyle="#000";x.fillRect(0,0,256,256);x.drawImage(v,(256-w)/2+o.ox,(256-hh)/2+o.oy,w,hh)}
      }catch{}
      if(!busy&&v.currentTime>=o.st+len()-.05){try{v.currentTime=o.st}catch{}}
      requestAnimationFrame(draw);
    };
    try{v.currentTime=0}catch{}v.play().catch(()=>{});requestAnimationFrame(draw);
    no.onclick=()=>{stop();closeOv()};
    ok.onclick=async()=>{
      if(busy)return;
      const mime=["video/webm;codecs=vp9","video/webm;codecs=vp8","video/webm","video/mp4"].find(t=>window.MediaRecorder&&MediaRecorder.isTypeSupported&&MediaRecorder.isTypeSupported(t));
      if(!mime||!cv.captureStream)return toast("Этот браузер не умеет создавать такие клипы");
      busy=true;ok.disabled=no.disabled=true;
      const lab=ok.textContent,reset=()=>{busy=false;ok.disabled=no.disabled=false;ok.textContent=lab};
      try{
        v.pause();try{v.currentTime=o.st}catch{}
        await new Promise(r=>{const f=()=>{v.removeEventListener("seeked",f);r()};v.addEventListener("seeked",f);setTimeout(r,800)});
        const t=len()*1000,rec=new MediaRecorder(cv.captureStream(30),{mimeType:mime,videoBitsPerSecond:isG?420000:320000}),ch=[];
        rec.ondataavailable=e=>e.data&&e.data.size&&ch.push(e.data);
        const done=new Promise(r=>{rec.onstop=r});
        const t0=Date.now();ok.textContent="Создаём… 0%";
        rec.start(200);await v.play();
        const tick=setInterval(()=>{ok.textContent="Создаём… "+Math.min(99,Math.round((Date.now()-t0)/t*100))+"%"},150);
        await new Promise(r=>setTimeout(r,t));
        clearInterval(tick);rec.stop();v.pause();await done;
        const data=await new Promise((res,rej)=>{const fr=new FileReader();fr.onload=()=>res(fr.result);fr.onerror=rej;fr.readAsDataURL(new Blob(ch,{type:mime.split(";")[0]}))});
        if(data.length>700000){reset();return toast("Клип вышел слишком тяжёлым. Выбери фрагмент покороче")}
        if(isG){
          const l=gifList();l.unshift({u:data,w:W,h:H,video:1});let n=0;const keep=l.filter(y=>y.video?(++n<=8):true).slice(0,40);
          if(lsSave(gifK(),keep)){stop();closeOv();toast("GIF добавлена в «Мои GIF»");gifMode="saved";if(E("emo").style.display==="flex"){emTab="gif";renderEmo()}}else reset();
        }else if(addToPack(opt.pid||stkSel||"mine",{id:"s"+Date.now().toString(36),data,w:256,h:256,video:1,shp:o.shape})){
          stop();closeOv();toast("Анимированный стикер добавлен");if(E("emo").style.display==="flex"){emTab="stk";renderEmo()}
        }else reset();
      }catch(e){reset();toast("Не удалось создать: "+(e.message||e))}
    };
    b.append(ok,no);ov(b);
    const chk=setInterval(()=>{if(!alive)return clearInterval(chk);if(!document.body.contains(b)){stop();clearInterval(chk)}},500);
  }
}

/* ===== QR-код профиля ===== */
const QRT={1:[10,[[1,16]]],2:[16,[[1,28]]],3:[26,[[1,44]]],4:[18,[[2,32]]],5:[24,[[2,43]]],6:[16,[[4,27]]]};
const QRA={2:18,3:22,4:26,5:30,6:34};
const GFE=new Array(512),GFL=new Array(256);
(()=>{let x=1;for(let i=0;i<255;i++){GFE[i]=x;GFL[x]=i;x<<=1;if(x&256)x^=0x11d}for(let i=255;i<512;i++)GFE[i]=GFE[i-255]})();
const gmul=(a,b)=>a&&b?GFE[GFL[a]+GFL[b]]:0;
function rsGen(n){let p=[1];for(let i=0;i<n;i++){const q=new Array(p.length+1).fill(0);for(let j=0;j<p.length;j++){q[j]^=p[j];q[j+1]^=gmul(p[j],GFE[i])}p=q}return p}
function rsEnc(data,n){const g=rsGen(n),r=new Array(n).fill(0);for(const d of data){const f=d^r[0];r.shift();r.push(0);for(let i=0;i<n;i++)r[i]^=gmul(g[i+1],f)}return r}
function qrPen(M){
  const n=M.length;let p=0;const rows=M.map(r=>r.join("")),cols=[];
  for(let c=0;c<n;c++){let s="";for(let r=0;r<n;r++)s+=M[r][c];cols.push(s)}
  for(const s of rows.concat(cols)){(s.match(/0{5,}|1{5,}/g)||[]).forEach(x=>p+=x.length-2);p+=40*((s.match(/(?=(10111010000|00001011101))/g)||[]).length)}
  for(let r=0;r<n-1;r++)for(let c=0;c<n-1;c++){const v=M[r][c];if(v===M[r][c+1]&&v===M[r+1][c]&&v===M[r+1][c+1])p+=3}
  let d=0;M.forEach(r=>r.forEach(v=>d+=v));return p+Math.floor(Math.abs(d*100/(n*n)-50)/5)*10;
}
function qrMake(text){
  const bytes=[...new TextEncoder().encode(text)];let ver=0;
  for(let v=1;v<=6;v++){const dc=QRT[v][1].reduce((s,[c,d])=>s+c*d,0);if(bytes.length<=dc-2){ver=v;break}}
  if(!ver)return null;
  const ecn=QRT[ver][0],blks=QRT[ver][1],dcT=blks.reduce((s,[c,d])=>s+c*d,0),bits=[];
  const put=(v,n)=>{for(let i=n-1;i>=0;i--)bits.push((v>>i)&1)};
  put(4,4);put(bytes.length,8);bytes.forEach(b=>put(b,8));put(0,Math.min(4,dcT*8-bits.length));while(bits.length%8)bits.push(0);
  const data=[];for(let i=0;i<bits.length;i+=8){let v=0;for(let j=0;j<8;j++)v=v<<1|bits[i+j];data.push(v)}
  for(let p=0;data.length<dcT;p^=1)data.push(p?0x11:0xEC);
  const blocks=[];let pos=0;
  blks.forEach(([cnt,dc])=>{for(let i=0;i<cnt;i++){const d=data.slice(pos,pos+dc);pos+=dc;blocks.push({d,e:rsEnc(d,ecn)})}});
  const out=[],maxd=Math.max(...blocks.map(b=>b.d.length));
  for(let i=0;i<maxd;i++)blocks.forEach(b=>{if(i<b.d.length)out.push(b.d[i])});
  for(let i=0;i<ecn;i++)blocks.forEach(b=>out.push(b.e[i]));
  const n=17+ver*4,M=Array.from({length:n},()=>new Array(n).fill(0)),fn=Array.from({length:n},()=>new Array(n).fill(false));
  const set=(x,y,v)=>{M[y][x]=v?1:0;fn[y][x]=true};
  const finder=(cx,cy)=>{for(let dy=-1;dy<=7;dy++)for(let dx=-1;dx<=7;dx++){const x=cx+dx,y=cy+dy;if(x<0||y<0||x>=n||y>=n)continue;const d=Math.max(Math.abs(dx-3),Math.abs(dy-3));set(x,y,dx>=0&&dx<=6&&dy>=0&&dy<=6&&d!==2)}};
  finder(0,0);finder(n-7,0);finder(0,n-7);
  for(let i=8;i<n-8;i++){set(i,6,i%2===0);set(6,i,i%2===0)}
  if(ver>=2){const P=QRA[ver];for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++)set(P+dx,P+dy,Math.max(Math.abs(dx),Math.abs(dy))!==1)}
  for(let i=0;i<9;i++){fn[8][i]=true;fn[i][8]=true}
  for(let i=0;i<8;i++){fn[8][n-1-i]=true;fn[n-1-i][8]=true}
  let bi=0;const tot=out.length*8;
  for(let right=n-1;right>=1;right-=2){if(right===6)right=5;
    for(let vert=0;vert<n;vert++)for(let j=0;j<2;j++){const x=right-j,up=((right+1)&2)===0,y=up?n-1-vert:vert;
      if(!fn[y][x]){M[y][x]=bi<tot?(out[bi>>3]>>(7-(bi&7)))&1:0;bi++}}}
  const mk=[(r,c)=>(r+c)%2===0,(r,c)=>r%2===0,(r,c)=>c%3===0,(r,c)=>(r+c)%3===0,(r,c)=>(Math.floor(r/2)+Math.floor(c/3))%2===0,(r,c)=>(r*c)%2+(r*c)%3===0,(r,c)=>((r*c)%2+(r*c)%3)%2===0,(r,c)=>((r+c)%2+(r*c)%3)%2===0];
  let best=null,bp=1e9;
  for(let k=0;k<8;k++){
    const T=M.map((row,r)=>row.map((v,c)=>fn[r][c]?v:(v^(mk[k](r,c)?1:0))));
    const d=k;let rem=d;for(let i=0;i<10;i++)rem=(rem<<1)^((rem>>9)*0x537);const fb=((d<<10)|rem)^0x5412,g=i=>(fb>>i)&1,sf=(x,y,v)=>{T[y][x]=v?1:0};
    for(let i=0;i<=5;i++)sf(8,i,g(i));sf(8,7,g(6));sf(8,8,g(7));sf(7,8,g(8));for(let i=9;i<15;i++)sf(14-i,8,g(i));
    for(let i=0;i<8;i++)sf(n-1-i,8,g(i));for(let i=8;i<15;i++)sf(8,n-15+i,g(i));sf(8,n-8,1);
    const p=qrPen(T);if(p<bp){bp=p;best=T}
  }
  return best;
}
function rrPath(x,X,Y,w,hh,r){r=Math.min(r,w/2,hh/2);x.moveTo(X+r,Y);x.arcTo(X+w,Y,X+w,Y+hh,r);x.arcTo(X+w,Y+hh,X,Y+hh,r);x.arcTo(X,Y+hh,X,Y,r);x.arcTo(X,Y,X+w,Y,r);x.closePath()}
function qrCanvas(text,px){
  const q=qrMake(text);if(!q)return null;
  const n=q.length,quiet=3,sz=n+quiet*2,cell=Math.max(4,Math.floor(px/sz)),W=cell*sz,cv=document.createElement("canvas");cv.width=cv.height=W;
  const x=cv.getContext("2d"),bg=x.createLinearGradient(0,0,W,W);bg.addColorStop(0,"#ffffff");bg.addColorStop(1,"#f5ecff");
  x.fillStyle=bg;x.beginPath();rrPath(x,0,0,W,W,cell*2.4);x.fill();
  const g=x.createLinearGradient(0,0,W,W);g.addColorStop(0,"#3b0f86");g.addColorStop(.55,"#6b21a8");g.addColorStop(1,"#a21caf");x.fillStyle=g;
  const inF=(r,c)=>(r<7&&c<7)||(r<7&&c>=n-7)||(r>=n-7&&c<7);
  for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(q[r][c]&&!inF(r,c)){x.beginPath();rrPath(x,(c+quiet)*cell+cell*.03,(r+quiet)*cell+cell*.03,cell*.94,cell*.94,cell*.3);x.fill()}
  [[0,0],[0,n-7],[n-7,0]].forEach(([r0,c0])=>{
    const X=(c0+quiet)*cell,Y=(r0+quiet)*cell;
    x.beginPath();rrPath(x,X,Y,7*cell,7*cell,cell*1.4);rrPath(x,X+cell,Y+cell,5*cell,5*cell,cell*.9);x.fill("evenodd");
    x.beginPath();rrPath(x,X+2*cell,Y+2*cell,3*cell,3*cell,cell*.7);x.fill();
  });
  return cv;
}
function qrLogo(cv){
  const W=cv.width,sz=Math.round(W*.11),X=Math.round((W-sz)/2),x=cv.getContext("2d"),p=Math.round(sz*.12);
  x.fillStyle="#fff";x.beginPath();rrPath(x,X-p,X-p,sz+p*2,sz+p*2,sz*.28);x.fill();
  x.save();x.translate(X+sz*.12,X+sz*.12);x.scale(sz*.6/1062,sz*.6/1087);x.translate(230,230);x.fillStyle="#0b0614";
  document.querySelectorAll("#mqlogo path").forEach(pa=>x.fill(new Path2D(pa.getAttribute("d")),"evenodd"));
  const hat=document.querySelector("#mqlogo image");
  return new Promise(done=>{const im=new Image(),end=()=>{x.restore();done()};im.onload=()=>{x.drawImage(im,-219,-228,798,595);end()};im.onerror=end;im.src=hat.getAttribute("href")});
}
async function openQR(){
  closeOv();const url=location.origin+location.pathname+"#u="+prof.username,cv=qrCanvas(url,620);
  if(!cv)return toast("Не удалось построить QR-код");
  const b=h("div","qr2"),card=h("div","qr2-c"),row=h("div","qr2-a");cv.className="qrc";
  card.append(cv,h("div","qr2-u","@"+prof.username.toUpperCase()));
  const act=(i,t,f)=>{const x=h("button");x.type="button";x.append(mkI(i),h("span","",t));x.onclick=f;row.append(x)};
  act("link","Поделиться",()=>share(url,"Мой профиль в MAQW: @"+prof.username));
  act("download","Сохранить",()=>cv.toBlob(bl=>{const u=URL.createObjectURL(bl);dl(u,"maqw_qr_"+prof.username+".png");setTimeout(()=>URL.revokeObjectURL(u),4000)}));
  act("camera","Сканировать",openScan);
  b.append(card,row);ov(b);E("ov").classList.add("qrov");qrLogo(cv).then(()=>cv.dataset.ready="1");
}

async function openScan(){
  closeOv();
  if(!window.BarcodeDetector||!navigator.mediaDevices){uiConfirm("В этом браузере нет встроенного сканера QR. Открой обычную камеру телефона и наведи её на QR-код MAQW: ссылка сама откроет профиль.",{ok:"Понятно",cancel:"Закрыть",title:"Сканер QR"});return}
  let st=null,alive=true;
  const stop=()=>{alive=false;st&&st.getTracks().forEach(t=>t.stop())};
  const b=h("div","glass mdl col qrm"),v=document.createElement("video");v.playsInline=true;v.muted=true;v.className="qrv";
  b.append(h("h3","","Сканер QR"),v,h("div","sub dlg-t","Наведи камеру на QR-код MAQW"));
  const no=h("button","btn g","Закрыть");no.onclick=()=>{stop();closeOv()};b.append(no);ov(b);
  try{
    st=await navigator.mediaDevices.getUserMedia({video:{facingMode:"environment"},audio:false});v.srcObject=st;await v.play();
    const det=new BarcodeDetector({formats:["qr_code"]});
    const loop=async()=>{
      if(!alive)return;if(!document.body.contains(b)){stop();return}
      try{const r=await det.detect(v);if(r.length){const m=/#[ug]=([a-z0-9_]{3,32})/i.exec(r[0].rawValue||"");if(m){stop();closeOv();openMention(m[1]);return}}}catch{}
      setTimeout(loop,250);
    };loop();
  }catch(e){stop();closeOv();toast("Нет доступа к камере")}
}

/* ===== MAQW+ ===== */
let PLUS={};
const plusOn=id=>!!id&&(id===ownerUid||(PLUS[id]!==undefined&&(PLUS[id]===0||PLUS[id]>Date.now())));
(function(){const d=E("rxdefs"),g=d&&d.querySelector("defs");if(g)g.insertAdjacentHTML("beforeend",'<linearGradient id="rg-vp" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#22d3ee"/><stop offset=".5" stop-color="#6366f1"/><stop offset="1" stop-color="#d946ef"/></linearGradient>')})();
const PLSVG='<svg viewBox="0 0 24 24" aria-hidden="true">'+SEAL("rg-vp")+'<path d="M12 8v8M8 12h8" fill="none" stroke="#fff" stroke-width="2.3" stroke-linecap="round"/></svg>';
function plusBadge(id){
  if(!plusOn(id)||id===ownerUid)return null;
  const e=h("span","vb vb-p");e.innerHTML=PLSVG;e.title="MAQW+";e.onclick=ev=>{ev.stopPropagation();toast("MAQW+: премиум-аккаунт",3000)};return e;
}
async function givePlus(tid,days){
  try{
    const ex=PLUS[tid],base=ex&&ex>Date.now()?ex:Date.now(),val=days===null?null:(days===0?0:base+days*864e5);
    await updateDoc(doc(db,"users",uid),{["plus."+tid]:val===null?deleteField():val});
    if(val===null)delete PLUS[tid];else PLUS[tid]=val;
    toast(val===null?"MAQW+ снята":"MAQW+ выдана");drawList();if(cur&&cur.data)head();return true;
  }catch(e){toast("Ошибка: "+(e.code||e.message));return false}
}
const plusUntil=id=>{const x=PLUS[id];return id===ownerUid?"основатель":x===0?"навсегда":x?"до "+new Date(x).toLocaleDateString("ru-RU"):""};
function plusModal(feature){
  closeOv();
  const b=h("div","glass mdl col dlg"),ic=h("div","dlg-ic");ic.innerHTML=SV("sparkle");
  b.append(ic,h("h3","","MAQW+"),h("div","sub dlg-t",(feature?feature+" входит в подписку MAQW+.\n":"")+"В неё входят перевод сообщений в один тап, расшифровка голосовых в текст и значок MAQW+ рядом с именем. Подписку выдаёт создатель MAQW."));
  const w=mkBT("btn","user","Написать создателю"),no=h("button","btn g","Закрыть");
  w.onclick=()=>{closeOv();openMention(OWNER_USERNAME)};no.onclick=closeOv;b.append(w,no);ov(b);
}
const LANGS=[["ru","Русский"],["en","English"],["uk","Українська"],["es","Español"],["de","Deutsch"],["fr","Français"],["it","Italiano"],["pt","Português"],["tr","Türkçe"],["pl","Polski"],["ar","العربية"],["zh-CN","中文"],["ja","日本語"],["ko","한국어"]];
const trLang=()=>localStorage.getItem("maqw_tl")||"ru";
const trCache=new Map();
async function trans(text,tl){
  text=String(text).trim().slice(0,1800);
  try{
    const r=await fetch("https://api.mymemory.translated.net/get?q="+encodeURIComponent(text)+"&langpair=autodetect%7C"+encodeURIComponent(tl)),j=await r.json(),t=j&&j.responseData&&j.responseData.translatedText;
    if(r.ok&&t&&Number(j.responseStatus)===200&&!/MYMEMORY WARNING|PLEASE SELECT TWO DISTINCT|INVALID/i.test(t))return t;
  }catch{}
  const r2=await fetch("https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl="+encodeURIComponent(tl)+"&dt=t&q="+encodeURIComponent(text));
  if(!r2.ok)throw new Error("сервис перевода недоступен");
  const j2=await r2.json();return(j2[0]||[]).map(x=>x[0]).join("");
}
function trSlot(id){const el=cur&&cur.els.get(id),box=el&&el.querySelector(".msg");return box}
function trPut(box,cls){const ex=h("div","trn "+cls);box.insertBefore(ex,box.querySelector(".rcs")||box.querySelector(".meta"));return ex}
async function translateMsg(id,m,keep){
  if(!plusOn(uid))return plusModal("Перевод сообщений");
  const c=cur,box=trSlot(id);if(!box)return;c.trs=c.trs||new Set();
  const ex0=box.querySelector(".trn.tt");if(ex0){if(keep)return;ex0.remove();c.trs.delete(id);return}
  c.trs.add(id);const tl=trLang(),ex=trPut(box,"tt");ex.append(mkI("globe","tri"));const tx=h("span","trt","Перевожу…");ex.append(tx);
  try{
    const key=id+"|"+tl,t=trCache.get(key)||await trans(m.text,tl);trCache.set(key,t);tx.textContent=t;
    ex.append(h("small","trl","Перевод · "+(LANGS.find(x=>x[0]===tl)||[0,tl])[1]));
    const orig=h("button","trback","Показать оригинал");orig.type="button";orig.onclick=ev=>{ev.stopPropagation();ex.remove();c.trs.delete(id)};ex.append(orig);
  }catch(e){tx.textContent="Не удалось перевести: "+(e.message||"нет сети")}
}
let asrP=null;
function loadAsr(onp){
  return asrP||(asrP=(async()=>{
    const T=await import("https://cdn.jsdelivr.net/npm/@xenova/transformers@2.17.2");
    T.env.allowLocalModels=false;
    return await T.pipeline("automatic-speech-recognition","Xenova/whisper-tiny",{progress_callback:onp});
  })().catch(e=>{asrP=null;throw e}));
}
async function transcribeMsg(cid,m,id,keep){
  if(!plusOn(uid))return plusModal("Расшифровка голосовых");
  const c=cur,box=trSlot(id);if(!box)return;c.trs=c.trs||new Set();
  const ex0=box.querySelector(".trn.ts");if(ex0){if(keep)return;ex0.remove();c.trs.delete("t"+id);return}
  c.trs.add("t"+id);const ex=trPut(box,"ts");ex.append(mkI("lines","tri"));const tx=h("span","trt","Готовлю расшифровку…");ex.append(tx);
  const set=t=>{tx.textContent=t};ex.classList.add("busy");
  try{
    const saved=(Lx.trs||{})[id];if(saved){set(saved);ex.classList.remove("busy");return}
    const url=m.data||await getBlobUrl(cid,m.file),buf=await(await fetch(url)).arrayBuffer();
    set("Подготавливаю аудио…");
    const AC=window.AudioContext||window.webkitAudioContext;let ac;try{ac=new AC({sampleRate:16000})}catch{ac=new AC()}
    const dec=await ac.decodeAudioData(buf);try{ac.close()}catch{}
    const chn=dec.numberOfChannels,len=dec.length,au=new Float32Array(len);
    for(let k=0;k<chn;k++){const d=dec.getChannelData(k);for(let i=0;i<len;i++)au[i]+=d[i]/chn}
    set("Загружаю модель распознавания, один раз около 40 МБ…");
    const asr=await loadAsr(p=>{if(p&&p.status==="progress"&&p.total)set("Загружаю модель распознавания: "+Math.round(p.loaded/p.total*100)+"%")});
    set("Распознаю речь…");
    const out=await asr(au,{task:"transcribe",chunk_length_s:30,stride_length_s:5}),t=((out&&out.text)||"").trim()||"Речь не распознана";
    (Lx.trs||(Lx.trs={}))[id]=t;trimObj(Lx.trs,80);saveL();set(t);
  }catch(e){set("Не удалось расшифровать: "+(e.message||e))}
  ex.classList.remove("busy");
}

/* ===== эксклюзивные темы MAQW+ ===== */
/* ===== свои реакции из фото (MAQW+, кроме каналов) ===== */
const CRK=()=>"maqw_cr_"+uid;
const crList=()=>LS.g(CRK(),[]);
const djb=s=>{let x=5381;for(let i=0;i<s.length;i++)x=((x<<5)+x+s.charCodeAt(i))>>>0;return x.toString(36)};
function crAdd(img){const l=crList();if(l.length>=5)return false;l.push({k:"c"+djb(img),img});return lsSave(CRK(),l)}
function crDel(k){lsSave(CRK(),crList().filter(x=>x.k!==k))}
async function reactC(id,key,img){
  const c=cur,d=c&&c.docs.find(x=>x.id===id);if(!d||c.type==="channel")return;
  if(c.data&&c.data.noReact&&!isAdm(c.data))return toast("Реакции в этом чате отключены");
  const rx=d.data().reactions||{},arr=rx[key]||[],had=arr.includes(uid),up={};
  if(!had&&!plusOn(uid))return plusModal("Свои реакции");
  Object.keys(rx).forEach(k=>{if(k!==key&&k[0]==="r"&&(rx[k]||[]).includes(uid))up["reactions."+k]=arrayRemove(uid);if(k!==key&&k[0]==="c"&&(rx[k]||[]).includes(uid))up["reactions."+k]=arrayRemove(uid)});
  if(had)up["reactions."+key]=arrayRemove(uid);
  else{const hasImg=arr.some(x=>typeof x==="string"&&x.startsWith("i:"));up["reactions."+key]=hasImg?arrayUnion(uid):arrayUnion(uid,"i:"+img)}
  if(!had)popKey={id,i:key,t:Date.now()};S.vib&&navigator.vibrate&&navigator.vibrate(10);
  try{await updateDoc(doc(db,"chats",c.cid,"messages",id),up)}catch(e){toast("Ошибка: "+(e.code||e.message))}
}

/* ===== форматирование текста ===== */
const fmtStrip=t=>String(t).replace(/\|\|[^|]+\|\|/g,"▒▒▒").replace(/\*\*([^*]+)\*\*|__([^_]+)__|~~([^~]+)~~|`([^`]+)`/g,(m,a,b2,c2,d2)=>a||b2||c2||d2).replace(/:ce[a-z0-9]{3,12}:/g,"☺");
function fmtMenu(){
  const mt=E("mt");
  const wrap=(l,r)=>()=>{const s0=mt.selectionStart,e0=mt.selectionEnd,v=mt.value,sel=v.slice(s0,e0);mt.value=v.slice(0,s0)+l+sel+r+v.slice(e0);const p0=s0+l.length;mt.focus();mt.setSelectionRange(p0,p0+sel.length);grow();toggleSend()};
  menu([{i:"fmt",t:"Жирный",f:wrap("**","**")},{i:"fmt",t:"Курсив",f:wrap("__","__")},{i:"fmt",t:"Зачёркнутый",f:wrap("~~","~~")},{i:"fmt",t:"Моноширинный",f:wrap("`","`")},{i:"eyeoff",t:"Спойлер",f:wrap("||","||")}]);
}
E("mt").addEventListener("keydown",e=>{
  if(!(e.ctrlKey||e.metaKey))return;const k=e.key.toLowerCase(),mp={b:["**","**"],i:["__","__"]};
  if(e.shiftKey&&k==="x")mp.x=["~~","~~"];if(e.shiftKey&&k==="p")mp.p=["||","||"];
  const w=mp[k];if(!w)return;e.preventDefault();const mt=E("mt"),s0=mt.selectionStart,e0=mt.selectionEnd,v=mt.value;
  mt.value=v.slice(0,s0)+w[0]+v.slice(s0,e0)+w[1]+v.slice(e0);mt.setSelectionRange(s0+w[0].length,e0+w[0].length);grow();toggleSend();
});

/* ===== скрытые чаты за код-паролем ===== */
let hidShow=false,hidT=0;
const isHid=id=>(Lx.hid||[]).includes(id);
const visList=()=>listData.filter(({c})=>!isHid(c.id)||hidShow);
function hidToggle(c){
  if(!pinOn())return uiConfirm("Чтобы прятать чаты, сначала включи код-пароль: «Настройки», затем «Конфиденциальность».",{ok:"Понятно",cancel:"Закрыть",title:"Скрытые чаты"});
  const l=Lx.hid||[];Lx.hid=isHid(c.id)?l.filter(x=>x!==c.id):[...l,c.id];saveL();drawList();
  toast(isHid(c.id)?"Чат скрыт. Чтобы увидеть его, введи свой код-пароль в строке «Поиск по чатам»":"Чат больше не скрыт",5000);
}
function hidReveal(){hidShow=true;clearTimeout(hidT);hidT=setTimeout(()=>{hidShow=false;drawList()},120000)}
document.addEventListener("visibilitychange",()=>{if(document.hidden&&hidShow){hidShow=false;drawList()}});

/* ===== панель владельца: статистика ===== */
let stsC=null;
async function loadStats(box,force){
  const U=collection(db,"users"),D=864e5,cnt=async q=>(await getCountFromServer(q)).data().count;
  try{
    if(force||!stsC||Date.now()-stsC.now>600000){
      const now=Date.now(),after=(f,ms0)=>where(f,">",new Date(now-ms0));
      let [total,online,d1,d7,n1,n7]=await Promise.all([cnt(query(U)),0,cnt(query(U,after("lastSeen",D))),cnt(query(U,after("lastSeen",7*D))),cnt(query(U,after("createdAt",D))),cnt(query(U,after("createdAt",7*D)))]);
      let chatsN=null;try{chatsN=await cnt(query(collection(db,"chats")))}catch{}
      let days=null,last=[],onl=[];
      try{days=await Promise.all(Array.from({length:14},(_,i)=>{const k=13-i;return cnt(query(U,after("createdAt",(k+1)*D),where("createdAt","<=",new Date(now-k*D))))}))}catch{}
      try{const r=await getDocs(query(U,orderBy("createdAt","desc"),limit(6)));last=r.docs.map(d=>({id:d.id,...d.data()}))}catch{}
      try{const ids=Object.keys((await rget(rq(RR("presence"),orderByValue(),startAt(now-100000)))).val()||{});online=ids.length;onl=await Promise.all(ids.slice(0,10).map(i=>getUser(i)))}catch{}
      stsC={now,total,online,d1,d7,n1,n7,chatsN,days,last,onl};
    }
    const {now,total,online,d1,d7,n1,n7,chatsN,days,last,onl}=stsC;
    box.replaceChildren();
    const grid=h("div","stgrid");
    const card=(ic,val,lab,cls)=>{const c=h("div","stc2"+(cls?" "+cls:"")),i=h("div","sci");if(ic==="live")i.innerHTML='<span class="lvd"></span>';else i.innerHTML=SV(ic);c.append(i,h("div","scv",String(val)),h("div","scl",lab));return c};
    grid.append(card("users",total,"Зарегистрировано","wide"),card("live",online,"Сейчас в сети","live"),card("clock",d1,"Заходили за сутки"),card("clock",d7,"Заходили за неделю"),card("plus",n1,"Новых за сутки"),card("plus",n7,"Новых за неделю"));
    if(chatsN!=null)grid.append(card("lines",chatsN,"Чатов и каналов"));
    grid.append(card("check",Object.keys(VER).length,"С галочкой"),card("sparkle",Object.keys(PLUS).filter(plusOn).length,"С MAQW+"));
    box.append(grid);
    if(days){
      box.append(h("div","sub lbl","Регистрации за 14 дней"));
      const mx=Math.max(1,...days),ch=h("div","stchart");
      days.forEach((v,k)=>{const col=h("div","stcol"),bar=h("i");bar.style.height=Math.max(4,Math.round(v/mx*100))+"%";col.append(h("small","",v?String(v):""),bar,h("span","",String(new Date(now-(13-k)*D).getDate())));ch.append(col)});
      box.append(ch);
    }
    if(onl.length){box.append(h("div","sub lbl","Сейчас в сети"));onl.forEach(u=>{const r=urow(u,"@"+u.username);r.style.marginBottom="6px";r.onclick=()=>openProfile(u.id);box.append(r)})}
    if(last.length){box.append(h("div","sub lbl","Последние регистрации"));last.forEach(u=>{const r=urow(u,"@"+u.username+" · "+new Date(ms(u.createdAt)).toLocaleDateString("ru-RU"));r.style.marginBottom="6px";r.onclick=()=>openProfile(u.id);box.append(r)})}
    box.append(h("div","sub hint","Обновлено в "+new Date(now).toLocaleTimeString("ru-RU",{hour:"2-digit",minute:"2-digit",second:"2-digit"})+". Свежие данные — по кнопке «Обновить»."));
  }catch(e){
    box.replaceChildren(h("div","sub hint",e.code==="resource-exhausted"
      ?"Исчерпан лимит запросов Firebase (resource-exhausted). Дневной лимит бесплатного тарифа сбрасывается в полночь по тихоокеанскому времени. Расход можно посмотреть в консоли Firebase: Firestore → Usage."
      :"Не удалось получить статистику: "+(e.code||e.message)+".\nЕсли это permission-denied, разреши владельцу читать список пользователей в правилах Firestore."));
    box.lastChild.style.whiteSpace="pre-line";
  }
}
function statsBlock(b){
  const s=secBox(b,"Статистика MAQW"),box=h("div","col"),bt=mkBT("btn g","timer","Обновить");
  box.append(h("div","sub","Считаю…"));s.append(box,bt);
  bt.onclick=()=>loadStats(box,true);loadStats(box);
}

/* ===== редактор формы: реакции и эмодзи ===== */
function shapePath(x,k,S2){
  x.beginPath();
  if(k==="circle")x.arc(S2/2,S2/2,S2/2,0,7);
  else if(k==="round")rrPath(x,0,0,S2,S2,S2*.26);
  else if(k==="square")rrPath(x,0,0,S2,S2,S2*.06);
  else x.rect(0,0,S2,S2);
}
function shapeEditor(file,o){
  closeOv();
  const img=new Image(),st={shape:"circle",z:1,ox:0,oy:0},P=220,OUT=o.out||96;
  img.onerror=()=>toast("Не удалось открыть изображение");
  img.onload=()=>{
    const b=h("div","glass mdl col sed"),cv=document.createElement("canvas");cv.width=cv.height=P;
    cv.style.cssText="background:repeating-conic-gradient(rgba(255,255,255,.08) 0 25%,transparent 0 50%) 0 0/16px 16px;border-radius:18px";
    const draw=(c,S2)=>{const x=c.getContext("2d");x.clearRect(0,0,S2,S2);x.save();shapePath(x,st.shape,S2);x.clip();const k=Math.max(S2/img.width,S2/img.height)*st.z,w=img.width*k,hh=img.height*k,f=S2/P;x.drawImage(img,(S2-w)/2+st.ox*f,(S2-hh)/2+st.oy*f,w,hh);x.restore()};
    const redraw=()=>draw(cv,P);
    b.append(h("h3","",o.title||"Новое изображение"),cv);
    const seg=h("div","seg");
    [["circle","Круг"],["round","Скругл."],["square","Квадрат"]].forEach(([k,t])=>{const x=h("button",st.shape===k?"on":"",t);x.type="button";x.dataset.k=k;x.onclick=()=>{st.shape=k;seg.querySelectorAll("button").forEach(y=>y.classList.toggle("on",y===x));redraw()};seg.append(x)});
    const zr=h("input");zr.type="range";zr.min=1;zr.max=3;zr.step=.02;zr.value=1;zr.oninput=()=>{st.z=+zr.value;redraw()};
    b.append(seg,h("div","sub","Масштаб. Фото можно двигать пальцем"),zr);
    let dr=null;
    cv.onpointerdown=e=>{dr={x:e.clientX,y:e.clientY,ox:st.ox,oy:st.oy};cv.setPointerCapture(e.pointerId)};
    cv.onpointermove=e=>{if(!dr)return;const k=P/cv.getBoundingClientRect().width;st.ox=dr.ox+(e.clientX-dr.x)*k;st.oy=dr.oy+(e.clientY-dr.y)*k;redraw()};
    cv.onpointerup=cv.onpointercancel=()=>{dr=null};
    const ok=h("button","btn",o.ok||"Готово"),no=h("button","btn g","Отмена");
    ok.onclick=()=>{const oc=document.createElement("canvas");oc.width=oc.height=OUT;draw(oc,OUT);let d=oc.toDataURL("image/webp",.85);if(d.length>14000)d=oc.toDataURL("image/webp",.6);closeOv();o.onDone(d)};
    no.onclick=closeOv;b.append(ok,no);ov(b);redraw();
  };
  img.src=URL.createObjectURL(file);
}

/* ===== группа значков: галочка и MAQW+ в одной капсуле ===== */
function bdgGroup(id){
  const a=vbadge(id),b=cooBadge(id);if(!a||!b)return a||b;
  const g=h("span","bdg2");g.append(a,b);return g;
}

/* ===== свои эмодзи в тексте (MAQW+) ===== */
const CEK=()=>"maqw_ce_"+uid;
const ceList=()=>LS.g(CEK(),[]);
function ceAdd(img){const l=ceList();if(l.length>=8)return false;l.push({k:"ce"+djb(img).slice(0,8),img});return lsSave(CEK(),l)}
function ceDel(k){lsSave(CEK(),ceList().filter(x=>x.k!==k))}
function ceAttach(text){
  if(!plusOn(uid))return{text:text.replace(/:ce[a-z0-9]{3,12}:/g,""),ce:null};
  const l=ceList(),map={},t=text.replace(/:(ce[a-z0-9]{3,12}):/g,(m,k)=>{const x=l.find(y=>y.k===k);if(x){map[k]=x.img;return m}return""});
  return{text:t,ce:Object.keys(map).length?map:null};
}

/* ===== режим призрака ===== */
const ghostOn=u=>!!(u&&u.ghost&&plusOn(u.id));
async function setGhost(v){
  try{await updateDoc(doc(db,"users",uid),{ghost:v});prof.ghost=v;cache[uid]=prof;toast(v?"Режим призрака включён":"Режим призрака выключен");return true}
  catch(e){toast("Ошибка: "+(e.code||e.message));return false}
}

/* ===== темы: премиум и конструктор ===== */
const CV=["--a1","--a2","--a3","--bg0","--g1","--g2","--g3","--tx","--mu","--bd","--c1","--c2","--lq","--lqs","--in1","--in2","--ring"];
const CT0={h1:265,h2:320,sat:78,lum:5,glow:.7,anim:true};
function customVars(o){
  const H=(h2,s,l,a)=>a==null?"hsl("+h2+","+s+"%,"+l+"%)":"hsla("+h2+","+s+"%,"+l+"%,"+a+")",L=o.lum;
  return{"--a1":H(o.h1,o.sat,76),"--a2":H(o.h1,o.sat,58),"--a3":H(o.h2,o.sat,60),"--bg0":H(o.h1,45,L),
    "--g1":H(o.h1,o.sat,50,.5*o.glow),"--g2":H(o.h2,o.sat,55,.38*o.glow),"--g3":H(o.h1,55,28,.55*o.glow),
    "--tx":H(o.h1,70,96),"--mu":H(o.h1,22,70),"--bd":H(o.h1,o.sat,72,.2),
    "--c1":H(o.h1,40,L+7,.93),"--c2":H(o.h1,45,L+3,.93),"--lq":H(o.h1,42,L+6,.66),"--lqs":H(o.h1,42,L+6,.97),
    "--in1":H(o.h1,40,L+11),"--in2":H(o.h1,42,L+7),"--ring":H(o.h1,45,L)};
}
function applyCustom(){
  const r=document.documentElement,on=S.theme==="custom"&&localStorage.getItem("maqw_plus_last")==="1";
  if(on){const v=customVars({...CT0,...(S.ct||{})});for(const k in v)r.style.setProperty(k,v[k]);r.classList.toggle("ctanim",(S.ct||CT0).anim!==false)}
  else{CV.forEach(k=>r.style.removeProperty(k));r.classList.remove("ctanim")}
}
function premThemes(b){
  const on=plusOn(uid);
  b.append(h("div","st sti","Эксклюзив MAQW+"+(on?"":" · нужна подписка")));
  const g=h("div","tgrid");
  PTHEMES.forEach(([id,n])=>{
    const c=h("button","tcard"+(S.theme===id?" on":""));c.dataset.theme=id;c.append(h("i","b1"),h("i","b2"),h("span","",n));
    if(!on){const l=h("span","tlk");l.innerHTML=SV("lock");c.append(l)}
    c.onclick=()=>{
      if(!plusOn(uid))return plusModal("Эксклюзивные темы");
      S.theme=id;saveS();document.querySelectorAll(".tgrid .tcard").forEach(x=>x.classList.toggle("on",x.dataset.theme===id));
    };
    g.append(c);
  });
  const cc=h("button","tcard tcus"+(S.theme==="custom"?" on":""));cc.append(h("i","b1"),h("i","b2"),h("span","","Мой цвет"));
  const cv0=customVars({...CT0,...(S.ct||{})});cc.style.background="radial-gradient(120% 90% at 20% 0%,"+cv0["--g1"]+",transparent 60%),radial-gradient(100% 80% at 90% 100%,"+cv0["--g2"]+",transparent 60%),"+cv0["--bg0"];
  cc.onclick=()=>{if(!plusOn(uid))return plusModal("Конструктор тем");pgTheme()};g.append(cc);
  b.append(g);
  const bt=mkBT("btn g","palette","Конструктор тем");bt.onclick=()=>{if(!plusOn(uid))return plusModal("Конструктор тем");pgTheme()};{const bw=h("div","col");bw.append(bt);b.append(bw)}
}
function pgTheme(){page("Конструктор тем",b=>{
  const prev=S.theme,o={...CT0,...(S.ct||{})};
  const up=()=>{S.ct={...o};S.theme="custom";saveS();pv()};
  b.append(h("p","sub hint","Двигай ползунки: тема меняется сразу. Своя тема доступна только с MAQW+."));
  const card=h("div","ctpv");
  const pv=()=>{const v=customVars(o);card.style.background="radial-gradient(120% 90% at 20% 0%,"+v["--g1"]+",transparent 60%),radial-gradient(100% 80% at 90% 100%,"+v["--g2"]+",transparent 60%),"+v["--bg0"];card.style.borderColor=v["--bd"];card.innerHTML="";const m1=h("div","ctb in","Привет! Как тебе тема?"),m2=h("div","ctb out","Выглядит круто");m1.style.background=v["--c1"];m2.style.background="linear-gradient(135deg,"+v["--a2"]+","+v["--a3"]+")";card.append(m1,m2)};
  b.append(card);
  const row=(label,key,min,max,step,track)=>{
    const r=h("div","ctr"),t=h("div","sub",label),i=h("input");i.type="range";i.min=min;i.max=max;i.step=step;i.value=o[key];if(track)i.style.background=track;i.className="ctsl";
    i.oninput=()=>{o[key]=+i.value;up()};r.append(t,i);return r;
  };
  const sc=secBox(b,"Цвета"),w=h("div","col");
  const rb="linear-gradient(90deg,hsl(0,80%,60%),hsl(60,80%,60%),hsl(120,80%,55%),hsl(180,80%,55%),hsl(240,80%,65%),hsl(300,80%,62%),hsl(360,80%,60%))";
  w.append(row("Основной цвет","h1",0,360,1,rb),row("Второй цвет","h2",0,360,1,rb),row("Насыщенность","sat",30,100,1),row("Тёмность фона","lum",2,12,1),row("Свечение","glow",0,1,.05));
  sc.append(w);
  const sw=h("label","srow"),sd=h("div","grow");sd.append(h("b","","Живой фон"),h("div","sub wrap","Плавно перетекающие пятна цвета"));
  const si=h("input");si.type="checkbox";si.checked=o.anim!==false;si.onchange=()=>{o.anim=si.checked;up()};
  const sk=h("span","sw");sk.append(si,h("i"));sw.append(sd,sk);b.append(sw);
  const rnd2=mkBT("btn g","sparkle","Случайная палитра");rnd2.onclick=()=>{o.h1=Math.floor(Math.random()*360);o.h2=(o.h1+40+Math.floor(Math.random()*140))%360;o.sat=60+Math.floor(Math.random()*35);up();pgTheme()};
  const rs=mkBT("btn g","close","Сбросить");rs.onclick=()=>{Object.assign(o,CT0);up();pgTheme()};
  const back=mkBT("btn g","check","Вернуть прежнюю тему");back.onclick=()=>{S.theme=prev==="custom"?"violet":prev;saveS();const bk=document.querySelector("#sp .back");if(bk)bk.click()};
  {const bw=h("div","col");bw.append(rnd2,rs,back);b.append(bw)}up();
})}

/* ===== страница MAQW+ ===== */
function pgPlus(){page("MAQW+",b=>{
  const wrap=h("div","plpg");b.append(wrap);b=wrap;
  const on=plusOn(uid),hero=h("div","plh2"),bg=h("div","plbg"),hi=h("div","plhi");
  const st=h("div","plstate"+(on?" on":""));st.innerHTML=SV(on?"check":"lock");st.append(h("span","",on?"Подписка активна · "+plusUntil(uid):"Подписка не подключена"));
  for(let k=0;k<3;k++)bg.append(h("b"));
  for(let k=0;k<18;k++){const p=h("i");p.style.cssText="left:"+(k*37%100)+"%;top:"+(30+k*53%70)+"%;animation-duration:"+(4+k%5)+"s;animation-delay:-"+(k*.7).toFixed(1)+"s";bg.append(p)}
  hi.append(h("div","plmark","MAQW+"),h("div","plsub","Расширяет границы возможного"),st);hero.append(bg,hi);b.append(hero);
  const grid=h("div","plgrid");let grp;
  [["globe","linear-gradient(135deg,#22d3ee,#3b82f6)","Перевод","В один тап, на любой язык"],
   ["lines","linear-gradient(135deg,#a78bfa,#6366f1)","Расшифровка","Голосовые становятся текстом"],
   ["play","linear-gradient(135deg,#fb7185,#e11d48)","Истории","Публикуй фото и видео"],
   ["lock","linear-gradient(135deg,#94a3b8,#475569)","Режим призрака","Тебя не видно и не слышно"],
   ["palette","linear-gradient(135deg,#fbbf24,#f97316)","Темы и конструктор","6 эксклюзивных и своя"],
   ["image","linear-gradient(135deg,#34d399,#059669)","Свои реакции","До 5 из твоих фото"],
   ["smile","linear-gradient(135deg,#f0abfc,#c026d3)","Свои эмодзи","До 8 прямо в тексте"],
   ["sparkle","linear-gradient(135deg,#818cf8,#d946ef)","Значок MAQW+","Рядом с твоим именем"]].forEach(([ic,gr,t,d],n)=>{
    const cat={0:"Общение",4:"Оформление",7:"Статус"}[n];if(cat)grid.append(h("div","plcat",cat),grp=h("div","plgrp"));
    const c=h("div","plc"),i=h("div","pci");i.style.background=gr;i.innerHTML=SV(ic);c.append(i,h("b","",t),h("span","",d));grp.append(c);
  });
  b.append(grid);
  const slots=(title,hint,get,add,del,max,out,ttl)=>{
    const s=secBox(b,title),w=h("div","col"),row=h("div","crs");row.style.setProperty("--n",max>5?4:5);
    const draw=()=>{
      row.replaceChildren();const l=get();
      for(let i=0;i<max;i++){
        const x=l[i],c=h("button","crslot"+(x?" has":""));c.type="button";
        if(x){const im=h("img");im.src=x.img;im.alt="";const d=h("span","crx");d.innerHTML=SV("close");c.append(im,d);c.onclick=()=>{del(x.k);draw()}}
        else{c.innerHTML=SV("plus");c.onclick=()=>{if(!plusOn(uid))return plusModal(ttl);pickImg(f=>shapeEditor(f,{title:ttl==="Свои реакции"?"Новая реакция":"Новый эмодзи",out,ok:"Добавить",onDone:img=>{if(!add(img))toast("Не удалось сохранить");draw()}}))}}
        row.append(c);
      }
    };draw();w.append(row,h("div","sub wrap",hint));s.append(w);
  };
  slots("Мои реакции (до 5)","Нажми на слот и выбери фото: получится круглая или скруглённая реакция. Реакции можно ставить в личных чатах и группах, в каналах нельзя. Хранятся на этом устройстве.",crList,crAdd,crDel,5,80,"Свои реакции");
  slots("Мои эмодзи (до 8)","Эмодзи вставляются в текст из панели эмодзи, их видят все. Хранятся на этом устройстве.",ceList,ceAdd,ceDel,8,64,"Свои эмодзи");
  const gs=secBox(b,"Режим призрака"),gl=h("label","srow"),gd=h("div","grow");gd.append(h("b","","Невидимка"),h("div","sub wrap","Скрывает «в сети», «печатает», прочитанность и твои просмотры историй"));
  const gi=h("input");gi.type="checkbox";gi.checked=!!prof.ghost;gi.onchange=async()=>{if(!plusOn(uid)){gi.checked=false;return plusModal("Режим призрака")}if(!await setGhost(gi.checked))gi.checked=!gi.checked};
  const gk=h("span","sw");gk.append(gi,h("i"));gl.append(gd,gk);gs.append(gl);
  const th=secBox(b,"Эксклюзивные темы"),tw=h("div","col"),strip=h("div","plth");
  PTHEMES.forEach(([id,n,c1,c2])=>{const d=h("div","plti");d.style.background="linear-gradient(135deg,"+c1+","+c2+")";d.title=n;strip.append(d)});
  const ob=mkBT("btn g","palette","Выбрать тему");ob.onclick=pgLook;const cb=mkBT("btn g","sparkle","Конструктор тем");cb.onclick=()=>{if(!plusOn(uid))return plusModal("Конструктор тем");pgTheme()};
  tw.append(strip,ob,cb);th.append(tw);
  const s2=secBox(b,"Язык перевода"),w2=h("div","col");
  const lb=mkBT("btn g","globe","Переводить на: "+(LANGS.find(x=>x[0]===trLang())||LANGS[0])[1]);
  lb.onclick=()=>menu(LANGS.map(([k,t])=>({i:k===trLang()?"check":"globe",t,f:()=>{localStorage.setItem("maqw_tl",k);pgPlus()}})));w2.append(lb);s2.append(w2);
  if(!on){const cr=mkBT("btn","user","Написать создателю");cr.onclick=()=>openMention(OWNER_USERNAME);b.append(cr)}
  /* плавное появление блоков при открытии и прокрутке */
  if(window.IntersectionObserver){const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}}));
    wrap.querySelectorAll(".plcat,.plgrp,.sec").forEach(x=>{x.classList.add("rv");io.observe(x)})}
})}

/* ===== истории (публикует MAQW+, смотрят все) ===== */
const stCache=new Map(Object.entries(LS.g("maqw_st"+SLOT,{}))),stSave=()=>LS.s("maqw_st"+SLOT,Object.fromEntries(stCache)),stDrop=id=>{stCache.delete(id);stSave()},stCid=u=>"st_"+u,stSeen=()=>Lx.sv||(Lx.sv={}),stRef=(cid,id)=>doc(db,"chats",cid,"messages",id);
let stLast=0,stBusy=false;
const agoTxt=t=>{const d=Date.now()-t;if(d<6e4)return"только что";if(d<36e5)return Math.floor(d/6e4)+" мин назад";if(d<864e5)return Math.floor(d/36e5)+" ч назад";return Math.floor(d/864e5)+" дн назад"};
async function storyInfo(id,force){
  const c=stCache.get(id);if(!force&&c&&Date.now()-c.t<600000)return c.v;
  let v=null;
  try{const s=await getDoc(CH(stCid(id)));if(s.exists()){const d=s.data();v={sx:+d.sx||0,members:d.members||[]}}}catch{}
  stCache.set(id,{t:Date.now(),v});stSave();return v;
}
function stSched(){if(Date.now()-stLast>600000&&!stBusy&&!document.hidden){stLast=Date.now();drawStories()}}
async function drawStories(){
  const bar=E("stbar");if(!bar||!uid||!prof)return;stBusy=true;
  try{
    const ids=new Set(prof.contacts||[]);listData.forEach(({e})=>{if(e&&e.dm&&e.u&&e.u.id&&e.u.id!==uid)ids.add(e.u.id)});
    const mine=await storyInfo(uid),act=[];
    await Promise.all([...ids].slice(0,30).map(async id=>{const v=await storyInfo(id);if(v&&v.sx>Date.now())act.push({id,sx:v.sx})}));
    const seenOf=id=>((Lx.svx||{})[id]||0);
    act.sort((a,b)=>(seenOf(a.id)>=a.sx)-(seenOf(b.id)>=b.sx)||b.sx-a.sx);
    const us=await Promise.all(act.map(x=>getUser(x.id,60000)));
    bar.replaceChildren();
    const my=h("button","sti2 my"),has=mine&&mine.sx>Date.now(),w0=h("div","stav"+(has?" on":" add"));
    w0.append(av(prof,56));const plus=h("span","stp");plus.innerHTML=SV("plus");w0.append(plus);
    my.append(w0,h("span","stn","Моя история"));
    my.onclick=()=>{if(has)openStories(uid);else storyCreate()};plus.onclick=e=>{e.stopPropagation();storyCreate()};bar.append(my);
    act.forEach((x,k)=>{
      if((Lx.sthide||{})[us[k].id]>=x.sx)return;
      const u=us[k],b=h("button","sti2"),seen=seenOf(x.id)>=x.sx,w=h("div","stav on"+(seen?" seen":""));
      w.append(av(u,56));b.append(w,h("span","stn",(u.name||"").split(" ")[0]));b.onclick=()=>openStories(x.id);bar.append(b);
    });
    bar.classList.toggle("nost",!act.length&&!has);
    if(mine&&mine.sx>0&&mine.sx<Date.now())storyCleanup();
  }catch{}
  stBusy=false;
}
async function storyCleanup(){
  const k="maqw_stc_"+uid;if(Date.now()-LS.g(k,0)<864e5)return;LS.s(k,Date.now());
  try{const cid=stCid(uid),r=await getDocs(query(collection(db,"chats",cid,"messages"),orderBy("createdAt"),limit(30)));
    await Promise.all(r.docs.filter(d=>(+d.data().exp||0)<Date.now()).map(d=>deleteDoc(d.ref)));
    if(r.size<30){await updateDoc(CH(cid),{sx:0});stDrop(uid)}}catch{}
}
async function openStories(aid){
  const cid=stCid(aid);
  try{
    const info=await storyInfo(aid,true);
    if(!info||info.sx<=Date.now())return toast("Активных историй нет");
    if(aid!==uid&&!info.members.includes(uid))await updateDoc(CH(cid),{members:arrayUnion(uid)});
    const r=await getDocs(query(collection(db,"chats",cid,"messages"),orderBy("createdAt","desc"),limit(30))),now=Date.now();
    const items=r.docs.map(d=>({id:d.id,...d.data({serverTimestamps:"estimate"})})).filter(x=>x.type==="story"&&(+x.exp||0)>now).reverse();
    if(!items.length)return toast("Историй уже нет");
    storyViewer(aid,cid,items);
  }catch(e){toast("Не удалось открыть историю: "+(e.code||e.message))}
}
async function storyThumb(it,video){
  try{let src=video;if(it.k!=="vid"){src=new Image();src.src=it.data;await src.decode()}
    const w=src.videoWidth||src.naturalWidth,hh=src.videoHeight||src.naturalHeight;if(!w)return"";
    const cv=document.createElement("canvas"),k=Math.min(w,hh);cv.width=cv.height=72;cv.getContext("2d").drawImage(src,(w-k)/2,(hh-k)/2,k,k,0,0,72,72);return cv.toDataURL("image/jpeg",.7)}
  catch{return""}
}
async function openStoryRef(r){
  try{const d=await getDoc(stRef(r.c,r.id)),x=d.exists()&&d.data({serverTimestamps:"estimate"});
    if(!x||x.type!=="story"||(+x.exp||0)<=Date.now())return toast("История недоступна");
    storyViewer(r.a,r.c,[{id:d.id,...x}])}
  catch{toast("История недоступна")}
}
function storyViewer(aid,cid,items){
  closeOv();const own=aid===uid;
  const root=h("div","svw"),bgb=h("div","svbg"),top=h("div","svtop"),bars=h("div","svbars"),hd=h("div","svhd"),md=h("div","svmd"),cap=h("div","svcap"),bot=h("div","svbot");
  let idx=0,t0=0,dur=6000,paused=false,pAt=0,raf=0,closed=false,vEl=null,down=null,viewsLbl=null;
  const fills=items.map(()=>{const s=h("span","svb"),i=h("i");s.append(i);bars.append(s);return i});
  const ago=h("small","","");
  const xb=mkB("close","ibtn svx","Закрыть");xb.onclick=()=>close();
  const hdBox=h("div","svwho");hd.append(hdBox,xb);
  getUser(aid,60000).then(u=>{hdBox.replaceChildren();const a=av(u,40);const t=h("div","svt");t.append(nmEl(u,"b"),ago);hdBox.append(a,t);hdBox.onclick=()=>{close();openProfile(aid)}});
  let likeSync=null;
  const hold=()=>{const t=setInterval(()=>{if(closed||E("ov").style.display==="none"){clearInterval(t);resume()}},250)};
  {const mb=mkB("more","ibtn svx svmore","Меню");mb.onpointerdown=mb.onpointerup=e=>e.stopPropagation();
    mb.onclick=e=>{e.stopPropagation();pause();const it=items[idx];menu(own?[
      {i:"eye",t:"Просмотры",f:async()=>{await stViews(cid,it);hold()}},
      {i:"download",t:"Сохранить",f:()=>dl(it.data,"maqw_story."+(it.k==="vid"?(/^data:video\/mp4/.test(it.data)?"mp4":"webm"):"jpg"))},
      {i:"trash",t:"Удалить историю",d:1,f:()=>stDelete(it)}
    ]:[{i:"bellx",t:"Скрыть истории автора",f:()=>{(Lx.sthide||(Lx.sthide={}))[aid]=Math.max(...items.map(x=>+x.exp||0));saveL();close();toast("Скрыто до новых историй")}}]);hold()};
    hd.insertBefore(mb,xb)}
  if(own){
    viewsLbl=h("button","svviews");viewsLbl.type="button";viewsLbl.onclick=e=>{e.stopPropagation();pause();stViews(cid,items[idx]).then(hold)};bot.append(viewsLbl);
  }else{
    const rp=h("div","svrep"),inp=h("input","svin");inp.placeholder="Ответить на историю…";inp.maxLength=200;inp.onfocus=()=>pause();inp.onblur=()=>resume();
    const sb=mkB("send","ibtn svsend","Отправить");const send=async()=>{const t=inp.value.trim();if(!t)return;inp.value="";try{const it=items[idx],au=await getUser(aid,60000).catch(()=>({})),th=await storyThumb(it,vEl);
      await post({cid:dmId(aid),type:"dm",members:[uid,aid]},{type:"text",text:t,sr:{a:aid,c:cid,id:it.id,k:it.k,n:au.name||"",th,cap:(it.text||"").slice(0,80)}},"Ответ на историю: "+t.slice(0,60));toast("Ответ отправлен")}catch(e){toast("Не отправилось: "+(e.code||e.message))}};
    sb.onclick=e=>{e.stopPropagation();send()};inp.onkeydown=e=>{if(e.key==="Enter")send()};const pill=h("div","svcap6"),like=mkB("heart","svib like","Реакция"),cnt=h("small");
    const shr=mkB("forward","svib","Переслать");shr.onclick=e=>{e.stopPropagation();const it=items[idx];pause();fwd({type:"image",story:1,from:aid,data:it.data,w:it.w,h:it.h,...(it.k==="vid"?{video:1,gif:true}:{})});hold()};
    const shut=()=>{if(!pill.classList.contains("on"))return;pill.classList.remove("on");resume()};
    likeSync=it=>{const r=it.reactions||{},keys=Object.keys(r).filter(k=>k[0]==="r"),n=keys.reduce((t,k)=>t+r[k].length,0),my=keys.find(k=>r[k].includes(uid)),sig=it.id+"|"+n+"|"+my;
      if(like._s===sig)return;like._s=sig;like.innerHTML=my?rxAni(+my.slice(1)):SV("heart");like.classList.toggle("act",!!my);cnt.textContent=n||"";like.append(cnt)};
    like.onclick=e=>{e.stopPropagation();if(pill.classList.contains("on"))return shut();const it=items[idx];if(stMine(it).length){stReact(cid,it,null,()=>likeSync(items[idx]));return}pause();pill.classList.add("on")};
    QUICK.slice(0,6).forEach((i,k)=>{const b=h("button");b.type="button";b.style.setProperty("--i",k);b.innerHTML=rxAni(i);b.onclick=e=>{e.stopPropagation();if(stReact(cid,items[idx],i,()=>likeSync(items[idx])))fly(rxNode(i),b);shut()};pill.append(b)});
    pill.onpointerdown=pill.onpointerup=rp.onpointerdown=rp.onpointerup=e=>e.stopPropagation();inp.addEventListener("focus",()=>pill.classList.remove("on"));
    sb.classList.add("svsend2");rp.append(inp,sb,shr,like);bot.append(pill,rp);
  }
  const fly=(node,from)=>{const r=from.getBoundingClientRect(),f=h("div","svfly");f.append(node);f.style.left=(r.left+r.width/2)+"px";f.style.top=r.top+"px";document.body.append(f);setTimeout(()=>f.remove(),1200)};
  const pause=()=>{if(paused)return;paused=true;pAt=performance.now();vEl&&vEl.pause()};
  const resume=()=>{if(!paused)return;t0+=performance.now()-pAt;paused=false;vEl&&vEl.play&&vEl.play().catch(()=>{})};
  let sndOn=true,blocked=false,eat=false;
  const sb2=h("button","ibtn svx");sb2.type="button";sb2.onpointerdown=sb2.onpointerup=e=>e.stopPropagation();
  const hasSnd=()=>{const it=items[idx];return it.snd!==false};
  const sndIcon=()=>{sb2.style.display=items[idx].k==="vid"?"":"none";const on=sndOn&&!blocked&&hasSnd();sb2.innerHTML=SV(on?"sndon":"sndoff");sb2.setAttribute("aria-label",on?"Выключить звук":"Включить звук")};
  sb2.onclick=e=>{e.stopPropagation();if(!hasSnd())return toast("Автор выключил звук");sndOn=blocked?true:!sndOn;blocked=false;if(vEl){vEl.muted=!sndOn;if(!paused)vEl.play().catch(()=>{})}sndIcon()};
  hd.insertBefore(sb2,hd.querySelector(".svmore"));
  const tick=now=>{if(closed)return;if(!paused){const p=Math.min(1,(now-t0)/dur);fills[idx].style.width=(p*100)+"%";if(p>=1){show(idx+1);return}}raf=requestAnimationFrame(tick)};
  const show=n=>{
    if(n>=items.length)return close();if(n<0)n=0;idx=n;const it=items[n];
    fills.forEach((f,k)=>f.style.width=k<n?"100%":"0%");md.replaceChildren();vEl=null;
    if(it.k==="vid"){const v=document.createElement("video");v.src=it.data;v.muted=!sndOn||it.snd===false;v.playsInline=true;v.setAttribute("playsinline","");v.loop=true;v.autoplay=true;v.className="svm";queueMicrotask(()=>{if(vEl===v)v.play().catch(()=>{if(vEl!==v||v.muted)return;blocked=true;v.muted=true;sndIcon();v.play().catch(()=>{})})});v.addEventListener("playing",()=>{if(vEl===v)t0=performance.now()},{once:true});md.append(v);v.play&&v.play().catch(()=>{});vEl=v;dur=Math.min(60000,Math.max(2500,it.dur||6000));bgb.style.backgroundImage="none"}
    else{const i=h("img","svm");i.src=it.data;i.draggable=false;md.append(i);dur=6000;bgb.style.backgroundImage="url("+it.data+")"}
    cap.textContent=it.text||"";cap.style.display=it.text?"block":"none";ago.textContent=agoTxt(ms(it.createdAt));
    t0=performance.now();paused=false;cancelAnimationFrame(raf);raf=requestAnimationFrame(tick);
    sndIcon();if(likeSync)likeSync(it);
    if(own&&viewsLbl){const w=((it.reactions&&it.reactions.w)||[]).length;viewsLbl.replaceChildren(mkI("eye"),document.createTextNode(" "+w+" "+(w===1?"просмотр":"просмотров")))}
    else if(!own&&!ghostOn(prof)&&!stSeen()[it.id]){stSeen()[it.id]=1;trimObj(stSeen(),500);saveL();updateDoc(stRef(cid,it.id),{"reactions.w":arrayUnion(uid)}).catch(()=>{})}
  };
  const close=()=>{
    if(closed)return;closed=true;cancelAnimationFrame(raf);vEl&&vEl.pause();
    if(!own){const mx=Math.max(...items.map(x=>+x.exp||0));(Lx.svx||(Lx.svx={}))[aid]=Math.max((Lx.svx[aid]||0),(stCache.get(aid)&&stCache.get(aid).v&&stCache.get(aid).v.sx)||mx);saveL()}
    root.classList.add("out");setTimeout(()=>{root.remove();drawStories()},220);document.removeEventListener("keydown",kd);
  };
  const kd=e=>{if(e.key==="Escape")close();else if(e.key==="ArrowRight")show(idx+1);else if(e.key==="ArrowLeft")show(idx-1)};document.addEventListener("keydown",kd);
  const onDown=e=>{if(e.target.closest("button,input"))return;if(blocked&&vEl){blocked=false;eat=true;vEl.muted=false;vEl.play().catch(()=>{});sndIcon()}down={x:e.clientX,y:e.clientY,t:performance.now()};pause()};
  const onMove=e=>{if(!down)return;const dy=e.clientY-down.y;if(dy>0)md.style.transform="translateY("+Math.min(dy,300)+"px) scale("+(1-Math.min(dy,300)/1400)+")";if(dy>130){down=null;md.style.transform="";close()}};
  const onUp=e=>{if(!down)return;const dt=performance.now()-down.t,dx=Math.abs(e.clientX-down.x),dy=Math.abs(e.clientY-down.y);md.style.transform="";const x=e.clientX;down=null;resume();
    if(eat){eat=false;return}if(dt<260&&dx<14&&dy<14){const w=root.getBoundingClientRect().width;if(x<w*.32)show(idx-1);else show(idx+1)}};
  root.addEventListener("pointerdown",onDown);root.addEventListener("pointermove",onMove);root.addEventListener("pointerup",onUp);root.addEventListener("pointercancel",()=>{down=null;md.style.transform="";resume()});
  top.append(bars,hd);root.append(bgb,md,top,cap,bot);document.body.append(root);
  requestAnimationFrame(()=>root.classList.add("in"));show(0);
}
const stMine=it=>Object.keys(it.reactions||{}).filter(k=>k[0]==="r"&&(it.reactions[k]||[]).includes(uid));
function stReact(cid,it,i,sync){
  const before=it.reactions,rx={...(it.reactions||{})},prev=stMine(it),key=i==null?null:"r"+i,add=!!key&&!prev.includes(key),up={};
  prev.forEach(k=>{up["reactions."+k]=arrayRemove(uid);rx[k]=rx[k].filter(x=>x!==uid)});
  if(add){up["reactions."+key]=arrayUnion(uid);rx[key]=[...(rx[key]||[]),uid]}
  it.reactions=rx;sync&&sync();
  if(Object.keys(up).length)updateDoc(stRef(cid,it.id),up).catch(()=>{it.reactions=before;sync&&sync();toast("Не удалось поставить реакцию")});
  return add;
}
async function stViews(cid,it){
  try{
    const s=await getDoc(stRef(cid,it.id)),rx=(s.data()||{}).reactions||{},ws=Array.isArray(rx.w)?rx.w:[];
    closeOv();const b=h("div","glass mdl col stvl");b.append(h("h3","","Просмотры истории"),h("div","sub",ws.length+" "+(ws.length===1?"человек":"человек")));
    const us=await Promise.all(ws.slice(0,80).map(i=>getUser(i,60000)));
    if(!us.length)b.append(h("div","sub hint","Пока никто не смотрел"));
    us.forEach(u=>{const k=Object.keys(rx).find(x=>x[0]==="r"&&(rx[x]||[]).includes(u.id)),r=urow(u,"@"+u.username);r.style.marginBottom="6px";if(k)r.append(rxNode(+k.slice(1)));b.append(r)});
    const ok=h("button","btn g","Закрыть");ok.onclick=closeOv;b.append(ok);ov(b);
  }catch(e){toast("Ошибка: "+(e.code||e.message))}
}
async function stDelete(it){
  const cid=stCid(uid);
  if(!await uiConfirm("Удалить эту историю?",{danger:1,ok:"Удалить"}))return;
  try{await deleteDoc(stRef(cid,it.id));
    const r=await getDocs(query(collection(db,"chats",cid,"messages"),orderBy("createdAt","desc"),limit(30))),now=Date.now();
    const mx=Math.max(0,...r.docs.map(d=>d.data()).filter(x=>x.type==="story"&&(+x.exp||0)>now).map(x=>+x.exp));
    await updateDoc(CH(cid),{sx:mx});stDrop(uid);toast("История удалена");const v=document.querySelector(".svw");v&&v.remove();drawStories();
  }catch(e){toast("Ошибка: "+(e.code||e.message))}
}
/* --- создание --- */
function storyCreate(){
  if(!plusOn(uid))return plusModal("Истории");
  const f=document.createElement("input");f.type="file";f.accept="image/*,video/*";
  f.onchange=()=>{const x=f.files[0];if(x)withFile(x,storyEditor)};f.click();
}
const STF={none:["Оригинал",""],warm:["Тёплый","sepia(.35) saturate(1.3) hue-rotate(-8deg)"],cool:["Холод","saturate(1.15) hue-rotate(12deg) brightness(1.03)"],bw:["Ч/Б","grayscale(1) contrast(1.1)"],vivid:["Яркий","saturate(1.7) contrast(1.1)"],fade:["Выцвет","contrast(.85) brightness(1.1) saturate(.8)"]};
function storyEditor(file){
  closeOv();const isV=file.type.startsWith("video/"),st={f:"none",h:24,tool:""},items=[],url=URL.createObjectURL(file);
  const root=h("div","se"),stage=h("div","se-stage"),cv=h("canvas"),top=h("div","se-top"),tools=h("div","se-tools"),panel=h("div","se-panel"),bot=h("div","se-bot");
  const med=isV?h("video","se-med v"):h("img","se-med");med.src=url;
  if(isV){med.muted=med.autoplay=med.playsInline=true;med.setAttribute("playsinline","")}
  cv.width=540;cv.height=960;const x=cv.getContext("2d");
  let a=0,b=0,D=0,orig=true,music=null,drag0=false,busy=false;
  const close=()=>{med.pause&&med.pause();music&&(music.el.pause(),URL.revokeObjectURL(music.url));URL.revokeObjectURL(url);root.remove()};
  const vb=h("div","se-vid");
  if(isV){
    const row=h("div","se-vrow"),mrow=h("div","se-vrow"),info=h("div"),tr=h("div","se-trim"),sel=h("i");
    const lbl=(n,ic,txt)=>{n.innerHTML=SV(ic);if(txt)n.append(h("span","",txt))};
    const mk=(p,ic,txt,f)=>{const n=h("button");lbl(n,ic,txt);n.type="button";n.onclick=f;p.append(n);return n};
    const range=(min,max,val,label)=>{const n=h("input");n.type="range";n.min=min;n.max=max;n.step=.1;n.value=val;n.setAttribute("aria-label",label);return n};
    const ia=range(0,1,0,"Начало"),ib=range(0,1,1,"Конец"),vol=range(0,1,1,"Громкость музыки"),pick=h("input");
    vol.step=.05;pick.type="file";pick.accept="audio/*,.mp3,.wav,.ogg";pick.hidden=true;
    const fmt=s=>Math.floor(s/60)+":"+String(Math.floor(s%60)).padStart(2,"0");
    const show=()=>{ia.value=a;ib.value=b;sel.style.left=a/D*100+"%";sel.style.width=(b-a)/D*100+"%";info.textContent=fmt(a)+" – "+fmt(b)+" · "+Math.round(b-a)+" с (макс. 5)"};
    const play=()=>{med.muted=!orig;med.play().catch(()=>{med.muted=true;med.play().catch(()=>{})});music&&music.el.play().catch(()=>{})};
    const restart=()=>{med.currentTime=a;if(music)music.el.currentTime=0;play()};
    const snd=mk(row,"sndon","Звук видео: Вкл",()=>{orig=!orig;lbl(snd,orig?"sndon":"sndoff",orig?"Звук видео: Вкл":"Звук видео: Выкл");play()});
    mk(row,"music","Добавить аудио",()=>pick.click());
    const name=h("span");name.style.cssText="max-width:35%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap";
    const drop=()=>{if(music){music.el.pause();URL.revokeObjectURL(music.url);music=null}mrow.style.display="none"};
    mrow.style.display="none";mrow.append(name,vol);mk(mrow,"close","",drop).setAttribute("aria-label","Убрать аудио");
    vol.oninput=()=>{if(music)music.el.volume=+vol.value};
    pick.onchange=()=>{const f=pick.files[0];pick.value="";if(!f)return;drop();const u=URL.createObjectURL(f),el=new Audio(u);el.loop=true;el.volume=+vol.value;music={file:f,url:u,el};name.textContent=f.name;mrow.style.display="";restart()};
    [ia,ib].forEach(inp=>{
      inp.oninput=()=>{if(!D)return;drag0=true;med.pause();music&&music.el.pause();const v=+inp.value,min=Math.min(1,D);
        if(inp===ia){a=Math.min(v,D-min);if(b-a>5)b=a+5;if(b-a<min)b=a+min}
        else{b=Math.max(v,min);if(b-a>5)a=b-5;if(b-a<min)a=b-min}
        med.currentTime=inp===ia?a:Math.max(a,b-.05);show()};
      inp.onchange=()=>{drag0=false;restart()}});
    tr.append(sel,ia,ib);vb.append(info,tr,row,mrow,pick);
    const loop=()=>{if(!root.isConnected)return;if(D&&!drag0&&!busy&&(med.currentTime>=b-.03||med.ended))restart();requestAnimationFrame(loop)};
    med.onloadedmetadata=async()=>{if(D){med.currentTime=a;play();return}await fixDur(med);D=isFinite(med.duration)&&med.duration>0?med.duration:60;a=0;b=Math.min(5,D);ia.max=ib.max=D;show();restart();requestAnimationFrame(loop)};
  }
  const box=t=>{x.font="700 "+t.s+"px "+t.font;const w=x.measureText(t.v).width+28;return[t.x-w/2,t.y-t.s*.75,w,t.s*1.5]};
  const draw=()=>{x.clearRect(0,0,540,960);items.forEach(t=>{
    if(t.k==="line"){x.strokeStyle=t.c;x.lineWidth=t.w;x.lineCap=x.lineJoin="round";x.beginPath();t.p.forEach((p,n)=>n?x.lineTo(...p):x.moveTo(...p));x.lineTo(...t.p[t.p.length-1]);x.stroke()}
    else if(t.k==="st"){if(t.img.complete)x.drawImage(t.img,t.x-80,t.y-80,160,160)}
    else if(t.v){const[a,b,w,hh]=box(t);if(t.bg){x.fillStyle=t.c==="#000000"?"#ffffffdd":"#000000aa";x.beginPath();x.roundRect?x.roundRect(a,b,w,hh,16):x.rect(a,b,w,hh);x.fill()}x.fillStyle=t.c;x.textAlign="center";x.textBaseline="middle";x.fillText(t.v,t.x,t.y)}})};
  let drag=null,pen={c:"#ffffff",w:10},txt=null;
  const pos=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)*540/r.width,(e.clientY-r.top)*960/r.height]};
  cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);const[px,py]=pos(e);
    if(st.tool==="pen"){drag={k:"line",c:pen.c,w:pen.w,p:[[px,py]]};items.push(drag);draw();return}
    drag=[...items].reverse().find(t=>{if(t.k==="st")return Math.abs(px-t.x)<80&&Math.abs(py-t.y)<80;if(t.k!=="tx"||!t.v)return false;const[a,b,w,hh]=box(t);return px>a&&px<a+w&&py>b&&py<b+hh})||null};
  cv.onpointermove=e=>{if(!drag)return;const[px,py]=pos(e);if(drag.k==="line")drag.p.push([px,py]);else{drag.x=px;drag.y=py}draw()};
  cv.onpointerup=cv.onpointercancel=()=>drag=null;
  const btn=(p,t,f,c)=>{const b=h("button",c||"",t);b.type="button";b.onclick=f;p.append(b);return b};
  const dots=(cur,f)=>["#ffffff","#000000","#f43f5e","#fbbf24","#34d399","#38bdf8","#a855f7"].forEach(c=>{const d=btn(panel,"",()=>f(c),"se-dot"+(c===cur?" on":""));d.style.background=c;d.setAttribute("aria-label","Цвет "+c);d.addEventListener("click",()=>panel.querySelectorAll(".se-dot").forEach(y=>y.classList.toggle("on",y===d)))});
  const open=k=>{st.tool=st.tool===k?"":k;panel.replaceChildren();tools.querySelectorAll("button").forEach(b=>b.classList.toggle("on",b.dataset.t===st.tool));
    if(st.tool==="tx"){txt={k:"tx",v:"",x:270,y:420,s:44,c:"#ffffff",bg:true,font:"system-ui,sans-serif"};items.push(txt);
      const i=h("input","se-in");i.placeholder="Введите текст";i.maxLength=40;i.oninput=()=>{txt.v=i.value;draw()};panel.append(i);
      [["Aa","system-ui,sans-serif"],["Aa","Georgia,serif"],["Aa","monospace"]].forEach(([t,f])=>{btn(panel,t,()=>{txt.font=f;draw()}).style.fontFamily=f});
      btn(panel,"Подложка",()=>{txt.bg=!txt.bg;draw()});dots(txt.c,c=>{txt.c=c;draw()});i.focus()}
    if(st.tool==="pen"){[[5,"Тонко"],[10,"Средне"],[22,"Толсто"]].forEach(([w,t])=>btn(panel,t,()=>pen.w=w));dots(pen.c,c=>pen.c=c);btn(panel,"Отменить",()=>{for(let n=items.length-1;n>=0;n--)if(items[n].k==="line"){items.splice(n,1);break}draw()})}
    if(st.tool==="st")Object.keys(CRM).forEach(k=>{const img=new Image();img.src=svgUri(k).replace("%3Csvg%20","%3Csvg%20width%3D%22200%22%20height%3D%22200%22%20");const b=btn(panel,"",()=>{items.push({k:"st",img,x:270,y:480});draw();open("st")},"se-st");b.append(img.cloneNode())});
    if(st.tool==="fx")Object.keys(STF).forEach(k=>btn(panel,STF[k][0],()=>{st.f=k;med.style.filter=STF[k][1]||""}))};
  btn(top,"",close,"se-x").innerHTML=SV("close");top.firstChild.setAttribute("aria-label","Закрыть");[["tx","txtaa"],["pen","edit"],["st","smile"],["fx","sparkle"]].forEach(([k,ic])=>{const b=btn(tools,"",()=>open(k));b.innerHTML=SV(ic);b.dataset.t=k;b.setAttribute("aria-label",{tx:"Текст",pen:"Кисть",st:"Стикеры",fx:"Фильтры"}[k])});top.append(tools);
  const cap=h("input","se-in");cap.placeholder="Добавить подпись...";cap.maxLength=120;
  const dur=h("select","se-dur");[6,12,24,48].forEach(n=>{const o=h("option","",n+" ч");o.value=n;o.selected=n===24;dur.append(o)});
  const ok=btn(null||bot,"Опубликовать",async()=>{ok.disabled=true;ok.textContent="Готовлю…";
    try{let m;const paint=(g,W,H)=>g.drawImage(cv,0,0,W,H);
      if(isV){
        if(!D)throw new Error("видео ещё загружается");
        const len=b-a,useOrig=orig,mus=music,has=useOrig||!!mus;
        const ac=has?new(window.AudioContext||window.webkitAudioContext)():null;
        busy=true;med.pause();mus&&mus.el.pause();
        try{const s=document.createElement("canvas");s.width=270;s.height=480;const k=Math.max(270/med.videoWidth,480/med.videoHeight),w=med.videoWidth*k,hh=med.videoHeight*k;s.getContext("2d").drawImage(med,(270-w)/2,(480-hh)/2,w,hh);med.poster=s.toDataURL("image/jpeg",.7)}catch{}
        med.removeAttribute("src");med.load();
        try{
          ac&&ac.resume();
          const buf=mus?await ac.decodeAudioData(await mus.file.arrayBuffer()):null;
          let r;
          for(const q of [1,.6]){
            r=await recClip(file,{W:360,H:640,max:len,start:a,audio:has?{ac,orig:useOrig,buf,vol:mus?mus.el.volume:0}:null,filter:STF[st.f][1],post:g=>paint(g,360,640),bps:Math.floor((Math.min(900000,5e6/len)-(has?24000:0))*q),onP:p=>ok.textContent=p+"%"});
            if(r.data.length<=950000)break;
          }
          if(r.data.length>950000)throw new Error("видео слишком тяжёлое, выбери другой отрезок");
          m={k:"vid",data:r.data,w:r.w,h:r.h,dur:r.dur,startTime:0,endTime:Math.min(5,r.dur/1000),isMuted:!useOrig,snd:has};
        }finally{busy=false;ac&&ac.close();med.src=url}
      }
      else{await med.decode().catch(()=>{});const o=document.createElement("canvas");o.width=720;o.height=1280;const g=o.getContext("2d");g.fillStyle="#000";g.fillRect(0,0,720,1280);
        const k=Math.min(720/med.naturalWidth,1280/med.naturalHeight),w=med.naturalWidth*k,hh=med.naturalHeight*k;if(STF[st.f][1]&&"filter" in g)g.filter=STF[st.f][1];g.drawImage(med,(720-w)/2,(1280-hh)/2,w,hh);g.filter="none";paint(g,720,1280);
        let q=.82,d=o.toDataURL("image/jpeg",q);while(d.length>420000&&q>.35){q-=.1;d=o.toDataURL("image/jpeg",q)}m={k:"img",data:d,w:720,h:1280}}
      m.text=cap.value.trim();await storyPost(m,+dur.value);close();
    }catch(e){ok.disabled=false;ok.textContent="Опубликовать";toast("Не получилось: "+(e.code||e.message||e))}},"se-ok");
  bot.prepend(cap,dur);stage.append(med,cv);root.append(top,stage,panel,...(isV?[vb]:[]),bot);document.body.append(root);
}
async function storyImg(img,f){
  await (img.decode?img.decode().catch(()=>{}):Promise.resolve());
  const k=Math.min(1,1080/Math.max(img.naturalWidth,img.naturalHeight)),w=Math.round(img.naturalWidth*k),hh=Math.round(img.naturalHeight*k),c=document.createElement("canvas");c.width=w;c.height=hh;
  const x=c.getContext("2d");if(STF[f][1]&&"filter" in x)x.filter=STF[f][1];x.drawImage(img,0,0,w,hh);
  let q=.8,d=c.toDataURL("image/jpeg",q);while(d.length>420000&&q>.4){q-=.1;d=c.toDataURL("image/jpeg",q)}
  if(d.length>700000)throw new Error("фото слишком тяжёлое");return{d,w,h:hh};
}
async function recClip(file,o){
  const url=URL.createObjectURL(file),v=document.createElement("video"),au=o.audio,srcs=[],sleep=ms=>new Promise(r=>setTimeout(r,ms));
  let alive=true;
  v.muted=v.defaultMuted=v.playsInline=true;v.setAttribute("playsinline","");v.preload="auto";
  /* элемент в документе, иначе телефон может остановить «невидимое» видео */
  v.style.cssText="position:fixed;left:0;bottom:0;width:2px;height:2px;opacity:.01;pointer-events:none";document.body.append(v);
  try{
    for(let n=0;;n++){
      try{await new Promise((res,rej)=>{v.onloadedmetadata=res;v.onerror=()=>rej(new Error("не удалось открыть видео (код "+(v.error&&v.error.code)+")"));if(n)v.load();else v.src=url});break}
      catch(e){if(n>=2)throw e;await sleep(600)}
    }
    await fixDur(v);
    const start=o.start||0,max=Math.min(o.max,isFinite(v.duration)&&v.duration>0?v.duration-start:o.max),W=o.W,H=o.H,cv=document.createElement("canvas");cv.width=W;cv.height=H;
    const x=cv.getContext("2d"),stream=cv.captureStream&&cv.captureStream(30);
    /* звук берётся прямо из файла, а не из видеоэлемента: так видео не подвисает */
    if(au){
      const add=(buf,vol,loop,off)=>{const node=au.ac.createBufferSource(),g=au.ac.createGain();node.buffer=buf;node.loop=loop;g.gain.value=vol;node.connect(g).connect(out);srcs.push({node,off})},out=au.ac.createMediaStreamDestination();
      if(au.orig){try{add(await au.ac.decodeAudioData(await file.arrayBuffer()),1,false,start)}catch{toast("Звук из этого видео извлечь не удалось")}}
      if(au.buf)add(au.buf,au.vol,true,0);
      if(srcs.length&&stream)out.stream.getAudioTracks().forEach(k=>stream.addTrack(k));
    }
    const mime=(srcs.length?["video/webm;codecs=vp8,opus","video/webm","video/mp4"]:["video/webm;codecs=vp8","video/webm","video/mp4"]).find(m=>window.MediaRecorder&&MediaRecorder.isTypeSupported&&MediaRecorder.isTypeSupported(m));
    if(!mime||!stream)throw new Error("браузер не умеет записывать видео");
    const vw=v.videoWidth,vh=v.videoHeight,sc=Math.max(W/vw,H/vh),dw=vw*sc,dh=vh*sc;
    const frame=()=>{if(v.readyState<2)return;try{if(o.filter&&"filter" in x)x.filter=o.filter;x.drawImage(v,(W-dw)/2,(H-dh)/2,dw,dh);x.filter="none";o.post&&o.post(x)}catch{}};
    const draw=()=>{if(!alive)return;frame();requestAnimationFrame(draw)};
    if(start>0)await new Promise(r=>{v.onseeked=r;v.currentTime=start;setTimeout(r,2000)});
    if(au)await au.ac.resume();
    await v.play();
    /* запись начинается только когда видео реально пошло */
    const from=v.currentTime;
    for(let n=0;v.currentTime<=from&&!v.ended;n++){if(n>100)throw new Error("телефон не смог проиграть видео");await sleep(50)}
    const rec=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:o.bps,...(srcs.length?{audioBitsPerSecond:24000}:{})}),ch=[];
    rec.ondataavailable=e=>e.data&&e.data.size&&ch.push(e.data);const done=new Promise(r=>{rec.onstop=r});
    draw();rec.start(200);
    srcs.forEach(s=>s.node.start(0,s.off?v.currentTime:0));
    let last=v.currentTime,stall=0;
    while(v.currentTime<start+max-.04&&!v.ended){
      await sleep(50);
      const now=v.currentTime;
      if(now===last){
        stall+=50;
        if(stall>=300&&rec.state==="recording"){rec.pause();au&&au.ac.suspend()}
        if(stall>6000)throw new Error("видео зависло при обработке, попробуй ещё раз");
      }else{
        stall=0;last=now;
        if(rec.state==="paused"){rec.resume();au&&au.ac.resume()}
      }
      o.onP&&o.onP(Math.min(99,Math.max(0,Math.round((now-start)/max*100))));
    }
    const len=Math.max(.5,Math.min(max,v.currentTime-start));
    if(rec.state==="paused")rec.resume();
    rec.stop();await done;
    const data=await new Promise((res,rej)=>{const fr=new FileReader();fr.onload=()=>res(fr.result);fr.onerror=rej;fr.readAsDataURL(new Blob(ch,{type:mime.split(";")[0]}))});
    return{data,w:W,h:H,dur:Math.round(len*1000)};
  }finally{
    alive=false;srcs.forEach(s=>{try{s.node.stop()}catch{}});v.pause();v.remove();URL.revokeObjectURL(url);
  }
}
async function storyPost(m,hours){
  if(!plusOn(uid))return plusModal("Истории");
  const cid=stCid(uid),ref=CH(cid),exp=Date.now()+hours*3600e3;
  let ex=false;try{ex=(await getDoc(ref)).exists()}catch(e){if(e.code!=="permission-denied")throw e}
  if(!ex)await setDoc(ref,{type:"channel",title:"Истории",owner:uid,admins:[uid],members:[uid],public:true,story:true,avatar:"",last:"",lastAt:serverTimestamp(),createdAt:serverTimestamp(),sx:0});
  await addDoc(collection(db,"chats",cid,"messages"),{from:uid,type:"story",createdAt:serverTimestamp(),exp,...m});
  const old=await storyInfo(uid,true);await updateDoc(ref,{sx:Math.max(exp,(old&&old.sx)||0)});
  stDrop(uid);stLast=0;toast("История опубликована");drawStories();
}

/* ===== каналы: просмотры, комментарии, статистика ===== */
const viewsOf=m=>(m.reactions&&Array.isArray(m.reactions.w)?m.reactions.w:[]).length;
const cmCount=m=>cmList(m).length+Math.max(0,(m.reactions&&+m.reactions.n)||0);
const cmList=m=>(m.reactions&&Array.isArray(m.reactions.q)?m.reactions.q:[]).filter(x=>typeof x==="string"&&x.split("|").length>=3).map(raw=>{const i=raw.indexOf("|"),j=raw.indexOf("|",i+1);return{u:raw.slice(0,i),t:+raw.slice(i+1,j),x:raw.slice(j+1),raw}});
const cmWord=n=>{const a=n%10,b2=n%100;return a===1&&b2!==11?"комментарий":a>=2&&a<=4&&(b2<10||b2>=20)?"комментария":"комментариев"};
function chFoot(c,id,m){
  if(c.type!=="channel")return null;
  if(!c.data||c.data.cm===false)return null;
  const f=h("div","chf");
  if(c.data&&c.data.cm!==false){
    const n=cmCount(m),b=h("button","chc");b.type="button";b.append(mkI("chat"),h("span","chc-av"),h("span","chc-t",n?n+" "+cmWord(n):"Прокомментировать"),h("span","chc-a","›"));
    b.onclick=e=>{e.stopPropagation();openComments(id)};f.append(b);
    const who=n?[...new Set([...cmList(m).map(y=>y.u),...((m.reactions&&m.reactions.nu)||[])])].slice(-3):[];
    if(who.length)Promise.all(who.map(u=>getUser(u,60000))).then(us=>b.querySelector(".chc-av").replaceChildren(...us.map(u=>av(u,22))));
  }
  return f;
}
function viewObs(c){
  if(c.io)return c.io;c.vq=new Set();
  const flush=()=>{if(!c.vq.size)return;const ids=[...c.vq];c.vq.clear();
    ids.forEach(id=>updateDoc(doc(db,"chats",c.cid,"messages",id),{"reactions.w":arrayUnion(uid)})
      .then(()=>{(Lx.vw2||(Lx.vw2={}))[id]=1;trimObj(Lx.vw2,600);saveL()})
      .catch(e=>console.warn("Просмотр не записан:",e.code||e.message)))};
  c.io=new IntersectionObserver(es=>{es.forEach(e=>{
    const id=e.target.dataset.id,tall=e.rootBounds&&e.intersectionRect.height>=e.rootBounds.height*.5;
    if(!e.isIntersecting||document.hidden||!(e.intersectionRatio>=.6||tall)||!id||(Lx.vw2||{})[id])return;
    c.vq.add(id);c.io.unobserve(e.target)})},{root:E("msgs"),threshold:[0,.2,.4,.6,.8,1]});
  c.vt=setInterval(()=>{flush();if(cur!==c){clearInterval(c.vt);c.io.disconnect()}},1500);
  return c.io;
}
function openComments(id){
  const c=cur;if(!c)return;closeOv();
  const b=h("div","cs"),list=h("div","cs-list"),inp=h("input","cs-in"),count=h("span","cs-n","0");
  const head=h("div","cs-head"),x=mkB("close","cs-x","Закрыть");x.onclick=closeOv;head.append(h("b","","Комментарии"),count,x);
  const grab=h("div","cs-grab");inp.placeholder="Написать комментарий...";inp.maxLength=280;inp.enterKeyHint="send";
  const msgOf=()=>{const d=c.docs.find(y=>y.id===id);return d?d.data({serverTimestamps:"estimate"}):{}};
  const ref=()=>doc(db,"chats",c.cid,"messages",id);
  const col=()=>collection(db,"chats",c.cid,"messages",id,"comments");
  let fresh=[],ver=0,healed=false,lim=50,unsub=null;
  const heal=q=>{if(healed||q.metadata.fromCache||q.metadata.hasPendingWrites||q.size>=lim)return;healed=true;
    const real=new Set(q.docs.map(d=>d.data().from)),gone=((msgOf().reactions||{}).nu||[]).filter(u=>!real.has(u));
    if(gone.length)updateDoc(ref(),{"reactions.nu":arrayRemove(...gone)}).catch(()=>{})};
  const draw=async()=>{
    const my=++ver,old=cmList(msgOf()).map(y=>({u:y.u,t:y.t,x:y.x,raw:y.raw})),l=[...old,...fresh].sort((p,q)=>p.t-q.t);
    const us=await Promise.all([...new Set(l.map(y=>y.u))].map(i=>getUser(i,60000))),mp={};us.forEach(u=>mp[u.id]=u);
    if(my!==ver)return;
    const low=list.scrollHeight-list.scrollTop-list.clientHeight<80;count.textContent=Math.max(l.length,cmCount(msgOf()));
    list.replaceChildren();if(!l.length)list.append(h("div","cs-empty","Комментариев пока нет. Будь первым"));
    const boss=c.data&&c.data.owner===uid;
    if(fresh.length>=lim){const mb=h("button","more","Показать предыдущие");mb.onclick=()=>{lim+=50;sub();cmUnsub=unsub};list.append(mb)}
    l.forEach(y=>{
      const u=mp[y.u]||{id:y.u,name:"Удалённый аккаунт"},r=h("div","cs-row"),body=h("div","cs-body"),hd=h("div","cs-who");
      hd.append(nmEl(u.name?u:{...u,name:"Удалённый аккаунт"},"b"),h("small","",agoTxt(y.t)));body.append(hd,h("div","cs-text",y.x));r.append(av(u,36),body);
      if(boss||(y.id&&y.u===uid)){const del=mkB("trash","cs-del","Удалить");del.onclick=async()=>{try{
          if(y.id){await deleteDoc(doc(col(),y.id));const rest=await getDocs(query(col(),where("from","==",y.u),limit(1)));await updateDoc(ref(),{"reactions.n":increment(-1),...(rest.empty?{"reactions.nu":arrayRemove(y.u)}:{})})}
          else{await updateDoc(ref(),{"reactions.q":arrayRemove(y.raw)});setTimeout(draw,60)}
        }catch(e){toast("Ошибка: "+(e.code||e.message))}};r.append(del)}
      list.append(r);
    });
    if(low)list.scrollTop=list.scrollHeight;
  };
  const sub=()=>{unsub&&unsub();unsub=onSnapshot(query(col(),orderBy("t"),limitToLast(lim)),q=>{fresh=q.docs.map(d=>{const v=d.data({serverTimestamps:"estimate"});return{id:d.id,u:v.from,x:String(v.text),t:v.t&&v.t.toMillis?v.t.toMillis():Date.now()}});heal(q);draw()},e=>toast("Комментарии не загрузились: "+(e.code||e.message)))};
  sub();
  const send=mkB("send","cs-send","Отправить");send.disabled=true;
  const sync=()=>send.disabled=!inp.value.trim();
  const go=async()=>{
    const t=inp.value.trim().replace(/\s+/g," ");if(!t)return;
        inp.value="";sync();try{await addDoc(col(),{from:uid,text:t,t:serverTimestamp()});await updateDoc(ref(),{"reactions.n":increment(1),"reactions.nu":arrayUnion(uid)})}catch(e){inp.value=t;sync();toast("Ошибка: "+(e.code||e.message))}
  };
  inp.oninput=sync;inp.onkeydown=e=>{if(e.key==="Enter"&&!e.isComposing)go()};
  send.onpointerdown=e=>e.preventDefault();send.onclick=go;
  let y0=null;const top=h("div","cs-top");top.append(grab,head);
  top.ontouchstart=e=>y0=e.touches[0].clientY;top.ontouchend=e=>{if(y0!==null&&e.changedTouches[0].clientY-y0>80)closeOv();y0=null};
  const row=h("div","cs-bar");row.append(inp,send);b.append(top,list,row);ov(b);E("ov").classList.add("csw");draw();
  cmUnsub=unsub;
}
function chStats(){
  const c=cur;if(!c||c.type!=="channel")return;closeOv();
  const docs=c.docs.map(d=>({id:d.id,m:d.data({serverTimestamps:"estimate"})})).filter(x=>x.m.from&&x.m.type!=="story"),n=docs.length,subs=c.data.members.length;
  const views=docs.map(x=>viewsOf(x.m)),tot=views.reduce((a,b2)=>a+b2,0),avg=n?Math.round(tot/n):0,cms=docs.reduce((a,x)=>a+cmList(x.m).length,0);
  const rxs=docs.reduce((a,x)=>a+Object.keys(x.m.reactions||{}).filter(k=>k[0]==="r"||k[0]==="c").reduce((s,k)=>s+(x.m.reactions[k]||[]).filter(y=>typeof y==="string"&&!y.startsWith("i:")).length,0),0);
  const b=h("div","glass mdl col");b.append(h("h3","","Статистика канала"),h("div","sub","По последним "+n+" постам"));
  const grid=h("div","stgrid"),card=(ic,val,lab,cls)=>{const x=h("div","stc2"+(cls?" "+cls:"")),i=h("div","sci");i.innerHTML=SV(ic);x.append(i,h("div","scv",String(val)),h("div","scl",lab));return x};
  grid.append(card("users",subs,"Подписчиков"),card("eye",tot,"Просмотров всего"),card("lines",avg,"В среднем на пост"),card("check",(subs?Math.min(100,Math.round(avg/subs*100)):0)+"%","Охват"),card("chat",cms,"Комментариев"),card("sparkle",rxs,"Реакций"));
  b.append(grid);
  if(n){
    b.append(h("div","sub lbl","Просмотры последних постов"));
    const last=docs.slice(-14),mx=Math.max(1,...last.map(x=>viewsOf(x.m))),ch=h("div","stchart");
    last.forEach(x=>{const v=viewsOf(x.m),col=h("div","stcol"),bar=h("i");bar.style.height=Math.max(4,Math.round(v/mx*100))+"%";col.append(h("small","",v?String(v):""),bar,h("span","",new Date(ms(x.m.createdAt)).getDate()+""));ch.append(col)});b.append(ch);
    b.append(h("div","sub lbl","Лучшие посты"));
    docs.slice().sort((a,b2)=>viewsOf(b2.m)-viewsOf(a.m)).slice(0,5).forEach(x=>{const r=h("div","srow"),t=h("div","grow");t.append(h("b","",previewOf(x.m).slice(0,48)||"Пост"),h("div","sub",viewsOf(x.m)+" просмотров · "+cmList(x.m).length+" комментариев"));t.firstChild.style.whiteSpace="normal";r.append(t);b.append(r)});
  }
  const ok=h("button","btn g","Закрыть");ok.onclick=closeOv;b.append(ok);ov(b);
}

/* ===== папки чатов ===== */
function drawFolders(){
  const bar=E("chips");if(!bar)return;
  const arch=E("fArch"),fl=Lx.fld||[],key=JSON.stringify([flt,fl.map(f=>[f.id,f.name])]);
  if(bar._k===key)return;bar._k=key;
  bar.querySelectorAll(".fch").forEach(x=>x.remove());
  fl.forEach(f=>{
    const x=h("button","fch"+(flt==="f:"+f.id?" on":""),f.name);x.dataset.f="f:"+f.id;
    bar.insertBefore(x,arch);
  });
  if(flt.startsWith("f:")&&!fl.some(f=>"f:"+f.id===flt)){flt="all";bar.querySelectorAll("button").forEach(x=>x.classList.toggle("on",x.dataset.f==="all"))}
}
function pgFolders(){page("Папки чатов",b=>{
  b.append(h("p","sub hint","Папки появляются вкладками над списком чатов. Хранятся на этом устройстве."));
  const s=secBox(b,"Мои папки"),w=h("div","col");
  const draw=()=>{w.replaceChildren();(Lx.fld||[]).forEach(f=>{const r=h("div","srow"),t=h("div","grow");t.append(h("b","",f.name),h("div","sub",f.ids.length+" чатов"));r.append(t);r.onclick=()=>editFolder(f,draw);w.append(r)});if(!(Lx.fld||[]).length)w.append(h("div","sub","Пока нет папок"))};draw();
  const add=mkBT("btn","plus","Создать папку");
  add.onclick=async()=>{
    const n=await uiPrompt("Название папки","",{max:20,ok:"Создать",ph:"Например: Работа"});if(!n||!n.trim())return;
    if((Lx.fld||[]).length>=8)return toast("Максимум 8 папок");
    const f={id:"f"+Date.now().toString(36),name:n.trim(),ids:[]};(Lx.fld||(Lx.fld=[])).push(f);saveL();draw();drawFolders();editFolder(f,draw);
  };
  s.append(w);b.append(add);
})}
function editFolder(f,done){
  closeOv();const b=h("div","glass mdl col"),ids=new Set(f.ids);
  b.append(h("h3","","Папка «"+f.name+"»"),h("div","sub","Отметь чаты, которые попадут в эту папку"));
  const list=h("div","col");
  listData.forEach(({c,e})=>{
    if(c.story)return;const r=h("label","srow"),t=h("div","grow");t.append(h("b","",e.name));t.firstChild.style.whiteSpace="normal";
    const i=h("input");i.type="checkbox";i.checked=ids.has(c.id);i.onchange=()=>{i.checked?ids.add(c.id):ids.delete(c.id)};
    const k=h("span","sw");k.append(i,h("i"));r.append(av(e,34),t,k);list.append(r);
  });
  list.style.cssText="max-height:46vh;overflow:auto";b.append(list);
  const ok=h("button","btn","Сохранить"),rn=h("button","btn g","Переименовать"),dl2=h("button","btn g dng","Удалить папку");
  ok.onclick=()=>{f.ids=[...ids];saveL();closeOv();drawFolders();drawList();done&&done()};
  rn.onclick=async()=>{const n=await uiPrompt("Название папки",f.name,{max:20,ok:"Сохранить"});if(n&&n.trim()){f.name=n.trim();saveL();editFolder(f,done);drawFolders()}};
  dl2.onclick=async()=>{if(!await uiConfirm("Удалить папку «"+f.name+"»? Сами чаты останутся.",{danger:1,ok:"Удалить"}))return;Lx.fld=(Lx.fld||[]).filter(x=>x.id!==f.id);saveL();drawFolders();drawList();done&&done()};
  b.append(ok,rn,dl2);ov(b);
}

/* ===== напоминания, ссылки на сообщения ===== */
function remMenu(id,m){
  const c=cur;if(!c)return;const now=Date.now(),t9=new Date();t9.setDate(t9.getDate()+1);t9.setHours(9,0,0,0);
  menu([[600e3,"Через 10 минут"],[3600e3,"Через 1 час"],[3*3600e3,"Через 3 часа"]].map(([d,t])=>({i:"timer",t,f:()=>remAdd(c.cid,id,m,now+d)})).concat([{i:"timer",t:"Завтра в 9:00",f:()=>remAdd(c.cid,id,m,t9.getTime())},{i:"edit",t:"Выбрать время",f:()=>schedDialog(at=>remAdd(c.cid,id,m,at))}]));
}
function remAdd(cid,mid,m,at){
  (Lx.rem||(Lx.rem=[])).push({cid,mid,at,tx:previewOf(m).slice(0,80)});saveL();
  toast("Напомню "+new Date(at).toLocaleString("ru-RU",{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"}),3500);
  if(window.Notification&&Notification.permission==="default")Notification.requestPermission().catch(()=>{});
}
function remTick(){
  const l=Lx.rem||[],now=Date.now(),due=l.filter(x=>x.at<=now);if(!due.length||!uid)return;
  Lx.rem=l.filter(x=>x.at>now);saveL();
  due.forEach(x=>{
    try{if(document.hidden&&window.Notification&&Notification.permission==="granted")new Notification("Напоминание",{body:x.tx,icon:"icons/icon-192.png?v=6"})}catch{}
    navigator.vibrate&&navigator.vibrate([200,100,200]);
    uiConfirm(x.tx||"Сообщение",{title:"Напоминание",ok:"Открыть чат",cancel:"Закрыть"}).then(ok=>{if(ok)openMsgLink(x.cid,x.mid)});
  });
}
setInterval(remTick,15000);
function msgLink(id){const c=cur;if(!c)return;copyTxt(location.origin+location.pathname+"#m="+c.cid+"."+id);toast("Ссылка на сообщение скопирована")}
async function openMsgLink(cid,mid){
  try{
    if(!chats.has(cid)){await joinOrOpen(cid);return}
    await openChat(cid);
    for(let i=0;i<24;i++){
      await new Promise(r=>setTimeout(r,200));
      const el=cur&&cur.cid===cid&&cur.els.get(mid);
      if(el){el.scrollIntoView({block:"center",behavior:"smooth"});el.classList.add("flash");setTimeout(()=>el.classList.remove("flash"),2400);return}
    }
    toast("Сообщение не найдено среди последних");
  }catch(e){toast("Ошибка: "+(e.code||e.message))}
}

/* ===== не беспокоить ===== */
const dndMin=t=>{const p=String(t||"00:00").split(":");return(+p[0]||0)*60+(+p[1]||0)};
function dndNow(){const d=S.dnd;if(!d||!d.on)return false;const n=new Date(),m=n.getHours()*60+n.getMinutes(),a=dndMin(d.from),b=dndMin(d.to);return a<=b?(m>=a&&m<b):(m>=a||m<b)}
const dndSub=()=>S.dnd&&S.dnd.on?"Включено · "+S.dnd.from+"–"+S.dnd.to:"Выключено";
function pgDnd(){page("Не беспокоить",b=>{
  const d=S.dnd=S.dnd||{on:false,from:"23:00",to:"08:00"};
  b.append(h("p","sub hint","В выбранные часы MAQW не подаёт звук и не вибрирует. Новые сообщения всё равно приходят."));
  const sw=h("label","srow"),sd=h("div","grow");sd.append(h("b","","Включить"),h("div","sub wrap","Тихие часы по расписанию"));
  const si=h("input");si.type="checkbox";si.checked=!!d.on;si.onchange=()=>{d.on=si.checked;saveS()};const sk=h("span","sw");sk.append(si,h("i"));sw.append(sd,sk);b.append(sw);
  const row=(label,key)=>{const r=h("div","srow"),t=h("div","grow",label),i=h("input","in");i.type="time";i.value=d[key];i.style.maxWidth="130px";i.onchange=()=>{d[key]=i.value||d[key];saveS()};r.append(t,i);b.append(r)};
  row("С","from");row("До","to");
})}

/* ===== прочитать все, пересылка без автора, автоисчезновение, заметка ===== */
async function markAllRead(){
  const b=writeBatch(db);let n=0;
  chats.forEach((c,id)=>{if(c.story)return;if(c.unread&&c.unread[uid]>0){const up={["unread."+uid]:0};if(!(prof.noRead||ghostOn(prof)))up["reads."+uid]=Date.now();b.update(CH(id),up);n++}});
  if(!n)return toast("Непрочитанных нет");
  try{await b.commit();toast("Все чаты прочитаны")}catch(e){toast("Ошибка: "+(e.code||e.message))}
}
async function fwd(m){openFwd([m])}
function openFwd(msgs,done){
  closeOv();if(!msgs.length)return;
  if(cur&&cur.type==="channel")msgs=msgs.map(m=>m.story?m:{...m,src:cur.data.title});
  const self=dmId(uid),sel=new Map();let sending=false;
  const saved={key:self,name:"Избранное",ent:{name:"Избранное",icon:"bookmark"},T:{cid:self,type:"dm",members:[uid]}};
  const all=[saved];
  visList().forEach(({c,e})=>{
    if(c.id===self||(c.type==="channel"&&!can(c,"post"))||(c.type==="group"&&c.lock&&!isAdm(c))||(c.type==="dm"&&c.blk&&Object.values(c.blk).some(Boolean)))return;
    const other=c.type==="dm"?c.members.find(x=>x!==uid):"";
    all.push({key:c.id,name:e.name||"Чат",ent:e,other,kind:c.type==="channel"?"канал":c.type==="group"?"группа":"чат",T:{cid:c.id,type:c.type,members:c.members}});
  });
  const b=h("div","fw"),top=h("div","fw-top"),cancel=h("button","fw-cancel","Отмена"),find=h("input","fw-in"),chips=h("div","fw-chips"),list=h("div","fw-list"),panel=h("div","fw-panel"),inner=h("div","fw-inner");
  cancel.type="button";cancel.onclick=closeOv;top.append(h("div","fw-grab"),cancel,h("b","","Переслать"));
  find.type="search";find.placeholder="Поиск чатов и контактов...";
  const prev=h("button","fw-prev"),txt=h("span","fw-ptx"),ttl=h("b"),sub=h("small"),sw=h("span","fw-sw");prev.type="button";txt.append(ttl,sub);prev.append(mkI("forward"),txt,sw);
  const syncPrev=()=>{ttl.textContent=msgs.length>1?"Сообщений: "+msgs.length:previewOf(msgs[0]).slice(0,60)||"Сообщение";sub.textContent=S.fwdNoAuth?"Имя отправителя скрыто":"С именем отправителя";sw.textContent="Без автора";sw.classList.toggle("on",!!S.fwdNoAuth);prev.setAttribute("aria-pressed",!!S.fwdNoAuth)};
  prev.onclick=()=>{S.fwdNoAuth=!S.fwdNoAuth;saveS();syncPrev()};
  const com=h("input","fw-in"),send=mkB("send","fw-send","Отправить"),num=h("i"),row=h("div","fw-row");com.placeholder="Добавить комментарий...";com.maxLength=1000;send.append(num);row.append(com,send);
  inner.append(prev,row);panel.append(inner);
  const toggle=it=>{if(sending)return;sel.has(it.key)?sel.delete(it.key):sel.set(it.key,it);
    chips.replaceChildren(...[...sel.values()].map(x=>{const c=h("button","fw-chip");c.type="button";c.append(h("span","",x.name),h("em","","×"));c.onclick=()=>toggle(x);return c}));
    chips.scrollLeft=chips.scrollWidth;num.textContent=sel.size;panel.classList.toggle("on",sel.size>0);panel.inert=!sel.size;draw()};
  const draw=()=>{const q=find.value.trim().toLowerCase().replace(/^@/,""),y=list.scrollTop;
    const found=all.filter(x=>!q||(x.name+" "+((x.ent&&x.ent.username)||"")).toLowerCase().includes(q));
    list.replaceChildren(...found.map(it=>{const r=h("button","fw-item"+(sel.has(it.key)?" on":"")),m=h("span","fw-name");r.type="button";r.setAttribute("aria-pressed",sel.has(it.key));
      const a=av(it.ent,44);if(it.key===self)a.classList.add("fw-saved");
      m.append(nmEl({id:it.other||"",name:it.name},"b"),h("small","",it.key===self?"сохранить для себя":it.kind));r.append(a,m,h("i","fw-check"));r.onclick=()=>toggle(it);return r}));
    if(!found.length)list.append(h("div","fw-empty","Ничего не найдено"));list.scrollTop=y};
  find.oninput=draw;
  send.onclick=async()=>{if(sending||!sel.size)return;sending=true;send.disabled=true;
    const note=com.value.trim(),bad=[];let ok=0;
    for(const it of sel.values()){
      try{if(note)await post(it.T,{type:"text",text:note},note.slice(0,80));for(const m of msgs)await fwdTo(it.T,m,true);ok++}
      catch(e){bad.push(it.name+": "+(e.code||e.message))}
    }
    if(b.isConnected&&E("ov").style.display!=="none")closeOv();done&&done();
    toast(bad.length?(ok?"Переслано: "+ok+". ":"")+"Не отправлено. "+bad.join("; "):"Переслано"+(ok>1?" в "+ok+" чата(ов)":""),bad.length?6000:2500);
  };
  b.append(top,find,chips,list,panel);panel.inert=true;syncPrev();draw();ov(b);E("ov").classList.add("fwov");
  Promise.all((prof.contacts||[]).filter(i=>i!==uid).map(i=>getUser(i,60000).then(u=>({i,u})).catch(()=>null))).then(us=>{
    us.forEach(x=>{if(x&&x.u&&x.u.name&&!all.some(a=>a.key===dmId(x.i)||a.other===x.i))all.push({key:dmId(x.i),name:x.u.name,ent:x.u,other:x.i,kind:"контакт",T:{cid:dmId(x.i),type:"dm",members:[uid,x.i]}})});
    if(b.isConnected)draw()});
}
function ttlDefMenu(){
  if(!plusOn(uid))return toast("Таймер самоуничтожения доступен с MAQW+");
  menu([[0,"Выкл"],[5,"5 сек"],[15,"15 сек"],[60,"1 мин"],[3600,"1 час"]].map(([s,t])=>({i:s?"timer":"close",t,f:()=>{const c=cur;if(!c)return;(Lx.ttlDef||(Lx.ttlDef={}))[c.cid]=s;if(!s)delete Lx.ttlDef[c.cid];saveL();setTtl(s);toast(s?"Новые сообщения здесь будут исчезать через "+fmtTtl(s):"Автоисчезновение выключено")}})));
}
function drawNote(){
  const n=E("cnote"),c=cur;if(!n)return;const t=c&&(Lx.note||{})[c.cid];
  if(!t){n.style.display="none";return}
  n.replaceChildren(mkI("lines","cni"),h("span","cnt",t));n.style.display="flex";n.onclick=noteEdit;
}
async function noteEdit(){
  const c=cur;if(!c)return;
  const v=await uiPrompt("Личная заметка к чату",(Lx.note||{})[c.cid]||"",{max:200,ok:"Сохранить",hint:"Видна только тебе и закреплена вверху чата. Пустая заметка удаляет её."});
  if(v==null)return;(Lx.note||(Lx.note={}))[c.cid]=v.trim();if(!v.trim())delete Lx.note[c.cid];saveL();drawNote();
}
applyS();

/* ===== список сообщений: держимся у низа ===== */
function toEnd(){const m=E("msgs");if(!m)return;const go=()=>{m.scrollTop=m.scrollHeight};go();setTimeout(go,120);setTimeout(go,500)}
(function(){
  const m=E("msgs");if(!m)return;let stick=true,lastH=m.clientHeight;
  m.addEventListener("scroll",()=>{stick=m.scrollHeight-m.scrollTop-m.clientHeight<110},{passive:true});
  if(window.ResizeObserver)new ResizeObserver(()=>{const h2=m.clientHeight;if(h2!==lastH){if(stick)m.scrollTop=m.scrollHeight;lastH=h2}}).observe(m);
})();
/* ===== подпись MAQW+ вместо второго значка ===== */
function plusLbl(id){
  if(!plusOn(id))return null;
  const e=h("div","plbl");e.append(h("span","","MAQW+"));return e;
}
/* ===== статус записи голосового (дробная часть метки .1) ===== */
let actCid=null;
setInterval(()=>{
  const c=cur,to=rec&&!rec.paused&&c&&c.type!=="channel"&&!ghostOn(prof)?c.cid:null;
  if(actCid&&actCid!==to)tyW(actCid,0);
  actCid=to;if(to)tyW(to,Date.now()+.1);
},2000);
/* ===== эффекты сообщений ===== */
const FXS=[["confetti","Конфетти"],["hearts","Сердца"],["fire","Огонь"],["snow","Снег"],["fireworks","Салют"]];
function fxMenu(){
  const t=E("mt").value.trim();if(!t)return toast("Сначала напиши сообщение, потом выбери эффект");
  menu(FXS.map(([k,n])=>({i:"sparkle",t:n,f:()=>sendFx(k)})));
}
async function sendFx(k){
  const c=cur,t=E("mt").value.trim();if(!c||!t)return;
  const ca=ceAttach(t);E("mt").value="";grow();toggleSend();
  try{await post(tgt(c),{type:"text",text:ca.text,...(ca.ce?{ce:ca.ce}:{}),fx:k,...(c.reply?{reply:c.reply}:{})},fmtStrip(ca.text).slice(0,80));if(c.reply)cancelRE()}
  catch(e){E("mt").value=t;grow();toggleSend();toast("Не отправилось: "+(e.code||e.message))}
}
function fxPlay(kind){
  if(document.hidden||document.documentElement.classList.contains("noanim"))return;
  const old=document.getElementById("fxc");if(old)old.remove();
  const dpr=Math.min(2,window.devicePixelRatio||1),W=innerWidth,H=innerHeight,cv=document.createElement("canvas");
  cv.id="fxc";cv.width=W*dpr;cv.height=H*dpr;cv.style.cssText="position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:9000";document.body.append(cv);
  const x=cv.getContext("2d");x.scale(dpr,dpr);
  const R=(a,b)=>a+Math.random()*(b-a),COL=["#f472b6","#a78bfa","#22d3ee","#fde047","#34d399","#fb923c"],P=[];
  const heart=(cx,cy,s)=>{x.beginPath();x.moveTo(cx,cy+s*.3);x.bezierCurveTo(cx-s,cy-s*.4,cx-s*.2,cy-s*1.1,cx,cy-s*.35);x.bezierCurveTo(cx+s*.2,cy-s*1.1,cx+s,cy-s*.4,cx,cy+s*.3);x.fill()};
  const mkBurst=(bx,by)=>{const col=COL[Math.floor(R(0,COL.length))];for(let i=0;i<46;i++){const a=R(0,6.28),sp=R(1.5,5.5);P.push({t:"s",x:bx,y:by,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,l:1,c:col})}};
  if(kind==="confetti")for(let i=0;i<150;i++)P.push({t:"c",x:R(0,W),y:R(-H*.4,0),vx:R(-1.2,1.2),vy:R(2.2,5.5),w:R(5,10),h:R(8,14),r:R(0,6),vr:R(-.2,.2),c:COL[i%6]});
  else if(kind==="hearts")for(let i=0;i<46;i++)P.push({t:"h",x:R(0,W),y:H+R(0,H*.5),vy:R(-3.4,-1.6),s:R(10,26),ph:R(0,6),c:["#f472b6","#fb7185","#e879f9","#f43f5e"][i%4]});
  else if(kind==="fire")for(let i=0;i<120;i++)P.push({t:"f",x:W/2+R(-W*.35,W*.35),y:H+R(0,30),vy:R(-6,-2.2),vx:R(-.8,.8),s:R(8,22),l:R(.6,1)});
  else if(kind==="snow")for(let i=0;i<110;i++)P.push({t:"n",x:R(0,W),y:R(-H*.3,0),vy:R(1,2.8),ph:R(0,6),s:R(2,5.5)});
  const bursts=kind==="fireworks"?[0,400,800,1250,1700].map(t=>({t,x:R(W*.15,W*.85),y:R(H*.15,H*.5),d:false})):[];
  const T0=performance.now();
  const frame=now=>{
    const t=now-T0;x.clearRect(0,0,W,H);
    bursts.forEach(b=>{if(!b.d&&t>=b.t){b.d=true;mkBurst(b.x,b.y)}});
    P.forEach(p=>{
      if(p.t==="c"){p.x+=p.vx;p.y+=p.vy;p.r+=p.vr;x.save();x.translate(p.x,p.y);x.rotate(p.r);x.fillStyle=p.c;x.globalAlpha=Math.max(0,1-t/3800);x.fillRect(-p.w/2,-p.h/2,p.w,p.h);x.restore()}
      else if(p.t==="h"){p.y+=p.vy;p.x+=Math.sin(t/300+p.ph)*.8;x.fillStyle=p.c;x.globalAlpha=Math.max(0,Math.min(1,p.y/H*1.4))*Math.max(0,1-t/3800);heart(p.x,p.y,p.s)}
      else if(p.t==="f"){p.x+=p.vx;p.y+=p.vy;p.l-=.011;if(p.l>0){x.globalCompositeOperation="lighter";const g=x.createRadialGradient(p.x,p.y,0,p.x,p.y,p.s);g.addColorStop(0,"rgba(255,230,120,"+p.l+")");g.addColorStop(.5,"rgba(255,110,30,"+p.l*.6+")");g.addColorStop(1,"rgba(200,30,0,0)");x.fillStyle=g;x.globalAlpha=1;x.beginPath();x.arc(p.x,p.y,p.s,0,6.3);x.fill();x.globalCompositeOperation="source-over"}}
      else if(p.t==="n"){p.y+=p.vy;p.x+=Math.sin(t/500+p.ph)*.7;x.fillStyle="#fff";x.globalAlpha=Math.max(0,1-t/3800)*.9;x.beginPath();x.arc(p.x,p.y,p.s,0,6.3);x.fill()}
      else if(p.t==="s"){p.x+=p.vx;p.y+=p.vy;p.vy+=.06;p.vx*=.985;p.l-=.011;if(p.l>0){x.globalAlpha=p.l;x.fillStyle=p.c;x.beginPath();x.arc(p.x,p.y,2.6,0,6.3);x.fill()}}
    });
    x.globalAlpha=1;
    if(t<3900)requestAnimationFrame(frame);else cv.remove();
  };
  requestAnimationFrame(frame);
}
/* ===== фон чата ===== */
const WPS=[["none","Без фона",""],["dusk","Сумерки","radial-gradient(90% 60% at 10% 0%,#a78bfa55,transparent 70%),radial-gradient(80% 55% at 100% 100%,#f472b644,transparent 70%),linear-gradient(165deg,#1b1640,#0b0a1c)"],["ocean","Океан","radial-gradient(90% 60% at 10% 0%,#38bdf855,transparent 70%),radial-gradient(80% 55% at 100% 100%,#2dd4bf44,transparent 70%),linear-gradient(165deg,#0b2a45,#050d1a)"],["forest","Лес","radial-gradient(90% 60% at 10% 0%,#4ade8055,transparent 70%),radial-gradient(80% 55% at 100% 100%,#a3e63544,transparent 70%),linear-gradient(165deg,#0d2b1f,#05100c)"],["ember","Угли","radial-gradient(90% 60% at 10% 0%,#fb923c55,transparent 70%),radial-gradient(80% 55% at 100% 100%,#f43f5e44,transparent 70%),linear-gradient(165deg,#35140d,#120706)"],["mono","Графит","radial-gradient(90% 60% at 10% 0%,#d4d4d855,transparent 70%),radial-gradient(80% 55% at 100% 100%,#71717a44,transparent 70%),linear-gradient(165deg,#202024,#050506)"],["rose","Роза","radial-gradient(90% 60% at 10% 0%,#fb718555,transparent 70%),radial-gradient(80% 55% at 100% 100%,#c084fc44,transparent 70%),linear-gradient(165deg,#3a0f26,#12060e)"],["mint","Мята","radial-gradient(90% 60% at 10% 0%,#5eead455,transparent 70%),radial-gradient(80% 55% at 100% 100%,#93c5fd44,transparent 70%),linear-gradient(165deg,#0c3133,#051314)"]];
const wpKey=cid=>"maqw_wpi_"+uid+"_"+cid;
function applyWall(){
  const m=E("msgs"),c=cur;if(!m)return;const w=c&&!(c.type==="channel"&&!isAdm(c.data))&&(Lx.wp||{})[c.cid];
  if(!w){m.style.background="";m.classList.remove("hasw");return}
  const g=w.k==="img"?"url("+LS.g(wpKey(c.cid),"")+") center/cover no-repeat":((WPS.find(x=>x[0]===w.k)||[])[2]||"")+" center/cover no-repeat",d=w.dim==null?.25:w.dim;
  m.style.background=(w.pat?"radial-gradient(rgba(255,255,255,.09) 1.5px,transparent 1.6px) 0 0/22px 22px,":"")+"linear-gradient(rgba(6,3,14,"+d+"),rgba(6,3,14,"+d+")) center/cover no-repeat,"+g;
  m.classList.add("hasw");
}
function wallMenu(){
  const c=cur;if(!c)return;closeOv();
  const cur0=(Lx.wp||{})[c.cid]||{k:"none",dim:.25,pat:false},st={...cur0};
  const b=h("div","glass mdl col");b.append(h("h3","","Фон чата"),h("div","sub","Виден только тебе и только в этом чате"));
  const g=h("div","wpg");
  const upd=()=>{if(st.k==="none"){delete (Lx.wp||{})[c.cid]}else{(Lx.wp||(Lx.wp={}))[c.cid]={...st}}saveL();applyWall()};
  WPS.forEach(([k,n,css])=>{const x=h("button","wpc"+(st.k===k?" on":""));x.type="button";x.style.background=css||"var(--inp)";x.append(h("span","",n));x.onclick=()=>{st.k=k;g.querySelectorAll(".wpc").forEach(y=>y.classList.toggle("on",y===x));upd()};g.append(x)});
  b.append(g);
  const up=mkBT("btn g","image","Своё фото");up.onclick=()=>pickImg(async f=>{try{const d=await pic(f,720,1280);if(d.length>260000)return toast("Фото слишком тяжёлое для фона");if(!lsSave(wpKey(c.cid),d))return;st.k="img";g.querySelectorAll(".wpc").forEach(y=>y.classList.remove("on"));upd();toast("Фон установлен")}catch(e){toast("Не удалось: "+(e.message||e))}});
  const dimL=h("div","sub","Затемнение"),dim=h("input");dim.type="range";dim.min=0;dim.max=.7;dim.step=.05;dim.value=st.dim==null?.25:st.dim;dim.oninput=()=>{st.dim=+dim.value;if(st.k!=="none")upd()};
  const sw=h("label","srow"),sd=h("div","grow");sd.append(h("b","","Узор из точек"));const si=h("input");si.type="checkbox";si.checked=!!st.pat;si.onchange=()=>{st.pat=si.checked;if(st.k!=="none")upd()};const sk=h("span","sw");sk.append(si,h("i"));sw.append(sd,sk);
  const ok=h("button","btn","Готово");ok.onclick=closeOv;
  b.append(up,dimL,dim,sw,ok);ov(b);
}

/* ===== эмодзи / стикеры / GIF ===== */
const GIPHY="dc6zaTOxFJmzC";   /* сюда можно вставить свой бесплатный ключ Giphy (developers.giphy.com), тогда поиск GIF заработает у всех */
const gifKey=()=>GIPHY||localStorage.getItem("maqw_giphy")||"";
const stkK=()=>"maqw_stk_"+uid,gifK=()=>"maqw_gif_"+uid;
const stkList=()=>LS.g(stkK(),[]),gifList=()=>LS.g(gifK(),[]);
const lsSave=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch{toast("На устройстве не хватает места");return false}};
const isGif=m=>!!m&&(m.gif||/^data:image\/gif/.test(m.data||""));
let emTab="emoji",gifMode=null,gifQ="",gifTok=0,gifT=0;
function renderEmo(){
  const box=E("emc");box.replaceChildren();
  [...E("emt").children].forEach(x=>x.classList.toggle("on",x.dataset.k===emTab));
  if(emTab==="emoji"){
    const g=h("div","egrid");
    EMO.forEach(x=>{const b=h("button","eb",x);b.type="button";b.onclick=()=>{const p=mt.selectionStart==null?mt.value.length:mt.selectionStart;mt.setRangeText(x,p,p,"end");mt.dispatchEvent(new Event("input"))};g.append(b)});
    {const cr=plusOn(uid)?ceList():[];if(cr.length){const row=h("div","cerow");cr.forEach(x=>{const b2=h("button","ceb");b2.type="button";const im=h("img","cemo");im.src=x.img;im.alt="";b2.append(im);b2.onclick=()=>{const p=mt.selectionStart==null?mt.value.length:mt.selectionStart,tk=":"+x.k+":";mt.setRangeText(tk,p,p,"end");mt.dispatchEvent(new Event("input"))};row.append(b2)});box.append(row)}}
    box.append(g);
  }else if(emTab==="stk")renderStk(box);
  else renderGif(box);
}
E("emt").onclick=e=>{const t=e.target.closest(".etab");if(!t)return;emTab=t.dataset.k;renderEmo()};
E("emb").onclick=()=>{const e=E("emo"),open=e.style.display!=="flex";e.style.display=open?"flex":"none";if(open)renderEmo()};

/* --- стикеры: наборы --- */
const PKK=()=>"maqw_pk_"+uid;
let stkSel=null,_bi=null;
function packs(){
  let l=LS.g(PKK(),null);
  if(!l||!Array.isArray(l)){l=[{id:"mine",name:"Мои стикеры",items:LS.g(stkK(),[])}];lsSave(PKK(),l)}
  if(!l.some(p=>p.id==="mine"))l.unshift({id:"mine",name:"Мои стикеры",items:[]});
  return l;
}
const savePacks=l=>lsSave(PKK(),l);
function builtinPack(){
  if(!_bi)_bi={id:"builtin",name:"MAQW",ro:1,items:Object.keys(CRM).map(k=>({id:"b_"+k,data:svgUri(k),w:256,h:256}))};
  return _bi;
}
function addToPack(pid,s){
  const L=packs();let p=L.find(x=>x.id===pid);if(!p)p=L.find(x=>x.id==="mine");
  if(p.items.some(x=>x.data===s.data)){toast("Такой стикер уже есть в наборе");return false}
  p.items.unshift(s);if(p.items.length>120)p.items.length=120;stkSel=p.id;return savePacks(L);
}
function renderStk(box){
  const l=packs(),all=[builtinPack(),...l];
  if(!stkSel||!all.some(p=>p.id===stkSel))stkSel=l.find(p=>p.id==="mine").items.length?"mine":"builtin";
  const tabs=h("div","ptabs");
  all.forEach(p=>{
    const t=h("div","ptab"+(p.id===stkSel?" on":"")),f=p.items[0];
    if(f)t.append(stkEl(f));else t.append(h("span","","·"));
    t.title=p.name;const pick=()=>{stkSel=p.id;renderEmo()};
    if(p.ro)t.onclick=pick;else lp(t,()=>packMenu(p),pick);
    tabs.append(t);
  });
  const add=h("div","ptab add");add.innerHTML=SV("plus");add.onclick=newPack;tabs.append(add);box.append(tabs);
  const p=all.find(x=>x.id===stkSel),hd=h("div","phd");
  hd.append(h("b","",p.name),h("span","sub",p.items.length+" шт."));
  if(!p.ro){const mo=mkB("more","ibtn","Действия");mo.onclick=()=>packMenu(p);hd.append(mo)}
  box.append(hd);
  const g=h("div","stg");
  if(!p.ro){const ad=h("div","stk add");ad.innerHTML=SV("plus");ad.onclick=()=>addStickerMenu(p.id);g.append(ad)}
  p.items.forEach(s=>{
    const c=h("div","stk");c.append(stkEl(s));const tap=()=>sendSticker(s);
    if(p.ro)c.onclick=tap;
    else lp(c,()=>menu([{i:"trash",t:"Удалить из набора",d:1,f:()=>{const L=packs(),q=L.find(x=>x.id===p.id);q.items=q.items.filter(x=>x.id!==s.id);savePacks(L);renderEmo()}}]),tap);
    g.append(c);
  });
  box.append(g);
  if(!p.items.length&&!p.ro)box.append(h("div","ehint","В этом наборе пока пусто. Нажми «+», чтобы сделать стикер из фото."));
}
async function newPack(){
  const n=await uiPrompt("Название набора","",{max:30,ok:"Создать",ph:"Например: Мемы"});
  if(!n||!n.trim())return;
  const L=packs(),p={id:"p"+Date.now().toString(36),name:n.trim(),items:[]};L.push(p);
  if(savePacks(L)){stkSel=p.id;emTab="stk";if(E("emo").style.display==="flex")renderEmo()}
}
function packMenu(p){
  menu([{i:"edit",t:"Переименовать",f:async()=>{const n=await uiPrompt("Название набора",p.name,{max:30,ok:"Сохранить"});if(!n||!n.trim())return;const L=packs();L.find(x=>x.id===p.id).name=n.trim();savePacks(L);renderEmo()}},
        {i:"forward",t:"Поделиться набором",f:()=>sharePack(p)},
        p.id!=="mine"&&{i:"trash",t:"Удалить набор",d:1,f:async()=>{if(!await uiConfirm("Удалить набор «"+p.name+"» со всеми стикерами?",{danger:1,ok:"Удалить"}))return;const L=packs().filter(x=>x.id!==p.id);savePacks(L);stkSel=null;renderEmo()}}].filter(Boolean));
}
function pickChat(cb){
  const items=visList().filter(({c})=>c.type==="channel"?can(c,"post"):(c.type==="group"&&c.lock?isAdm(c):true)).map(({c,e})=>({i:c.type==="channel"?"megaphone":c.type==="group"?"users":"user",t:e.name,T:{cid:c.id,type:c.type,members:c.members}}));
  items.unshift({i:"bookmark",t:"Избранное",T:{cid:dmId(uid),type:"dm",members:[uid]}});
  menu(items.slice(0,14).map(it=>({i:it.i,t:it.t,f:()=>cb(it.T)})));
}
function sharePack(p){
  if(!p.items.length)return toast("В наборе пока нет стикеров");
  const items=p.items.slice(0,24).map(s=>({data:s.data,w:s.w||256,h:s.h||256,...(s.video?{video:1,shp:s.shp}:{})}));
  if(JSON.stringify(items).length>700000)return toast("Набор слишком большой для отправки: оставь меньше стикеров");
  pickChat(async T=>{try{await post(T,{type:"stickerpack",name:p.name,pid:(p.pid||p.id+"_"+uid),items},"Набор стикеров: "+p.name);toast("Набор отправлен")}catch(e){toast("Не отправилось: "+(e.code||e.message))}});
}
function importPack(m){
  const L=packs();if(L.some(p=>p.pid===m.pid)){toast("Этот набор уже у тебя");return false}
  const p={id:"p"+Date.now().toString(36),pid:m.pid,name:m.name||"Набор",items:(m.items||[]).map((s,i)=>({id:"i"+Date.now().toString(36)+i,data:s.data,w:s.w||256,h:s.h||256,...(s.video?{video:1,shp:s.shp}:{})}))};
  L.push(p);if(savePacks(L)){stkSel=p.id;toast("Набор добавлен в стикеры");return true}return false;
}
function tapMedia(el,c,id,open){
  let t=0;el.style.cursor="pointer";el.addEventListener("pointerdown",()=>t=Date.now());
  el.onclick=e=>{e.stopPropagation();if(c.sel)return selToggle(id);if(Date.now()-t<450)open()};
}
function mediaSheet(title,sub){
  closeOv();const b=h("div","gsh"),x=mkB("close","gsh-x","Закрыть");x.onclick=closeOv;
  b.append(h("div","gsh-grab"),x,h("b","gsh-t",title));if(sub)b.append(h("small","",sub));
  return b;
}
const showSheet=b=>{ov(b);E("ov").classList.add("gshov")};
function stickerSheet(m){
  const has=x=>x.items.some(y=>y.data===m.data),mine=packs(),own=mine.find(has),bi=builtinPack();
  let shared=null;(cur?cur.docs:[]).forEach(d=>{const p=d.data();if(!shared&&p.type==="stickerpack"&&has({items:p.items||[]}))shared=p});
  const builtin=has(bi),pack=shared||(own&&own.id!=="mine"?own:null)||(builtin?bi:null);
  const installed=shared?mine.find(p=>p.pid===shared.pid):own;
  const b=mediaSheet(pack?pack.name||"Набор стикеров":m.pk||"Пользовательский стикер",pack?pack.items.length+" стикеров":m.pk?"Стикер из чужого набора":""),big=stkEl({data:m.data,video:m.video,shp:m.shp},"gsh-big");b.append(big);
  if(pack){const g=h("div","gsh-grid");pack.items.forEach(it=>{const t=h("button");t.type="button";t.append(stkEl({data:it.data,video:it.video,shp:it.shp}));t.onclick=()=>stickerSheet({...it,pk:pack.name});g.append(t)});b.append(g)}
  const act=(text,cls,f)=>{const a=h("button","gsh-btn "+cls,text);a.type="button";a.onclick=()=>{f();renderEmo();stickerSheet(m)};b.append(a)};
  if(shared&&!installed)act("Добавить стикерпак","",()=>importPack(shared));
  else if(installed&&installed.id!=="mine"&&pack)act("Удалить набор из моих","del",()=>{if(savePacks(packs().filter(p=>p.id!==installed.id))){stkSel="mine";toast("Набор удалён")}});
  const fav=packs().find(p=>p.id==="mine"),inFav=fav&&has(fav);
  if(inFav)act("Удалить из моих","del",()=>{const L=packs(),p=L.find(p=>p.id==="mine");p.items=p.items.filter(y=>y.data!==m.data);if(savePacks(L))toast("Стикер удалён")});
  else act("Добавить стикер в избранное",shared&&!installed?"alt":"",()=>addStk(m));
  showSheet(b);
}
function gifSheet(m){
  const saved=gifList().some(x=>x.u===m.data),b=mediaSheet("GIF",""),el=stkEl({data:m.data,video:m.video},"gsh-gif");b.append(el);
  const sv=h("button","gsh-btn"+(saved?" del":""),saved?"Удалить из моих GIF":"Сохранить в GIF"),fw=h("button","gsh-btn alt","Переслать");sv.type=fw.type="button";
  sv.onclick=()=>{if(saved){if(lsSave(gifK(),gifList().filter(x=>x.u!==m.data)))toast("Удалено из «Моих GIF»")}else saveGifFrom(m);renderEmo();gifSheet(m)};
  fw.onclick=()=>fwd(m);b.append(sv,fw);showSheet(b);
}
function packCard(m){
  const box=h("div","pkc"),g=h("div","pkg");
  (m.items||[]).slice(0,4).forEach(s=>g.append(stkEl(s)));
  const has=packs().some(p=>p.pid===m.pid);
  box.append(g,h("b","",m.name||"Набор стикеров"),h("div","sub",(m.items||[]).length+" стикеров"));
  const bt=h("button","btn"+(has?" g":""),has?"Добавлено":"Добавить набор");bt.disabled=has;
  bt.onclick=e=>{e.stopPropagation();if(importPack(m)){bt.textContent="Добавлено";bt.disabled=true;bt.classList.add("g")}};
  box.append(bt);return box;
}
async function sendSticker(s){
  const c=cur;if(!c)return;
  try{if(s.data.length>900000)throw new Error("Стикер слишком большой для отправки");const m={type:"sticker",data:s.data,w:s.w||256,h:s.h||256};if(s.video){m.video=1;m.shp=s.shp||"round"}{const p=packs().find(p=>p.items.some(x=>x.data===s.data));if(p&&p.id!=="mine")m.pk=String(p.name).slice(0,40)}if(c.reply){m.reply=c.reply;cancelRE()}await post(tgt(c),m,"Стикер")}
  catch(e){toast("Не отправилось: "+(e.code||e.message))}
}
function addStk(m){if(addToPack("mine",{id:"s"+Date.now().toString(36),data:m.data,w:m.w||256,h:m.h||256,...(m.video?{video:1,shp:m.shp}:{})}))toast("Стикер добавлен в «Мои стикеры»")}

function rrect(x,a,b,w,h,r){x.moveTo(a+r,b);x.arcTo(a+w,b,a+w,b+h,r);x.arcTo(a+w,b+h,a,b+h,r);x.arcTo(a,b+h,a,b,r);x.arcTo(a,b,a+w,b,r);x.closePath()}
function drawStk(cv,img,o){
  const S=256,x=cv.getContext("2d");x.clearRect(0,0,S,S);
  const free=o.shape==="free",bs=free?Math.min(S/img.width,S/img.height)*.94:Math.max(S/img.width,S/img.height)*(o.line?.92:1),sc=bs*o.z,w=img.width*sc,hh=img.height*sc,px=(S-w)/2+o.ox,py=(S-hh)/2+o.oy;
  const shape=ins=>{x.beginPath();const sz=S-2*ins;if(o.shape==="circle")x.arc(S/2,S/2,sz/2,0,Math.PI*2);else rrect(x,ins,ins,sz,sz,o.shape==="round"?52:6)};
  if(free){x.drawImage(img,px,py,w,hh);return}
  if(o.line){shape(4);x.fillStyle="#fff";x.shadowColor="rgba(0,0,0,.35)";x.shadowBlur=8;x.fill();x.shadowBlur=0;shape(14)}else shape(4);
  x.save();x.clip();x.drawImage(img,px,py,w,hh);x.restore();
}
function stickerEditor(src,pid){
  closeOv();
  const img=new Image(),o={shape:"round",line:true,z:1,ox:0,oy:0};
  img.onerror=()=>toast("Не удалось открыть изображение");
  img.onload=()=>{
    const b=h("div","glass mdl col sed"),cv=document.createElement("canvas");cv.width=cv.height=256;
    b.append(h("h3","","Новый стикер"),cv);
    const draw=()=>drawStk(cv,img,o);
    const ln=h("label","srow"),lt=h("div","grow");lt.append(h("b","","Белая обводка"));
    const li=h("input");li.type="checkbox";li.checked=o.line;li.onchange=()=>{o.line=li.checked;draw()};
    const lk=h("span","sw");lk.append(li,h("i"));ln.append(lt,lk);
    const seg=h("div","seg");
    [["round","Скругл."],["circle","Круг"],["square","Квадрат"],["free","Как есть"]].forEach(([k,t])=>{
      const x=h("button",o.shape===k?"on":"",t);x.type="button";
      x.onclick=()=>{o.shape=k;o.ox=o.oy=0;seg.querySelectorAll("button").forEach(y=>y.classList.toggle("on",y===x));ln.style.opacity=k==="free"?.4:1;draw()};
      seg.append(x)});
    const zr=h("input");zr.type="range";zr.min=1;zr.max=3;zr.step=.02;zr.value=1;zr.oninput=()=>{o.z=+zr.value;draw()};
    b.append(seg,h("div","sub","Масштаб. Картинку можно двигать пальцем"),zr,ln);
    let dr=null;
    cv.onpointerdown=e=>{dr={x:e.clientX,y:e.clientY,ox:o.ox,oy:o.oy};cv.setPointerCapture(e.pointerId)};
    cv.onpointermove=e=>{if(!dr)return;const k=256/cv.getBoundingClientRect().width;o.ox=dr.ox+(e.clientX-dr.x)*k;o.oy=dr.oy+(e.clientY-dr.y)*k;draw()};
    cv.onpointerup=cv.onpointercancel=()=>{dr=null};
    const ok=h("button","btn","Добавить в мои стикеры"),no=h("button","btn g","Отмена");
    ok.onclick=()=>{let d=cv.toDataURL("image/webp",.85);if(d.length>160000)d=cv.toDataURL("image/webp",.6);
      if(addToPack(pid||stkSel||"mine",{id:"s"+Date.now().toString(36),data:d,w:256,h:256})){closeOv();toast("Стикер добавлен");if(E("emo").style.display==="flex"){emTab="stk";renderEmo()}}};
    no.onclick=closeOv;b.append(ok,no);ov(b);draw();
  };
  if(typeof src==="string"){if(!src.startsWith("data:"))img.crossOrigin="anonymous";img.src=src}
  else img.src=URL.createObjectURL(src);
}

/* --- GIF --- */
async function sendGif(x){
  const c=cur;if(!c)return;
  try{if(x.u.length>900000)throw new Error("GIF слишком большая для отправки");const m={type:"image",data:x.u,w:x.w,h:x.h,gif:true,...(x.video?{video:1}:{})};if(c.reply){m.reply=c.reply;cancelRE()}await post(tgt(c),m,"GIF");rememberGif(x)}
  catch(e){toast("Не отправилось: "+(e.code||e.message))}
}
function addGifFile(){
  const f=document.createElement("input");f.type="file";f.accept="image/gif";
  f.onchange=async()=>{
    const file=f.files[0];if(!file)return;if(file.size>400000)return toast("GIF слишком большая: до 400 КБ");
    const u="data:image/gif;base64,"+await toB64(file),im=new Image();
    im.onload=()=>{const l=gifList();if(l.some(x=>x.u===u))return toast("Эта GIF уже есть");l.unshift({u,w:im.width,h:im.height});if(lsSave(gifK(),l.slice(0,40)))renderEmo()};im.src=u};
  f.click();
}
function saveGifFrom(m){
  const l=gifList();if(l.some(x=>x.u===m.data))return toast("Уже в «Моих GIF»");
  if(m.data.startsWith("data:")&&m.data.length>450000)return toast("Эта GIF слишком большая");
  l.unshift({u:m.data,w:m.w||200,h:m.h||200,...(m.video?{video:1}:{})});if(lsSave(gifK(),l.slice(0,40)))toast("Добавлено в «Мои GIF»");
}
const gifRK=()=>"maqw_gifr_"+uid;
const gifRecent=()=>LS.g(gifRK(),[]);
function rememberGif(x){if(x.video)return;const l=gifRecent().filter(y=>y.u!==x.u);l.unshift({u:x.u,w:x.w,h:x.h});try{localStorage.setItem(gifRK(),JSON.stringify(l.slice(0,24)))}catch{}}
function gifGrid(box,list,o){
  const g=h("div","stg");g.style.gridTemplateColumns="repeat(3,1fr)";
  if(o.add){const add=h("div","stk add");add.innerHTML=SV("plus");add.onclick=o.add;g.append(add)}
  list.forEach(x=>{const c=h("div","stk"),im=stkEl({data:x.u,video:x.video});im.style.cssText="width:100%;height:100%;object-fit:cover";c.append(im);
    lp(c,()=>menu([{i:"trash",t:o.delT,d:1,f:()=>{o.del(x);renderEmo()}}]),()=>sendGif(x));g.append(c)});
  box.append(g);if(!list.length)box.append(h("div","ehint",o.empty));
}
function renderGif(box){
  gifGrid(box,gifList(),{add:addGifMenu,delT:"Убрать из моих GIF",del:x=>lsSave(gifK(),gifList().filter(y=>y.u!==x.u)),empty:"Нажми «+», чтобы загрузить GIF или видео с устройства"});
}

/* ===== @упоминания ===== */
async function openMention(n){
  n=String(n||"").toLowerCase();
  try{
    const r=await getDoc(doc(db,"usernames",n));
    if(r.exists()&&r.data().uid)return openProfile(r.data().uid);
    const g=await getDoc(doc(db,"handles",n));
    if(g.exists()&&g.data().cid)return joinOrOpen(g.data().cid);
    toast("@"+n+" не найден");
  }catch(e){toast("Ошибка: "+(e.code||e.message))}
}
document.addEventListener("click",e=>{const a=e.target.closest&&e.target.closest("a.mn");if(!a)return;e.preventDefault();e.stopPropagation();openMention(a.dataset.mn)},true);
const mnl=E("mnl");
function mnHide(){mnl.style.display="none"}
async function mnCands(c){
  if(c.mnc)return c.mnc;
  const ids=new Set();
  if(c.type==="dm"){if(c.ou)ids.add(c.ou)}else if(!(c.data&&c.data.hideMem&&!isAdm(c.data)))((c.data&&c.data.members)||[]).slice(0,60).forEach(i=>ids.add(i));
  (prof.contacts||[]).forEach(i=>ids.add(i));ids.delete(uid);
  const us=await Promise.all([...ids].slice(0,60).map(i=>getUser(i,600000).catch(()=>null)));
  return c.mnc=us.filter(u=>u&&u.username);
}
async function mnUpdate(){
  const c=cur;if(!c)return mnHide();
  const p=mt.selectionStart==null?mt.value.length:mt.selectionStart,m=/(^|\s)@([a-zA-Z0-9_]{0,32})$/.exec(mt.value.slice(0,p));
  if(!m)return mnHide();
  const pre=m[2].toLowerCase(),list=(await mnCands(c)).filter(u=>u.username.toLowerCase().startsWith(pre)||(pre&&(u.name||"").toLowerCase().split(/\s+/).some(w=>w.startsWith(pre)))).slice(0,6);
  if(!list.length||mt.value.slice(0,mt.selectionStart==null?mt.value.length:mt.selectionStart)!==mt.value.slice(0,p))return mnHide();
  mnl.replaceChildren();
  list.forEach(u=>{
    const r=h("div","mnr"),t=h("div","grow");t.append(h("b","",u.name),h("div","sub","@"+u.username));r.append(av(u,34),t);
    r.onmousedown=e=>e.preventDefault();
    r.onclick=()=>{const v=mt.value,pos=p-m[2].length;mt.value=v.slice(0,pos)+u.username+" "+v.slice(p);const np=pos+u.username.length+1;mt.setSelectionRange(np,np);mt.focus();mt.dispatchEvent(new Event("input"));mnHide()};
    mnl.append(r)});
  mnl.style.display="flex";
}
mt.addEventListener("input",mnUpdate);mt.addEventListener("click",mnUpdate);

/* голосовые */
let rec=null;
const recSec=r=>(r.acc+(r.paused?0:Date.now()-r.t0))/1000;
let recBusy=false,recPv=null;
function recPvStop(){if(!recPv)return;recPv.a.pause();URL.revokeObjectURL(recPv.u);recPv=null;E("recplay").innerHTML=SV("play")}
function recUi(){const p=!!(rec&&rec.paused);E("recbar").classList.toggle("paused",p);E("recp").textContent=p?"Продолжить":"Пауза";E("recplay").innerHTML=SV("play")}
function recPause(){
  if(!rec)return;
  try{
    if(!rec.paused){rec.mr.pause();rec.acc+=Date.now()-rec.t0;rec.paused=true;rec.mr.requestData()}
    else{recPvStop();rec.mr.resume();rec.t0=Date.now();rec.paused=false}
  }catch{return toast("Пауза не поддерживается в этом браузере")}
  E("rect").textContent=fmtDur(recSec(rec));recUi();
}
function recListen(){
  if(!rec||!rec.paused)return;
  if(recPv){recPvStop();E("rect").textContent=fmtDur(recSec(rec));return}
  if(!rec.ch.length)return toast("Секунду, запись ещё готовится");
  const u=URL.createObjectURL(new Blob(rec.ch,{type:rec.mr.mimeType||"audio/webm"})),a=new Audio(u);
  recPv={a,u};E("recplay").innerHTML=SV("pause");
  const end=()=>{if(recPv&&recPv.a===a){recPvStop();if(rec)E("rect").textContent=fmtDur(recSec(rec))}};
  a.ontimeupdate=()=>{if(recPv&&recPv.a===a)E("rect").textContent=fmtDur(a.currentTime)};
  a.onended=end;a.play().catch(()=>{end();toast("Не удалось проиграть запись")});
}
async function recStart(){
  if(!cur||rec||recBusy)return;recBusy=true;VP.a.pause();
  const forCid=cur.cid;
  if(!navigator.mediaDevices||!window.MediaRecorder)return toast("Запись не поддерживается в этом браузере");
  try{
    const st=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false,channelCount:1,sampleRate:48000}}).catch(()=>navigator.mediaDevices.getUserMedia({audio:true}));
    let ac=null,src=st,an=null;
    try{const AC=window.AudioContext||window.webkitAudioContext;ac=new AC();ac.resume&&ac.resume();
      const s0=ac.createMediaStreamSource(st),g=ac.createGain(),cp=ac.createDynamicsCompressor(),ds=ac.createMediaStreamDestination();
      g.gain.value=1.7;cp.threshold.value=-18;cp.knee.value=20;cp.ratio.value=4;cp.attack.value=.003;cp.release.value=.2;
      s0.connect(g);g.connect(cp);cp.connect(ds);an=ac.createAnalyser();an.fftSize=512;cp.connect(an);src=ds.stream}catch{try{ac&&ac.close()}catch{}ac=null;src=st}
    const mime=["audio/webm;codecs=opus","audio/webm","audio/mp4","audio/ogg;codecs=opus"].find(t=>MediaRecorder.isTypeSupported&&MediaRecorder.isTypeSupported(t))||"";
    const mr=new MediaRecorder(src,mime?{mimeType:mime,audioBitsPerSecond:128000}:{audioBitsPerSecond:128000}),ch=[];
    mr.ondataavailable=e=>e.data.size&&ch.push(e.data);
    if(!cur||cur.cid!==forCid){st.getTracks().forEach(t=>t.stop());try{ac&&ac.close()}catch{}recBusy=false;return}
    rec={mr,ch,st,t0:Date.now(),acc:0,paused:false,cancel:false,cid:cur.cid,T:tgt(cur),lv:[]};
    mr.onstop=async()=>{
      st.getTracks().forEach(t=>t.stop());try{ac&&ac.close()}catch{}const r=rec;rec=null;clearInterval(r.tm);clearInterval(r.lt);recPvStop();E("recbar").classList.remove("paused");E("recbar").style.display="none";if(cur)bars();
      if(r.cancel)return;const dur=recSec(r);if(dur<.7)return;
      const reply=cur&&cur.cid===r.cid?cur.reply:null;if(reply)cancelRE();
      try{toast("Отправка…",0);const blob=new Blob(r.ch,{type:r.mr.mimeType||"audio/webm"}),fl=await uploadBlob(r.cid,blob,null,(r.mr.mimeType||"").includes("mp4")?"voice.m4a":"voice.webm");fl.dur=dur;const wv=mkWaveLevels(r.lv);if(wv)fl.wave=wv;await post(r.T,{type:"voice",file:fl,...(reply?{reply}:{})},"Голосовое сообщение");toast("")}catch(e){toast("Не отправилось: "+(e.code||e.message));if(reply&&cur&&cur.cid===r.cid&&!cur.reply){cur.reply=reply;showRE(reply.name,reply.text)}}
    };
    mr.start();recBusy=false;E("mf").style.display="none";E("recbar").style.display="flex";E("rect").textContent="0:00";recUi();drawLive([]);
    rec.tm=setInterval(()=>{if(!rec||rec.paused)return;const s=recSec(rec);E("rect").textContent=fmtDur(Math.floor(s));if(s>150)recStop(false)},300);
    const buf=an?new Uint8Array(an.fftSize):null;
    rec.lt=setInterval(()=>{if(!an||!rec||rec.paused)return;an.getByteTimeDomainData(buf);let sm=0;for(let i=0;i<buf.length;i++){const v=(buf[i]-128)/128;sm+=v*v}const lv=Math.min(1,Math.sqrt(sm/buf.length)*3.2);rec.lv.push(lv);drawLive(rec.lv)},80);
  }catch{recBusy=false;toast("Нет доступа к микрофону")}
}
function recStop(cancel){if(!rec)return;rec.cancel=cancel;try{rec.mr.stop()}catch{}}
E("recx").onclick=()=>recStop(true);E("recs").onclick=()=>recStop(false);E("recp").onclick=recPause;E("recplay").onclick=recListen;E("recplay").innerHTML=SV("play");
/* ===== голосовые и аудио как в Telegram ===== */
const VP={a:new Audio(),id:null,cid:null,kind:"",dur:0,cards:new Map(),spd:+(localStorage.getItem("maqw_vspd")||1)||1};
VP.a.preload="auto";
const playedV=()=>(Lx.vp||(Lx.vp={}));
const vpUi=(id,fn)=>{const c=id&&VP.cards.get(id);if(c&&c.el.isConnected)fn(c)};
const vpDur=()=>{const d=VP.a.duration;return d&&isFinite(d)?d:VP.dur};
let vpRaf=0;
const vpBar=h("div"),vpEq=h("span","mp-eq"),vpB=h("button","mp-pl"),vpMid=h("div","mp-mid"),vpWrap=h("div","mp-name"),vpN=h("b"),vpT=h("small"),vpX=h("button","mp-x","×"),vpR=h("input","mp-line");
vpBar.id="mpl";vpB.type=vpX.type="button";vpB.setAttribute("aria-label","Пауза или воспроизведение");vpX.setAttribute("aria-label","Закрыть плеер");
vpR.type="range";vpR.max=1000;vpR.value=0;vpR.setAttribute("aria-label","Перемотка");
for(let i=0;i<4;i++)vpEq.append(h("i"));vpWrap.append(vpN);vpMid.append(vpWrap,vpT);vpBar.append(vpEq,vpB,vpMid,vpX,vpR);document.body.append(vpBar);
const vpTime=()=>{const d=vpDur(),t=VP.a.currentTime,f=x=>Math.floor(x/60)+":"+String(Math.floor(x%60)).padStart(2,"0");
  if(d){vpR.value=t/d*1000;vpR.style.setProperty("--p",t/d*100+"%")}vpT.textContent=f(t||0)+(d?" / "+f(d):"")};
const vpShow=()=>{vpBar.classList.add("on");document.body.classList.add("mpon");vpBar.classList.toggle("playing",!VP.a.paused);vpB.textContent=VP.a.paused?"▶":"❚❚";
  const name=((VP.names||{})[VP.id]||"Голосовое сообщение").replace(/\.(mp3|wav|ogg|m4a|flac|aac|opus)$/i,"");
  if(vpN.textContent!==name){vpN.textContent=name;vpN.className="";requestAnimationFrame(()=>{const d=vpN.scrollWidth-vpWrap.clientWidth;if(d>4){vpN.style.setProperty("--d",-d+"px");vpN.style.animationDuration=Math.max(6,d/18)+"s";vpN.className="run"}})}
  vpTime()};
["play","pause","ended"].forEach(n=>VP.a.addEventListener(n,()=>{if(VP.id&&(n==="play"||vpBar.classList.contains("on")))vpShow()}));
VP.a.addEventListener("timeupdate",vpTime);
vpB.onclick=()=>VP.a.paused?VP.a.play():VP.a.pause();
vpR.oninput=()=>{const d=vpDur();if(d){VP.a.currentTime=vpR.value/1000*d;vpTime()}};
vpX.onclick=()=>{VP.a.pause();vpBar.classList.remove("on");document.body.classList.remove("mpon")};
function vpTick(){const d=vpDur(),t=VP.a.currentTime;vpUi(VP.id,c=>c.prog(d?Math.min(1,t/d):0,t));if(!VP.a.paused&&!VP.a.ended)vpRaf=requestAnimationFrame(vpTick)}
VP.a.addEventListener("play",()=>{
  vpUi(VP.id,c=>c.state(true));cancelAnimationFrame(vpRaf);vpRaf=requestAnimationFrame(vpTick);
  if(VP.id&&VP.kind==="voice"&&!playedV()[VP.id]){playedV()[VP.id]=1;const ks=Object.keys(playedV());if(ks.length>600)ks.slice(0,200).forEach(k=>delete playedV()[k]);saveL();vpUi(VP.id,c=>c.dot(false))}
});
VP.a.addEventListener("pause",()=>vpUi(VP.id,c=>c.state(false)));
VP.a.addEventListener("ended",()=>{const id=VP.id;vpUi(id,c=>{c.state(false);c.prog(0,0)});if(VP.kind==="voice")vpNext(id)});
function vpNext(id){
  const c=cur;if(!c||c.cid!==VP.cid)return;
  const i=c.docs.findIndex(x=>x.id===id);if(i<0)return;
  const d=c.docs[i+1];if(!d)return;const m=d.data({serverTimestamps:"estimate"});
  if(m.type==="voice"&&m.from!==uid&&!playedV()[d.id])vpPlay(c.cid,m,d.id,"voice");
}
async function vpPlay(cid,m,id,kind){
  const f=m.file||{},a=VP.a;
  if(VP.id===id&&a.src){if(a.paused)a.play().catch(()=>{});else a.pause();return}
  const prev=VP.id;a.pause();vpUi(prev,c=>{c.state(false);c.prog(0,0)});
  VP.id=id;VP.cid=cid;VP.kind=kind;VP.dur=f.dur||0;a.removeAttribute("src");
  vpUi(id,c=>c.load(true));
  try{
    const u=await getBlobUrl(cid,f);
    if(VP.id!==id)return;
    a.src=u;a.defaultPlaybackRate=VP.spd;a.playbackRate=VP.spd;await a.play();
  }catch(e){if(VP.id===id){VP.id=null;toast("Не загрузилось: "+(e.code||e.message))}}
  vpUi(id,c=>c.load(false));
}
function pseudoWave(seed,N){let x=0;for(const ch of String(seed))x=(x*31+ch.charCodeAt(0))%9973;const a=[];for(let i=0;i<N;i++){x=(x*1103+12345)%9973;const e=Math.sin(i/N*Math.PI)*.5+.5;a.push(Math.round(6+((x%100)/100)*18*(.4+e*.8)))}return a}
function mkWaveLevels(lv){
  if(!lv||lv.length<6)return null;const N=40,out=[];
  for(let i=0;i<N;i++){const a=Math.floor(i*lv.length/N),b=Math.max(a+1,Math.floor((i+1)*lv.length/N));let mx=0;for(let k=a;k<b&&k<lv.length;k++)mx=Math.max(mx,lv[k]);out.push(Math.max(2,Math.round(mx*31)))}
  return out;
}
function voiceCard(cid,m,id){
  const f=m.file||{},me=m.from===uid,N=36,box=h("div","vc"+(me?" me":""));
  const btn=h("button","vpb");btn.type="button";btn.innerHTML=SV("play");
  const lv=f.wave&&f.wave.length?f.wave:pseudoWave(f.id||id,40);
  const mid=h("div","vmid"),wave=h("div","vwave"),base=h("div","vbars"),fill=h("div","vbars vfill");
  for(let i=0;i<N;i++){const v=lv[Math.floor(i*lv.length/N)]||8,e1=h("i"),e2=h("i"),px=(4+Math.round(Math.min(31,v)/31*22))+"px";e1.style.height=px;e2.style.height=px;base.append(e1);fill.append(e2)}
  wave.append(base,fill);
  const row=h("div","vrow"),tm=h("span","vt",fmtDur(f.dur||0)),dot=h("i","vdot"),sp=h("button","vspd",VP.spd+"×");sp.type="button";
  row.append(tm,dot,sp);mid.append(wave,row);box.append(btn,mid);
  if(!me&&!playedV()[id])dot.style.display="inline-block";
  const api={el:box,
    state(p){box.classList.toggle("pl",p);btn.innerHTML=SV(p?"pause":"play");sp.textContent=VP.spd+"×"},
    prog(fr,t){fill.style.setProperty("--p",(fr*100).toFixed(2)+"%");tm.textContent=fmtDur(VP.id===id&&(fr>0||!VP.a.paused)?t:(f.dur||0))},
    load(on){box.classList.toggle("ld",on)},
    dot(v){dot.style.display=v?"inline-block":"none"}};
  VP.cards.set(id,api);
  if(VP.id===id&&VP.a.src){api.state(!VP.a.paused);api.prog(vpDur()?VP.a.currentTime/vpDur():0,VP.a.currentTime)}
  box.onclick=e=>e.stopPropagation();
  btn.onclick=e=>{e.stopPropagation();vpPlay(cid,m,id,"voice")};
  sp.onclick=e=>{e.stopPropagation();VP.spd=VP.spd===1?1.5:VP.spd===1.5?2:1;localStorage.setItem("maqw_vspd",VP.spd);VP.a.playbackRate=VP.spd;VP.a.defaultPlaybackRate=VP.spd;VP.cards.forEach(c=>{const b=c.el.isConnected&&c.el.querySelector(".vspd");if(b)b.textContent=VP.spd+"×"})};
  let dr=false;
  const seek=e=>{const r=wave.getBoundingClientRect(),fr=Math.max(0,Math.min(1,(e.clientX-r.left)/r.width)),d=vpDur();if(d){try{VP.a.currentTime=fr*d}catch{}}api.prog(fr,fr*(d||0))};
  wave.onpointerdown=e=>{e.stopPropagation();if(VP.id!==id||!VP.a.src){vpPlay(cid,m,id,"voice");return}dr=true;wave.setPointerCapture(e.pointerId);seek(e)};
  wave.onpointermove=e=>{if(dr)seek(e)};
  wave.onpointerup=wave.onpointercancel=()=>{dr=false};
  return box;
}
function audioCard(cid,m,id){
  const f=m.file||{},box=h("div","vc ac"+(m.from===uid?" me":""));(VP.names||(VP.names={}))[id]=f.name||"Аудио";
  const btn=h("button","vpb");btn.type="button";btn.innerHTML=SV("music");
  const mid=h("div","vmid"),nm=h("b","",f.name||"аудио"),bar=h("div","abar"),bi=h("i"),row=h("div","vrow"),tm=h("span","vt",fmtSize(f.size||0));
  nm.style.cssText="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:190px";bar.append(bi);row.append(tm);mid.append(nm,bar,row);box.append(btn,mid);
  const api={el:box,state(p){box.classList.toggle("pl",p);btn.innerHTML=SV(p?"pause":"music")},
    prog(fr,t){bi.style.width=(fr*100).toFixed(2)+"%";tm.textContent=VP.id===id&&(fr>0||!VP.a.paused)?fmtDur(t)+(vpDur()?" / "+fmtDur(vpDur()):""):fmtSize(f.size||0)},
    load(on){box.classList.toggle("ld",on)},dot(){}};
  VP.cards.set(id,api);
  if(VP.id===id&&VP.a.src){api.state(!VP.a.paused);api.prog(vpDur()?VP.a.currentTime/vpDur():0,VP.a.currentTime)}
  box.onclick=e=>e.stopPropagation();
  btn.onclick=e=>{e.stopPropagation();vpPlay(cid,m,id,"audio")};
  bar.onpointerdown=e=>{e.stopPropagation();if(VP.id!==id||!VP.a.src)return vpPlay(cid,m,id,"audio");const r=bar.getBoundingClientRect(),fr=Math.max(0,Math.min(1,(e.clientX-r.left)/r.width)),d=vpDur();if(d)try{VP.a.currentTime=fr*d}catch{}};
  return box;
}
function drawLive(lv){
  const box=E("rlive");if(!box)return;
  if(box.childElementCount!==30){box.replaceChildren();for(let i=0;i<30;i++)box.append(document.createElement("u"))}
  const n=lv.length;[...box.children].forEach((u,i)=>{const k=n-30+i,v=k>=0?lv[k]:0;u.style.height=(3+Math.round(v*26))+"px"});
}
/* запись удержанием: панель остаётся открытой; смахни влево, чтобы отменить */
(function(){
  const b=E("snd");let tm=null,st=null,supUntil=0;
  const mic=()=>!(mt.value.trim()||(cur&&cur.edit)||att.length);
  b.style.touchAction="none";
  b.addEventListener("pointerdown",e=>{
    if(e.button>0||!mic()||rec||!cur)return;
    st={x:e.clientX,hold:false};clearTimeout(tm);
    tm=setTimeout(()=>{if(!st)return;st.hold=true;recStart()},240);
  });
  document.addEventListener("pointermove",e=>{
    if(!st||!st.hold||!rec)return;
    if(e.clientX-st.x<-70){st=null;supUntil=Date.now()+800;recStop(true);navigator.vibrate&&navigator.vibrate(20)}
  });
  const up=()=>{clearTimeout(tm);if(!st)return;const s=st;st=null;if(s.hold)supUntil=Date.now()+800};
  document.addEventListener("pointerup",up);document.addEventListener("pointercancel",up);
  const oc=b.onclick;b.onclick=e=>{if(Date.now()<supUntil)return;oc(e)};
})();

/* ===== реакции: анимации плашек ===== */
const noAnim=()=>document.documentElement.classList.contains("noanim");
function fxChip(x,mine){
  if(noAnim()||!x.isConnected||!x.animate)return;
  const ic=x.querySelector(".e,.rcimg");
  if(!mine){
    x.animate([{transform:"scale(1)"},{transform:"scale(1.22)",offset:.4},{transform:"scale(1)"}],{duration:380,easing:"ease-out"});
    ic&&ic.animate([{transform:"none"},{transform:"rotate(-14deg) scale(1.3)",offset:.4},{transform:"none"}],{duration:380,easing:"ease-out"});
    return;
  }
  ic&&ic.animate([{transform:"scale(.3)"},{transform:"scale(1.6)",offset:.55},{transform:"scale(.9)",offset:.8},{transform:"scale(1)"}],{duration:520,easing:"ease-out"});
  ic&&ic.animate([{transform:"rotate(-26deg) scale(.4)"},{transform:"rotate(16deg) scale(1.6)",offset:.5},{transform:"rotate(-7deg) scale(1.15)",offset:.75},{transform:"none"}],{duration:680,easing:"ease-out"});
  const r=x.getBoundingClientRect(),cx=r.left+24,cy=r.top+r.height/2;
  const fl=h("div","rxup");fl.innerHTML=ic?ic.innerHTML:"";fl.style.left=(cx-20)+"px";fl.style.top=(cy-20)+"px";document.body.append(fl);
  const an=fl.animate([{transform:"translateY(0) scale(.5)",opacity:0},{transform:"translateY(-24px) scale(1.5)",opacity:1,offset:.3},{transform:"translateY(-78px) scale(1.15) rotate(8deg)",opacity:0}],{duration:950,easing:"cubic-bezier(.2,.8,.3,1)"});
  an.onfinish=()=>fl.remove();setTimeout(()=>fl.remove(),1200);
  for(let k=0;k<10;k++){
    const p=h("i","rxsp"),ang=Math.random()*Math.PI*2,d=26+Math.random()*30;
    p.style.left=cx+"px";p.style.top=cy+"px";p.style.background=["#f0abfc","#67e8f9","#fde047","#fb7185","#a78bfa"][k%5];document.body.append(p);
    const q=p.animate([{transform:"translate(0,0) scale(1)",opacity:1},{transform:"translate("+Math.cos(ang)*d+"px,"+(Math.sin(ang)*d-10)+"px) scale(0)",opacity:0}],{duration:560+Math.random()*320,easing:"cubic-bezier(.2,.8,.3,1)",delay:60});
    q.onfinish=()=>p.remove();setTimeout(()=>p.remove(),1400);
  }
}
const EMO1=/^(?:\p{Extended_Pictographic}[\uFE0F\u200D\p{Extended_Pictographic}\u{1F3FB}-\u{1F3FF}]*\s*){1,3}$/u;
const isEmo1=t=>!!t&&t.length<=24&&EMO1.test(t.trim());
/* ===== свайп влево по сообщению: ответить ===== */
(function(){
  const L=E("msgs");let row=null,sx=0,sy=0,dx=0,act=false,hint=null,id=null,done=false;
  L.addEventListener("touchstart",e=>{
    if(e.touches.length>1||e.target.closest(".vwave,.abar,input,textarea")||(cur&&cur.sel)){row=null;return}
    const r=e.target.closest(".mrow"),m=r&&r.querySelector(".msg");
    if(!m||!m.dataset.id){row=null;return}
    row=r;id=m.dataset.id;const p=e.touches[0];sx=p.clientX;sy=p.clientY;dx=0;act=false;done=false;
  },{passive:true});
  L.addEventListener("touchmove",e=>{
    if(!row)return;const p=e.touches[0],ddx=p.clientX-sx,ddy=p.clientY-sy;
    if(!act){
      if(Math.abs(ddx)>14&&Math.abs(ddx)>Math.abs(ddy)*1.6&&ddx<0){act=true;row.style.transition="none";hint=h("div","swr");hint.innerHTML=SV("reply");row.append(hint)}
      else{if(Math.abs(ddy)>12)row=null;return}
    }
    dx=Math.max(-90,Math.min(0,ddx));row.style.transform="translateX("+dx+"px)";
    const k=Math.min(1,-dx/64);hint.style.opacity=k;hint.style.transform="scale("+(.5+.5*k)+")";
    if(!done&&dx<=-64){done=true;navigator.vibrate&&navigator.vibrate(12);hint.classList.add("on")}
    if(done&&dx>-64){done=false;hint.classList.remove("on")}
  },{passive:true});
  const end=()=>{
    if(!row)return;const r=row;row=null;
    if(!act)return;
    const hh=hint;r.style.transition="transform .26s cubic-bezier(.2,.9,.3,1)";r.style.transform="";
    setTimeout(()=>{r.style.transition="";hh&&hh.remove()},280);
    if(dx<=-64&&cur){
      const d=cur.docs.find(x=>x.id===id);
      if(d){const m=d.data({serverTimestamps:"estimate"}),D=cur.data||{},ro=(cur.type==="channel"&&!can(D,"post"))||(cur.type==="group"&&!!D.lock&&!isAdm(D));if(!ro)setReply(id,m)}
    }
  };
  L.addEventListener("touchend",end,{passive:true});L.addEventListener("touchcancel",end,{passive:true});
})();

function markRead(){
  const c=cur;if(!c||!c.data||document.hidden||c.type==="dm"&&c.ou===uid)return;
  const n=(c.data.unread&&c.data.unread[uid])||0;
  if(n>0&&Date.now()-(c.mk||0)>800){c.mk=Date.now();updateDoc(CH(c.cid),{["unread."+uid]:0,...((prof.noRead||ghostOn(prof))?{}:{["reads."+uid]:Date.now()})}).catch(()=>{})}
}

/* ================= контакты и поиск ================= */
function stateBox(icon,text,label,fn){const d=h("div","empty em5");d.append(mkI(icon,"emi"),h("p","",text));if(label){const b=h("button","btn g",label);b.type="button";b.onclick=fn;d.append(b)}return d}
const netUi=()=>{let b=E("m5off");if(navigator.onLine){b&&b.remove();return}if(b)return;b=h("div","","Нет подключения. Сообщения отправятся, когда появится сеть.");b.id="m5off";b.setAttribute("role","status");document.body.append(b)};
addEventListener("online",netUi);addEventListener("offline",netUi);netUi();
let sT,sTok=0;
E("q").oninput=()=>{clearTimeout(sT);sT=setTimeout(doSearch,250)};
async function doSearch(){
  const raw=E("q").value.trim().replace(/^@/,"").toLowerCase(),box=E("found"),tok=++sTok;box.replaceChildren();
  if(raw.length<2)return;
  try{
    const [us,hs]=await Promise.all([getDocs(query(collection(db,"users"),where("username",">=",raw),where("username","<=",raw+"\uf8ff"),limit(10))),getDocs(query(collection(db,"handles"),where("h",">=",raw),where("h","<=",raw+"\uf8ff"),limit(10)))]);
    if(tok!==sTok)return;let n=0;
    us.forEach(d=>{if(d.id===uid||d.data().pvFind==="none")return;n++;const u=cache[d.id]={id:d.id,...d.data(),_t:Date.now()},r=urow(u,"@"+u.username+" · "+seen(u));
      r.firstChild.onclick=e=>{e.stopPropagation();openProfile(u.id)};
      r.onclick=async()=>{try{await updateDoc(doc(db,"users",uid),{contacts:arrayUnion(u.id)});prof.contacts=[...new Set([...(prof.contacts||[]),u.id])]}catch{}renderContacts();openChat(dmId(u.id),u.id)};box.append(r)});
    hs.forEach(d=>{n++;const x=d.data(),r=h("div","row glass");r.append(av({name:x.name,icon:x.kind==="channel"?"megaphone":"users"},50));const m=h("div","grow");m.append(h("b","",x.name),h("div","sub","@"+x.h+" · "+(x.kind==="channel"?"канал":"группа")));r.append(m);r.onclick=()=>joinOrOpen(x.cid,x);box.append(r)});
    if(!n)box.append(stateBox("search","Никого не нашлось. Проверьте юзернейм."));
  }catch(e){if(tok===sTok)box.replaceChildren(stateBox("refresh","Ошибка поиска: "+(e.code||e.message),"Повторить",doSearch))}
}
async function joinOrOpen(cid,hi0){
  try{
    let d=null;
    try{const s=await getDoc(CH(cid));if(s.exists())d={id:cid,...s.data()}}catch(e){if(e.code!=="permission-denied")throw e}
    if(d&&(d.members||[]).includes(uid)){chats.set(cid,d);return openChat(cid)}
    let hi=hi0||null;
    if(!d&&!hi){const q=await getDocs(query(collection(db,"handles"),where("cid","==",cid),limit(1)));q.forEach(x=>{hi=x.data()})}
    if(!d&&!hi)return toast("Чат не найден или закрыт");
    showJoin(cid,d,hi);
  }catch(e){toast("Ошибка: "+(e.code||e.message))}
}
function showJoin(cid,d,hi){
  closeOv();
  const kind=(d&&d.type)||(hi&&hi.kind)||"group",isCh=kind==="channel",title=(d&&d.title)||(hi&&hi.name)||"Чат";
  const b=h("div","glass mdl col"),top=h("div");top.style.textAlign="center";
  const a=av({name:title,avatar:d&&d.avatar,icon:(d&&d.avatar)?"":(isCh?"megaphone":"users")},84);a.style.margin="0 auto 8px";
  top.append(a,h("h3","",title));
  const hd=(d&&d.handle)||(hi&&hi.h);if(hd)top.append(h("div","sub","@"+hd+" · "+(isCh?"канал":"группа")));
  if(d&&d.desc)top.append(h("p","",d.desc));
  if(d&&d.members)top.append(h("div","sub",(isCh?"Подписчиков: ":"Участников: ")+d.members.length));
  b.append(top);
  if(d&&d.banned&&d.banned.includes(uid))b.append(h("div","sub hint","Вам закрыт вход в этот чат"));
  else{
    const go=mkBT("btn",isCh?"bell":"users",isCh?"Подписаться":"Вступить в группу");
    go.onclick=async()=>{
      go.disabled=true;
      try{
        await updateDoc(CH(cid),{members:arrayUnion(uid)});
        const s=await getDoc(CH(cid)).catch(()=>null);
        const dd=(s&&s.exists())?{id:cid,...s.data()}:{id:cid,type:kind,title,...(d||{}),members:[...((d&&d.members)||[]),uid]};
        chats.set(cid,dd);closeOv();toast(isCh?"Вы подписались":"Вы вступили в группу");openChat(cid);
      }catch(e){go.disabled=false;toast("Ошибка: "+(e.code||e.message))}
    };
    b.append(go);
  }
  const no=h("button","btn g","Закрыть");no.onclick=closeOv;b.append(no);ov(b);
}
async function renderContacts(){
  const act=E("cact");act.replaceChildren();renderReqs();
  const a=(t,f,n)=>{const b=mkBT("btn g",n,t);b.onclick=f;act.append(b)};
  a("Избранное (заметки для себя)",()=>openChat(dmId(uid),uid),"bookmark");a("Новая группа",()=>openNew("group"),"users");a("Новый канал",()=>openNew("channel"),"megaphone");a("Пригласить друзей",shareApp,"link");a("Сканировать QR-код",openScan,"camera");
  const box=E("clist");box.replaceChildren();const ids=prof.contacts||[];
  if(!ids.length){box.append(stateBox("users","Контактов пока нет. Найдите человека по @юзернейму.","Найти людей",()=>E("q").focus()));return}
  const us=(await Promise.all(ids.map(i=>getUser(i,60000)))).sort((a,b)=>(a.name||"").localeCompare(b.name||""));
  box.append(h("div","sub lbl","Мои контакты · "+us.length));
  us.forEach(u=>{const r=urow(u,(isFriend(u.id)?"Друг · ":"")+seen(u));r.firstChild.onclick=e=>{e.stopPropagation();openProfile(u.id)};lp(r,()=>menu([{i:"user",t:"Профиль",f:()=>openProfile(u.id)},{i:"trash",t:"Убрать контакт",d:1,f:()=>rmContact(u.id)}]),()=>openChat(dmId(u.id),u.id));const w=h("button","ibtn cwr");w.type="button";w.setAttribute("aria-label","Написать");w.append(mkI("chat"));w.onclick=e=>{e.stopPropagation();openChat(dmId(u.id),u.id)};r.append(w);box.append(r)});
}
async function rmContact(id){try{await updateDoc(doc(db,"users",uid),{contacts:arrayRemove(id)});prof.contacts=(prof.contacts||[]).filter(x=>x!==id);renderContacts();toast("Удалён из контактов")}catch(e){toast("Ошибка: "+e.code)}}
async function share(url,text){try{if(navigator.share)await navigator.share({title:"MAQW",text,url});else{await navigator.clipboard.writeText(url);toast("Ссылка скопирована")}}catch{}}
const shareApp=()=>share(location.origin+location.pathname,"Пиши мне в MAQW — мессенджер");
async function openProfile(id){
  closeOv();const u=id===uid?{...prof}:await getUser(id,0);
  const b=h("div","pmod");b.append(pcard(u));
  const p=h("div","glass pact2"+(id===uid?" one":""));
  if(id!==uid){
    const st=frState(id),canDm=await dmAccess(id),bm=iBlocked(id),bt=blkBy(chats.get(dmId(id)),id),rf=()=>openProfile(id);
    if(bm)p.append(h("div","sub hint","Вы заблокировали этого пользователя"));
    else if(bt)p.append(h("div","sub hint","Этот пользователь ограничил вам доступ"));
    else{
      if(canDm){const w=mkBT("btn","chat","Написать");w.onclick=()=>openChat(dmId(id),id);p.append(w)}
      else p.append(h("div","sub hint","Этот человек принимает сообщения только от друзей. Отправь заявку, и после принятия сможешь писать."));
      if(st==="none"){if(u.reqOff)p.append(h("div","sub hint","Этот пользователь не принимает заявки в друзья"));else{const f=mkBT(canDm?"btn g":"btn","userplus","Добавить в друзья");f.onclick=async()=>{await sendFriendReq(id);rf()};p.append(f)}}
      else if(st==="out"){const f=mkBT("btn g","clock","Заявка отправлена · отменить");f.onclick=async()=>{await cancelReq(id);rf()};p.append(f)}
      else if(st==="in"){const f=mkBT("btn","check","Принять заявку"),g=mkBT("btn g","close","Отклонить");f.onclick=async()=>{await acceptReq(id);rf()};g.onclick=async()=>{await declineReq(id);rf()};p.append(f,g)}
      else if(st==="declined")p.append(h("div","sub hint","Заявка в друзья была отклонена"));
      else if(st==="friend"){const f=mkBT("btn g","userx","Убрать друга");f.onclick=async()=>{await removeFriend(id);rf()};p.append(f)}
    }
    const has=(prof.contacts||[]).includes(id),c=mkBT("btn g",has?"trash":"plus",has?"Убрать контакт":"В контакты");
    c.onclick=async()=>{try{await updateDoc(doc(db,"users",uid),{contacts:has?arrayRemove(id):arrayUnion(id)});prof.contacts=has?(prof.contacts||[]).filter(x=>x!==id):[...(prof.contacts||[]),id];renderContacts();closeOv();toast(has?"Удалён из контактов":"Добавлен в контакты")}catch(e){toast("Ошибка: "+e.code)}};p.append(c);
    const bk=mkBT("btn g dng",bm?"check":"ban",bm?"Разблокировать":"Заблокировать");bk.onclick=async()=>{await(bm?unblockUser(id):blockUser(id));rf()};p.append(bk);
  }
  if(id===uid){const ed=mkBT("btn","edit","Изменить профиль");ed.onclick=()=>{closeOv();editProfile()};p.append(ed);const qb=mkBT("btn g","qr","QR-код профиля");qb.onclick=openQR;p.append(qb)}
  if(isOwner()&&id!==uid){const vb=mkBT("btn g","check","Верификация");vb.onclick=()=>verMenu(id);p.append(vb)}
  const s=mkBT("btn g","link","Поделиться профилем");s.onclick=()=>share(location.origin+location.pathname+"#u="+u.username,"Мой профиль в MAQW: @"+u.username);p.append(s);
  if(id!==uid){const r=mkBT("btn g dng rpt","ban","Пожаловаться");r.onclick=()=>report(id,"");p.append(r)}
  b.append(p);ov(b);
}

/* ================= группы и каналы ================= */
const LIMITS={channel:5,group:11};
const ownedN=k=>[...chats.values()].filter(c=>c.type===k&&c.owner===uid&&!c.story).length;
const limMsg=k=>k==="channel"?"Лимит: можно создать до "+LIMITS.channel+" каналов. Удали ненужный, чтобы создать новый.":"Лимит: можно создать до "+LIMITS.group+" групп. Удали ненужную, чтобы создать новую.";
async function openNew(kind){
  if(ownedN(kind)>=LIMITS[kind])return toast(limMsg(kind),4500);
  closeOv();const b=h("div","glass mdl col");
  b.append(h("h3","",kind==="channel"?"Новый канал":"Новая группа"),h("div","sub","Создано: "+ownedN(kind)+" из "+LIMITS[kind]));
  const mk=(p,m)=>{const i=h("input","in");i.placeholder=p;i.maxLength=m;return i};
  const nm=mk("Название",60),ds=mk("Описание (необязательно)",200),hd=mk("@ссылка (необязательно, делает публичным)",24);hd.autocapitalize="none";
  b.append(nm,ds,hd,h("div","sub",kind==="channel"?"Писать в канал сможешь только ты. Остальные читают.":"Пиши и приглашай — группа общая."));
  const ids=prof.contacts||[],us=(await Promise.all(ids.map(i=>getUser(i,60000)))).filter(inviteOk),pick=new Set();
  if(us.length){b.append(h("div","sub lbl","Добавить участников"));us.forEach(u=>{const l=h("label","chk"),i=h("input");i.type="checkbox";i.onchange=()=>i.checked?pick.add(u.id):pick.delete(u.id);l.append(i,av(u,36),h("span","",u.name));b.append(l)})}
  const er=h("div","sub");er.style.color="#fda4af";const go=h("button","btn","Создать");
  go.onclick=async()=>{
    const name=nm.value.trim(),handle=hd.value.trim().replace(/^@/,"").toLowerCase();er.textContent="";
    if(ownedN(kind)>=LIMITS[kind])return er.textContent=limMsg(kind);
    if(!name)return er.textContent="Введи название";
    if(handle&&!/^[a-z][a-z0-9_]{3,23}$/.test(handle))return er.textContent="Ссылка: 4–24 символа, латиница, цифры, _ (с буквы)";
    go.disabled=true;
    try{
      const ref=doc(collection(db,"chats")),data={type:kind,title:name,desc:ds.value.trim(),owner:uid,admins:[uid],members:[uid,...pick],public:!!handle,avatar:"",last:"",lastAt:serverTimestamp(),createdAt:serverTimestamp()};
      if(handle)data.handle=handle;
      if(handle){await runTransaction(db,async t=>{const hr=doc(db,"handles",handle);if((await t.get(hr)).exists()||(await t.get(doc(db,"usernames",handle))).exists())throw new Error("taken");t.set(hr,{h:handle,cid:ref.id,owner:uid,kind,name});t.set(ref,data)})}
      else await setDoc(ref,data);
      chats.set(ref.id,{id:ref.id,...data,lastAt:null,createdAt:null});closeOv();openChat(ref.id);
    }catch(e){er.textContent=e.message==="taken"?"Ссылка @"+handle+" уже занята":"Ошибка: "+(e.code||e.message);go.disabled=false}
  };
  b.append(er,go);ov(b);
}
async function addMembers(){
  const c=cur,d=c.data;closeOv();const ids=(prof.contacts||[]).filter(i=>!d.members.includes(i)&&!(d.banned||[]).includes(i));
  if(!ids.length)return toast("Некого добавлять — все контакты уже здесь");
  const us0=await Promise.all(ids.map(i=>getUser(i,60000))),us=us0.filter(inviteOk),pick=new Set(),b=h("div","glass mdl col");b.append(h("h3","","Добавить участников"));if(!us.length){toast("Никого нельзя добавить: контакты закрыли приглашения");return}if(us0.length>us.length)b.append(h("div","sub hint",(us0.length-us.length)+" из контактов запретили добавлять себя"));
  us.forEach(u=>{const l=h("label","chk"),i=h("input");i.type="checkbox";i.onchange=()=>i.checked?pick.add(u.id):pick.delete(u.id);l.append(i,av(u,36),h("span","",u.name));b.append(l)});
  const go=h("button","btn","Добавить");go.onclick=async()=>{if(!pick.size)return;try{await updateDoc(CH(c.cid),{members:arrayUnion(...pick)});closeOv();toast("Добавлено")}catch(e){toast("Ошибка: "+e.code)}};b.append(go);ov(b);
}

/* ================= профиль ================= */
function copyTxt(t){if(navigator.clipboard)navigator.clipboard.writeText(t).then(()=>toast("Скопировано")).catch(()=>toast("Не удалось скопировать"));else toast("Не удалось скопировать")}
function renderProfile(){
  const b=E("pbox");b.replaceChildren();const u=prof;
  const hero=h("div","hero"),bn=h("div","hbanner"),bw=h("div","hbw");bw.append(bn);if(u.banner){bn.style.backgroundImage="url("+u.banner+")";bw.classList.add("has")}
  const a=av(u,120);a.classList.add("hav");a.onclick=()=>u.avatar&&viewImg(u.avatar);
  hero.append(bw,a,nmEl(u,"h1"),...(plusLbl(u.id)?[plusLbl(u.id)]:[]),h("div","st2 on","в сети"));
  const pa=h("div","pact"),pb=(ic,t,f)=>{const x=h("button","pab");x.append(mkI(ic),h("div","",t));x.onclick=f;pa.append(x)};
  pb("camera","Фото",()=>pickImg(f=>setImg("avatar",f)));pb("edit","Изменить",editProfile);pb("sparkle","Рамка",openStyle);pb("settings","Настройки",()=>tab("settings"));
  const ic=h("div","icard glass"),row=(v,l,f)=>{const r=h("div","irow");r.append(h("b","",v),h("div","sub",l));if(f)r.onclick=f;ic.append(r)};
  row(u.bio||"Не указано","О себе",editProfile);
  row("@"+u.username,"Юзернейм · нажми, чтобы скопировать",()=>copyTxt("@"+u.username));
  const bd=u.bday?new Date(u.bday+"T12:00:00"):null;
  row(bd&&!isNaN(bd)?bd.toLocaleDateString("ru-RU",{day:"numeric",month:"long",year:"numeric"}):"Не указан","День рождения",editProfile);
  if(u.city)row(u.city,"Город",editProfile);
  row("QR-код профиля","Покажи, чтобы тебя нашли в MAQW",openQR);
  row((auth.currentUser||{}).email||"—","Почта · видна только тебе");
  if(u.createdAt&&u.createdAt.toDate)row(u.createdAt.toDate().toLocaleDateString("ru-RU",{month:"long",year:"numeric"}),"В MAQW с");
  const sh=mkBT("btn g","link","Поделиться профилем");sh.style.cssText="margin:0 16px;width:calc(100% - 32px)";
  sh.onclick=()=>share(location.origin+location.pathname+"#u="+u.username,"Мой профиль в MAQW: @"+u.username);
  b.append(hero,pa,ic,sh);
}
function setImg(field,file){cropImage(file,field,async data=>{try{await updateDoc(doc(db,"users",uid),{[field]:data});prof[field]=data;renderProfile();buildSettings();saveAcc().catch(()=>{});toast("Готово");return true}catch(e){toast("Ошибка: "+(e.code||e.message));return false}})}
function editProfile(){
  closeOv();const b=h("div","glass mdl col");b.append(h("h3","","Изменить профиль"));
  const mk=(p,v,m)=>{const i=h("input","in");i.placeholder=p;i.value=v||"";i.maxLength=m;return i};
  const nm=mk("Имя",prof.name,30),un=mk("Юзернейм (латиница, цифры, _)",prof.username,21),unh=h("div","unh"),bio=mk("О себе",prof.bio,150),city=mk("Город",prof.city||"",40),bd=h("input","in");
  un.autocapitalize="none";un.autocomplete="off";un.spellcheck=false;
  const norm=()=>un.value.trim().replace(/^@/,"").toLowerCase(),RE=/^[a-z0-9_]{3,20}$/;let tmr;
  un.oninput=()=>{clearTimeout(tmr);const v=norm();unh.className="unh";
    if(v===prof.username){unh.textContent="Это твой текущий юзернейм";return}
    if(!RE.test(v)){unh.textContent="3–20 символов: латиница, цифры и _";return}
    unh.textContent="Проверяю…";
    tmr=setTimeout(async()=>{try{const [a,c]=await Promise.all([getDoc(doc(db,"usernames",v)),getDoc(doc(db,"handles",v))]);if(norm()!==v)return;const free=v!=="gamesbot"&&!a.exists()&&!c.exists();unh.textContent="@"+v+(free?" свободен":" уже занят");unh.className="unh "+(free?"ok":"bad")}catch{unh.textContent=""}},450)};bd.type="date";bd.value=prof.bday||"";
  const ab=mkBT("btn g","camera","Сменить аватар");ab.onclick=()=>pickImg(f=>setImg("avatar",f));
  const bb=mkBT("btn g","image","Сменить баннер");bb.onclick=()=>pickImg(f=>setImg("banner",f));
  const sv=h("button","btn","Сохранить");
  sv.onclick=async()=>{
    const nu=norm();
    if(nu!==prof.username){
      if(!RE.test(nu)){toast("Юзернейм: 3–20 символов, латиница, цифры и _");return}
      sv.disabled=true;
      try{await changeUsername(nu)}catch(e){sv.disabled=false;toast(e&&e.message==="taken"?"Юзернейм @"+nu+" уже занят":e&&e.code==="permission-denied"?"Нет прав на смену юзернейма. Проверь правила Firestore":"Ошибка: "+((e&&e.code)||(e&&e.message)));return}
      sv.disabled=false;
    }
    const name=nm.value.trim()||prof.username,bi=bio.value.trim(),bday=bd.value,ct=city.value.trim();try{await updateDoc(doc(db,"users",uid),{name,bio:bi,bday,city:ct});Object.assign(prof,{name,bio:bi,bday,city:ct});renderProfile();buildSettings();closeOv();toast("Сохранено")}catch(e){toast("Ошибка: "+e.code)}};
  b.append(nm,un,unh,bio,city,h("div","sub","День рождения"),bd,ab,bb);
  if(prof.banner){const rb=h("button","btn g","Убрать баннер");rb.onclick=async()=>{try{await updateDoc(doc(db,"users",uid),{banner:""});prof.banner="";renderProfile();closeOv()}catch(e){toast("Ошибка: "+e.code)}};b.append(rb)}
  b.append(sv);ov(b);
}

/* ================= настройки ================= */
function page(title,build){
  const hd=E("sph");hd.replaceChildren();const b=mkB("back","back","Назад");b.onclick=closePage;hd.append(b,h("b","",title));
  const body=E("spb");body.replaceChildren();build(body);body.scrollTop=0;E("sp").style.display="flex";
}
function closePage(){E("sp").style.display="none"}
const secBox=(box,t)=>{const s=h("div","sec glass");if(t)s.append(h("div","st",t));box.append(s);return s};
function swRow(s,key,label,desc,cb){const r=h("label","srow"),t=h("div","grow");t.append(h("b","",label));if(desc)t.append(h("div","sub",desc));t.firstChild.style.whiteSpace="normal";const i=h("input");i.type="checkbox";i.checked=!!S[key];i.onchange=()=>{S[key]=i.checked;saveS();cb&&cb(i)};const k=h("span","sw");k.append(i,h("i"));r.append(t,k);s.append(r)}
function segRow(s,key,label,opts){const r=h("div","srow col2");r.append(h("b","",label));const g=h("div","seg");opts.forEach(([v,t])=>{const b=h("button",S[key]===v?"on":"",t);b.onclick=()=>{S[key]=v;saveS();g.querySelectorAll("button").forEach(x=>x.classList.remove("on"));b.classList.add("on")};g.append(b)});r.append(g);s.append(r)}
function actRow(s,t,f,d){const r=h("div","srow btnr"+(d?" dng":"")),k=t.includes("|")?t.split("|"):[null,t];if(k[0])r.append(mkI(k[0],"ari"));r.append(h("b","",k[1]));r.onclick=f;s.append(r)}
function pgLook(){page("Оформление",b=>{
  b.append(h("div","st sti","Тема"));
  const g=h("div","tgrid");
  THEMES.forEach(([id,n])=>{const c=h("button","tcard"+(S.theme===id?" on":""));c.dataset.theme=id;c.append(h("i","b1"),h("i","b2"),h("span","",n));c.onclick=()=>{S.theme=id;saveS();b.querySelectorAll(".tcard").forEach(x=>x.classList.toggle("on",x===c))};g.append(c)});
  b.append(g);
  premThemes(b);
  const s=secBox(b,"Эффекты");swRow(s,"blur","Жидкое стекло","Выключи, если телефон тормозит");swRow(s,"anim","Анимации");swRow(s,"snow","Снег","Идёт по всему мессенджеру и не мешает нажатиям");
})}
function pgChats(){page("Настройки чатов",b=>{
  const pv=h("div","pvw"),m=(me,t,tm2)=>{const w=h("div","mrow"+(me?" me":"")),x=h("div","msg"+(me?" me":"")),mt=h("div","meta");mt.append(h("span","",tm2));if(me)mt.append(h("span","rd","✓✓"));x.append(h("div","tx",t),mt);w.append(x);pv.append(w)};
  m(0,"Привет! Как тебе новый вид чата?","12:30");m(1,"Огонь 🔥 Всё читается отлично","12:31");b.append(pv);
  const s=secBox(b,"Вид");
  segRow(s,"fs","Размер текста",[[14,"Мелкий"],[16,"Обычный"],[18,"Крупный"]]);
  segRow(s,"br","Скругление сообщений",[[10,"Острые"],[18,"Средние"],[26,"Круглые"]]);
  segRow(s,"wall","Фон чата",[["glow","Свечение"],["plain","Однотонный"],["dots","Узор"]]);
  const s2=secBox(b,"Отправка");swRow(s2,"enter","Enter отправляет","На компьютере. Shift+Enter — новая строка");
})}
function pgNotif(){page("Уведомления и звук",b=>{
  const s=secBox(b);
  swRow(s,"sound","Звук сообщений");swRow(s,"vib","Вибрация");
  swRow(s,"notif","Уведомления","Показываются, когда приложение свёрнуто",async i=>{if(i.checked){if(!window.Notification){toast("Браузер не поддерживает уведомления");i.checked=S.notif=false;saveS();return}const p=await Notification.requestPermission();if(p!=="granted"){i.checked=S.notif=false;saveS();toast("Разрешение не выдано")}}});
  b.append(h("p","sub hint","Звук для отдельного чата выключается долгим нажатием на чат в списке."));
})}
function pgPriv(){page("Конфиденциальность",b=>{
  const upd=async patch=>{try{await updateDoc(doc(db,"users",uid),patch);Object.assign(prof,patch);return true}catch(e){toast("Ошибка: "+(e.code||e.message));return false}};
  let wn=null;
  const note=()=>{if(wn)wn.textContent=prof.dmFriends&&prof.reqOff?"Внимание: сообщения только от друзей и заявки выключены. Новые люди не смогут с тобой связаться.":""};
  const tog=(s,key,label,desc,inv)=>{
    const r=h("label","srow"),t=h("div","grow");t.append(h("b","",label));if(desc)t.append(h("div","sub wrap",desc));t.firstChild.style.whiteSpace="normal";
    const i=h("input");i.type="checkbox";i.checked=inv?!prof[key]:!!prof[key];
    i.onchange=async()=>{const v=inv?!i.checked:i.checked;if(await upd({[key]:v}))note();else i.checked=!i.checked};
    const k=h("span","sw");k.append(i,h("i"));r.append(t,k);s.append(r)};
  const seg=(s,key,label,opts,desc,dflt)=>{
    const r=h("div","srow col2");r.append(h("b","",label));if(desc)r.append(h("div","sub wrap",desc));
    const g=h("div","seg"),c0=prof[key]||dflt||opts[0][0];
    opts.forEach(([v,t])=>{const bt=h("button",c0===v?"on":"",t);bt.type="button";bt.onclick=async()=>{const patch={[key]:v};if(key==="pvSeen")patch.hideSeen=false;if(await upd(patch))g.querySelectorAll("button").forEach(x=>x.classList.toggle("on",x===bt))};g.append(bt)});
    r.append(g);s.append(r)};
  const ALL=[["all","Все"],["friends","Друзья"],["none","Никто"]];
  const s1=secBox(b,"Сообщения и друзья");
  tog(s1,"dmFriends","Писать мне могут только друзья","Незнакомые не смогут начать с тобой чат: нужно отправить заявку в друзья и дождаться, пока ты её примешь.");
  tog(s1,"reqOff","Принимать заявки в друзья","Если выключить, никто не сможет отправить тебе заявку.",true);
  wn=h("p","sub hint");wn.style.color="#fcd34d";b.append(wn);note();
  const s2=secBox(b,"Кто видит мои данные");
  seg(s2,"pvSeen","Статус «в сети»",ALL,"",prof.hideSeen?"none":"all");
  seg(s2,"pvAvatar","Фото профиля",ALL);
  seg(s2,"pvBio","О себе",ALL);
  seg(s2,"pvBday","День рождения",ALL);
  const s3=secBox(b,"Группы, каналы и поиск");
  seg(s3,"pvInvite","Кто может добавлять меня в группы и каналы",ALL,"Если закрыто, тебя не смогут добавить, а в чат ты вступишь только сам.");
  seg(s3,"pvFind","Поиск по @юзернейму",[["all","Все"],["none","Никто"]],"При «Никто» тебя не найдут через поиск. Профиль по прямой ссылке откроется.");
  const s4=secBox(b,"Сообщения");
  tog(s4,"hideFwd","Скрывать моё имя при пересылке","В пересланных сообщениях будет «Переслано от скрытого пользователя».");
  tog(s4,"noRead","Не показывать, что я прочитал сообщение","Собеседники не увидят двойную галочку у своих сообщений.");
  const s5=secBox(b,"Безопасность");
  const setNew=async()=>{let first=null;const ok1=await askPin("Придумайте код (4 цифры)",async p=>{first=p;return true},true);if(!ok1)return;const ok2=await askPin("Повторите код",async p=>p===first,true);if(!ok2)return;await pinSet(first);toast("Код-пароль включён");pgPriv()};
  const change=async()=>{if(await askPin("Введите текущий код",pinCheck,true))setNew()};
  const off=async()=>{if(await askPin("Введите код, чтобы отключить",pinCheck,true)){localStorage.removeItem(PINK);toast("Код-пароль отключён");pgPriv()}};
  actRow(s5,pinOn()?"key|Сменить код-пароль":"key|Включить код-пароль",pinOn()?change:setNew);
  if(pinOn()){
    actRow(s5,"trash|Отключить код-пароль",off,1);
    const r=h("div","srow col2");r.append(h("b","","Блокировать приложение"));
    const g=h("div","seg"),c0=lockSec();
    [[0,"Сразу"],[60,"Через 1 мин"],[300,"5 мин"],[3600,"1 час"]].forEach(([v,t])=>{const bt=h("button",c0===v?"on":"",t);bt.type="button";bt.onclick=()=>{localStorage.setItem(PINT,String(v));g.querySelectorAll("button").forEach(x=>x.classList.toggle("on",x===bt))};g.append(bt)});
    r.append(g);s5.append(r);
  }
  b.append(h("p","sub hint","Код хранится только на этом устройстве. Если забудешь его, придётся очистить данные сайта и войти заново."));
  const s6=secBox(b,"Заблокированные");
  const draw=async()=>{
    s6.querySelectorAll(".bl").forEach(x=>x.remove());
    const ids=blockedByMe();
    if(!ids.length){const e=h("div","sub bl","Список пуст");e.style.padding="10px 2px";s6.append(e);return}
    const us=await Promise.all(ids.map(i=>getUser(i,60000)));
    us.forEach(u=>{const r=h("div","srow bl"),m=h("div","grow");m.append(h("b","",u.name),h("div","sub","@"+u.username));const bt=h("button","btn g","Разблокировать");bt.style.cssText="width:auto;padding:8px 12px;flex:none";bt.onclick=async()=>{await unblockUser(u.id);draw()};r.append(av(u,40),m,bt);s6.append(r)});
  };draw();
  b.append(h("p","sub hint","Почту видишь только ты. Имя, @юзернейм и баннер видны всем."));
})}
function pgData(){page("Данные и память",b=>{
  const s=secBox(b,"На этом устройстве");
  const n=h("div","srow col2");n.append(h("b","","Чатов: "+chats.size),h("div","sub","Закреплено: "+Lx.pin.length+" · без звука: "+Lx.mute.length+" · черновиков: "+Object.keys(Lx.drafts).length));s.append(n);
  actRow(s,"edit|Очистить черновики",()=>{Lx.drafts={};saveL();toast("Черновики удалены")});
  actRow(s,"refresh|Сбросить локальные настройки",async()=>{if(!await uiConfirm("Сбросить тему, закрепы, черновики и скрытые чаты на этом устройстве?",{danger:1,ok:"Сбросить"}))return;localStorage.removeItem("maqw_s");localStorage.removeItem("maqw_l_"+uid);location.reload()},true);
  b.append(h("p","sub hint","Сообщения и файлы хранятся в облаке Firebase, здесь только настройки."));
})}
function pgGallery(){const c=cur;if(!c)return;page("Медиа и файлы",box=>{
const sets={"Фото":[],"Видео":[],"Файлы":[],"Ссылки":[]};
[...c.docs].reverse().forEach(x=>{if(!c.els.has(x.id))return;const m=x.data(),o={id:x.id,m};
if(m.type==="image")sets["Фото"].push(o);else if(m.type==="video")sets["Видео"].push(o);else if(m.type==="file")sets["Файлы"].push(o);
((typeof m.text==="string"&&m.text.match(/https?:\/\/[^\s<]+/g))||[]).forEach(u=>sets["Ссылки"].push({id:x.id,m,u}))});
const tabs=h("div","gtabs"),list=h("div");
const show=k=>{[...tabs.children].forEach(t=>t.classList.toggle("on",t.dataset.k===k));list.replaceChildren();list.className=k==="Фото"?"ggrid":"sec glass";
sets[k].forEach(o=>{const r=h("button",k==="Фото"?"gph":"srow grow1");
if(k==="Фото"){const i=h("img");i.src=o.m.data;i.alt="Фото";i.loading="lazy";r.append(i)}else r.append(h("b","",o.u||(o.m.file&&o.m.file.name)||k));
r.onclick=()=>{closePage();jump(o.id)};list.append(r)});
if(!sets[k].length){list.className="";list.append(h("p","sub hint","В загруженных сообщениях здесь пока пусто."))}};
Object.keys(sets).forEach(k=>{const t=h("button","",k+" "+sets[k].length);t.dataset.k=k;t.onclick=()=>show(k);tabs.append(t)});
box.append(tabs,list,h("p","sub hint","Показаны только сообщения, уже загруженные в чате. Нажмите, чтобы перейти к сообщению."));show("Фото")})}
function pgAbout(){page("О MAQW",b=>{
  const w=h("div","abx"),hero=h("div","abg ab-hero"),lens=h("button","ab-lens");
  lens.setAttribute("aria-label","Логотип MAQW");
  lens.innerHTML='<svg class="mqs" viewBox="-280 -280 1600 1600"><use href="#mqlogo"/></svg>';
  lens.onclick=()=>{hero.classList.remove("go");void hero.offsetWidth;hero.classList.add("go")};
  hero.append(lens,h("h3","ab-name","MAQW"),h("span","ab-ver","Версия 5"),h("p","ab-sub","Мессенджер для общения в личных чатах, группах и каналах"));
  w.append(hero,h("h3","ab-title","Что нового?"));
  [["swap","Чаты","Свайпы по чатам и отметка «непрочитано»","Обновлённые пузыри сообщений и список чатов","Галерея группы и канала: фото, видео, файлы, ссылки"],
   ["sndon","Уведомления","Всплывающие уведомления о сообщениях и упоминаниях","Упоминания: введите @ в группе и выберите участника","Звук чата можно отключить на час, 8 часов, неделю или навсегда"],
   ["user","Люди","Новое окно профиля и контакты","Быстрая кнопка «Написать»"],
   ["key","Оформление","Новые настройки, меню, панель владельца и MAQW+","Плавные окна и панели, отклик на нажатия","Понятные пустые экраны, повтор при ошибке и знак «нет сети»"]
  ].forEach(g=>{const c=h("div","abg ab-card"),t=h("div","ab-head"),i=h("span","ab-ic");i.append(mkI(g[0]));t.append(i,h("b","",g[1]));
    const u=h("ul");g.slice(2).forEach(x=>u.append(h("li","",x)));c.append(t,u);w.append(c)});
  b.append(w)})}
function pgAcc(){page("Аккаунт и безопасность",b=>{
  const cu=auth.currentUser||{},s=secBox(b),m=h("div","srow col2");m.append(h("div","sub","Почта"),h("b","",(cu.email||"")+(cu.emailVerified?" · подтверждена":" · не подтверждена")));s.append(m);
  if(!cu.emailVerified)actRow(s,"mail|Подтвердить почту",async()=>{try{await sendEmailVerification(cu);toast("Письмо со ссылкой отправлено")}catch(e){toast(e.code==="auth/too-many-requests"?"Слишком часто, подожди пару минут":"Ошибка: "+e.code)}});
  actRow(s,"key|Сменить пароль по почте",async()=>{try{await sendPasswordResetEmail(auth,auth.currentUser.email);toast("Письмо отправлено на почту")}catch(e){toast("Ошибка: "+e.code)}});
  actRow(s,"trash|Удалить аккаунт",delAccount,true);
})}
function buildSettings(){
  const box=E("sbox");box.replaceChildren();saveAcc();
  const me=h("div","shead glass");me.append(av(prof,64));
  const t=h("div","grow");t.append(nmEl(prof,"b"),h("div","sub","@"+prof.username),h("div","sub",(auth.currentUser||{}).email||""));
  const swb=h("div","swb");swb.append(mkI("swap"),h("span","","Сменить"));me.append(t,swb);me.onclick=accSheet;box.append(me);
  const list=items=>{const g=h("div","sgrp glass");items.forEach(([ic,col,t,f,d,sub])=>{const r=h("div","sr2"+(d?" dng":"")),i=h("div","sic");i.innerHTML=SV(ic);i.style.background=col;const x=h("div","grow");x.append(h("b","",t));if(sub)x.append(h("div","sub",sub));r.append(i,x);if(!d)r.append(mkI("chev","chev"));r.onclick=f;g.append(r)});box.append(g)};
  list([["palette","linear-gradient(135deg,#a78bfa,#7c3aed)","Оформление",pgLook,0,"Тема, стекло, анимации"],
        ["chat","linear-gradient(135deg,#60a5fa,#2563eb)","Настройки чатов",pgChats,0,"Текст, фон, отправка"],
        ["bell","linear-gradient(135deg,#fb7185,#e11d48)","Уведомления и звук",pgNotif],
        ["lock","linear-gradient(135deg,#4ade80,#16a34a)","Конфиденциальность",pgPriv,0,"Статус «в сети»"]]);
  list([["db","linear-gradient(135deg,#fdba74,#ea580c)","Данные и память",pgData],["sparkle","linear-gradient(135deg,#8b5cf6,#e879f9)","MAQW+",pgPlus,0,plusOn(uid)?"Подписка активна":"Перевод, расшифровка, значок"],["archive","linear-gradient(135deg,#60a5fa,#2563eb)","Папки чатов",pgFolders,0,"Свои вкладки над списком"],["bellx","linear-gradient(135deg,#a78bfa,#6d28d9)","Не беспокоить",pgDnd,0,dndSub()],...(inApp()?[]:[["download","linear-gradient(135deg,#c4b5fd,#7c3aed)","Установить приложение",installApp,0,"Иконка на главном экране"]]),
        ["link","linear-gradient(135deg,#67e8f9,#0891b2)","Пригласить друзей",shareApp],
        ["info","linear-gradient(135deg,#94a3b8,#475569)","О MAQW",pgAbout],["lock","linear-gradient(135deg,#a5b4fc,#4338ca)","Конфиденциальность",showPolicy]]);
  list([["key","linear-gradient(135deg,#fcd34d,#d97706)","Аккаунт и безопасность",pgAcc],...(isOwner()?[["check","linear-gradient(135deg,#fbbf24,#f97316)","Панель владельца",pgOwner,0,"Галочки верификации"]]:[]),
        ["logout","linear-gradient(135deg,#f87171,#b91c1c)","Выйти из аккаунта",doLogout,1]]);
}
async function wipeData(){
  const me=await getDocs(query(collection(db,"chats"),where("members","array-contains",uid)));
  const dropMsg=async(cid,d)=>{const f=d.data().file;await deleteDoc(d.ref);if(f&&f.n)for(let i=0;i<f.n;i++)await deleteDoc(doc(db,"chats",cid,"blobs",f.id+"_"+i)).catch(()=>{})};
  for(const cd of me.docs){
    const cid=cd.id,d=cd.data(),own=d.type!=="dm"&&d.owner===uid,msgs=collection(db,"chats",cid,"messages");
    if(d.type==="channel"){const posts=await getDocs(query(msgs,where("reactions.nu","array-contains",uid)));
      for(const p of posts.docs){const mine=await getDocs(query(collection(p.ref,"comments"),where("from","==",uid)));
        for(const k of mine.docs){await deleteDoc(k.ref);await updateDoc(p.ref,{"reactions.n":increment(-1)})}
        await updateDoc(p.ref,{"reactions.nu":arrayRemove(uid)})}}
    for(;;){const q=await getDocs(own?query(msgs,limit(200)):query(msgs,where("from","==",uid),limit(200)));if(q.empty)break;for(const m of q.docs)await dropMsg(cid,m)}
    if(own){if(d.handle)await deleteDoc(doc(db,"handles",d.handle)).catch(()=>{});await deleteDoc(cd.ref)}
    else if(d.type!=="dm"){const up={members:arrayRemove(uid)};if((d.admins||[]).includes(uid))up.admins=arrayRemove(uid);if(d.adm&&d.adm[uid])up["adm."+uid]=deleteField();await updateDoc(cd.ref,up)}
  }
}
function showPolicy(){
  closeOv();const b=h("div","glass mdl col policy");b.append(h("h3","","Политика конфиденциальности"),h("small","","MAQW, редакция от 26 декабря 2026 г."));
  [["Кто отвечает","MAQW ведёт владелец аккаунта @milky. По вопросам о данных пишите ему в MAQW."],
   ["Что мы храним","Email, имя, юзернейм, фото и то, что вы указали в профиле (о себе, город, день рождения). Сообщения, комментарии, истории, реакции, файлы и голосовые. Время последнего визита и статусы. Списки контактов и блокировок. Жалобы, которые вы отправили."],
   ["Зачем","Чтобы работали вход, переписка и функции приложения, а также для защиты от нарушений."],
   ["Где и кто видит","Данные хранятся в Google Firebase, серверы могут находиться за пределами вашей страны. Сквозного шифрования нет: администратор базы технически может читать содержимое. Профиль виден другим пользователям, сообщения — участникам чата, посты и комментарии — участникам канала."],
   ["Сторонние сервисы","При переводе текст сообщения уходит в Google Translate или MyMemory. Карта открывается через OpenStreetMap. Шрифты, библиотеки и анимации загружаются с серверов Google и jsDelivr, они видят ваш IP-адрес. Расшифровка голосовых выполняется на устройстве."],
   ["На устройстве","Настройки, стикеры, черновики и данные входа сохраняются в памяти браузера."],
   ["Удаление","Настройки → Аккаунт и безопасность → Удалить аккаунт. Удаляются профиль, ваши сообщения, комментарии в ваших каналах-подписках и созданные вами группы и каналы. Копии, пересланные или сохранённые другими людьми, а также реакции и отметки о просмотрах могут остаться."]
  ].forEach(([t,x])=>b.append(h("b","",t),h("p","",x)));
  const ok=h("button","btn","Понятно");ok.type="button";ok.onclick=closeOv;b.append(ok);ov(b);
}
{const l=h("button","polink","Регистрируясь, вы принимаете политику конфиденциальности");l.type="button";l.onclick=showPolicy;E("authf").append(l)}
async function delAccount(){
  if(isOwner())return toast("Аккаунт владельца удалить нельзя");
  if(!await uiConfirm("Удалить аккаунт навсегда? Это нельзя отменить.",{danger:1,ok:"Удалить"}))return;
  const pw=await uiPrompt("Введи пароль для подтверждения","",{type:"password",ok:"Удалить аккаунт"});if(!pw)return;
  try{
    const u=auth.currentUser;await reauthenticateWithCredential(u,EmailAuthProvider.credential(u.email,pw));
    toast("Удаляю данные, не закрывай приложение…",60000);await wipeData();
    await deleteDoc(doc(db,"usernames",prof.username)).catch(()=>{});await deleteDoc(doc(db,"users",uid));await deleteUser(u);setAccs(accs().filter(a=>a.slot!==SLOT));{const o=accs()[0];if(o){rawSet("maqw_slot",String(o.slot));location.reload()}}
  }catch(e){toast(AE[e.code]||"Ошибка: "+(e.code||e.message),4000)}
}

/* ===== PWA: service worker ===== */
if("serviceWorker" in navigator&&location.protocol.startsWith("http")){
  const reg=()=>navigator.serviceWorker.register("sw.js").then(r=>{r.addEventListener("updatefound",()=>{const w=r.installing;w&&w.addEventListener("statechange",()=>{if(w.state==="installed"&&navigator.serviceWorker.controller)toast("Вышло обновление. Перезапусти приложение",6000)})})}).catch(()=>{});
  document.readyState==="complete"?reg():addEventListener("load",reg);
}
/* лёгкий отклик на нажатие кнопок */
document.addEventListener("click",e=>{if(S.vib&&navigator.vibrate&&e.isTrusted&&e.target.closest("button"))navigator.vibrate(8)},true);

/* ================= Games ================= */
let gEl=null,gUn=null,gId="",gD=null,gTm=0,gPrev="";
const LB=id=>RR("lobbies/"+id),gB=(t,f,c="")=>{const b=h("button",c,t);b.type="button";b.onclick=f;return b},gC=(...x)=>{const d=h("div","gc");d.append(...x);return d};
const gIcon=()=>{const d=h("div","gbi");d.innerHTML='<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#fff" d="M15 12h18c6.600 0 10.500 6 11.800 14.500C46 34 44 38 40 38c-3.500 0-5.500-4-9-6H17c-3.500 2-5.500 6-9 6-4 0-6-4-4.800-11.500C4.500 18 8.400 12 15 12Z"/><path stroke="var(--a2)" stroke-width="3.6" stroke-linecap="round" d="M15 19v8M11 23h8"/><circle cx="32" cy="26" r="2.700" fill="var(--a3)"/><circle cx="36.500" cy="20.500" r="2.700" fill="var(--a2)"/></svg>';return d};
const gErr=e=>toast("Games: "+(String(e.code||e.message).toLowerCase().includes("permission")?"нужно опубликовать правила Realtime Database":e.message||e.code));
function gName(){const n=h("b","","Games "),t=h("span","chtick");t.innerHTML=ROSE;n.append(t);return n}
function gRow(){const r=h("div","row glass"),m=h("div","grow");m.append(gName(),h("div","sub","@gamesbot · игры с друзьями"));r.append(gIcon(),m);r.onclick=()=>gHub();return r}
const gHit=q=>!q||"games @gamesbot игры".includes(q.toLowerCase());
const gDL=drawList;drawList=function(){gDL();const box=E("chatlist"),q=E("cs").value.trim();if(flt==="bot"){if(gHit(q))box.replaceChildren(gRow());else box.replaceChildren(h("p","empty","Ничего не найдено"))}else if(q&&gHit(q))box.prepend(gRow())};
const gDS=doSearch;doSearch=async function(){await gDS();const q=E("q").value.trim();if(q.length>1&&gHit(q)){E("found").querySelector(".empty")?.remove();E("found").prepend(gRow())}};
function gOpen(){
  if(!gEl){closeOv();if(cur)closeChat();gEl=h("div","gm");gEl.style.zIndex=(+getComputedStyle(E("ov")).zIndex||50)-1;gEl.append(h("div"));document.body.append(gEl);history.pushState({gm:1},"")}
  return gEl.firstChild}
let gHere=[],gLt=0;
const gKey=()=>"maqw_game_"+uid,gEmpty=()=>Object.fromEntries([...Array(9)].map((_,i)=>["c"+i,"-"])),gStr=d=>[...Array(9)].map((_,i)=>d.b["c"+i]).join("");
const gLine=b=>["012","345","678","036","147","258","048","246"].map(l=>[...l].map(Number)).find(l=>b[l[0]]!=="-"&&l.every(j=>b[j]===b[l[0]]))||[];
function gStop(){clearTimeout(gTm);clearTimeout(gLt);gUn&&gUn();gUn=null;gHere.forEach(f=>f());gHere=[];if(gId)onDisconnect(RR("here/"+gId+"/"+uid)).cancel().catch(()=>{});gD=null;gPrev="";const id=gId;gId="";return id}
function gClose(){gStop();gEl?.remove();gEl=null}
const gQuit=(id,l)=>gTx(id,d=>{if(d.status==="left"||d.left)return;if(d.status==="done")return{left:l};
  if(d.status==="playing"&&d.s[0]+d.s[1]>=3)return{status:"done",win:d.p.find(x=>x!==l),left:l};return{status:"left",left:l}});
async function gLeave(){const id=gStop();if(id){localStorage.removeItem(gKey());await gQuit(id,uid)}}
async function gExit(toHub){if(gD&&gD.status==="playing"&&!await uiConfirm("Покинуть матч? После 3 результативных раундов сопернику засчитают победу.",{danger:1,ok:"Выйти"}))return false;await gLeave();if(toHub)gHub();else gClose();return true}
addEventListener("popstate",async()=>{if(gEl&&!await gExit())history.pushState({gm:1},"")});
const gHead=back=>{const r=h("div","gr"),t=h("div","f");t.append(gName(),h("div","sub","@gamesbot"));r.append(gB("‹",back),t,gIcon());return r};
function gHub(tabN=0){
  const root=gOpen(),tabs=h("div","gr"),body=h("div");gStop();
  ["Игры","Войти по коду","Топ игроков"].forEach((t,i)=>tabs.append(gB(t,()=>gHub(i),"f"+(i===tabN?" go":""))));
  root.replaceChildren(gHead(()=>history.back()),tabs,body);body.style.cssText="display:flex;flex-direction:column;gap:12px";
  if(tabN===0){const pv=h("div","gg gpv");[..."XO  X O X"].forEach(c=>pv.append(h("span","",c.trim())));
    body.append(gC(h("h3","","Крестики-Нолики 3×3 • До 5 побед"),h("p","sub","В рейтинг: один соперник раз в сутки, до 5 побед в сутки, аккаунтам от 3 дней."),pv,h("p","sub","Собери три в ряд. Ничья очков не даёт, после раунда знаки меняются. Матч до 5 побед."),gB("Создать лобби",gCreate,"go")))}
  else if(tabN===1){const i=h("input");i.placeholder="Код из 6 символов";i.maxLength=6;i.style.cssText="width:100%;text-align:center;text-transform:uppercase;letter-spacing:4px";body.append(gC(i,h("p"),gB("Войти",()=>gJoin(i.value),"go")))}
  else{const l=gC(h("div","sub","Загрузка…"));body.append(l);
    rget(rq(RR("stats"),orderByChild("wins"),rLast(10))).then(async r=>{const a=[];r.forEach(x=>{a.unshift({id:x.key,wins:x.val().wins})});const us=await Promise.all(a.map(x=>getUser(x.id)));
      l.replaceChildren(...a.map((x,i)=>{const w=h("div","gr");w.style.padding="7px 0";w.append(h("b","",["🥇","🥈","🥉"][i]||String(i+1)),h("span","f",us[i].name),h("b","",x.wins+" 🏆"));return w}));if(!a.length)l.append(h("div","sub","Пока нет победителей"))}).catch(gErr)}
}
async function gCreate(){
  const A="ABCDEFGHJKLMNPQRSTUVWXYZ23456789",id=Array.from(crypto.getRandomValues(new Uint8Array(6)),n=>A[n%32]).join("");
  try{await rset(LB(id),{p0:uid,status:"waiting",b:gEmpty(),n:0,round:0,s0:0,s1:0,res:"",win:"",paid:false,left:""});gWatch(id)}catch(e){gErr(e)}
}
async function gJoin(code){
  const id=String(code||"").trim().toUpperCase();if(!/^[A-Z0-9]{6}$/.test(id))return toast("Код состоит из 6 символов");
  if(gId===id)return;if(gId&&!await gExit(true))return;
  try{const d=gView((await rget(LB(id))).val());if(!d)throw new Error("комната не найдена");if(d.status==="left")throw new Error("лобби закрыто");
    if(!d.p.includes(uid)){if(d.p.length>1)throw new Error("в комнате уже двое");await rupd(LB(id),{p1:uid,status:"playing"})}gOpen();gWatch(id)}catch(e){gErr(e)}
}
const gView=x=>x&&{...x,p:[x.p0,x.p1].filter(Boolean),s:[x.s0,x.s1]};
function gWatch(id){
  gStop();gId=id;localStorage.setItem(gKey(),id);let opp="";
  const me=RR("here/"+id+"/"+uid);
  gHere.push(onValue(RR(".info/connected"),x=>{if(x.val())onDisconnect(me).set(rNow()).then(()=>rset(me,0)).catch(()=>{})}));
  gUn=onValue(LB(id),async x=>{
    const d=gView(x.val());if(!d)return;const us=await Promise.all(d.p.map(i=>getUser(i)));if(gId!==id)return;gD=d;gDraw(d,us);
    const o=d.p.find(i=>i!==uid);
    if(o&&!opp){opp=o;gHere.push(onValue(RR("here/"+id+"/"+o),y=>{clearTimeout(gLt);if(y.val()>0)gLt=setTimeout(()=>gQuit(id,o),62000)}))}
    clearTimeout(gTm);if(d.status==="playing"&&d.res)gTm=setTimeout(()=>gNext(id,d.round),d.p[0]===uid?2000:3500);
    if(d.status==="done"&&d.win===uid&&!d.paid)gPay(id);
  },gErr);
}
/* правильность каждой записи проверяют правила базы */
async function gTx(id,fn){try{const d=gView((await rget(LB(id))).val()),u=d&&fn(d);if(!u)return;if(u.s){[u.s0,u.s1]=u.s;delete u.s}await rupd(LB(id),u)}catch(e){console.warn("Games:",e.message)}}
const gNext=(id,r)=>gTx(id,d=>d.status==="playing"&&d.res&&d.round===r&&{b:gEmpty(),n:0,round:r+1,res:""});
async function gPay(id){
  try{const d=gView((await rget(LB(id))).val()),st=(await rget(RR("stats/"+uid))).val()||{};if(!d||d.paid||d.win!==uid)return;
    const o=d.p.find(x=>x!==uid),fresh=!st.day||Date.now()-st.day>864e5,k="stats/"+uid+"/";
    try{await rupd(RR(),{["lobbies/"+id+"/paid"]:true,[k+"wins"]:rInc(1),[k+"last"]:id,[k+"day"]:fresh?rNow():st.day,[k+"today"]:fresh?1:st.today+1,["met/"+uid+"/"+o]:rNow()});toast("+1 победа в рейтинг")}
    catch{await rupd(LB(id),{paid:true});toast("Победа не пошла в рейтинг: лимит или слишком новый аккаунт",4500)}
  }catch(e){gErr(e)}
}
const gTurn=d=>({sign:d.n%2?"O":"X",i:(d.round+d.n)%2});
function gMove(k){
  if(S.vib&&navigator.vibrate)navigator.vibrate(25);
  gTx(gId,d=>{const T=gTurn(d),c="c"+k;if(d.status!=="playing"||d.res||d.b[c]!=="-"||d.p[T.i]!==uid)return;
    const b={...d.b,[c]:T.sign},won=gLine(gStr({b})).length>0,sc=[...d.s];if(won)sc[T.i]++;
    return{b,n:d.n+1,s:sc,res:won?uid:d.n===8?"draw":"",...(sc[T.i]>=5?{status:"done",win:uid}:{})}});
}
function gDraw(d,us){
  const root=gOpen(),me=d.p.indexOf(uid),id=gId,exit=gB("Выйти в хаб",()=>gExit(true));
  const head=gHead(()=>gExit(true));
  if(d.status==="left"){root.replaceChildren(head,gC(h("h3","",d.left===uid?"Вы покинули игру":"Соперник покинул игру"),exit));if(d.left!==uid)toast("Соперник покинул игру");return}
  if(d.status==="waiting"){const a=av(us[0],84);a.style.margin="auto";
    root.replaceChildren(head,gC(a,h("h3","gpl","Ожидание второго игрока..."),h("div","sub","Код комнаты"),h("h1","",id),gB("Скопировать ссылку-приглашение",()=>navigator.clipboard.writeText(location.origin+location.pathname+"?game="+id).then(()=>toast("Ссылка скопирована")),"go"),h("p"),gB("Пригласить из чатов",()=>gInvite(id))),exit);return}
  const board=gStr(d),line=gLine(board),T=gTurn(d),top=h("div","gr"),mark=i=>d.round%2===i?"X":"O";
  const pl=i=>{const w=h("div"),a=av(us[i],52);a.style.margin="auto";w.append(a,h("div","sub",(i===me?"Вы":us[i].name.split(" ")[0])+" · "+mark(i)));return w};
  top.append(pl(0),h("h1","",d.s[0]+" : "+d.s[1]),pl(1));
  if(d.status==="done"){const won=d.win===uid;
    root.replaceChildren(head,gC(h("h1","",won?"🏆 Вы чемпион!":"🏆 "+us[d.p.indexOf(d.win)].name+" — чемпион"),top,h("p","",(d.left&&d.left!==uid?"Соперник покинул игру. ":"")+(won?"Матч за вами!":d.left?"Матч окончен":"Возьмите реванш!")),...(d.left?[]:[gB("Реванш (новый матч до 5)",()=>gTx(id,x=>x.status==="done"&&x.paid&&!x.left&&{status:"playing",b:gEmpty(),n:0,round:x.round+1,s:[0,0],res:"",win:"",paid:false}),"go")]),exit));
    if(gPrev!=="done")for(let i=0;i<60;i++){const c=h("i","gf");c.style.cssText=`left:${Math.random()*100}%;background:hsl(${i*47},90%,65%);animation-delay:${Math.random()}s`;gEl.append(c);setTimeout(()=>c.remove(),4200)}
    gPrev="done";return}
  const g=h("div","gg"),old=gPrev.length===9?gPrev:"---------";
  [...board].forEach((c,k)=>{const b=gB(c==="-"?"":c,()=>gMove(k),c+(c!=="-"&&old[k]==="-"?" n":"")+(line.includes(k)?" w":""));b.setAttribute("aria-label","Клетка "+(k+1));g.append(b)});
  gPrev=board;
  const st=d.res?(d.res==="draw"?"Ничья!":d.res===uid?"Раунд за вами!":"Раунд за соперником"):d.p[T.i]===uid?"✨ Твой ход":"Ход соперника";
  root.replaceChildren(head,gC(top),gC(h("b",d.res?"gpl":"",st)),gC(g),exit);
}
function gInvite(id){
  const b=h("div","glass mdl col");b.append(h("h3","","Кого позвать?"));
  listData.filter(x=>x.e.dm&&!x.e.self&&x.c.type==="dm").forEach(({c,e})=>{const r=urow(e.u,"Отправить вызов");r.onclick=async()=>{closeOv();try{await post({cid:c.id,type:"dm",members:c.members},{type:"gameinv",room:id},"Вызов в Games");toast("Приглашение отправлено")}catch(x){gErr(x)}};b.append(r)});
  if(b.childElementCount===1)b.append(h("p","sub","Пока нет личных чатов — отправьте ссылку."));ov(b);
}
function gCard(room){const c=gC(h("div","","Приглашение в Games"),h("b","","Крестики-Нолики до 5 побед"),h("p"),gB("Принять вызов",e=>{e.stopPropagation();gJoin(room)},"go"));return c}
/* ===== Испорченный телефон (коды комнат начинаются с «1») ===== */
document.head.append(h("style","",`.tlrow{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}.tlrow>div{width:64px;font-size:12px;overflow:hidden;text-overflow:ellipsis}.tlrow .av,.tlrow .avw{margin:auto}
.tcv{width:100%;aspect-ratio:4/3;background:#fff;border-radius:18px;touch-action:none;display:block}.tim{width:100%;border-radius:18px;background:#fff}
.gm .tc{width:34px;height:34px;padding:0;border-radius:50%;border:2px solid rgba(255,255,255,.6)}.gm .tc.on{outline:3px solid var(--a2);transform:scale(1.15)}.gm .tb.on{border:2px solid var(--tx);background:rgba(128,128,128,.45)}.gm .tb{padding:9px 12px}
.gm button:disabled{opacity:.4}.gm input.ti{width:100%;margin:10px 0}.tal{animation:tal .5s both;margin-top:12px}@keyframes tal{from{opacity:0;transform:translateY(16px) scale(.96)}}
.gm .tb{display:inline-flex;align-items:center;gap:6px}.tbi{display:inline-flex}.tbi svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}.gpv .tbi svg{width:22px;height:22px}.twho{display:flex;align-items:center;gap:8px;margin-bottom:6px;text-align:left}`));
Object.assign(ICONS,{tbrush:'<path d="M9.5 14.5 19 4a1.8 1.8 0 012.5 2.5L11 16"/><path d="M8 14c-3 0-3 3.500-5 5 3 2 8 1 8-3a2.500 2.500 0 00-3-2z"/>',
tbucket:'<path d="M5 11 12 4l7 7-7 7a2 2 0 01-3 0l-4-4a2 2 0 010-3zM5 12h13M9 2l3 3"/><path d="M20 15s2 2.500 2 4a2 2 0 01-4 0c0-1.500 2-4 2-4z"/>',
tundo:'<path d="M9 14 4 9l5-5"/><path d="M4 9h10a6 6 0 010 12h-3"/>',
tdice:'<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M8.500 8.500h.01M15.500 8.500h.01M12 12h.01M8.500 15.500h.01M15.500 15.500h.01"/>'});
const tBtn=(icon,text,f,c="")=>{const b=gB("",f,c);b.append(mkI(icon,"tbi"),h("span","",text));return b};
const TI=id=>String(id)[0]==="1",TR=(id,p="")=>RR("tele/"+id+p);
const TPH="Кот в деловом костюме опаздывает на маршрутку|Шрек жарит шашлык на крыше панельки|Илон Маск чинит ладу весту|Бабушка побеждает дракона тапком|Голубь открыл шаурмичную|Пингвин сдаёт на права|Дед Мороз загорает в июле|Ёжик в тумане ищет вай-фай|Медведь играет на балалайке в метро|Акула ест мороженое|Корова на сноуборде|Инопланетянин копает картошку|Хомяк стал директором банка|Рыцарь застрял в лифте|Жираф моется в хрущёвке|Динозавр стоит в очереди на почте|Колобок сбежал от курьера|Кощей делает зарядку|Баба-яга летит на пылесосе|Крокодил у стоматолога|Космонавт доит козу|Пельмень захватывает мир|Кактус хочет обниматься|Лягушка ведёт свадьбу|Вампир боится комара|Волк печёт блины зайцу|Учитель прячется от учеников|Снеговик в сауне|Осьминог жонглирует кастрюлями|Чайник влюбился в утюг|Енот стирает ноутбук|Супермен моет подъезд".split("|");
const TCOL="#000000 #ffffff #808080 #c0c0c0 #ffd5b0 #8b4513 #e60000 #ff6b6b #ff8c00 #ffd700 #fff176 #00a651 #8ee04e #0057e7 #4fc3f7 #7b2ff7 #c77dff #ff4fa3".split(" ");
let tOff=0;onValue(RR(".info/serverTimeOffset"),x=>tOff=x.val()||0);
const tNow=()=>Date.now()+tOff;

async function tCreate(){
  const A="ABCDEFGHJKLMNPQRSTUVWXYZ23456789",id="1"+Array.from(crypto.getRandomValues(new Uint8Array(5)),n=>A[n%32]).join("");
  try{await rset(TR(id,"/p/"+uid),rNow());await rset(TR(id,"/s"),{st:"lobby",n:0});tWatch(id)}catch(e){gErr(e)}
}
async function tJoin(id){
  if(gId===id)return;if(gId&&!await gExit(true))return;
  try{const d=(await rget(TR(id))).val();if(!d||!d.s)throw new Error("комната не найдена");
    const inGame=d.s.st==="play"&&(d.s.o||[]).includes(uid);
    if(!inGame&&!(d.p||{})[uid]){if(d.s.st==="play")throw new Error("игра уже идёт");if(Object.keys(d.p||{}).length>=5)throw new Error("в комнате уже пятеро");await rset(TR(id,"/p/"+uid),rNow())}
    tWatch(id)}catch(e){gErr(e)}
}
function tWatch(id){
  gOpen();gStop();gId=id;localStorage.setItem(gKey(),id);
  let d,us={},key="",tick=0,alive=true,tab=0,grab=null,busy=false,watched=0;
  const off=()=>onDisconnect(TR(id,"/p/"+uid));
  const exit=()=>gB("Выйти в хаб",async()=>{if(d&&d.s.st==="play"&&!await uiConfirm("Покинуть партию? Ваши ходы заполнятся автоматически.",{danger:1,ok:"Выйти"}))return;localStorage.removeItem(gKey());gHub()});
  const chain=(i,r)=>(i-r+100*d.s.o.length)%d.s.o.length;
  const rows=()=>((d.d||{})["g"+d.s.n]||{});
  const entry=(c,r)=>((rows()["c"+c]||{})["r"+r]);
  const put=(c,r,v,u)=>rset(TR(id,`/d/g${d.s.n}/c${c}/r${r}`),{u,v});
  const who=u=>us[u]?.name||"Игрок";
  const people=list=>{const w=h("div","tlrow");list.forEach(u=>{const x=h("div");x.append(av(us[u],48),h("span","",who(u)));w.append(x)});return w};
  const show=(...x)=>gOpen().replaceChildren(gHead(()=>history.back()),...x);

  function lobby(ids){
    const host=ids[0]===uid,go=gB("Начать игру",async()=>{try{await rset(TR(id,"/d"),null);await rset(TR(id,"/s"),{st:"play",n:d.s.n+1,r:0,at:rNow(),o:ids.slice(0,5)})}catch(e){gErr(e)}},"go");
    go.disabled=ids.length<2;
    show(gC(h("h3","","Испорченный телефон"),h("h1","",ids.length+" / 5"),people(ids),h("div","sub","Код комнаты"),h("h2","",id),
      host?go:h("p","sub","Ждём, когда "+who(ids[0])+" начнёт игру"),h("p"),
      gB("Скопировать ссылку",()=>copyTxt(location.origin+location.pathname+"?game="+id)),h("p"),gB("Пригласить из чатов",()=>gInvite(id))),exit());
  }

  function play(){
    const {o,r,at}=d.s,n=o.length,i=o.indexOf(uid),c=chain(i,r),type=!r?"w":r%2?"d":"g",limit=type==="g"?45:60;
    const cnt=h("b","",""),time=h("b","",""),top=h("div","gr");cnt.id="tcnt";top.append(cnt,h("span","sub",`Раунд ${r+1} из ${n}`),time);
    const box=gC(),prev=r?entry(c,r-1)?.v||"":"";grab=null;
    if(entry(c,r))box.append(h("h3","","Отправлено ✓"),h("p","sub","Ждём остальных"));
    else if(type==="d"){box.append(h("p","sub","Нарисуйте"),h("h3","",prev));grab=painter(box)}
    else{
      const inp=h("input","ti");inp.maxLength=120;inp.placeholder=r?"Что здесь нарисовано?":"Придумайте смешную ситуацию";
      if(r){const im=h("img","tim");if(prev.startsWith("data:image/"))im.src=prev;box.append(im)}else box.append(h("h3","","Загадайте фразу"));
      box.append(inp);
      if(!r)box.append(tBtn("tdice","Случайная тема",()=>inp.value=TPH[Math.random()*TPH.length|0],"tb"),h("p"));
      grab=auto=>inp.value.trim()||(auto?(r?"Не успел угадать 🤷":TPH[Math.random()*TPH.length|0]):"");
    }
    const send=async auto=>{
      if(busy||!grab||entry(c,r))return;const v=grab(auto);if(!v)return toast("Напишите что-нибудь");
      busy=true;try{await put(c,r,v,uid)}catch(e){if(!auto)gErr(e)}busy=false;
    };
    if(grab)box.append(h("p"),gB("Готово!",()=>send(false),"go"));
    show(gC(top),box,exit());
    let last=0;
    tick=setInterval(()=>{
      const left=Math.ceil((at+limit*1000-tNow())/1000);time.textContent="⏱ "+Math.max(0,left);
      if(left<=0)send(true);
      /* за отключившихся ходы дописывает любой оставшийся */
      const wait=o[0]===uid?4:8;
      if(left<=-wait&&Date.now()-last>3000){last=Date.now();o.forEach((u,j)=>{const cj=chain(j,r);if(!entry(cj,r))put(cj,r,type==="d"?blank():"Игрок пропустил ход",u).catch(()=>{})})}
    },300);
  }

  function count(){
    const {o,r}=d.s,done=o.filter((u,j)=>entry(chain(j,r),r)).length,el=E("tcnt");
    if(el)el.textContent=`Готовы: ${done} из ${o.length}`;
    if(done===o.length){const s=d.s;setTimeout(async()=>{
      if(!alive||d.s.r!==s.r||d.s.st!=="play")return;
      try{await rset(TR(id,"/s"),s.r+1<o.length?{...s,r:s.r+1,at:rNow()}:{...s,st:"album",at:rNow()})}catch(e){console.warn(e)}},o[0]===uid?300:2500)}
  }

  const item=(k,r)=>{const e=entry(k,r),w=h("div","tal");if(!e)return w;const top=h("div","twho");top.append(av(us[e.u],36),h("span","sub",who(e.u)+(!r?" загадывает":r%2?" рисует":" угадывает")));w.append(top);
    if(r%2&&e.v.startsWith("data:image/")){const im=h("img","tim");im.src=e.v;w.append(im)}else w.append(h("h3","",e.v));return w};
  const DUR=r=>r%2?5000:3500;

  function album(){
    clearInterval(tick);
    const {o,n,at}=d.s,one=o.reduce((a,_,r)=>a+DUR(r),0)+4000;
    if(watched===n||!at||tNow()-at>=one*o.length)return browse();
    let cur=-1,shown=0,next=0,box;
    const step=()=>{
      const t=Math.max(0,tNow()-at),k=Math.floor(t/one);
      if(k>=o.length){watched=n;return album()}
      if(k!==cur){cur=k;shown=next=0;box=gC(h("h3","","Альбом: "+who(o[k])));
        show(h("h2","",`История ${k+1} из ${o.length}`),box,gB("Пропустить показ",()=>{watched=n;album()}),exit());gEl.scrollTop=0}
      while(shown<o.length&&t%one>=next){const w=item(k,shown);box.append(w);if(shown)w.scrollIntoView({behavior:"smooth",block:"nearest"});next+=DUR(shown);shown++}
    };
    tick=setInterval(step,200);step();
  }

  function browse(){
    const {o}=d.s,tabs=h("div","tlrow"),list=[];
    o.forEach((u,k)=>{const b=gB("",()=>{tab=k;browse()},"tb"+(k===tab?" on":""));b.append(av(us[u],40));b.setAttribute("aria-label","Альбом: "+who(u));tabs.append(b)});
    const box=gC(h("h3","","Альбом: "+who(o[tab])));
    o.forEach((_,r)=>{const e=entry(tab,r);if(!e)return;list.push(e);box.append(item(tab,r))});
    const again=d.p&&Object.keys(d.p).sort((a,b)=>d.p[a]-d.p[b])[0]===uid;
    show(h("h2","","Альбом истории"),tabs,box,gB("Поделиться альбомом в чат",()=>share(list,who(o[tab])).catch(gErr),"go"),
      again?gB("Сыграть ещё раз",()=>rset(TR(id,"/s"),{st:"lobby",n:d.s.n}).catch(gErr)):h("p","sub","Новую партию запускает хост"),exit());
  }

  async function share(list,name){
    const W=480,parts=[];
    for(const [r,e] of list.entries()){
      if(r%2&&e.v.startsWith("data:image/")){const im=new Image();im.src=e.v;await im.decode();parts.push({u:e.u,im,H:360})}
      else{const x=document.createElement("canvas").getContext("2d");x.font="22px sans-serif";const lines=[""];
        for(const ch of e.v){const l=lines.length-1;if(x.measureText(lines[l]+ch).width>W-40)lines.push(ch);else lines[l]+=ch}
        parts.push({u:e.u,lines,H:lines.length*30+10})}
    }
    const cv=document.createElement("canvas");cv.width=W;cv.height=70+parts.reduce((a,p)=>a+p.H+40,0);
    const x=cv.getContext("2d");x.fillStyle="#1d1a3a";x.fillRect(0,0,W,cv.height);x.fillStyle="#fff";x.font="bold 24px sans-serif";x.fillText("Испорченный телефон: "+name,20,42,W-40);
    let y=70;parts.forEach(p=>{x.fillStyle="#b9b4ff";x.font="16px sans-serif";x.fillText(who(p.u),20,y+22);y+=34;
      if(p.im)x.drawImage(p.im,0,y,W,360);else{x.fillStyle="#fff";x.font="22px sans-serif";p.lines.forEach((l,k)=>x.fillText(l,20,y+24+k*30))}y+=p.H+6});
    fwd({type:"image",data:cv.toDataURL("image/jpeg",.7),w:W,h:cv.height});
  }

  async function update(x){
    const v=x.val();if(!v||!v.s)return;
    const all=[...new Set([...Object.keys(v.p||{}),...(v.s.o||[])])];
    await Promise.all(all.filter(u=>!us[u]).map(async u=>us[u]=await getUser(u)));
    if(!alive)return;d=v;const s=d.s,ids=Object.keys(d.p||{}).sort((a,b)=>d.p[a]-d.p[b]);
    if(s.st==="play")off().cancel();
    else{off().remove();if(!ids.includes(uid)&&ids.length<5)rset(TR(id,"/p/"+uid),rNow()).catch(gErr)}
    if(s.st==="play"&&!s.o.includes(uid)){show(gC(h("h3","","Игра началась без вас")),exit());return}
    const k=s.st==="lobby"?"l"+ids:s.st==="album"?"a"+s.n:`p${s.n}.${s.r}.${!!entry(chain(s.o.indexOf(uid),s.r),s.r)}`;
    if(k!==key){key=k;clearInterval(tick);if(s.st==="lobby"){tab=0;lobby(ids)}else if(s.st==="album")album();else play()}
    if(s.st==="play")count();
  }
  gUn=onValue(TR(id),x=>update(x).catch(gErr),gErr);
  gHere.push(()=>{alive=false;clearInterval(tick);if(d&&d.s.st!=="play"){off().cancel();rset(TR(id,"/p/"+uid),null).catch(()=>{})}});
}

function blank(){const c=document.createElement("canvas");c.width=480;c.height=360;const x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,480,360);return tPack(c)}
function tPack(c){const u=c.toDataURL("image/webp",.5);return u.startsWith("data:image/webp")?u:c.toDataURL("image/jpeg",.6)}
function painter(box){
  const cv=h("canvas","tcv");cv.width=480;cv.height=360;
  const x=cv.getContext("2d",{willReadFrequently:true});x.fillStyle="#fff";x.fillRect(0,0,480,360);x.lineCap=x.lineJoin="round";
  let color=TCOL[0],tool="b",size=7,pid=null,last;const hist=[];
  const save=()=>{hist.push(x.getImageData(0,0,480,360));if(hist.length>15)hist.shift()};
  const pt=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)*480/r.width,(e.clientY-r.top)*360/r.height]};
  const line=(a,b)=>{x.strokeStyle=tool==="e"?"#fff":color;x.lineWidth=tool==="e"?size*2:size;x.beginPath();x.moveTo(...a);x.lineTo(b[0]+.01,b[1]);x.stroke()};
  function fill(px,py){
    const img=x.getImageData(0,0,480,360),a=img.data,W=480,s=(py*W+px)*4,from=[a[s],a[s+1],a[s+2]],to=[1,3,5].map(i=>parseInt(color.substr(i,2),16));
    const seen=new Uint8Array(W*360),st=[py*W+px];
    while(st.length){const p=st.pop(),i=p*4;if(seen[p])continue;seen[p]=1;
      if(Math.abs(a[i]-from[0])+Math.abs(a[i+1]-from[1])+Math.abs(a[i+2]-from[2])>96)continue;
      a[i]=to[0];a[i+1]=to[1];a[i+2]=to[2];
      if(p%W)st.push(p-1);if(p%W<W-1)st.push(p+1);if(p>=W)st.push(p-W);if(p<W*359)st.push(p+W)}
    x.putImageData(img,0,0);
  }
  cv.onpointerdown=e=>{e.preventDefault();if(pid!==null)return;save();const p=pt(e);
    if(tool==="f")return fill(Math.min(479,Math.max(0,p[0]|0)),Math.min(359,Math.max(0,p[1]|0)));
    pid=e.pointerId;cv.setPointerCapture(pid);last=p;line(p,p)};
  cv.onpointermove=e=>{if(e.pointerId!==pid)return;const p=pt(e);line(last,p);last=p};
  cv.onpointerup=cv.onpointercancel=e=>{if(e.pointerId===pid)pid=null};
  const pal=h("div","tlrow"),tools=h("div","tlrow"),sizes=h("div","tlrow");pal.style.margin=tools.style.margin=sizes.style.margin="10px 0";
  const mark=(row,b)=>{[...row.children].forEach(c=>c.classList.remove("on"));b.classList.add("on")};
  TCOL.forEach((c,i)=>{const b=gB("",()=>{color=c;mark(pal,b)},"tc"+(i?"":" on"));b.style.background=c;b.setAttribute("aria-label","Цвет "+c);pal.append(b)});
  [["b","Кисть","tbrush"],["e","Ластик","eraser"],["f","Заливка","tbucket"]].forEach(([k,t,ic],i)=>{const b=tBtn(ic,t,()=>{tool=k;mark(tools,b)},"tb"+(i?"":" on"));tools.append(b)});
  tools.append(tBtn("tundo","Отменить",()=>{const s=hist.pop();if(s)x.putImageData(s,0,0)},"tb"),tBtn("trash","Очистить",async()=>{if(await uiConfirm("Очистить холст?",{danger:1,ok:"Очистить"})){save();x.fillStyle="#fff";x.fillRect(0,0,480,360)}},"tb"));
  [["Тонкая",3],["Средняя",7],["Толстая",15],["Маркер",28]].forEach(([t,v])=>{const b=gB(t,()=>{size=v;mark(sizes,b)},"tb"+(v===7?" on":""));sizes.append(b)});
  box.append(cv,pal,sizes,tools);
  return()=>tPack(cv);
}

/* подключение к существующему хабу */
const tHub=gHub;gHub=function(n=0){tHub(n);if(n===0){const pv=h("div","gg gpv");["edit","tbrush","chat","tbucket","image","eraser","chat","tdice","edit"].forEach(k=>{const c=h("span");c.append(mkI(k,"tbi"));pv.append(c)});
  gOpen().lastChild.append(gC(h("h3","","Испорченный телефон • 2–5 игроков"),h("p","sub","Gartic Phone: пишите, рисуйте и угадывайте по кругу."),pv,h("p","sub","В конце смотрите, во что превратилась фраза."),gB("Создать лобби",tCreate,"go")))}};
const tJ=gJoin;gJoin=async function(code){const id=String(code||"").trim().toUpperCase();return TI(id)&&id.length===6?tJoin(id):tJ(code)};
const tC=gCard;gCard=function(room){return TI(room)?gC(h("div","","Приглашение в Games"),h("b","","Испорченный телефон"),h("p"),gB("Присоединиться",e=>{e.stopPropagation();gJoin(room)},"go")):tC(room)};
/* ===== MAQW AI (@ai_bot): заглушка ===== */
let aiEl=null;
function aiClose(){aiEl?.remove();aiEl=null}
addEventListener("popstate",()=>{if(aiEl)aiClose()});
function aiIcon(){const d=h("div","gbi");d.innerHTML='<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#fff" d="M22 6c2 11 6 15 17 18-11 3-15 7-17 18-2-11-6-15-17-18C16 21 20 17 22 6Z"/><circle cx="38" cy="10" r="4" fill="#fff"/><circle cx="39" cy="39" r="3" fill="#fff"/></svg>';return d}
function aiName(){const n=h("b","","MAQW AI "),t=h("span","chtick");t.innerHTML=ROSE;n.append(t);return n}
function aiOpen(){
  if(aiEl)return;closeOv();if(cur)closeChat();
  aiEl=h("div","gm");aiEl.style.zIndex=(+getComputedStyle(E("ov")).zIndex||50)-1;
  const root=h("div"),head=h("div","gr"),title=h("div","f");title.append(aiName(),h("div","sub","@ai_bot"));head.append(gB("‹",()=>history.back()),title,aiIcon());
  root.append(head,gC(h("h3","","эаоаоыоо, возможно когда-нибудь будээ")));aiEl.append(root);document.body.append(aiEl);history.pushState({ai:1},"");
}
function aiRow(){const r=h("div","row glass"),m=h("div","grow");m.append(aiName(),h("div","sub","@ai_bot · ИИ-помощник"));r.append(aiIcon(),m);r.onclick=aiOpen;return r}
const aiHit=q=>!q||"maqw ai @ai_bot ии бот нейросеть".includes(q.toLowerCase());
const aiDL=drawList;drawList=function(){aiDL();const box=E("chatlist"),q=E("cs").value.trim();if((flt==="bot"||q)&&aiHit(q)){box.querySelector(":scope>.empty")?.remove();box.prepend(aiRow())}};
const aiDS=doSearch;doSearch=async function(){await aiDS();const q=E("q").value.trim();if(q.length>1&&aiHit(q)){E("found").querySelector(".empty")?.remove();E("found").prepend(aiRow())}};
