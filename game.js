const $ = (q) => document.querySelector(q);

const counties = [
  {id:"wadi",name:"وادي النور",holder:"لانتيريا",x:16,y:18,owned:true,levy:3,dev:5},
  {id:"qarn",name:"جبل قرن",holder:"لانتيريا",x:34,y:25,owned:true,levy:2,dev:4},
  {id:"sahil",name:"الساحل الأبيض",holder:"لانتيريا",x:49,y:15,owned:true,levy:4,dev:6},
  {id:"hawra",name:"حورة",holder:"أتيس",x:63,y:23,owned:false,levy:5,dev:7},
  {id:"zafra",name:"الزفرة",holder:"سيرين",x:78,y:34,owned:false,levy:3,dev:3},
  {id:"bahr",name:"بحر الغروب",holder:"أتيس",x:70,y:51,owned:false,levy:6,dev:8},
  {id:"nahr",name:"النهر الأحمر",holder:"لانتيريا",x:35,y:48,owned:true,levy:5,dev:5},
  {id:"dir",name:"دير الشمس",holder:"المحراب",x:17,y:61,owned:false,levy:2,dev:4},
  {id:"qasr",name:"قصر الرمال",holder:"سيرين",x:53,y:69,owned:false,levy:7,dev:6},
  {id:"jabal",name:"جبال الغيم",holder:"المحراب",x:84,y:72,owned:false,levy:4,dev:5},
];

let state = {
  gold:275, prestige:420, piety:180, influence:65, army:1900,
  year:1127, month:3, day:12, paused:false, speed:1,
  selected:"wadi", realm:"مملكة لانتيريا",
  ruler:{name:"الملك ريان الأول",age:34,health:82,stress:18,diplomacy:14,martial:11,intrigue:9},
  relations:{},
  war:false, warTarget:null, log:[
    "توج الملك ريان في قصر العود","حلفاء سيرين يعقدون مجالسهم في الجنوب","قرية وادي النور تقر ضريبة الربيع"
  ]
};

function fmt(n){ return n.toLocaleString("ar-EG"); }
function save(){ localStorage.setItem("crownRealmSave",JSON.stringify(state)); }
function load(){
  const saved=localStorage.getItem("crownRealmSave");
  if(saved){ try { state={...state,...JSON.parse(saved)} } catch(e){} }
}
function countyEl(c){
  const cls=c.owned?"owned":(c.holder==="أتيس"||c.holder==="سيرين"?"enemy":"");
  return `<div class="county ${cls} ${state.selected===c.id?"selected":""}" data-id="${c.id}" style="left:${c.x}%;top:${c.y}%">
    <div class="county-name">${c.name}<small>${c.holder} · د${c.dev}</small></div></div>`;
}
function render(){
  const c=counties.find(x=>x.id===state.selected)||counties[0];
  document.getElementById("app").innerHTML=`
  <main class="game">
    <header class="topbar">
      <div class="realm-seal"><div class="seal">♛</div><div class="realm-name"><strong>${state.realm}</strong><span>سلالة القمر</span></div></div>
      <div class="resource"><span class="icon">◉</span><span>ذهب</span><b>${fmt(state.gold)}</b></div>
      <div class="resource"><span class="icon">♜</span><span>هيبة</span><b>${fmt(state.prestige)}</b></div>
      <div class="resource"><span class="icon">✚</span><span>تقوى</span><b>${fmt(state.piety)}</b></div>
      <div class="resource"><span class="icon">◆</span><span>نفوذ</span><b>${fmt(state.influence)}</b></div>
    </header>
    <section class="world">
      <div class="map">
        <div class="route" style="left:24%;top:31%;width:180px;transform:rotate(8deg)"></div>
        <div class="route" style="left:42%;top:43%;width:210px;transform:rotate(-18deg)"></div>
        ${counties.map(countyEl).join("")}
      </div>
      <aside class="left-panel">
        <div class="panel-head"><h2>${c.name}</h2><button class="panel-close" id="closeRight">×</button></div>
        <div class="panel-body">
          <div class="portrait-card"><div class="portrait">${c.owned?"👑":"🛡️"}</div><div class="person"><h3>${c.name}</h3><p>إقطاعية ${c.holder}</p><p>سكان 3٬${c.dev}00</p></div></div>
          <div class="stat-grid"><div class="stat">التنمية<b>${c.dev}</b></div><div class="stat">الجباية<b>${5+c.dev}</b></div><div class="stat">العتاد<b>${c.levy}٬${00+c.dev}</b></div></div>
          <div class="actions">
            ${c.owned?`
              <button class="action" data-action="levy">تعبئة العساكر <b>+${c.levy*300}</b></button>
              <button class="action" data-action="develop">تطوير الإقطاعية <b>١٢٠ ذهب</b></button>
              <button class="action" data-action="tax">فرض ضريبة موسمية <b>٤٠ ذهب</b></button>`:
              `<button class="action" data-action="claim">مطالبة بالعدالة <b>٣٠ نفوذ</b></button>
               <button class="action" data-action="spy">زرع شبكة مخابرات <b>٢٥ ذهب</b></button>
               <button class="action" data-action="war" ${state.war?"disabled":""}>بدء حصار</button>`}
          </div>
        </div>
      </aside>
      <aside class="right-panel">
        <div class="panel-head"><h2>المجلس الملكي</h2><button class="panel-close" id="closeLeft">×</button></div>
        <div class="panel-body"><div class="log">${state.log.slice().reverse().map((x,i)=>`<div class="log-item"><time>${i?i+" قبل":"الآن"}</time>${x}</div>`).join("")}</div></div>
      </aside>
      <div id="modal"></div>
    </section>
    <footer class="bottom">
      <div class="speed"><button data-speed="0">Ⅱ</button><button data-speed="1" class="${state.speed===1?"active":""}">▶</button><button data-speed="2" class="${state.speed===2?"active":""}">▶▶</button><button data-speed="3" class="${state.speed===3?"active":""}">▶▶▶</button></div>
      <div class="date"><strong>${state.day} ربيع الآخر ${state.year}</strong><span>الوقت المحلي للمملكة</span></div>
    </footer>
  </main>`;
  bind();
  save();
}

function toast(msg){
  const el=document.createElement("div");el.className="toast";el.textContent=msg;
  document.querySelector(".world").appendChild(el);setTimeout(()=>el.remove(),3000);
}
function addLog(msg){ state.log.push(msg); if(state.log.length>30)state.log.shift(); }
function openCouncil(){
  const m=$("#modal");
  m.innerHTML=`<div class="modal-backdrop"><div class="modal"><h2>مجلس العائلة والنبلاء</h2><div class="council">
    <div class="vassal" data-council="marry"><div class="face">👸</div><strong>زواج سياسي</strong><br><small>تكلفة: 80 ذهب</small></div>
    <div class="vassal" data-council="grant"><div class="face">📜</div><strong>منحة أرضية</strong><br><small>تكلفة: 35 نفوذ</small></div>
    <div class="vassal" data-council="council"><div class="face">⚔️</div><strong>استدعاء جيش</strong><br><small>العتاد: +800</small></div>
  </div><button class="action" id="modalClose" style="margin-top:12px;width:100%">إغلاق</button></div></div>`;
  $("#modalClose").onclick=()=>m.innerHTML="";
  document.querySelectorAll("[data-council]").forEach(b=>b.onclick=()=>{
    const t=b.dataset.council;
    if(t==="marry"&&state.gold>=80){state.gold-=80;state.prestige+=60;addLog("توّج الملك زواجًا سياسيًا مع بيت نوران");toast("انحازت مملكة نوران إليك")}
    if(t==="grant"&&state.influence>=35){state.influence-=35;state.prestige-=20;state.gold+=45;addLog("منح الملك إقطاعية لأحد النبلاء الموالين");toast("ازداد ولاء المجلس")}
    if(t==="council"){state.army+=800;state.gold-=25;addLog("استدعى الملك حاشية النبلاء");toast("انضم 800 مقاتل إلى جيشك")}
    m.innerHTML="";render();
  });
}

function bind(){
  document.querySelectorAll(".county").forEach(el=>el.onclick=()=>{state.selected=el.dataset.id;render();});
  document.querySelectorAll("[data-action]").forEach(el=>el.onclick=()=>act(el.dataset.action));
  document.querySelectorAll("[data-speed]").forEach(el=>el.onclick=()=>{state.speed=+el.dataset.speed;state.paused=state.speed===0;render();});
  $("#closeRight").onclick=()=>$(".left-panel").style.display="none";
  $("#closeLeft").onclick=()=>{openCouncil()};
}

function act(type){
  const c=counties.find(x=>x.id===state.selected);
  if(type==="levy"){state.army+=c.levy*300;state.prestige-=4;addLog(`تمت تعبئة قوات ${c.name}`);toast(`انضم ${c.levy*300} مقاتل`);}
  if(type==="develop"&&state.gold>=120){state.gold-=120;c.dev++;addLog(`بدأ تطوير ${c.name}`);toast("زادت تنمية الإقطاعية");}
  if(type==="tax"){state.gold+=40;c.dev=Math.max(1,c.dev-1);state.prestige-=8;addLog(`فرِضت ضريبة استثنائية على ${c.name}`);toast("حُصلت الضريبة، زاد السخط");}
  if(type==="claim"&&state.influence>=30){state.influence-=30;state.prestige+=25;addLog(`قدّم الملك مطالبة على ${c.name}`);toast("سُجلت المطالبة الملكية");}
  if(type==="spy"&&state.gold>=25){state.gold-=25;state.influence+=12;addLog(`أُنشئت شبكة في ${c.name}`);toast("المخابرات تُرسِل الأخبار");}
  if(type==="war"){startWar(c);}
  render();
}
function startWar(c){
  state.war=true;state.warTarget=c.id;
  state.gold-=60;state.prestige+=15;
  addLog(`أعلن الملك الحرب على ${c.holder} من أجل ${c.name}`);
  toast(`أُعلنت الحرب على ${c.holder}`);
  setTimeout(()=>{if(state.war) resolveWar()},7000);
}
function resolveWar(){
  if(!state.war)return;
  const c=counties.find(x=>x.id===state.warTarget);
  const own=state.army+(Math.random()*700|0);
  const enemy=c.levy*600+1200;
  if(own>enemy){c.owned=true;c.holder="لانتيريا";state.prestige+=80;state.army=Math.max(500,own-enemy*.45|0);addLog(`تحررت ${c.name} بعد الانتصار العسكري`);toast(`انتصرت في حصار ${c.name}`)}
  else{state.army=Math.max(300,state.army*.55|0);state.prestige-=35;addLog(`انتهت حملة ${c.name} بالهزيمة`);toast("انسحبت الجيوش من الحرب")}
  state.war=false;state.warTarget=null;render();
}

function tick(){
  if(state.speed===0)return;
  state.day+=(state.speed===1?1:state.speed===2?3:7);
  if(state.day>30){state.day-=30;state.month++;if(state.month>12){state.month=1;state.year++}}
  if(state.day===1){
    const income=25+counties.filter(c=>c.owned).reduce((s,c)=>s+c.dev,0)*6;
    state.gold+=income;
    state.prestige+=2;
  }
  if(state.war&&Math.random()<.035) resolveWar();
  render();
}

load();
Node.prototype.queryAll=function(s){return this.querySelectorAll(s)};
Element.prototype.queryAll=function(s){return this.querySelectorAll(s)};
render();
setInterval(tick, state.speed?1800:100000);
