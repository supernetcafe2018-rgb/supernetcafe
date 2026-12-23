/* Manage page ka naya Admin Dashboard look. Sirf manage.html me load hota hai. */
(function(){
const P={home:'M3 11l9-8 9 8v10h-6v-6H9v6H3z',cart:'M2 3h3l3 12h11l3-9H7M9 20h.01M18 20h.01',box:'M12 2l9 5v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10',
users:'M9 11a4 4 0 100-8 4 4 0 000 8zM2 21c0-4 3-7 7-7s7 3 7 7M16 4a4 4 0 010 7M18 15c3 1 4 3 4 6',print:'M7 8V3h10v5M7 18H3V8h18v10h-4M7 14h10v7H7z',
chart:'M4 20V11M10 20V4M16 20v-7M22 20V8',gear:'M12 8a4 4 0 100 8 4 4 0 000-8zM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2',
qr:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h3v3h-3zM20 14v7h-6M20 17h1',web:'M12 2a10 10 0 100 20 10 10 0 000-20zM2 12h20M12 2c3 3 4 6 4 10s-1 7-4 10c-3-3-4-6-4-10s1-7 4-10z',
rupee:'M6 4h12M6 9h12M6 4h4a5 5 0 010 10H6l8 7',plus:'M12 5v14M5 12h14',list:'M4 6h16M4 12h16M4 18h16',truck:'M2 6h12v11H2zM14 10h4l4 4v3h-8M6 20h.01M18 20h.01',
cal:'M4 5h16v16H4zM4 10h16M8 2v5M16 2v5',user:'M12 12a5 5 0 100-10 5 5 0 000 10zM3 22c0-5 4-8 9-8s9 3 9 8',bolt:'M13 2L4 14h7l-1 8 10-13h-7z',cup:'M7 3h10v6a5 5 0 01-10 0zM7 5H3c0 4 2 5 4 5M17 5h4c0 4-2 5-4 5M12 14v4M8 21h8'};
const ic=n=>`<svg class="ai" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[n]}"/></svg>`;
const PRN='<svg class="prn" viewBox="0 0 160 110" aria-hidden="true"><path fill="#fff" d="M45 8h70v34H45z"/><rect x="18" y="34" width="124" height="46" rx="8" fill="#1f2937"/><rect x="26" y="40" width="108" height="12" rx="3" fill="#374151"/><circle cx="124" cy="62" r="3" fill="#22c55e"/><path fill="#0b0f19" d="M38 68h84v8H38z"/><path fill="#fff" d="M42 74h76l18 30H24z"/><path fill="#06b6d4" d="M46 79h25l-3 20H34z"/><path fill="#ec4899" d="M74 79h20l5 20H71z"/><path fill="#facc15" d="M97 79h18l11 20h-23z"/></svg>';

let DAYS=7,SETOPEN=false;
const dayKey=i=>{const d=new Date();d.setDate(d.getDate()-i);return fmt(d)};
const num=n=>Math.round(n).toLocaleString("en-IN");
const rs=n=>"₹"+r2(n).toLocaleString("en-IN",{maximumFractionDigits:2});
const short=n=>n>=1e7?+(n/1e7).toFixed(1)+"Cr":n>=1e5?+(n/1e5).toFixed(1)+"L":n>=1e3?+(n/1e3).toFixed(1)+"k":String(Math.round(n));
const sdate=s=>s?new Date(s.slice(0,10)+"T00:00").toLocaleDateString("en-IN",{day:"numeric",month:"short"}):"-";

/* pichhle 7 din vs usse pehle ke 7 din */
function trend(val){
  const sum=(a,b)=>{let t=0;for(let i=a;i<b;i++){const k=dayKey(i);t+=val(k)}return t};
  const now7=sum(0,7),old=sum(7,14);
  if(!old)return now7?"↑ Naya (7 din)":"– 7 din me koi nahi";
  const p=Math.round((now7-old)/old*100);return (p>0?"↑ ":p<0?"↓ ":"")+Math.abs(p)+"% (7 din)";
}

function lineChart(){
  const keys=[];for(let i=DAYS-1;i>=0;i--)keys.push(dayKey(i));
  const vals=keys.map(k=>S.orders.filter(o=>o.date==k).reduce((a,o)=>a+o.total,0));
  const raw=Math.max(...vals,100),pow=Math.pow(10,Math.floor(Math.log10(raw))),mx=[1,2,4,5,8,10].map(x=>x*pow).find(x=>x>=raw);
  const W=600,H=230,L=48,R=30,T=10,B=44,x=i=>L+i*(W-L-R)/(DAYS-1),y=v=>T+(H-T-B)*(1-v/mx),step=DAYS>14?5:DAYS>7?2:1;
  const pts=vals.map((v,i)=>x(i).toFixed(1)+","+y(v).toFixed(1)).join(" ");
  return `<svg class="lc" viewBox="0 0 ${W} ${H}" role="img" aria-label="Sales pichhle ${DAYS} din">
  <defs><linearGradient id="lg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d6efd" stop-opacity=".28"/><stop offset="1" stop-color="#0d6efd" stop-opacity=".03"/></linearGradient></defs>
  ${[0,.25,.5,.75,1].map(f=>`<line class="gr" x1="${L}" x2="${W-R}" y1="${y(mx*f)}" y2="${y(mx*f)}"/><text x="${L-10}" y="${y(mx*f)+4}" text-anchor="end">${short(mx*f)}</text>`).join("")}
  <polygon fill="url(#lg)" points="${L},${y(0)} ${pts} ${W-R},${y(0)}"/><polyline class="ln" points="${pts}"/>
  ${vals.map((v,i)=>`<circle cx="${x(i)}" cy="${y(v)}" r="${DAYS>14?3:5}"><title>${sdate(keys[i])}: ${rs(v)}</title></circle>`+((DAYS-1-i)%step?"":`<text x="${x(i)}" y="${H-22}" text-anchor="middle">${new Date(keys[i]+"T00:00").toLocaleDateString("en-IN",{weekday:"short"})}</text><text x="${x(i)}" y="${H-6}" text-anchor="middle">${sdate(keys[i])}</text>`)).join("")}</svg>`;
}

function donut(){
  const n=S.orders.length,d=S.orders.filter(o=>si(o)==8).length,p=S.orders.filter(o=>si(o)==0).length,w=n-d-p;
  const pc=v=>n?Math.round(v/n*100):0,a=n?d/n*100:0,b=n?a+p/n*100:0;
  return `<div class="dn"><div class="ring" style="background:${n?`conic-gradient(#16a34a 0 ${a}%,#0d6efd ${a}% ${b}%,#fd8c00 ${b}% 100%)`:"#e5e9f2"}"><div><b>${n}</b>Total</div></div>
  <ul>${[["#16a34a","Delivered",d],["#0d6efd","Pending",p],["#fd8c00","Processing",w]].map(r=>`<li><i style="background:${r[0]}"></i>${r[1]}<small>${r[2]} (${pc(r[2])}%)</small></li>`).join("")}</ul></div>`;
}

function topProducts(){
  const L=Object.entries(popMap()).sort((a,b)=>b[1]-a[1]).slice(0,4),mx=L.length?L[0][1]:1,col=["#16a34a","#0d6efd","#fd8c00","#7c2ae8"];
  if(!L.length)return '<p class="mu">Abhi koi product nahi bika.</p>';
  return L.map(([name,q],i)=>{const s=S.stock.find(z=>String(z.name).toLowerCase()==String(name).toLowerCase()),img=s?stkImgs(s)[0]:"";
    return `<div class="tp"><span class="pi">${img?`<img src="${e(img)}" alt="">`:ic("box")}</span><div><b>${e(name)}</b><small>(${num(q)} sold)</small><div class="tpb"><i style="width:${q/mx*100}%;background:${col[i]}"></i></div></div></div>`}).join("");
}

function recent(){
  const L=S.orders.slice(-5).reverse();
  return `<div class="tw"><table class="ro"><tr>${["#","Order No.","Customer","Amount","Payment","Status","Date","Action"].map(h=>`<th>${h}</th>`).join("")}</tr>${L.map((o,i)=>{
    const s=si(o),c=s==8?"g":s==0?"y":"b",last=o.pay[o.pay.length-1];
    return `<tr><td>${i+1}</td><td>${e(o.no)}</td><td>${e(o.cust)}</td><td><b>${rs(o.total)}</b></td><td>${e(last?last.mode||"Paid":"Unpaid")}</td><td><span class="st ${c}">${e(o.status)}</span></td><td>${sdate(o.date)}</td><td><button onclick="openOrder('${o.id}')">View</button></td></tr>`}).join("")||'<tr><td colspan="8" class="mu">Abhi koi order nahi hai.</td></tr>'}</table></div>`;
}

V.dash=function(){
  const O=S.orders,t=d0(),m=t.slice(0,7),cnt=f=>O.filter(f).length,sumOf=(L,f)=>L.reduce((a,o)=>a+f(o),0);
  const onDay=(k,f)=>O.filter(o=>o.date==k).reduce((a,o)=>a+f(o),0);
  const cards=[["#0d6efd","cart","Total Orders",num(O.length),trend(k=>onDay(k,()=>1)),"dd('all')"],
    ["#16a34a","box","Total Products",num(S.stock.length),low().length?"⚠ "+low().length+" low stock":"✓ Stock theek hai","go('stock')"],
    ["#fd8c00","users","Total Customers",num(S.cust.length),cnt(o=>o.date==t)+" order aaj","go('cust')"],
    ["#7c2ae8","rupee","Total Sales",rs(sumOf(O,o=>o.total)),trend(k=>onDay(k,o=>o.total)),"dd('sales')"]];
  const minis=[["New Orders",cnt(o=>si(o)==0),"dd('new')"],["In Process",cnt(o=>si(o)>=1&&si(o)<=5),"dd('proc')"],["Pending Deliveries",cnt(o=>si(o)==6||si(o)==7),"dd('pdel')"],
    ["Pending Payments",rs(sumOf(O,bal)),"dd('pend')"],["Aaj ki Collection",rs(O.flatMap(o=>o.pay).filter(p=>p.date==t).reduce((a,p)=>a+p.amt,0)),"go('pay')"],
    ["Is Mahine ki Sales",rs(sumOf(O.filter(o=>o.date.startsWith(m)),o=>o.total)),"dd('month')"]].concat(admin()?[["Monthly Profit",rs(mprofit()),"dd('profit')"]]:[]);
  const qa=[["#16a34a","plus","Add<br>Product","go('stock')"],["#0d6efd","list","View<br>Orders","go('orders')"],
    admin()?["#7c2ae8","chart","Sales<br>Report","go('rep')"]:["#7c2ae8","truck","Delivery","go('deliv')"],["#fd8c00","plus","New<br>Order","go('new')"]];
  return `<div class="ban">${ic("cart")}<div class="bt"><h2>Super Net Cafe &amp; Printing Press</h2><p>Manage Your Store, Track Orders, Grow Business...</p></div><div class="sl2">बेहतर क्वालिटी,<br>किफायती दाम - यही है हमारी पहचान!</div>${PRN}</div>
  <div class="sts">${cards.map(c=>`<button class="stc" style="--c:${c[0]}" onclick="${c[5]}"><span class="ci">${ic(c[1])}</span><span class="tx"><span>${c[2]}</span><b>${c[3]}</b><small>${c[4]}</small></span><span class="wm">${ic(c[1])}</span></button>`).join("")}</div>
  <div class="mins">${minis.map(x=>`<button onclick="${x[2]}"><span>${x[0]}</span><b>${x[1]}</b></button>`).join("")}</div>
  <div class="r2">
    <div class="pn"><div class="ph"><h3>${ic("chart")}Sales Overview</h3><select aria-label="Time range" onchange="adDays(+this.value)">${[7,14,30].map(d=>`<option value="${d}"${DAYS==d?" selected":""}>Last ${d} Days</option>`).join("")}</select></div>${lineChart()}</div>
    <div class="pn"><div class="ph"><h3>${ic("cart")}Order Status</h3></div>${donut()}</div>
    <div class="pn"><div class="ph"><h3 class="bolt">${ic("bolt")}Quick Actions</h3></div><div class="qk">${qa.map(q=>`<button style="background:${q[0]}" onclick="${q[3]}">${ic(q[1])}<span>${q[2]}</span></button>`).join("")}</div></div>
  </div>
  <div class="r3">
    <div class="pn"><div class="ph"><h3>${ic("list")}Recent Orders</h3><button class="va" onclick="go('orders')">View All Orders →</button></div>${recent()}</div>
    <div class="pn"><div class="ph"><h3 class="cupc">${ic("cup")}Top Selling Products</h3></div>${topProducts()}</div>
  </div>
  <details class="pn cald"${window.adCal?" open":""} ontoggle="adCal=this.open"><summary>${ic("cal")}Delivery Calendar</summary>${weekBoard()}</details>`;
};
window.adDays=d=>{DAYS=d;render()};
window.adSet=()=>{SETOPEN=!SETOPEN;render()};
window.adMenu=()=>{if(matchMedia("(min-width:900px)").matches)document.body.classList.toggle("nos");else sbt()};

/* sidebar + top bar */
function shell(){
  const side=$("side"),tb=document.querySelector("#main>.tb");if(!side||!tb||!U)return;
  const pending=S.orders.filter(o=>si(o)==0).length;
  const a=(v,i,label,badge)=>`<a class="${view==v?"on":""}" tabindex="0" onclick="go('${v}')" onkeydown="if(event.key=='Enter')this.click()">${ic(i)}<span>${label}</span>${badge?`<em>${badge}</em>`:""}</a>`;
  const sub=[["att","Attendance"]].concat(admin()?[["staff","Staff"],["dealers","Shopkeepers"],["users","All Users"],["exp","Expenses"],["note","Important Note"],["offers","Offers & Email"],["links","Software & Downloads"],["backup","Backup"]]:[["users","All Users"]]);
  const open=SETOPEN||sub.some(s=>s[0]==view);
  side.innerHTML=`<div class="br">${ic("cart")}<b>Super Net Cafe<br>&amp; Printing Press</b><span>${admin()?"Admin":"Staff"} Panel</span></div>
  <nav>${a("dash","home","Dashboard")}${a("orders","cart","Orders",pending)}${CLOUD?a("req","web","Online Requests",REQN):""}${a("stock","box","Products")}${a("cust","users","Customers")}${a("new","print","Print Services")}${a("deliv","truck","Delivery")}${admin()?a("rep","chart","Reports"):""}
  <a class="${open?"op":""}" tabindex="0" onclick="adSet()" onkeydown="if(event.key=='Enter')this.click()">${ic("gear")}<span>Settings</span><em class="ar">${open?"▾":"▸"}</em></a>
  ${open?`<div class="sm">${sub.map(s=>`<a class="${view==s[0]?"on":""}" onclick="go('${s[0]}')">${s[1]}</a>`).join("")}<small>Last backup: ${e(S.lastBackup||"never")}</small></div>`:""}
  ${a("pay","qr","UPI / Payment")}<a href="index.html">${ic("web")}<span>Website</span></a></nav>${lgoHTML("logoutAll()","lt")}
  <div class="promo">${PRN}<b>Print More<br><i>Grow More...</i></b></div>`;
  const on=navigator.onLine,title=view=="dash"?(admin()?"Admin":"Staff")+" Dashboard":tb.querySelector("b").textContent;
  tb.innerHTML=`<button class="hb" onclick="adMenu()" aria-label="Menu">${ic("list")}</button><h1>${e(title)}</h1><span class="onl${on?"":" off"}">● ${on?"Online":"Offline"}</span>
  <span class="dt">${ic("cal")}${new Date().toLocaleString("en-IN",{day:"numeric",month:"short",year:"numeric",hour:"2-digit",minute:"2-digit",hour12:false})}</span>
  <button class="av who" aria-label="Account menu">${ic("user")}</button><span class="nm">${e(U.name)} ▾</span>`;
}
const base=render;
window.render=function(){base.apply(this,arguments);shell()};
document.addEventListener("click",ev=>{if(ev.target.closest(".tb .nm"))document.querySelector(".tb .who").click()});
addEventListener("online",()=>render());addEventListener("offline",()=>render());
render();
})();
