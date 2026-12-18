/* Super Net Cafe - Manage page assistant (chatbot).
   - Lives OUTSIDE #app, so it stays alive when the page re-renders (login, logout, tab change, auto-refresh).
   - Works before login (guest: login help + general info) and after login (role aware: staff / admin).
   - Answers from the data already loaded in the app (S = shop data, U = logged-in user). No extra server, no API key.
   - Admin-only information (expenses, profit, wages, PINs) is never shown to staff. PINs are never shown to anyone. */
(function(){
"use strict";
var H=function(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})};
var inr=function(n){return "\u20B9"+(Math.round((+n||0)*100)/100).toLocaleString("en-IN",{minimumFractionDigits:2,maximumFractionDigits:2})};
var today=function(){var d=new Date(),p=function(n){return String(n).padStart(2,"0")};return d.getFullYear()+"-"+p(d.getMonth()+1)+"-"+p(d.getDate())};

/* ---------- live access to app state (safe if app.js is not ready yet) ---------- */
function G(){var o={S:null,U:null,tok:null};try{o.S=S}catch(_){}try{o.U=U}catch(_){}try{o.tok=TOK}catch(_){}return o}
function ctx(){var g=G();if(g.S&&g.U&&g.tok)return{k:g.U.role=="admin"?"admin":"staff",S:g.S,U:g.U};return{k:"guest",S:null,U:null}}
function touchApp(){try{touch()}catch(_){}}   /* chatting counts as activity, so idle logout does not hit mid-chat */
function openTab(t){try{go(t)}catch(_){}hide()}

/* ---------- order helpers ---------- */
var STN=["Order Received","Design Pending","Design Approval Pending","Design Approved","Printing Pending","Printing in Process","Order Completed","Ready for Delivery","Delivered"];
function paid(o){return(o.pay||[]).reduce(function(a,p){return a+(+p.amt||0)},0)}
function bal(o){return Math.round(((+o.total||0)-paid(o))*100)/100}
function open_(o){return STN.indexOf(o.status)<8}
function items(o){return o.items&&o.items.length?o.items.map(function(i){return i.item+" \u00D7"+i.qty}).join(", "):(o.item||"")+" \u00D7"+(o.qty||1)}
function oline(o){return "<b>"+H(o.no)+"</b> \u00B7 "+H(o.cust)+" \u00B7 "+H(o.status)+(o.prio=="Urgent"?" \u26A1":"")+" \u00B7 Bal "+inr(bal(o))}
function olist(L,max){max=max||8;if(!L.length)return "Koi record nahi mila.";return L.slice(0,max).map(function(o){return "\u2022 <a href='#' data-o='"+H(o.id)+"'>"+oline(o)+"</a>"}).join("<br>")+(L.length>max?"<br><small>\u2026aur "+(L.length-max)+" aur. Poori list Orders page par dekhein.</small>":"")}
function card(o,c){
  var s="<b>"+H(o.no)+"</b> \u2014 "+H(o.status)+(o.prio=="Urgent"?" \u26A1 Urgent":"")+"<br>"+H(o.cust)+" \u00B7 "+H(o.mobile)+"<br>"+H(items(o))+"<br>Booked "+H(o.date)+" \u00B7 Deadline "+H(o.deadline||"-")+"<br>Total "+inr(o.total)+" \u00B7 Paid "+inr(paid(o))+" \u00B7 <b>Balance "+inr(bal(o))+"</b>";
  if(o.emp)s+="<br>Staff: "+H(o.emp);
  return s+"<br><a href='#' data-o='"+H(o.id)+"'>Order kholein \u2192</a>"}

/* ---------- answers ---------- */
var TABS={dash:"Dashboard",orders:"Orders",cust:"Customers",deliv:"Delivery",pay:"Payments",stock:"Stock",att:"Attendance",req:"Online Requests",dealers:"Shopkeepers",exp:"Expenses",rep:"Reports",staff:"Staff",backup:"Backup","new":"New Order"};
var ADMINONLY={dealers:1,exp:1,rep:1,staff:1,backup:1};
function openBtn(t,c){if(!c.U||(ADMINONLY[t]&&c.k!="admin"))return "";return " <a href='#' data-t='"+t+"'>"+H(TABS[t])+" kholein \u2192</a>"}

var HOW=[
 {k:/new order|naya order|order bana|order book|order add|order create/,a:function(c){return "<b>Naya order banane ke liye:</b><br>1. <i>New Order</i> kholein (dock/side-panel ya Dashboard ka \u2795 button).<br>2. Customer ka naam aur mobile bharein.<br>3. Items, quantity aur rate daalein.<br>4. Advance aur payment mode daalein (agar mila ho).<br>5. Save karein \u2014 order number (SNC-xxxx) ban jayega."+openBtn("new",c)}},
 {k:/payment|paisa|paise|baki|baaki|balance kaise|advance kaise|receipt/,a:function(c){return "<b>Payment lene ke liye:</b> Orders me order kholein \u2192 <i>Payment</i> section me amount aur mode (Cash / UPI / Bank Transfer / Card) daalein aur save karein. Balance apne aap ghat jayega."+openBtn("orders",c)}},
 {k:/status|stage|design approve|printing|deliver kaise|ready/,a:function(c){return "<b>Status badalne ke liye:</b> Orders me order kholein aur agla stage chunein. Stages: "+STN.map(H).join(" \u2192 ")+"."+openBtn("orders",c)}},
 {k:/stock kaise|stock add|purchase entry|stock out|maal/,a:function(c){return "<b>Stock:</b> Stock page par <i>Add Stock</i>, <i>Purchase Entry</i> aur <i>Stock Out</i> tabs hain. Minimum quantity se kam hone par item \u201CLow stock\u201D me aata hai."+openBtn("stock",c)}},
 {k:/attendance|hajri|present|absent|advance payment/,a:function(c){return "<b>Attendance:</b> Attendance page par aaj ka status (Present / Half day / Absent) chunein. "+(c.k=="admin"?"Admin har staff ke neeche <i>Advance payment</i> bhi dal sakta hai.":"Aap apna advance sirf dekh sakte hain.")+openBtn("att",c)}},
 {k:/online request|website order|customer request|request/,a:function(c){return "Website se aaye customer orders <i>Online Requests</i> me dikhte hain. Wahan se request ko order me badal sakte hain."+openBtn("req",c)}},
 {k:/backup|restore/,a:function(c){return c.k=="admin"?"<b>Backup:</b> Backup page se data download (.json) ya restore kar sakte hain. Backup file private rakhein, GitHub par upload na karein."+openBtn("backup",c):"Backup sirf Admin kar sakta hai."}},
 {k:/shopkeeper|dealer/,a:function(c){return c.k=="admin"?"<b>Shopkeeper login:</b> Shopkeepers page \u2192 naam bharein \u2192 <i>Create dealer login</i>. ID + password ek hi baar dikhta hai, copy kar lein. Bhool jaye to <i>New password</i> dabayein."+openBtn("dealers",c):"Shopkeeper (dealer) login Admin banata hai."}}
];

function guest(t){
  if(/pin|password|bhool|forgot|reset|login|log in|lock|wrong|galat|nahi khul|nahi chal/.test(t))
    return "<b>Login help:</b><br>\u2022 Apna naam list se chunein aur PIN daalein (email/password ki zaroorat nahi).<br>\u2022 PIN bhool gaye? Admin se Staff page par naya PIN set karwayein.<br>\u2022 Bahut galat PIN par 15 minute ke liye rok lagti hai \u2014 thodi der baad try karein.<br>\u2022 Naam list me na dikhe to internet check karein aur page refresh karein.<br>\u2022 10 minute koi kaam na karne par auto-logout hota hai.<br><br>Login ke baad main orders, balance, stock wagairah ke sawaal bhi bata sakta hu.";
  if(/kya kar|kaise kaam|what can|help|madad|features/.test(t)) return "Login se pehle main login aur dukaan ki jaankari bata sakta hu. Login ke baad: order status, pending/baki payment, low stock, aaj ka collection, attendance aur kaam kaise karna hai \u2014 sab pooch sakte hain.";
  return null}

function answer(raw){
  var c=ctx(),t=raw.toLowerCase().replace(/\s+/g," ").trim(),S_=c.S,m;
  if(!t)return "Kuch likhiye, main madad karunga.";
  if(/^(hi|hello|hey|namaste|namaskar|hii+|ram ram)\b/.test(t))return "Namaste"+(c.U?" "+H(c.U.name):"")+"! \uD83D\uDC4B Main aapka assistant hu. "+(c.k=="guest"?"Login help ya dukaan ki jaankari pooch sakte hain.":"Orders, balance, stock ya kaam karne ka tarika pooch sakte hain.");
  if(/thank|shukriya|dhanyavad|thanks/.test(t))return "Aapka swagat hai! Aur kuch chahiye to batayein. \uD83D\uDE4F";
  if(/\bcontact\b|\bphone\b|\baddress\b|\bpata\b|\bdukaan\b|\bshop\b|\btiming/.test(t)&&!/customer|order|shopkeeper|dealer/.test(t))return "<b>Super Net Cafe &amp; Printing Press</b><br>Sultanpur Road, Para Chauraha, Sultanpur UP<br>\u260E 800-500-7742";
  if(c.k=="guest"){var g=guest(t);return g||"Yeh jaankari login ke baad hi dikha sakta hu (data suraksha ke liye). Pehle login karein \u2014 phir order, balance ya stock ke baare me pooch sakte hain. Login help ke liye \u201CPIN bhool gaya\u201D likhein."}

  /* ---- logged in: sensitive items ---- */
  if(/\bpin\b|password/.test(t)&&/(dikha|batao|kya hai|show|what)/.test(t))return "Security ke liye PIN kisi ko nahi dikhaya jata. Admin Staff page se naya PIN set kar sakta hai.";
  if(/expense|kharcha|kharch|profit|munafa|loss|salary|wage|tankhwah|report/.test(t)){
    if(c.k!="admin")return "Yeh jaankari sirf Admin ke liye hai.";
    var mm=today().slice(0,7),ex=S_.exp||[],te=ex.filter(function(x){return x.date==today()}).reduce(function(a,x){return a+x.amt},0),me=ex.filter(function(x){return x.date.slice(0,7)==mm}).reduce(function(a,x){return a+x.amt},0);
    var sales=S_.orders.filter(function(o){return o.date.slice(0,7)==mm}).reduce(function(a,o){return a+o.total},0);
    return "<b>Is mahine ka saar:</b><br>Sales (booked): "+inr(sales)+"<br>Kharcha: "+inr(me)+"<br>Aaj ka kharcha: "+inr(te)+openBtn("exp",c)+openBtn("rep",c)}

  /* ---- order lookup by number ---- */
  if((m=t.match(/snc[-\s]?(\d{1,6})/))||(m=t.match(/order\s*(?:no|number|#)?\s*[:#-]?\s*(\d{1,6})\b/))){
    var no="SNC-"+String(m[1]).padStart(4,"0"),o=S_.orders.find(function(x){return x.no==no});
    return o?card(o,c):H(no)+" naam ka koi order nahi mila."}
  /* ---- by mobile ---- */
  if((m=t.match(/\b(\d{10})\b/))||(m=t.match(/\b(\d{4,9})\b/))&&/mobile|number|no\b|phone/.test(t)){
    var dg=m[1],L=S_.orders.filter(function(x){return String(x.mobile||"").replace(/\D/g,"").indexOf(dg)>-1});
    return L.length?"<b>"+L.length+" order mile:</b><br>"+olist(L):"Is mobile se koi order nahi mila."}

  /* ---- lists / counts ---- */
  if(/urgent|jaruri|zaruri/.test(t)){var U1=S_.orders.filter(function(o){return o.prio=="Urgent"&&open_(o)});return "<b>"+U1.length+" urgent order pending:</b><br>"+olist(U1)}
  if(/overdue|\blate\b|\bder\b|deadline.*(nikal|guzar|beet)|deadline paar/.test(t)){var OD=S_.orders.filter(function(o){return open_(o)&&o.deadline&&o.deadline<today()});return "<b>"+OD.length+" order ki deadline nikal chuki hai:</b><br>"+olist(OD)}
  if(/(aaj|today).*(deadline|delivery|dena)|(deadline|delivery).*(aaj|today)/.test(t)){var DT=S_.orders.filter(function(o){return open_(o)&&(o.deadline==today()||(o.delivery&&o.delivery.date==today()))});return "<b>Aaj "+DT.length+" delivery/deadline:</b><br>"+olist(DT)+openBtn("deliv",c)}
  if(/ready|delivery pending|deliver nahi|dena baki/.test(t)){var RD=S_.orders.filter(function(o){return o.status=="Ready for Delivery"});return "<b>"+RD.length+" order delivery ke liye ready:</b><br>"+olist(RD)+openBtn("deliv",c)}
  if(/baki|baaki|bakaya|due|unpaid|pending payment|balance|udhaar|udhar|paisa lena|paise lene/.test(t)){
    var D=S_.orders.filter(function(o){return bal(o)>0}).sort(function(a,b){return bal(b)-bal(a)}),tot=D.reduce(function(a,o){return a+bal(o)},0);
    return "<b>Kul baki: "+inr(tot)+"</b> ("+D.length+" orders)<br>"+olist(D,6)+openBtn("pay",c)}
  if(/pending|baki order|chal rahe|process|incomplete|open order|kitne order/.test(t)&&!/stock/.test(t)){
    var P=S_.orders.filter(open_),by={};P.forEach(function(o){by[o.status]=(by[o.status]||0)+1});
    return "<b>"+P.length+" order abhi pending hain.</b><br>"+Object.keys(by).map(function(k){return "\u2022 "+H(k)+": "+by[k]}).join("<br>")+"<br>"+olist(P.slice().sort(function(a,b){return(a.deadline||"9").localeCompare(b.deadline||"9")}),5)+openBtn("orders",c)}
  if(/aaj ke order|today.?s order|aaj.*order|order.*aaj/.test(t)){var TO=S_.orders.filter(function(o){return o.date==today()});return "<b>Aaj "+TO.length+" order book hue ("+inr(TO.reduce(function(a,o){return a+o.total},0))+"):</b><br>"+olist(TO)}
  if(/collection|received|mila|jama|aaj.*(paisa|paise|sale|kamai)|sale|kamai|income/.test(t)){
    var pays=[].concat.apply([],S_.orders.map(function(o){return o.pay||[]})),td=pays.filter(function(p){return p.date==today()}),mo=pays.filter(function(p){return p.date.slice(0,7)==today().slice(0,7)}),sm=function(a){return a.reduce(function(s,p){return s+p.amt},0)};
    var by2={};td.forEach(function(p){by2[p.mode]=(by2[p.mode]||0)+p.amt});
    return "<b>Aaj ka collection: "+inr(sm(td))+"</b>"+(td.length?"<br>"+Object.keys(by2).map(function(k){return "\u2022 "+H(k)+": "+inr(by2[k])}).join("<br>"):"")+"<br>Is mahine ka collection: "+inr(sm(mo))+openBtn("pay",c)}
  if(/low stock|stock kam|kam stock|khatam|short|stock.*(kam|low)|reorder/.test(t)){var LS=S_.stock.filter(function(s){return s.qty<=s.min});return LS.length?"<b>"+LS.length+" item ka stock kam hai:</b><br>"+LS.slice(0,10).map(function(s){return "\u2022 "+H(s.name)+": "+s.qty+" "+H(s.unit||"")+" (min "+s.min+")"}).join("<br>")+openBtn("stock",c):"Sab items ka stock theek hai. \uD83D\uDC4D"+openBtn("stock",c)}
  if(/stock|maal|item.*kitna|kitna.*(bacha|hai)/.test(t)&&!/kaise|add|entry/.test(t)){
    var w=t.replace(/stock|kitna|kitne|hai|bacha|bachi|ka|ki|ke|me|mein|batao|bata|do|item|\?/g," ").trim();
    var F=w?S_.stock.filter(function(s){return String(s.name).toLowerCase().indexOf(w.split(" ").filter(Boolean)[0])>-1}):[];
    return F.length?F.slice(0,8).map(function(s){return "\u2022 <b>"+H(s.name)+"</b>: "+s.qty+" "+H(s.unit||"")+(s.qty<=s.min?" \u26A0 low":"")}).join("<br>"):"Stock me "+S_.stock.length+" items hain, "+S_.stock.filter(function(s){return s.qty<=s.min}).length+" ka stock kam hai."+openBtn("stock",c)}
  if(/attendance|hajri|present|absent|kaun aaya/.test(t)&&/aaj|today|kaun|status|kitne|hai/.test(t)){
    var A=S_.att||[],vis=c.k=="admin"?S_.staff:S_.staff.filter(function(s){return s.id==c.U.id});
    return "<b>Aaj ki attendance:</b><br>"+vis.map(function(s){var a=A.find(function(x){return x.date==today()&&x.sid==s.id});return "\u2022 "+H(s.name)+": "+(a?H(a.status):"mark nahi hui")}).join("<br>")+openBtn("att",c)}
  if(/customer|grahak|client/.test(t)){
    var nm=t.replace(/customer|grahak|client|ka|ki|ke|order|batao|dikhao|search|find|\?/g," ").trim();
    if(nm.length>=3){var CL=S_.cust.filter(function(x){return String(x.name||"").toLowerCase().indexOf(nm)>-1}).slice(0,5),OL=S_.orders.filter(function(o){return String(o.cust).toLowerCase().indexOf(nm)>-1});
      if(OL.length)return "<b>\""+H(nm)+"\" ke "+OL.length+" order:</b><br>"+olist(OL.slice().reverse());
      if(CL.length)return CL.map(function(x){return "\u2022 "+H(x.name)+" \u00B7 "+H(x.mobile||"")}).join("<br>")}
    return "Kul "+S_.cust.length+" customers hain."+openBtn("cust",c)}
  if(/summary|saar|dashboard|status report|aaj ka haal|overview/.test(t)){
    var P2=S_.orders.filter(open_),DU=S_.orders.filter(function(o){return bal(o)>0}).reduce(function(a,o){return a+bal(o)},0);
    return "<b>Aaj ka saar</b><br>\u2022 Pending orders: "+P2.length+"<br>\u2022 Urgent: "+P2.filter(function(o){return o.prio=="Urgent"}).length+"<br>\u2022 Kul baki: "+inr(DU)+"<br>\u2022 Low stock: "+S_.stock.filter(function(s){return s.qty<=s.min}).length+openBtn("dash",c)}
  /* ---- how-to ---- */
  for(var i=0;i<HOW.length;i++)if(HOW[i].k.test(t))return HOW[i].a(c);
  /* ---- last chance: name search in orders ---- */
  if(t.length>=3){var NL=S_.orders.filter(function(o){return String(o.cust).toLowerCase().indexOf(t)>-1});if(NL.length)return "<b>\""+H(raw)+"\" ke "+NL.length+" order:</b><br>"+olist(NL.slice().reverse())}
  return "Mujhe yeh poori tarah samajh nahi aaya. Aap yeh pooch sakte hain:<br>\u2022 \u201CSNC-0012 ka status\u201D<br>\u2022 \u201Cpending orders\u201D, \u201Curgent orders\u201D<br>\u2022 \u201Ckitna baki hai\u201D<br>\u2022 \u201Caaj ka collection\u201D<br>\u2022 \u201Clow stock\u201D<br>\u2022 \u201Cnaya order kaise banayein\u201D"}

/* ---------- UI ---------- */
var CSS="#sncbot{position:fixed;right:14px;bottom:calc(16px + env(safe-area-inset-bottom,0px));z-index:35;font:14px/1.45 system-ui,-apple-system,'Segoe UI',Roboto,sans-serif}"+
"#sncbot *{box-sizing:border-box}"+
"#sncbot .fab{width:54px;height:54px;border-radius:50%;border:0;margin:0;padding:0;background:linear-gradient(135deg,#f97316,#ea580c);color:#fff;font-size:26px;cursor:pointer;box-shadow:0 6px 18px rgba(11,42,91,.35);display:flex;align-items:center;justify-content:center}"+
"#sncbot .fab:hover{transform:scale(1.06)}#sncbot .dot{position:absolute;top:2px;right:2px;width:12px;height:12px;border-radius:50%;background:#22c55e;border:2px solid #fff;display:none}"+
"#sncbot .win{display:none;position:absolute;right:0;bottom:66px;width:min(380px,calc(100vw - 28px));height:min(540px,calc(100vh - 120px));background:var(--card,#fff);color:var(--tx,#1b2433);border:1px solid var(--bd,#e1e5ec);border-radius:16px;box-shadow:0 14px 40px rgba(5,12,30,.35);overflow:hidden;flex-direction:column}"+
"#sncbot.open .win{display:flex}#sncbot.open .dot{display:none}"+
"#sncbot .hd{background:var(--navy,#0b2a5b);color:#fff;padding:11px 14px;display:flex;align-items:center;gap:8px}#sncbot .hd b{flex:1;font-size:15px}#sncbot .hd small{display:block;font-weight:400;opacity:.8;font-size:11px}"+
"#sncbot .hd button{background:transparent;border:0;color:#fff;font-size:18px;margin:0;padding:2px 6px;cursor:pointer}"+
"#sncbot .ms{flex:1;overflow:auto;padding:12px;display:flex;flex-direction:column;gap:8px;background:var(--bg,#f3f5f9)}"+
"#sncbot .m{max-width:88%;padding:8px 11px;border-radius:14px;overflow-wrap:anywhere;font-size:13.5px}"+
"#sncbot .m.b{align-self:flex-start;background:var(--card,#fff);border:1px solid var(--bd,#e1e5ec);border-bottom-left-radius:4px}"+
"#sncbot .m.u{align-self:flex-end;background:var(--or,#f97316);color:#fff;border-bottom-right-radius:4px}"+
"#sncbot .m a{color:var(--or,#f97316);font-weight:700;text-decoration:none}#sncbot .m small{opacity:.75}"+
"#sncbot .ch{display:flex;gap:6px;flex-wrap:wrap;padding:8px 10px 0;background:var(--card,#fff)}"+
"#sncbot .ch button{background:transparent;color:var(--or,#f97316);border:1px solid var(--or,#f97316);border-radius:99px;padding:4px 10px;font-size:12px;margin:0;cursor:pointer}"+
"#sncbot form{display:flex;gap:6px;padding:10px;background:var(--card,#fff)}#sncbot input{flex:1;min-width:0;padding:9px 12px;border:1px solid var(--bd,#e1e5ec);border-radius:99px;background:var(--bg,#f3f5f9);color:var(--tx,#1b2433);font:inherit}"+
"#sncbot form button{background:var(--or,#f97316);color:#fff;border:0;border-radius:99px;padding:0 16px;margin:0;font-weight:700;cursor:pointer}"+
"@media(max-width:700px){#sncbot{bottom:calc(84px + env(safe-area-inset-bottom,0px))}#sncbot .win{height:min(520px,calc(100vh - 190px))}}";

var root,ms,inp,chips,hdsub,state="",KEY="snc_botlog",LOG=[];
var CHIPS={guest:["PIN bhool gaya","Login kaise karein","Dukaan ka address"],staff:["Pending orders","Kitna baki hai","Aaj ka collection","Low stock","Naya order kaise banayein"],admin:["Aaj ka saar","Pending orders","Kitna baki hai","Aaj ka collection","Low stock","Is mahine ka kharcha"]};

function save(){try{sessionStorage.setItem(KEY,JSON.stringify({s:state,l:LOG.slice(-40)}))}catch(_){}}
function load(){try{var j=JSON.parse(sessionStorage.getItem(KEY)||"null");if(j&&j.l){LOG=j.l;state=j.s||""}}catch(_){}}
function add(who,html,noSave){LOG.push({w:who,h:html});drawOne(who,html);if(!noSave)save()}
function drawOne(who,html){var d=document.createElement("div");d.className="m "+(who=="u"?"u":"b");d.innerHTML=html;ms.appendChild(d);ms.scrollTop=ms.scrollHeight}
function redraw(){ms.innerHTML="";LOG.forEach(function(x){drawOne(x.w,x.h)})}
function who(){var c=ctx();return c.k=="guest"?"guest":c.k+":"+c.U.id}
function setChips(){var c=ctx();chips.innerHTML=CHIPS[c.k].map(function(x){return "<button type='button'>"+H(x)+"</button>"}).join("");hdsub.textContent=c.k=="guest"?"Login se pehle \u00B7 madad ke liye":(c.k=="admin"?"Admin":"Staff")+" \u00B7 "+c.U.name}
function intro(){var c=ctx();return c.k=="guest"?"Namaste! \uD83D\uDC4B Main Super Net Cafe ka assistant hu. Login me madad ya dukaan ki jaankari de sakta hu. Login ke baad orders, baki payment, stock wagairah bhi bata dunga.":"Namaste "+H(c.U.name)+"! \uD83D\uDC4B Login ho gaya. Orders, baki payment, stock, attendance ya kaam karne ka tarika pooch sakte hain."}

/* When the user logs in/out (or changes), start a clean conversation so shop data never leaks to the next person. */
function sync(){
  var w=who();
  if(w!==state){state=w;LOG=[];ms.innerHTML="";add("b",intro());setChips()}
}
function ask(q){
  q=String(q||"").trim();if(!q)return;touchApp();add("u",H(q));
  var out;try{out=answer(q)}catch(x){out="Maaf kijiye, kuch gadbad ho gayi. Dobara try karein."}
  setTimeout(function(){add("b",out)},180)}
function show(){root.classList.add("open");sync();setTimeout(function(){inp&&inp.focus()},50)}
function hide(){root&&root.classList.remove("open")}

function build(){
  var st=document.createElement("style");st.textContent=CSS;document.head.appendChild(st);
  root=document.createElement("div");root.id="sncbot";
  root.innerHTML="<div class='win' role='dialog' aria-label='Assistant'><div class='hd'><span style='font-size:22px'>\uD83E\uDD16</span><b>SNC Assistant<small></small></b><button type='button' data-x='clr' title='Nayi chat'>\u21BB</button><button type='button' data-x='cls' title='Band karein'>\u2715</button></div><div class='ms' aria-live='polite'></div><div class='ch'></div><form autocomplete='off'><input placeholder='Yahan poochhein\u2026' maxlength='200'><button>Bhejein</button></form></div><button class='fab' type='button' aria-label='Chatbot kholein'>\uD83D\uDCAC<span class='dot'></span></button>";
  document.body.appendChild(root);
  ms=root.querySelector(".ms");inp=root.querySelector("input");chips=root.querySelector(".ch");hdsub=root.querySelector(".hd small");
  root.querySelector(".fab").onclick=function(){root.classList.contains("open")?hide():show()};
  root.querySelector("[data-x=cls]").onclick=hide;
  root.querySelector("[data-x=clr]").onclick=function(){state="";sync()};
  root.querySelector("form").onsubmit=function(ev){ev.preventDefault();var v=inp.value;inp.value="";ask(v)};
  chips.onclick=function(ev){var b=ev.target.closest("button");if(b)ask(b.textContent)};
  ms.onclick=function(ev){var a=ev.target.closest("a");if(!a)return;ev.preventDefault();
    if(a.dataset.t)return openTab(a.dataset.t);
    if(a.dataset.o){try{openOrder(a.dataset.o);hide()}catch(_){}}};
  document.addEventListener("keydown",function(ev){if(ev.key=="Escape")hide()});
  load();if(LOG.length&&state===who()){redraw();setChips()}else{state="";sync()}
  /* page re-renders (login, logout, auto-logout, session end) do not touch this widget; just watch who is logged in */
  setInterval(function(){if(who()!==state)sync()},700);
}
if(document.readyState=="loading")document.addEventListener("DOMContentLoaded",build);else build();
})();
