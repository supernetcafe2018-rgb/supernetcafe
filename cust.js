/* Login ke baad ka Dashboard (Customer, Shopkeeper, Staff). Sirf index.html me, sabse aakhir me load hota hai. */
(function(){
const P={home:'M3 11l9-8 9 8v10h-6v-6H9v6H3z',bag:'M5 8h14l1 13H4zM9 10V6a3 3 0 016 0v4',heart:'M12 21C5 15 2 12 2 8a5 5 0 0110-2 5 5 0 0110 2c0 4-3 7-10 13z',
user:'M12 12a5 5 0 100-10 5 5 0 000 10zM3 22c0-5 4-8 9-8s9 3 9 8',pin:'M12 22s7-7 7-13a7 7 0 10-14 0c0 6 7 13 7 13zM12 11a2 2 0 100-4 2 2 0 000 4z',
cart:'M2 3h3l3 12h11l3-9H7M9 20h.01M18 20h.01',track:'M2 6h12v11H2zM14 10h4l4 4v3h-8M6 20h.01M18 20h.01',help:'M4 14v-2a8 8 0 0116 0v2M4 14h3v6H4zM17 14h3v6h-3zM18 20c0 2-3 2-6 2',
out:'M10 4H4v16h6M9 12h12M17 8l4 4-4 4',grid:'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',cal:'M4 5h16v16H4zM4 10h16M8 2v5M16 2v5',plus:'M12 5v14M5 12h14',
tool:'M14 6a4 4 0 005 5l-9 9a3 3 0 01-4-4l9-9zM14 6l3-3',rupee:'M6 4h12M6 9h12M6 4h4a5 5 0 010 10H6l8 7',box:'M12 2l9 5v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10',ok:'M12 2a10 10 0 100 20 10 10 0 000-20zM7 12l3 3 7-7',
bell:'M6 16V10a6 6 0 0112 0v6l2 2H4zM10 21h4',phone:'M5 3h4l2 5-3 2a14 14 0 006 6l2-3 5 2v4a2 2 0 01-2 2A17 17 0 013 5a2 2 0 012-2z',mail:'M3 5h18v14H3zM3 6l9 7 9-7',shield:'M12 2l8 3v6c0 5-3 9-8 11-5-2-8-6-8-11V5zM8 12l3 3 5-6',menu:'M4 6h16M4 12h16M4 18h16'};
const ic=n=>'<svg class="ui" viewBox="0 0 24 24" aria-hidden="true"><path d="'+P[n]+'"/></svg>';
let FILTER="",LAND=false,DATA=null,DKEY="",MAIL="",OPEN=false;
const lg=()=>!!(CU||ST||DL),me=()=>CU||ST||DL,tokn=()=>ST?STK:DL?DT:CT;
const role=()=>ST?(ST.role==="admin"?"Admin":"Staff"):DL?"Shopkeeper":"Customer";
const rs=n=>"₹"+(Math.round((+n||0)*100)/100).toLocaleString("en-IN",{maximumFractionDigits:2});
const day=s=>s?new Date(String(s).length==10?s+"T00:00":s).toLocaleDateString("en-IN",{day:"2-digit",month:"short",year:"numeric"}):"-";
const key=()=>role()+"|"+(me().login||me().mobile||me().name);
const onDash=()=>lg()&&HOME&&VIEW=="shop"&&!LAND;

/* wishlist (isi phone/computer me save hoti hai) */
const wkey=()=>"snc_wish_"+(lg()?key():"");
const wish=()=>{try{const a=JSON.parse(ls.get(wkey())||"[]");return Array.isArray(a)?a:[]}catch(_){return[]}};
window.udWish=id=>{const a=wish(),i=a.indexOf(String(id));i<0?a.push(String(id)):a.splice(i,1);ls.set(wkey(),JSON.stringify(a));if(VIEW=="wish")drawWish();else hearts()};
function hearts(){const g=$("cat");if(!g||!lg())return;const W=wish();g.querySelectorAll(".p[id^=p_]").forEach(p=>{const id=p.id.slice(2);let b=p.querySelector(".udh-w");
  if(!b){b=document.createElement("button");b.type="button";b.className="udh-w";b.setAttribute("aria-label","Wishlist");b.onclick=()=>udWish(id);p.appendChild(b)}
  const on=W.includes(id);b.textContent=on?"♥":"♡";b.classList.toggle("on",on)})}
function drawWish(){const W=wish(),L=CAT.filter(x=>W.includes(String(x.id)));
  $("box").innerHTML='<div class="udp"><div class="udph"><h3>'+ic("heart")+'My Wishlist</h3></div>'+(L.length?'<div class="udwl">'+L.map(x=>'<div class="udwi">'+(imgsOf(x).length?'<img src="'+esc(imgsOf(x)[0])+'" alt="">':'<span>🖨</span>')+'<b>'+esc(x.name)+'</b><div>'+rs(x.rate)+'</div><button class="udbtn" data-i="'+esc(x.id)+'" onclick="chg(this.dataset.i,1);gotoCart()">Add to cart</button><button class="udbtn o" data-i="'+esc(x.id)+'" onclick="udWish(this.dataset.i)">Remove</button></div>').join("")+'</div>':'<p>'+(LOADING?"Loading…":'Wishlist khali hai. Products me ♡ dabakar jodein.')+'</p>')+'</div>'}

/* data */
async function fetchData(){
  const k=key();
  try{let rows,staged=true;
    if(ST){const g=await rpc("app_get",{p_token:STK});rows=((g&&g.data&&g.data.orders)||[]).slice().reverse().map(o=>{const last=(o.pay||[]).slice(-1)[0];return{no:o.no,cust:o.cust,mob:o.mobile,due:Math.max(0,Math.round((o.total-(o.pay||[]).reduce((a,p)=>a+(+p.amt||0),0))*100)/100),date:o.date,total:+o.total||0,pay:last?last.mode||"Paid":"Unpaid",st:o.status,done:o.status=="Delivered",dead:false,booked:true}})}
    else{const L=await rpc(DL?"dealer_requests":"customer_requests",{p_token:tokn()});let S={};try{S=await rpc("my_order_stages",{p_token:tokn()})||{}}catch(_){staged=false}
      rows=(L||[]).map(r=>{const dead=r.status=="Rejected"||r.status=="Cancelled",stage=r.order_no&&S[r.order_no];return{id:r.id,no:r.order_no||"REQ-"+r.id,date:r.created_at,total:+r.total||0,product:r.product,mob:r.mobile,pay:+r.pay_now>0?"UPI":"At shop",ps:r.pay_status,
        st:dead?r.status:stage||(r.status=="Converted"?"Order booked":r.status=="New"?"Pending":r.status),done:stage=="Delivered",dead,booked:r.status=="Converted"}})}
    if(!lg()||key()!==k)return;
    const sig=JSON.stringify([rows,staged]);if(DATA&&DKEY===k&&DATA.sig===sig)return;DATA={rows,staged,sig};DKEY=k;
  }catch(_){if(!lg()||key()!==k)return;if(DATA&&DKEY===k)return;DATA={err:true,rows:[],sig:""};DKEY=k}
  drawTopBits();if(onDash())paint();
}
async function fetchMail(){const k=key();try{const m=await rpc("my_email",{p_token:tokn()});if(lg()&&key()===k&&(m||"")!==MAIL){MAIL=m||"";if(onDash())paint()}}catch(_){}}

window.udView=i=>{const o=DATA&&DATA.rows[i];if(!o)return;if(ST)return staffOrder(o.no);
  const l4=String(CU?CU.mobile:o.mob||"").slice(-4);
  openM('<b>'+esc(o.no)+'</b><p>'+esc(o.product||"")+'</p><p>Date: '+day(o.date)+'<br>Amount: <b>'+rs(o.total)+'</b><br>Status: <b>'+esc(o.st)+'</b>'+(o.pay=="UPI"?'<br>Payment: '+esc(o.ps||"Pending"):'')+'</p><a class="full udbtn" href="track.html?ref='+encodeURIComponent(o.no)+'&l4='+encodeURIComponent(l4)+'">📍 Track</a>'+(o.booked?'<button class="full" style="margin-top:8px" onclick="invoice('+(+o.id)+')">🧾 Invoice</button>':'')+'<button class="full ghost" style="margin-top:8px" onclick="closeM();myReq()">All my orders</button>')};
/* Payment Accept (sirf staff/admin): taaza data lekar usi order me payment jodte hain */
window.udAccept=i=>{const o=ST&&DATA&&DATA.rows[i];if(!o||!(o.due>0))return;
  const no=o.no,pid=Math.random().toString(36).slice(2,9);
  openM('<b style="font-size:18px">Payment Accept – '+esc(no)+'</b><p>'+esc(o.cust||"-")+'<br>Baaki amount: <b>'+rs(o.due)+'</b></p><label>Amount (₹)<input id="pa_a" type="number" min="1" step="0.01" value="'+o.due+'"></label><label>Mode<select id="pa_m">'+["Cash","UPI","Bank Transfer","Card"].map(m=>'<option>'+m+'</option>').join("")+'</select></label><label>Reference / Note (optional)<input id="pa_n" maxlength="60"></label><button class="full" id="pa_b">✅ Accept Payment</button><div class="err" id="pa_e"></div>');
  $("pa_b").onclick=()=>savePay(no,pid)};
async function savePay(no,pid){
  const b=$("pa_b"),er=$("pa_e"),amt=Math.round((+v("pa_a")||0)*100)/100,mode=v("pa_m"),note=v("pa_n")||"Payment";
  er.textContent="";if(!(amt>0))return er.textContent="Amount likhein.";
  b.disabled=true;b.textContent="Saving…";
  const fail=m=>{er.textContent=m;b.disabled=false;b.textContent="✅ Accept Payment"};
  const sum=o=>Math.round((o.pay||[]).reduce((a,p)=>a+(+p.amt||0),0)*100)/100;
  try{
    const g=await rpc("app_get",{p_token:STK}),S=g&&g.data,o=S&&(S.orders||[]).find(x=>String(x.no)===String(no));
    if(!o)return fail("Order nahi mila.");
    o.pay=o.pay||[];
    if(!o.pay.some(p=>p.id===pid)){ /* dobara dabane par payment do baar na jude */
      const due=Math.round((o.total-sum(o))*100)/100;
      if(amt>due)return fail(due>0?"Amount baaki "+rs(due)+" se zyada hai.":"Is order ka payment pehle hi ho chuka hai.");
      const d=new Date(),today=d.toLocaleDateString("en-CA");
      S.seq.r=(+S.seq.r||0)+1;
      o.pay.push({id:pid,date:today,amt,mode,note,rc:"RC-"+String(S.seq.r).padStart(4,"0")});
      (o.hist=o.hist||[]).push({s:"Payment "+rs(amt)+" ("+mode+")",at:today+" "+d.toTimeString().slice(0,5),rem:"",by:ST.name});
      await rpc("app_put",{p_token:STK,p_data:S});
    }
    /* customer ke Track page par bhi paid amount update */
    let synced=true;
    if(o.tk)try{await rpc("sync_status",{p_token:STK,p_rows:[{order_no:o.no,status:o.status,delivery_date:(o.delivery&&o.delivery.date)||null,token:o.tk,last4:String(o.mobile||"").replace(/\D/g,"").slice(-4)||null,total:o.total,paid:sum(o),updated_at:new Date().toISOString()}]})}catch(_){synced=false}
    const rc=o.pay.find(p=>p.id===pid);
    openM('<b style="font-size:18px">✅ Payment accept ho gaya</b><p>'+esc(no)+' · '+esc(o.cust||"")+'<br>Mila: <b>'+rs(rc.amt)+'</b> ('+esc(rc.mode)+')<br>Receipt: <b>'+esc(rc.rc)+'</b><br>Baaki: <b>'+rs(o.total-sum(o))+'</b></p>'+(synced?'':'<p class="err">Track page abhi update nahi hua.</p>')+'<button class="full" onclick="closeM()">OK</button>');
    fetchData();
  }catch(_){fail("Save nahi hua. Internet check karke dobara try karein.")}
}
window.udSupport=()=>openM('<b>Support / Contact Us</b><p>Super Net Cafe, Sultanpur Road, Para Chauraha, Sultanpur U.P.</p><a class="full udbtn" href="tel:8005007742">📞 800-500-7742</a><a class="full udbtn" style="margin-top:8px" href="https://wa.me/918005007742" target="_blank" rel="noopener">💬 WhatsApp</a><a class="full udbtn o" style="margin-top:8px" href="mailto:supernetcafe2018@gmail.com">✉️ Email</a>');

/* actions */
const orders=()=>{STAB="";ST?staffPanel():myReq()};
const ACT={dash:()=>{FILTER="";LAND=false;showHome()},orders,wish:()=>go("wish"),profile:()=>profile(),cart:()=>gotoCart(),shop:()=>showShop(),track:()=>{location.href="track.html"},support:()=>udSupport(),
  att:()=>attendance(),sreq:()=>{STAB="req";staffPanel()},sord:()=>{STAB="ord";staffPanel()},scl:()=>{STAB="cl";staffPanel()},newo:()=>{location.href="manage.html#new"},manage:()=>{location.href="manage.html"},serv:()=>{LAND=true;showHome()},logout:()=>logout()};
window.udGo=a=>{OPEN=false;document.body.classList.remove("udo");ACT[a]();drawTopBits()};
window.udMenu=()=>{document.body.classList.toggle("udo")};

/* header + sidebar */
const hd=document.createElement("header"),sd=document.createElement("aside"),sh=document.createElement("div");
hd.id="udh";sd.id="udsd";sh.id="udsh";sh.onclick=()=>document.body.classList.remove("udo");document.body.append(hd,sd,sh);
function drawTopBits(){
  if(!lg()){hd.innerHTML=sd.innerHTML="";return}
  const u=me(),n=DATA&&DKEY===key()?DATA.rows.filter(o=>!o.done&&!o.dead).length:0;
  const cur=VIEW=="wish"?"wish":VIEW=="profile"?"profile":VIEW=="staff"&&STAB?(STAB=="cl"?"scl":"orders"):VIEW=="mine"||VIEW=="staff"?"orders":VIEW=="att"?"att":HOME&&VIEW=="shop"?(LAND?"serv":"dash"):"shop";
  const items=ST?[["dash","home","Dashboard"],["orders","bag","Staff Work"],["att","cal","Attendance"],...(ST.role==="admin"?[["scl","user","Customer Logins"]]:[]),["newo","plus","New Order"],["manage","tool","Manage"],["shop","cart","Products"],["wish","heart","My Wishlist"],["profile","user","My Profile"],["serv","grid","Services"],["support","help","Support"],["logout","out","Logout"]]
   :[["dash","home","Dashboard"],["orders","bag","My Orders"],["wish","heart","My Wishlist"]].concat([["shop","plus","Products & Order"],["cart","cart","Cart ("+qtyAll()+")"],["track","track","Track Order"],["serv","grid","Services"],["profile","user","My Profile"],["support","help","Support"],["logout","out","Logout"]]);
  let seen=false;
  const logo=document.querySelector(".hd .brand img"),ins=$("pwaI");
  hd.innerHTML='<button class="udm" onclick="udMenu()" aria-label="Menu">'+ic("menu")+'</button><div class="udn" onclick="udGo(\'dash\')">'+(logo?'<img src="'+logo.src+'" alt="">':'')+'<div>Super <b>Net Cafe</b><small>&amp; Printing Press</small></div></div><div class="udt">Superior Quality at Affordable Prices</div>'+
   (ins&&!ins.hidden?'<button class="udins" onclick="pwaInstall()">⬇ Install app</button>':'')+'<button class="udbell" onclick="udGo(\'orders\')" aria-label="Pending orders: '+n+'">'+ic("bell")+(n?'<em>'+n+'</em>':'')+'</button><button class="udu" onclick="udGo(\'profile\')"><span>'+ic("user")+'</span><b>'+esc(u.name)+' ▾</b></button>';
  sd.innerHTML='<nav>'+items.map(x=>{const on=x[0]==cur&&!seen&&(seen=true);return'<button class="'+(on?"on":"")+(x[0]=="sreq"||x[0]=="sord"?" udsub":"")+'" onclick="udGo(\''+x[0]+'\')">'+ic(x[1])+'<span>'+x[2]+'</span></button>'}).join("")+'</nav><div class="udty"><span>🛍️</span><b>Thank You!</b><i>For Shopping With Us</i></div>';
}

/* dashboard */
function pendList(){
  const has=DATA&&DKEY===key(),R=has?DATA.rows:[],pay=FILTER=="pay";
  const L=R.map((o,i)=>[o,i]).filter(x=>pay?x[0].due>0:!x[0].done);
  const sum=L.reduce((a,x)=>a+x[0].due,0),head=pay?["Order #","Customer","Date","Pending Amount","Action"]:["Order #","Customer","Date","Amount","Status","Action"];
  const body=L.map(([o,i])=>'<tr><td>#'+esc(o.no)+'</td><td>'+esc(o.cust||"-")+'</td><td>'+day(o.date)+'</td>'+(pay?'<td class="uddue">'+rs(o.due)+'</td>':'<td>'+rs(o.total)+'</td><td><span class="uds '+(o.st=="Order Received"?"y":"b")+'">'+esc(o.st)+'</span></td>')+'<td><button class="udv" onclick="udView('+i+')">👁 View</button></td></tr>').join("")
    ||'<tr><td colspan="'+head.length+'">'+(!has?"Loading…":DATA.err?'Orders load nahi hue. <button class="udv" onclick="udRetry()">Retry</button>':pay?"Koi payment baaki nahi hai.":"Koi order pending nahi hai.")+'</td></tr>';
  $("box").innerHTML='<div class="udd"><section class="udp udl1"><div class="udph"><h3>'+ic(pay?"rupee":"box")+(pay?"Pending Payment":"Pending Orders")+' ('+L.length+')'+(pay?' · Total '+rs(sum):'')+'</h3><button class="udbtn" onclick="udFilter(\'\')">← Dashboard</button></div><div class="udtw"><table><tr>'+head.map(h=>'<th>'+h+'</th>').join("")+'</tr>'+body+'</table></div></section></div>';
}
window.udFilter=f=>{FILTER=f;paint();window.scrollTo(0,0)};
/* admin/staff: sabse zyada kharid wale 10 customers (mobile se jode hue; mobile na ho to naam se) */
function topCust(R,has,err){
  const M=new Map();
  R.forEach(o=>{const k=String(o.mob||"").trim()||String(o.cust||"").trim().toLowerCase();if(!k)return;
    const c=M.get(k)||{name:o.cust,mob:o.mob,n:0,total:0,due:0,last:o.date};
    c.n++;c.total+=o.total;c.due+=o.due||0;if(String(o.date)>String(c.last)){c.last=o.date;c.name=o.cust}M.set(k,c)});
  const L=[...M.values()].sort((a,b)=>b.total-a.total||b.n-a.n).slice(0,10);
  const body=L.map((c,i)=>'<tr><td>'+(i+1)+'</td><td class="udcn" title="'+esc(c.name||"")+'">'+esc(c.name||"-")+'</td><td>'+(c.mob?'<a href="tel:'+esc(c.mob)+'">'+esc(c.mob)+'</a>':"-")+'</td><td>'+c.n+'</td><td>'+rs(c.total)+'</td><td'+(c.due>0.004?' class="uddue"':'')+'>'+rs(c.due)+'</td><td>'+day(c.last)+'</td></tr>').join("")
    ||'<tr><td colspan="7">'+(!has?"Loading…":err?"Customers load nahi hue.":"Abhi koi customer nahi hai.")+'</td></tr>';
  return '<section class="udp udr" style="grid-column:1/-1"><div class="udph"><h3>'+ic("user")+'Top 10 Customers</h3></div><div class="udtw"><table><tr>'+["#","Customer Name","Mobile","Orders","Total Amount","Pending","Last Order"].map(h=>'<th>'+h+'</th>').join("")+'</tr>'+body+'</table></div></section>';
}
function paint(){
  if(FILTER&&ST)return pendList();FILTER="";
  const u=me(),has=DATA&&DKEY===key(),R=has?DATA.rows:[],live=R.filter(o=>!o.dead),err=has&&DATA.err,dash=x=>has&&!err?x:"—";
  const stats=[["#0b6cf0","cart",dash(R.length),"Total Orders"],["#07832f","rupee",dash(live.filter(o=>o.booked).reduce((a,o)=>a+o.total,0).toLocaleString("en-IN")),ST?"Total Sales":"Total Spent"],
    ["#ff7a00","box",dash(live.filter(o=>!o.done).length),"Pending Orders"],["#7428d9","ok",has&&!err&&DATA.staged?live.filter(o=>o.done).length:"—","Delivered Orders"]];
  if(ST){stats[2][4]="udFilter('ord')";stats.splice(3,0,["#d31f3c","rupee",dash(rs(R.reduce((a,o)=>a+(o.due||0),0))),"Pending Payment","udFilter('pay')"])}
  const cls=o=>o.dead?"r":o.done?"g":o.st=="Pending"?"y":"b";
  const rows=R.slice(0,5).map((o,i)=>'<tr><td>#'+esc(o.no)+'</td>'+(ST?'<td class="udcn" title="'+esc(o.cust||"")+'">'+esc(o.cust||"-")+'</td>':'')+'<td>'+day(o.date)+'</td><td>'+rs(o.total)+'</td><td><span class="udpay">'+esc(o.pay)+'</span></td><td><span class="uds '+cls(o)+'">'+esc(o.st)+'</span></td>'+(ST?'<td>'+(o.due>0?'<button class="udacc" onclick="udAccept('+i+')">₹ Accept '+rs(o.due)+'</button>':'<span class="uds g">✔ Paid</span>')+'</td>':'')+'<td><button class="udv" onclick="udView('+i+')">👁 View</button></td></tr>').join("")
    ||'<tr><td colspan="'+(ST?8:6)+'">'+(!has?"Loading…":err?'Orders load nahi hue. <button class="udv" onclick="udRetry()">Retry</button>':"Abhi koi order nahi hai.")+'</td></tr>';
  const ql=[["g","bag","Continue Shopping","shop"],["r","heart","My Wishlist","wish"],["b",ST?"tool":"track",ST?"Manage":"Track Order",ST?"manage":"track"],["p","help","Contact Us","support"]];
  $("box").innerHTML='<div class="udd"><section class="udw"><div><h2>Welcome Back,<b>'+esc(u.name)+' !</b></h2><p class="udpill">Superior Quality at Affordable Prices</p><small>Happy Shopping at Super Net Cafe &amp; Printing Press 🙂</small></div><img src="hero.webp" alt=""></section>'+
  '<section class="udpr"><div class="udpt"><span>'+ic("user")+'</span><div><b>'+esc(u.name)+'</b>'+role()+'</div></div><p>'+ic("phone")+esc(CU?"+91 "+CU.mobile:DL?DL.login:"Staff account")+'</p>'+(MAIL?'<p>'+ic("mail")+esc(MAIL)+'</p>':'')+'<button class="udbtn o" onclick="udGo(\'profile\')">✏️ '+(CU?"Edit Profile":"View Profile")+'</button></section>'+
  '<div class="udst'+(ST?" five5":"")+'">'+stats.map(s=>'<button style="background:'+s[0]+'" onclick="'+(s[4]||"udGo('orders')")+'">'+ic(s[1])+'<span><b>'+s[2]+'</b>'+s[3]+'</span></button>').join("")+'</div>'+
  '<section class="udp udr"><div class="udph"><h3>'+ic("cart")+'Recent Orders</h3><button class="udbtn" onclick="udGo(\''+(ST?"sord":"orders")+'\')">View All Orders →</button></div><div class="udtw"><table><tr><th>Order #</th>'+(ST?'<th>Customer Name</th>':'')+'<th>Date</th><th>Amount</th><th>Payment</th><th>Status</th>'+(ST?'<th>Payment Accept</th>':'')+'<th>Action</th></tr>'+rows+'</table></div></section>'+(ST?topCust(R,has,err):"")+
  '<section class="udp udq"><h3>⚡ Quick Links</h3><div>'+ql.map(q=>'<button class="'+q[0]+'" onclick="udGo(\''+q[3]+'\')">'+ic(q[1])+q[2]+'</button>').join("")+'</div></section>'+
  '<div class="udf"><div>'+ic("track")+'<span><b>Fast &amp; Reliable Delivery</b>Your Orders, Our Priority</span></div><div>'+ic("shield")+'<span><b>Secure Payments</b>Shop with Confidence</span></div><button onclick="udGo(\'shop\')">Happy Shopping! 🙂</button></div></div>';
}
window.udRetry=()=>{DATA=null;paint();fetchData()};

/* app ke purane functions ke saath jodna */
const _top=drawTop;drawTop=function(){_top.apply(this,arguments);const on=lg();document.body.classList.toggle("udb",on);if(!on){DATA=null;DKEY="";MAIL="";LAND=false;FILTER="";document.body.classList.remove("udo")}
  if(!HOME||VIEW!="shop"){LAND=false;FILTER=""}document.body.classList.toggle("udl",on&&LAND);drawTopBits()};
const _render=render;render=function(){
  if(VIEW=="wish"){if(!lg()){VIEW="shop";HOME=true;return _render()}const L=$("landing");if(L)L.style.display="none";HOME=false;drawTop();drawWish();return}
  _render();
  if(onDash()){const L=$("landing");if(L)L.style.display="none";paint();fetchData();fetchMail()}};
const _cat=drawCat;drawCat=function(){_cat.apply(this,arguments);hearts()};
const _cart=drawCart;drawCart=function(){_cart.apply(this,arguments);drawTopBits()};
const _staff=drawStaff;drawStaff=function(){if(VIEW=="staff")_staff.apply(this,arguments)};
const _home=showHome;showHome=function(sec){if(sec)LAND=true;_home(sec)};
const _login=doAuth;doAuth=async function(k){const was=lg();await _login(k);if(!was&&lg()&&VIEW!="details"){LAND=false;closeM();showHome();if(CU&&CU.must)forcePw()}};
if($("pwaI"))new MutationObserver(drawTopBits).observe($("pwaI"),{attributes:true,attributeFilter:["hidden"]});
/* My Profile me Address update */
window.udAddr=()=>{PEDIT=true;PPW=false;PMSG="";vProfile();const a=$("pf_a");if(a){a.focus();a.scrollIntoView({block:"center"})}};
const _prof=vProfile;vProfile=function(){_prof.apply(this,arguments);if(!CU||PPW)return;
  if(PEDIT){const i=$("pf_a");if(!i||i.tagName=="TEXTAREA")return;const t=document.createElement("textarea");t.id="pf_a";t.maxLength=200;t.rows=3;t.value=CU.address||"";t.placeholder="Ghar / dukaan no., gali, mohalla, shahar, PIN code";
    i.parentNode.firstChild.textContent="📍 Address";i.replaceWith(t)}
  else{const first=$("box").querySelector("button.full");if(first){const b=document.createElement("button");b.className="full";b.style.marginTop="8px";b.textContent="📍 "+(CU.address?"Update address":"Add address");b.onclick=udAddr;first.after(b)}}};
/* Send order request ke baad alag page: Order Summary + Payment Confirmation + Submit */
const _send=send;
send=async function(){
  const L=lines();
  const ok=v("name").length>=2&&/^\d{10}$/.test(v("mobile"))&&((!v("email")&&ST)||/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v("email")))&&!v("website")&&(L.length||v("details").length>=2||FILES.length);
  /* galti ho to purana tarika (error form par hi dikhega) */
  if(!ok||$("btn").disabled)return _send();
  $("err").textContent="";saveDet();
  const t=total(),upi=!!L.length&&isUpi(),amt=Math.min(+v("payamt")||t,t),form=$("box").querySelector(".lay"),P=document.createElement("div");
  const row=(k,x)=>x?'<div class="pcr"><span>'+k+'</span><b>'+esc(x)+'</b></div>':'';
  P.id="pcpage";
  P.innerHTML='<div class="c"><b class="pch">🧾 Order Summary</b>'+
    (L.length?'<div class="pctw"><table><tr><th>Product</th><th>Qty</th><th>Rate</th><th>Amount</th></tr>'+L.map(x=>'<tr><td>'+esc(x.name)+'</td><td>'+Q[x.id]+'</td><td>'+rs(x.rate)+'</td><td>'+rs(Math.round(Q[x.id]*x.rate*100)/100)+'</td></tr>').join("")+'</table></div><div class="pctot">Total <b>'+rs(t)+'</b></div>':'<div class="mu">Cart me product nahi hai. Amount dukaan batayegi.</div>')+
    row("Name",v("name"))+row("Mobile",v("mobile"))+row("Email",v("email"))+row("Address",v("address"))+row("Description",v("details"))+row("Needed by",v("deadline"))+row("Files",[...FILES].map(f=>f.name).join(", "))+'</div>'+
    '<div class="c"><b class="pch">💳 Payment Confirmation</b>'+
    (L.length?'<div class="pcm"><label><input type="radio" name="pc" value="Cash"'+(upi?'':' checked')+' onchange="udPay(1)">💵 Cash (dukaan par)</label>'+(UPI?'<label><input type="radio" name="pc" value="UPI"'+(upi?' checked':'')+' onchange="udPay(1)">📱 UPI (abhi)</label>':'')+'</div>'+
     '<div id="pc_upi" hidden><label>Amount (₹)<input id="pc_amt" type="number" min="1" step="0.01" value="'+amt+'" oninput="udPay(1)"></label><div id="pc_qr"></div><a class="full udbtn o" id="pc_link" href="#">Open in UPI app</a><label>UPI transaction ID (optional)<input id="pc_utr" maxlength="40" value="'+esc(v("utr"))+'"></label><div class="mu pcnote">Payment ko dukaan apne bank app me check karke confirm karegi.</div></div>':'')+
    '<label class="pcchk"><input type="checkbox" id="pc_chk" onchange="udPay()"><span id="pc_txt"></span></label>'+
    '<button class="full" id="pc_ok" onclick="udConfirm()" disabled>✅ Submit</button><button class="full ghost" id="pc_back" onclick="udBack()">← Back to details</button><div class="err" id="pc_err"></div></div>';
  form.style.display="none";$("box").appendChild(P);udPay(1);P.scrollIntoView();
};
const pcUpi=()=>!!document.querySelector('input[name=pc][value=UPI]:checked');
/* reset=1: payment badla, to confirm tick dobara lagana hoga */
window.udPay=reset=>{const u=pcUpi(),t=total(),c=$("pc_chk");if(reset)c.checked=false;$("pc_ok").disabled=!c.checked;$("pc_err").textContent="";
  $("pc_txt").textContent=u?"Maine UPI se payment kar diya hai.":lines().length?"Main cash payment dukaan par karunga/karungi.":"Upar di gayi jaankari sahi hai.";
  if(!$("pc_upi"))return;$("pc_upi").hidden=!u;if(!u)return;
  let a=+$("pc_amt").value||0;if(a>t){a=t;$("pc_amt").value=t}
  const link="upi://pay?pa="+encodeURIComponent(UPI.id)+"&pn="+encodeURIComponent(UPI.name||"")+"&am="+a.toFixed(2)+"&cu=INR&tn="+encodeURIComponent("Order "+v("mobile"));
  $("pc_link").href=link;$("pc_qr").innerHTML="";if(!(a>0))return;
  try{const q=qrcode(0,"M");q.addData(link);q.make();$("pc_qr").innerHTML=q.createSvgTag(5,4)+'<b>Pay '+rs(a)+'</b>'}catch(_){$("pc_qr").textContent="QR not available"}};
window.udBack=()=>{$("pcpage").remove();const f=$("box").querySelector(".lay");f.style.display="";f.scrollIntoView()};
window.udConfirm=async()=>{const u=pcUpi(),a=u?+$("pc_amt").value||0:0,b=$("pc_ok");
  if(!$("pc_chk").checked||b.disabled)return;
  if(u&&!(a>0))return $("pc_err").textContent="Amount likhein.";
  const radio=document.querySelector('input[name=pm][value='+(u?"UPI":"Cash")+']');
  if(radio){radio.checked=true;if(u){payEdited=true;$("payamt").value=a;$("utr").value=$("pc_utr").value.trim()}pay()}
  b.disabled=true;b.textContent="Sending…";$("pc_back").disabled=true;
  await _send();
  /* fail hua to isi page par error dikhayein */
  if($("pcpage")){b.disabled=false;b.textContent="✅ Submit";$("pc_back").disabled=false;$("pc_err").textContent=$("err")?$("err").textContent:""}};
/* Send order request button Payment ke neeche */
const _vd=vDetails;vDetails=function(){_vd();$("paybox").after($("btn").closest(".c"))};
/* Insurance WhatsApp: pehle gadi ki jaankari */
const _ins=insInfo;insInfo=function(){_ins();const a=document.querySelector('#mdl .pb a[href^="https://wa.me/"]');if(a)a.onclick=e=>{e.preventDefault();udInsForm()}};
const insOpt=(n,list)=>'<div class="insr">'+list.map(x=>'<label><input type="radio" name="'+n+'" value="'+x[0]+'">'+x[1]+'</label>').join("")+'</div>';
window.udInsForm=()=>openM('<b style="font-size:18px">🛡️ वाहन बीमा की जानकारी</b>'+
  '<label>Gadi Number *<input id="ins_no" maxlength="15" autocapitalize="characters" placeholder="UP44 AB 1234" style="text-transform:uppercase"></label>'+
  '<b class="insh">Gadi ka prakaar *</b>'+insOpt("ins_v",[["Two Wheeler","🏍️ Two Wheeler"],["Four Wheeler","🚗 Four Wheeler"],["Commercial","🚚 Commercial"]])+
  '<b class="insh">Beema ka prakaar *</b>'+insOpt("ins_t",[["Third Party","Third Party"],["First Party","First Party (Full)"]])+
  '<button class="full" onclick="udInsSend()">💬 WhatsApp par bhejein</button><button class="full ghost" style="margin-top:8px" onclick="insInfo()">← Back</button><div class="err" id="ins_err"></div>');
window.udInsSend=()=>{const no=v("ins_no").toUpperCase(),pick=n=>(document.querySelector('input[name='+n+']:checked')||{}).value,g=pick("ins_v"),t=pick("ins_t"),er=$("ins_err");
  if(no.replace(/[^A-Z0-9]/g,"").length<6)return er.textContent="Sahi Gadi Number likhein.";
  if(!g)return er.textContent="Gadi ka prakaar chunein.";
  if(!t)return er.textContent="Third Party ya First Party chunein.";
  er.textContent="";window.open("https://wa.me/918005007742?text="+encodeURIComponent("नमस्ते, मुझे बीमा (Insurance) के बारे में जानकारी चाहिए।\nGadi Number: "+no+"\nGadi: "+g+"\nBeema: "+t),"_blank","noopener")};
/* Carousel ke khali hisse me Scan & Print QR */
(()=>{const hero=document.querySelector("#landing .hero");if(!hero)return;
  const a=document.createElement("a");a.className="hqr";a.href="https://qrseprint.in/print/SHOP_1462918B";a.target="_blank";a.rel="noopener";
  a.innerHTML='<svg viewBox="0 0 35 35" shape-rendering="crispEdges" role="img" aria-label="QR code"><rect width="35" height="35" fill="#fff"/><path d="M3 3h1v1h-1zM4 3h1v1h-1zM5 3h1v1h-1zM6 3h1v1h-1zM7 3h1v1h-1zM8 3h1v1h-1zM9 3h1v1h-1zM14 3h1v1h-1zM15 3h1v1h-1zM16 3h1v1h-1zM17 3h1v1h-1zM22 3h1v1h-1zM23 3h1v1h-1zM25 3h1v1h-1zM26 3h1v1h-1zM27 3h1v1h-1zM28 3h1v1h-1zM29 3h1v1h-1zM30 3h1v1h-1zM31 3h1v1h-1zM3 4h1v1h-1zM9 4h1v1h-1zM13 4h1v1h-1zM18 4h1v1h-1zM20 4h1v1h-1zM21 4h1v1h-1zM25 4h1v1h-1zM31 4h1v1h-1zM3 5h1v1h-1zM5 5h1v1h-1zM6 5h1v1h-1zM7 5h1v1h-1zM9 5h1v1h-1zM11 5h1v1h-1zM12 5h1v1h-1zM13 5h1v1h-1zM17 5h1v1h-1zM21 5h1v1h-1zM25 5h1v1h-1zM27 5h1v1h-1zM28 5h1v1h-1zM29 5h1v1h-1zM31 5h1v1h-1zM3 6h1v1h-1zM5 6h1v1h-1zM6 6h1v1h-1zM7 6h1v1h-1zM9 6h1v1h-1zM11 6h1v1h-1zM15 6h1v1h-1zM16 6h1v1h-1zM18 6h1v1h-1zM19 6h1v1h-1zM20 6h1v1h-1zM23 6h1v1h-1zM25 6h1v1h-1zM27 6h1v1h-1zM28 6h1v1h-1zM29 6h1v1h-1zM31 6h1v1h-1zM3 7h1v1h-1zM5 7h1v1h-1zM6 7h1v1h-1zM7 7h1v1h-1zM9 7h1v1h-1zM11 7h1v1h-1zM14 7h1v1h-1zM15 7h1v1h-1zM17 7h1v1h-1zM20 7h1v1h-1zM21 7h1v1h-1zM22 7h1v1h-1zM23 7h1v1h-1zM25 7h1v1h-1zM27 7h1v1h-1zM28 7h1v1h-1zM29 7h1v1h-1zM31 7h1v1h-1zM3 8h1v1h-1zM9 8h1v1h-1zM11 8h1v1h-1zM13 8h1v1h-1zM14 8h1v1h-1zM18 8h1v1h-1zM21 8h1v1h-1zM23 8h1v1h-1zM25 8h1v1h-1zM31 8h1v1h-1zM3 9h1v1h-1zM4 9h1v1h-1zM5 9h1v1h-1zM6 9h1v1h-1zM7 9h1v1h-1zM8 9h1v1h-1zM9 9h1v1h-1zM11 9h1v1h-1zM13 9h1v1h-1zM15 9h1v1h-1zM17 9h1v1h-1zM19 9h1v1h-1zM21 9h1v1h-1zM23 9h1v1h-1zM25 9h1v1h-1zM26 9h1v1h-1zM27 9h1v1h-1zM28 9h1v1h-1zM29 9h1v1h-1zM30 9h1v1h-1zM31 9h1v1h-1zM11 10h1v1h-1zM12 10h1v1h-1zM13 10h1v1h-1zM17 10h1v1h-1zM19 10h1v1h-1zM22 10h1v1h-1zM23 10h1v1h-1zM3 11h1v1h-1zM5 11h1v1h-1zM6 11h1v1h-1zM7 11h1v1h-1zM8 11h1v1h-1zM9 11h1v1h-1zM14 11h1v1h-1zM15 11h1v1h-1zM16 11h1v1h-1zM18 11h1v1h-1zM19 11h1v1h-1zM20 11h1v1h-1zM22 11h1v1h-1zM25 11h1v1h-1zM26 11h1v1h-1zM27 11h1v1h-1zM28 11h1v1h-1zM29 11h1v1h-1zM5 12h1v1h-1zM6 12h1v1h-1zM12 12h1v1h-1zM14 12h1v1h-1zM15 12h1v1h-1zM16 12h1v1h-1zM17 12h1v1h-1zM20 12h1v1h-1zM21 12h1v1h-1zM22 12h1v1h-1zM25 12h1v1h-1zM26 12h1v1h-1zM27 12h1v1h-1zM31 12h1v1h-1zM5 13h1v1h-1zM6 13h1v1h-1zM8 13h1v1h-1zM9 13h1v1h-1zM10 13h1v1h-1zM14 13h1v1h-1zM15 13h1v1h-1zM18 13h1v1h-1zM20 13h1v1h-1zM24 13h1v1h-1zM26 13h1v1h-1zM27 13h1v1h-1zM4 14h1v1h-1zM5 14h1v1h-1zM6 14h1v1h-1zM7 14h1v1h-1zM8 14h1v1h-1zM12 14h1v1h-1zM18 14h1v1h-1zM19 14h1v1h-1zM21 14h1v1h-1zM22 14h1v1h-1zM23 14h1v1h-1zM24 14h1v1h-1zM26 14h1v1h-1zM27 14h1v1h-1zM28 14h1v1h-1zM30 14h1v1h-1zM3 15h1v1h-1zM4 15h1v1h-1zM9 15h1v1h-1zM10 15h1v1h-1zM12 15h1v1h-1zM14 15h1v1h-1zM17 15h1v1h-1zM18 15h1v1h-1zM19 15h1v1h-1zM20 15h1v1h-1zM22 15h1v1h-1zM28 15h1v1h-1zM29 15h1v1h-1zM3 16h1v1h-1zM4 16h1v1h-1zM5 16h1v1h-1zM7 16h1v1h-1zM10 16h1v1h-1zM11 16h1v1h-1zM13 16h1v1h-1zM22 16h1v1h-1zM23 16h1v1h-1zM25 16h1v1h-1zM26 16h1v1h-1zM27 16h1v1h-1zM31 16h1v1h-1zM4 17h1v1h-1zM7 17h1v1h-1zM9 17h1v1h-1zM10 17h1v1h-1zM12 17h1v1h-1zM14 17h1v1h-1zM15 17h1v1h-1zM16 17h1v1h-1zM18 17h1v1h-1zM19 17h1v1h-1zM23 17h1v1h-1zM24 17h1v1h-1zM26 17h1v1h-1zM28 17h1v1h-1zM29 17h1v1h-1zM3 18h1v1h-1zM4 18h1v1h-1zM5 18h1v1h-1zM8 18h1v1h-1zM11 18h1v1h-1zM12 18h1v1h-1zM14 18h1v1h-1zM18 18h1v1h-1zM21 18h1v1h-1zM24 18h1v1h-1zM25 18h1v1h-1zM27 18h1v1h-1zM30 18h1v1h-1zM3 19h1v1h-1zM4 19h1v1h-1zM6 19h1v1h-1zM7 19h1v1h-1zM9 19h1v1h-1zM12 19h1v1h-1zM13 19h1v1h-1zM15 19h1v1h-1zM18 19h1v1h-1zM19 19h1v1h-1zM20 19h1v1h-1zM21 19h1v1h-1zM22 19h1v1h-1zM26 19h1v1h-1zM28 19h1v1h-1zM29 19h1v1h-1zM3 20h1v1h-1zM5 20h1v1h-1zM7 20h1v1h-1zM10 20h1v1h-1zM11 20h1v1h-1zM13 20h1v1h-1zM15 20h1v1h-1zM16 20h1v1h-1zM20 20h1v1h-1zM21 20h1v1h-1zM22 20h1v1h-1zM23 20h1v1h-1zM24 20h1v1h-1zM25 20h1v1h-1zM26 20h1v1h-1zM27 20h1v1h-1zM29 20h1v1h-1zM31 20h1v1h-1zM3 21h1v1h-1zM8 21h1v1h-1zM9 21h1v1h-1zM10 21h1v1h-1zM14 21h1v1h-1zM15 21h1v1h-1zM16 21h1v1h-1zM17 21h1v1h-1zM18 21h1v1h-1zM19 21h1v1h-1zM20 21h1v1h-1zM24 21h1v1h-1zM25 21h1v1h-1zM29 21h1v1h-1zM3 22h1v1h-1zM7 22h1v1h-1zM8 22h1v1h-1zM10 22h1v1h-1zM12 22h1v1h-1zM13 22h1v1h-1zM14 22h1v1h-1zM16 22h1v1h-1zM19 22h1v1h-1zM22 22h1v1h-1zM23 22h1v1h-1zM27 22h1v1h-1zM30 22h1v1h-1zM3 23h1v1h-1zM5 23h1v1h-1zM6 23h1v1h-1zM7 23h1v1h-1zM9 23h1v1h-1zM10 23h1v1h-1zM11 23h1v1h-1zM13 23h1v1h-1zM17 23h1v1h-1zM19 23h1v1h-1zM22 23h1v1h-1zM23 23h1v1h-1zM24 23h1v1h-1zM25 23h1v1h-1zM26 23h1v1h-1zM27 23h1v1h-1zM29 23h1v1h-1zM30 23h1v1h-1zM31 23h1v1h-1zM11 24h1v1h-1zM14 24h1v1h-1zM18 24h1v1h-1zM19 24h1v1h-1zM23 24h1v1h-1zM27 24h1v1h-1zM28 24h1v1h-1zM29 24h1v1h-1zM30 24h1v1h-1zM31 24h1v1h-1zM3 25h1v1h-1zM4 25h1v1h-1zM5 25h1v1h-1zM6 25h1v1h-1zM7 25h1v1h-1zM8 25h1v1h-1zM9 25h1v1h-1zM14 25h1v1h-1zM15 25h1v1h-1zM18 25h1v1h-1zM20 25h1v1h-1zM21 25h1v1h-1zM22 25h1v1h-1zM23 25h1v1h-1zM25 25h1v1h-1zM27 25h1v1h-1zM28 25h1v1h-1zM29 25h1v1h-1zM3 26h1v1h-1zM9 26h1v1h-1zM11 26h1v1h-1zM12 26h1v1h-1zM13 26h1v1h-1zM17 26h1v1h-1zM18 26h1v1h-1zM23 26h1v1h-1zM27 26h1v1h-1zM30 26h1v1h-1zM3 27h1v1h-1zM5 27h1v1h-1zM6 27h1v1h-1zM7 27h1v1h-1zM9 27h1v1h-1zM11 27h1v1h-1zM12 27h1v1h-1zM13 27h1v1h-1zM15 27h1v1h-1zM18 27h1v1h-1zM19 27h1v1h-1zM23 27h1v1h-1zM24 27h1v1h-1zM25 27h1v1h-1zM26 27h1v1h-1zM27 27h1v1h-1zM29 27h1v1h-1zM30 27h1v1h-1zM31 27h1v1h-1zM3 28h1v1h-1zM5 28h1v1h-1zM6 28h1v1h-1zM7 28h1v1h-1zM9 28h1v1h-1zM11 28h1v1h-1zM12 28h1v1h-1zM14 28h1v1h-1zM16 28h1v1h-1zM17 28h1v1h-1zM18 28h1v1h-1zM19 28h1v1h-1zM20 28h1v1h-1zM21 28h1v1h-1zM26 28h1v1h-1zM28 28h1v1h-1zM29 28h1v1h-1zM30 28h1v1h-1zM31 28h1v1h-1zM3 29h1v1h-1zM5 29h1v1h-1zM6 29h1v1h-1zM7 29h1v1h-1zM9 29h1v1h-1zM11 29h1v1h-1zM12 29h1v1h-1zM16 29h1v1h-1zM18 29h1v1h-1zM19 29h1v1h-1zM21 29h1v1h-1zM22 29h1v1h-1zM24 29h1v1h-1zM25 29h1v1h-1zM26 29h1v1h-1zM27 29h1v1h-1zM28 29h1v1h-1zM29 29h1v1h-1zM30 29h1v1h-1zM3 30h1v1h-1zM9 30h1v1h-1zM13 30h1v1h-1zM14 30h1v1h-1zM17 30h1v1h-1zM19 30h1v1h-1zM21 30h1v1h-1zM22 30h1v1h-1zM23 30h1v1h-1zM25 30h1v1h-1zM26 30h1v1h-1zM27 30h1v1h-1zM28 30h1v1h-1zM30 30h1v1h-1zM3 31h1v1h-1zM4 31h1v1h-1zM5 31h1v1h-1zM6 31h1v1h-1zM7 31h1v1h-1zM8 31h1v1h-1zM9 31h1v1h-1zM11 31h1v1h-1zM13 31h1v1h-1zM15 31h1v1h-1zM16 31h1v1h-1zM17 31h1v1h-1zM22 31h1v1h-1zM24 31h1v1h-1zM25 31h1v1h-1zM27 31h1v1h-1zM28 31h1v1h-1zM29 31h1v1h-1z" fill="#000"/></svg><span><b>Scan &amp; Print</b><small>Scan, File Upload, Payment, Collect Printout</small></span>';
  /* bade screen par carousel ke andar, chhote screen par carousel ke theek neeche */
  const m=matchMedia("(min-width:900px)"),put=()=>m.matches?hero.appendChild(a):hero.after(a);put();m.addEventListener("change",put)})();
/* Printing & Photocopy: 1 line me 6 box aur header me QR */
const _pp=ppInfo;ppInfo=function(){_pp();const w=document.querySelector("#mdl .pb"),C=[...w.querySelectorAll(":scope>.pb-c")],qr=document.querySelector(".hqr svg");
  if(qr)w.querySelector(".pb-h").insertAdjacentHTML("beforeend",'<a class="olqr" href="https://qrseprint.in/print/SHOP_1462918B" target="_blank" rel="noopener">'+qr.outerHTML+'<b>Scan to Print</b></a>');
  if(C.length!=7)return;
  const [copy,photo,sheet,st,big,qual,oth]=C,boxes=e=>[...e.querySelectorAll(".pb-v")],g=document.createElement("div");g.className="pp6";
  g.append(copy,photo,...boxes(oth),...boxes(sheet),...boxes(st),big);
  copy.querySelector(".pb-b").insertAdjacentHTML("afterbegin",'<b class="pph">फोटोकॉपी</b>');
  photo.querySelector(".pb-b").insertAdjacentHTML("afterbegin",'<b class="pph">फोटो प्रिंट</b>');
  const note=document.createElement("div");note.className="pb-c";note.append(sheet.querySelector(".pb-b"));
  const end=document.createElement("div");end.className="pb-c";end.append(qual.querySelector(".pb-b"),oth.querySelector(".pb-b"));
  w.querySelectorAll(":scope>.pb-s,:scope>.pb-c").forEach(e=>e.remove());
  const h=document.createElement("div");h.className="pb-s";h.textContent="प्रिंटिंग और फोटोकॉपी के सभी विकल्प";
  w.querySelector(".wc-b").before(h,note,g,end)};
/* Posters & Banners: 1 line me 3 box */
const _pb=pbInfo;pbInfo=function(){_pb();const w=document.querySelector("#mdl .pb"),C=[...w.querySelectorAll(":scope>.pb-c")],H=[...w.querySelectorAll(":scope>.pb-s")];
  /* 4 prakaar, vinyl group, sahi chunav, 2 poster, tulna */
  if(C.length!=9||H.length!=5)return;
  const grid=()=>{const g=document.createElement("div");g.className="pb3";return g},main=grid(),tips=grid();
  main.append(...C.slice(0,4));
  [...C[4].querySelectorAll(".pb-v")].forEach((x,i)=>{x.classList.add("pb-c");const b=x.querySelector("b");b.insertAdjacentText("afterbegin",(5+i)+". ");main.append(x)});
  C[4].remove();
  [6,7].forEach((n,i)=>{const h=H[2+i];C[n].querySelector(".pb-b").insertAdjacentHTML("afterbegin",'<h4><div>'+h.innerHTML.replace(/^\d\.\s*/,"")+'</div></h4>');h.remove();main.append(C[n])});
  [...C[5].querySelectorAll(".pb-q")].forEach(x=>{const c=document.createElement("div");c.className="pb-c";c.append(x);tips.append(c)});
  C[5].remove();H[0].after(main);H[1].after(tips)};
/* Staff Work: Online Order Requests aur Orders alag option; Orders me Status & Invoice */
let STAB="";
const _ds=drawStaff;drawStaff=function(){_ds();const w=$("box").querySelector(".stw");if(!w)return;
  const tab=(k,icon,name,n)=>'<button class="'+(STAB==k?"on":"")+'" onclick="udStab(\''+k+'\')"><span>'+icon+'</span><b>'+name+'</b><small>'+n+'</small></button>';
  if(STAB!="cl")w.insertAdjacentHTML("beforebegin",'<div class="udtabs">'+tab("req","📥","Online Order Requests",SQ.filter(r=>r.status=="New").length+" new"+(RS.length?" · "+RS.length+" password reset":""))+
    tab("ord","📦","Orders",SORD===null?"—":SORD.filter(o=>o.status!="Delivered").length+" running")+'</div>');
  w.classList.add("udone");w.querySelector(".stl").hidden=STAB!="req";$("ordbox").hidden=STAB!="ord";const c=$("clbox");if(c)c.hidden=STAB!="cl"};
window.udStab=k=>{STAB=k;drawStaff();drawTopBits()};
const _ol=ordList;ordList=function(){_ol();document.querySelectorAll("#ordl .od").forEach(d=>{const no=d.querySelector(".odh b").textContent,a=document.createElement("div");a.className="oda";
  a.innerHTML='<button class="sm">🔄 Status</button><button class="sm navy">🧾 Invoice</button>';a.children[0].onclick=()=>udStatus(no);a.children[1].onclick=()=>staffOrder(no);d.append(a)})};
window.udStatus=no=>{const o=(SORD||[]).find(x=>String(x.no)==no);if(!o)return;
  openM('<b style="font-size:18px">Order status – '+esc(no)+'</b><p>'+esc(o.cust)+'</p><label>Status<select id="os">'+OSTS.map(x=>'<option'+(x==o.status?" selected":"")+'>'+x+'</option>').join("")+'</select></label><button class="full" id="os_b">Update status</button><div class="err" id="ose"></div>');
  $("os_b").onclick=async()=>{const b=$("os_b");b.disabled=true;try{await rpc("staff_order_status",{p_token:STK,p_no:no,p_status:v("os")});closeM();vStaff()}catch(_){b.disabled=false;$("ose").textContent="Could not update."}}};
/* Visiting Card popup: 1 line me 3 box */
const _vc=vcInfo;vcInfo=function(){_vc();const w=document.querySelector(".vc");w.classList.add("vc3");
  const g=w.querySelector(".vc-g");g.previousElementSibling.classList.add("vc-vh");
  const n=w.querySelectorAll(".vc-k").length;g.querySelectorAll(".vc-v>b").forEach((b,i)=>b.textContent=b.textContent.replace(/^\d+/,n+i+1))};
document.addEventListener("keydown",e=>{if(e.key=="Escape")document.body.classList.remove("udo")});
if(lg())render();
})();
