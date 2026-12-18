/* Super Assistant - Super Net Cafe chatbot. One file, two pages:
   - manage.html : staff/admin assistant (shop data, how-to).
   - index.html  : customer site assistant (services, product rates, order help, login help) - guest, customer, shopkeeper and staff.
   Mode is detected automatically (index page has #landing).
   - Lives OUTSIDE #app, so it stays alive when the page re-renders (login, logout, tab change, auto-refresh).
   - Works before login (guest: login help + general info) and after login (role aware: staff / admin).
   - Answers from the data already loaded in the app (S = shop data, U = logged-in user). No extra server, no API key.
   - Admin-only information (expenses, profit, wages, PINs) is never shown to staff. PINs are never shown to anyone. */
(function(){
"use strict";
var H=function(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})};
var SITE=!!document.getElementById("landing");
var inr=function(n){return "\u20B9"+(Math.round((+n||0)*100)/100).toLocaleString("en-IN",{minimumFractionDigits:2,maximumFractionDigits:2})};
var today=function(){var d=new Date(),p=function(n){return String(n).padStart(2,"0")};return d.getFullYear()+"-"+p(d.getMonth()+1)+"-"+p(d.getDate())};

/* ---------- live access to app state (safe if app.js is not ready yet) ---------- */
function G(){var o={S:null,U:null,tok:null};try{o.S=S}catch(_){}try{o.U=U}catch(_){}try{o.tok=TOK}catch(_){}return o}
function ctx(){if(SITE)return sctx();var g=G();if(g.S&&g.U&&g.tok)return{k:g.U.role=="admin"?"admin":"staff",S:g.S,U:g.U};return{k:"guest",S:null,U:null}}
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


/* ---------- index page (customer site) ---------- */
function sg(n){try{return eval(n)}catch(_){return null}}   /* read page globals (CU, DL, ST, CAT, Q, UPI) safely */
function sctx(){var cu=sg("CU"),dl=sg("DL"),st=sg("ST");
  if(cu)return{k:"customer",U:{name:cu.name,id:"c"+cu.mobile}};
  if(dl)return{k:"dealer",U:{name:dl.name,id:"d"+dl.login}};
  if(st)return{k:"staff",U:{name:st.name||"Staff",id:"s"+(st.name||"")}};
  return{k:"guest",U:null}}
var SHOP={ph:"800-500-7742",wa:"8005007742",em:"supernetcafe2018@gmail.com",ad:"Super Net Cafe, Sultanpur Road, Para Chauraha, Sultanpur U.P."};
var SVC=[["\uD83D\uDC8C","Wedding Cards"],["\uD83E\uDEAA","Visiting Cards"],["\uD83D\uDCE3","Posters & Banners"],["\uD83D\uDDA8\uFE0F","Printing & Photocopy"],["\uD83C\uDD94","ID Cards & Certificates"],["\uD83C\uDF10","Online Services"],["\uD83D\uDEE1\uFE0F","Insurance"],["\uD83D\uDCBB","Software & Download Files"]];
function act(a,l){return " <a href='#' data-a='"+a+"'>"+H(l)+" \u2192</a>"}
function cat(){var c=sg("CAT");return Array.isArray(c)?c:[]}
function findProd(t){var stop=/^(ka|ki|ke|rate|price|kitna|kitne|kitni|hai|ho|kya|me|mein|batao|bata|do|chahiye|cost|of|the|for|per|how|much|is|what|ek|aur|ya|se|ko|mujhe|hamein|please|plz|product|products|item|items)$/;
  var w=t.replace(/[^a-z0-9\u0900-\u097F ]/g," ").split(" ").filter(function(x){return x.length>=3&&!stop.test(x)});if(!w.length)return[];
  var sc=cat().map(function(x){var n=(String(x.name)+" "+(x.category||"")).toLowerCase();return{x:x,n:w.filter(function(k){return n.indexOf(k)>-1}).length}}).filter(function(r){return r.n>0}),mx=Math.max.apply(null,sc.map(function(r){return r.n}).concat(0));return sc.filter(function(r){return r.n==mx}).map(function(r){return r.x})}
function prow(x){var dl=ctx().k=="dealer"&&x.dl;return "\u2022 <b>"+H(x.name)+"</b>: "+inr(x.rate)+(x.unit?" / "+H(x.unit):"")+(dl&&x.mrp?" <small>(shopkeeper rate, retail "+inr(x.mrp)+")</small>":"")}
function cartTxt(){var Q=sg("Q")||{},L=cat().filter(function(x){return Q[x.id]>0});if(!L.length)return "Aapka cart abhi khali hai."+act("shop","Products dekhein");
  var tot=L.reduce(function(a,x){return a+x.rate*Q[x.id]},0);return "<b>Cart me "+L.length+" item:</b><br>"+L.map(function(x){return "\u2022 "+H(x.name)+" \u00D7 "+Q[x.id]+" = "+inr(x.rate*Q[x.id])}).join("<br>")+"<br><b>Total: "+inr(tot)+"</b>"+act("cart","Cart kholein")}

function siteAnswer(raw){
  var c=sctx(),t=raw.toLowerCase().replace(/\s+/g," ").trim(),m;
  if(!t)return "Kuch likhiye, main madad karunga.";
  if(/\bfaq/.test(t)||/^(sawal|questions?)\b/.test(t)){if(faqs().length)return faqList()}
  var fq=faqFind(t);if(fq)return faqHtml(fq);
  if(/^(hi|hello|hey|namaste|namaskar|hii+|ram ram|good (morning|afternoon|evening))\b/.test(t))return "Namaste"+(c.U?" "+H(c.U.name):"")+"! \uD83D\uDC4B Main Super Assistant hu. Services, product rate, order karna, order track karna ya login \u2014 kuch bhi pooch sakte hain.";
  if(/thank|shukriya|dhanyavad|thanks|dhanyawad/.test(t))return "Aapka swagat hai! Aur kuch chahiye to batayein. \uD83D\uDE4F";
  if(/\b(contact|phone|call|whatsapp|email|mail|address|pata|location|kahan|where|dukaan|shop)\b/.test(t)&&!/shopkeeper|dealer/.test(t))
    return "<b>Super Net Cafe &amp; Printing Press</b><br>\uD83D\uDCCD "+H(SHOP.ad)+"<br>\uD83D\uDCDE <a href='tel:"+SHOP.ph.replace(/-/g,"")+"'>"+SHOP.ph+"</a><br>WhatsApp: "+SHOP.wa+"<br>Email: "+SHOP.em+act("contact","Contact section dekhein");
  if(/\b(time|timing|open|close|band|khula|khulta|kab tak)\b/.test(t))return "Dukaan ke samay ke liye kripya call karein: <a href='tel:"+SHOP.ph.replace(/-/g,"")+"'>"+SHOP.ph+"</a>.";
  if(/service|kya kya|what do you|sewa|kaam karte|kya milta|facility/.test(t))return "<b>Hamari services:</b><br>"+SVC.map(function(x){return x[0]+" "+H(x[1])}).join("<br>")+act("services","Our Services dekhein");
  if(/\b(login|log in|sign in|signin|signup|sign up|register|account|khata|password|pass word|bhool|forgot|reset)\b/.test(t)){
    if(c.U)return "Aap <b>"+H(c.U.name)+"</b> ke naam se login hain. Password badalna ho to Profile me jayein."+act("profile","Profile kholein");
    if(/bhool|forgot|reset/.test(t))return "<b>Password bhool gaye?</b> Login window me \u201CForgot password\u201D chunein aur reset request bhejein \u2014 dukaan aapki madad karegi. Jaldi ke liye call bhi kar sakte hain: "+SHOP.ph+"."+act("login","Login kholein");
    if(/signup|sign up|register|naya|new|account|khata/.test(t))return "<b>Naya account:</b> Signup me naam, mobile number aur password daalein. Account free hai, aur login ke baad order request, My requests aur history milte hain."+act("signup","Signup kholein");
    return "<b>Login:</b> Mobile number (customer), Shopkeeper ID ya Staff name aur password/PIN daalein. Naya hain to pehle Signup karein."+act("login","Login kholein")+act("signup","Signup")}
  if(/shopkeeper|dealer|wholesale/.test(t))return c.k=="dealer"?"Aap Shopkeeper login me hain, isliye products par <b>Shopkeeper rate</b> lagta hai aur order requests me bhi wahi rate lagta hai.":"Shopkeepers ko alag <b>Shopkeeper rate</b> milta hai. Shopkeeper ID dukaan banati hai \u2014 ID ke liye "+SHOP.ph+" par sampark karein. ID milne par Login \u2192 Shopkeeper login se aayein.";
  if(/track|status|kahan tak|order.*(hua|ho gaya|ready|taiyar)|ready hua|kab milega/.test(t)||/snc[-\s]?\d+/.test(t))
    return "<b>Order track karne ke liye:</b> Track order page par apna order/request number (jaise SNC-0012) aur mobile ke <b>aakhri 4 digit</b> daalein."+(c.U?" Login hain to <i>My requests</i> me bhi sab requests dikhengi.":"")+act("track","Track order")+(c.U&&c.k!="staff"?act("mine","My requests"):"");
  if(/my request|meri request|meri order|mere order|history/.test(t))return c.U&&c.k!="staff"?"Aapki saari requests <i>My requests</i> me hain."+act("mine","My requests kholein"):"My requests dekhne ke liye pehle login karein."+act("login","Login kholein");
  if(/\bcart\b|tokri|basket/.test(t)&&!/kaise|how/.test(t))return cartTxt();
  if(/order (kaise|karna|dena|book|place)|kaise.*order|how.*order|book|request (kaise|bhej)|order dena|buy|kharid/.test(t))
    return "<b>Order kaise karein:</b><br>1. <i>Products</i> me item chunein aur Add dabayein.<br>2. <i>Cart</i> kholein aur naam, mobile, details bharein.<br>3. Design/file ho to upload karein.<br>4. Request bhejein \u2014 dukaan aapse confirm karegi.<br>5. Status <i>Track order</i> se dekhein."+act("shop","Products dekhein")+act("cart","Cart");
  if(/upload|file|design|photo|pdf|cdr|psd|attach/.test(t)){var fx=sg("FEXT"),fm=sg("FMAX");return "Order ke saath design/file upload kar sakte hain"+(Array.isArray(fx)?" (<small>"+fx.join(", ")+"</small>)":"")+(fm?", har file "+Math.round(fm/1048576)+" MB tak":"")+". Design nahi hai to dukaan banane me madad karegi."}
  if(/pay|payment|upi|paytm|gpay|phonepe|qr|cash|paisa|advance|bhugtan/.test(t)){var u=sg("UPI");return "Payment <b>Cash ya UPI</b> se kar sakte hain."+(u&&u.id?" UPI ID: <b>"+H(u.id)+"</b>"+(u.name?" ("+H(u.name)+")":"")+".":" Order form me UPI QR bhi milta hai.")+" Advance payment order ke samay ya baad me de sakte hain."}
  if(/product|catalog|list|saman|kya kya hai|sab items|items/.test(t)&&!/rate|price|kitna/.test(t)){var C=cat();if(!C.length)return "Products abhi load ho rahe hain ya available nahi hain."+act("shop","Products kholein");var cs={};C.forEach(function(x){var k=(x.category||"").trim()||"Other";cs[k]=(cs[k]||0)+1});return "<b>"+C.length+" products</b> available hain:<br>"+Object.keys(cs).map(function(k){return "\u2022 "+H(k)+" ("+cs[k]+")"}).join("<br>")+act("shop","Products dekhein")}
  var P=findProd(t);
  if(P.length)return "<b>"+P.length+" product mila:</b><br>"+P.slice(0,6).map(prow).join("<br>")+(P.length>6?"<br><small>\u2026aur bhi hain, Products page dekhein.</small>":"")+act("shop","Products kholein");
  if(/rate|price|kitna|kitne|cost|daam|kimat|charges?/.test(t)){var C2=cat();return C2.length?"Kis cheez ka rate chahiye? Product ka naam likhein (jaise \u201Cwedding card rate\u201D), ya sabhi rate Products page par dekhein."+act("shop","Products kholein"):"Rate ke liye Products page dekhein ya call karein: "+SHOP.ph+"."+act("shop","Products kholein")}
  if(/logout|log out|auto|idle/.test(t))return "Suraksha ke liye "+Math.round(((window.SNC_CONFIG||{}).idleMinutes||10))+" minute koi kaam na karne par aap apne aap logout ho jate hain.";
  if(c.k=="staff"&&/manage|staff|attendance|new order|dashboard/.test(t))return "Staff kaam ke liye Manage app kholein."+act("manage","Manage kholein")+act("staff","Staff work");
  return "Mujhe yeh poori tarah samajh nahi aaya. Aap yeh pooch sakte hain:<br>\u2022 \u201CAapki services kya hain?\u201D<br>\u2022 \u201Cwedding card ka rate\u201D<br>\u2022 \u201COrder kaise karein?\u201D<br>\u2022 \u201COrder track kaise karein?\u201D<br>\u2022 \u201CLogin / password bhool gaya\u201D<br>\u2022 \u201CAddress aur phone number\u201D"}

function siteAct(a){var f={shop:"showShop()",cart:"gotoCart()",mine:"myReq()",profile:"profile()",login:"auth('login')",signup:"auth('signup')",services:"showHome('services')",contact:"showHome('contact')",staff:"go('staff')"};
  if(a=="track"){location.href="track.html";return}if(a=="manage"){location.href="manage.html";return}
  if(f[a]){try{eval(f[a])}catch(_){}hide()}}


/* ---------- robot icon (own SVG artwork, gradient glossy style) ---------- */
var DEFS="<svg width='0' height='0' style='position:absolute' aria-hidden='true'><defs>"+
"<linearGradient id='sbW' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#ffffff'/><stop offset='1' stop-color='#c9d2e3'/></linearGradient>"+
"<linearGradient id='sbA' x1='0' y1='0' x2='1' y2='0'><stop offset='0' stop-color='#aeb8cc'/><stop offset='1' stop-color='#e6ebf5'/></linearGradient>"+
"<linearGradient id='sbV' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#1f3b57'/><stop offset='1' stop-color='#0a1624'/></linearGradient>"+
"<radialGradient id='sbE' cx='.5' cy='.5' r='.5'><stop offset='0' stop-color='#b8fbff'/><stop offset='1' stop-color='#22d3ee'/></radialGradient>"+
"<symbol id='sbR' viewBox='0 0 100 100'>"+
"<ellipse cx='50' cy='94' rx='17' ry='3' fill='#000' opacity='.18'/>"+
"<rect x='14' y='52' width='13' height='28' rx='6.5' fill='url(#sbA)' transform='rotate(14 20 54)'/>"+
"<rect x='73' y='52' width='13' height='28' rx='6.5' fill='url(#sbA)' transform='rotate(-14 80 54)'/>"+
"<path d='M30 62c0-9 9-14 20-14s20 5 20 14c0 14-8 28-20 28S30 76 30 62z' fill='url(#sbW)'/>"+
"<path d='M33 72c6 3 10 3 17 3s11 0 17-3' fill='none' stroke='#b4bdd0' stroke-width='1.4' stroke-linecap='round'/>"+
"<path d='M36 58c1-4 4-6 7-7' fill='none' stroke='#fff' stroke-width='2.4' stroke-linecap='round' opacity='.9'/>"+
"<rect x='42' y='44' width='16' height='8' rx='4' fill='#aeb8cc'/>"+
"<rect x='39' y='9' width='22' height='7' rx='3.5' fill='url(#sbA)'/>"+
"<circle cx='19' cy='32' r='6' fill='url(#sbA)'/><circle cx='81' cy='32' r='6' fill='url(#sbA)'/>"+
"<rect x='20' y='13' width='60' height='40' rx='18' fill='url(#sbW)'/>"+
"<rect x='25' y='19' width='50' height='28' rx='12' fill='url(#sbV)'/>"+
"<g class='sb-eyes'><path d='M33 37a6 6 0 0 1 12 0z' fill='url(#sbE)'/><path d='M55 37a6 6 0 0 1 12 0z' fill='url(#sbE)'/></g>"+
"<path d='M46 41.5q4 4.5 8 0z' fill='url(#sbE)'/>"+
"<path d='M28 21c6-3 14-3 18-3' fill='none' stroke='#fff' stroke-width='2' stroke-linecap='round' opacity='.35'/>"+
"</symbol></defs></svg>";
function robot(cls){return "<svg class='"+(cls||"")+"' viewBox='0 0 100 100' aria-hidden='true'><use href='#sbR'/></svg>"}

/* ---------- FAQ (edit in config.js -> SNC_CONFIG.faq) ---------- */
function faqs(){var f=(window.SNC_CONFIG||{}).faq,pg=SITE?"index":"manage";if(!Array.isArray(f))return[];
  return f.filter(function(x){return x&&x.q&&x.a&&(!x.page||x.page=="both"||x.page==pg)})}
function toks(t){return String(t).toLowerCase().replace(/[^a-z0-9\u0900-\u097F ]/g," ").split(" ").filter(function(w){return w.length>=3&&!/^(the|and|for|kya|hai|kaise|karein|kare|karna|ka|ki|ke|me|mein|how|what|can|you|aap|hum|mera|meri|mere|batao|bataye|chahiye)$/.test(w)})}
function faqFind(t){var F=faqs(),best=null,bs=0;
  F.forEach(function(x){var sc=0;
    String(x.k||"").toLowerCase().split(",").forEach(function(k){k=k.trim();if(k.length>=2&&t.indexOf(k)>-1)sc=Math.max(sc,2+k.length/20)});
    var a=toks(t),b=toks(x.q),ov=a.filter(function(w){return b.indexOf(w)>-1}).length;
    if(b.length&&(ov>=2||(ov==1&&b.length==1)||(ov&&ov/b.length>=.6)))sc=Math.max(sc,1+ov/b.length);
    if(t==String(x.q).toLowerCase().trim())sc=9;
    if(sc>bs){bs=sc;best=x}});
  return best}
function faqHtml(x){return H(x.a).replace(/\n/g,"<br>").replace(/(https?:\/\/[^\s<]+)/g,"<a href='$1' target='_blank' rel='noopener'>$1</a>")}
function faqList(){var F=faqs();return "<b>Aksar pooche jane wale sawal:</b><br>"+F.map(function(x,i){return "\u2022 <a href='#' data-f='"+i+"'>"+H(x.q)+"</a>"}).join("<br>")}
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
  if(SITE)return siteAnswer(raw);
  var c=ctx(),t=raw.toLowerCase().replace(/\s+/g," ").trim(),S_=c.S,m;
  if(!t)return "Kuch likhiye, main madad karunga.";
  if(/\bfaq/.test(t)||/^(sawal|questions?)\b/.test(t)){if(faqs().length)return faqList()}
  var fq=faqFind(t);if(fq)return faqHtml(fq);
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
"#sncbot .fab{position:relative;width:64px;height:64px;border-radius:50%;border:0;margin:0;padding:0;cursor:pointer;background:radial-gradient(circle at 30% 25%,#3b82f6,#1e4fa3 55%,#0b2a5b);box-shadow:0 8px 22px rgba(11,42,91,.45),inset 0 1px 2px rgba(255,255,255,.35);display:flex;align-items:center;justify-content:center;transition:transform .2s}"+
"#sncbot .fab::before{content:'';position:absolute;inset:-4px;border-radius:50%;border:2px solid rgba(34,211,238,.55);animation:sbp 2.4s ease-out infinite}"+
"#sncbot .fab svg{width:50px;height:50px;animation:sbf 3s ease-in-out infinite;filter:drop-shadow(0 3px 3px rgba(0,0,0,.3))}#sncbot .fab:hover{transform:scale(1.08)}"+
"#sncbot.open .fab::before{animation:none;opacity:0}"+
"@keyframes sbf{0%,100%{transform:translateY(1px)}50%{transform:translateY(-3px)}}@keyframes sbp{0%{transform:scale(.92);opacity:.9}100%{transform:scale(1.35);opacity:0}}"+
"@keyframes sbb{0%,92%,100%{transform:scaleY(1)}95%{transform:scaleY(.1)}}#sncbot .sb-eyes{transform-box:fill-box;transform-origin:center;animation:sbb 4s infinite}"+
"#sncbot .hd .av{width:38px;height:38px;border-radius:50%;background:radial-gradient(circle at 30% 25%,#3b82f6,#1e4fa3);display:flex;align-items:center;justify-content:center;flex:none}#sncbot .hd .av svg{width:32px;height:32px}"+
"#sncbot .tip{position:absolute;right:72px;bottom:14px;background:var(--card,#fff);color:var(--tx,#1b2433);border:1px solid var(--bd,#e1e5ec);border-radius:14px;padding:8px 12px;font-size:13px;font-weight:600;white-space:nowrap;box-shadow:0 6px 18px rgba(5,12,30,.2);display:none;animation:sbt .4s both}#sncbot.tipon:not(.open) .tip{display:block}@keyframes sbt{from{opacity:0;transform:translateX(8px)}}"+
"@media(prefers-reduced-motion:reduce){#sncbot *{animation:none!important}}"+
"#sncbot .win{display:none;position:absolute;right:0;bottom:76px;width:min(380px,calc(100vw - 28px));height:min(540px,calc(100vh - 120px));background:var(--card,#fff);color:var(--tx,#1b2433);border:1px solid var(--bd,#e1e5ec);border-radius:16px;box-shadow:0 14px 40px rgba(5,12,30,.35);overflow:hidden;flex-direction:column}"+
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
"body.li #sncbot{bottom:calc(84px + env(safe-area-inset-bottom,0px))}@media(max-width:700px){#sncbot{bottom:calc(84px + env(safe-area-inset-bottom,0px))}#sncbot .win{height:min(520px,calc(100vh - 190px))}}";

var root,ms,inp,chips,hdsub,state="",KEY="snc_botlog",LOG=[];
var SCHIPS={guest:["Services","Rate batao","Order kaise karein","Order track karein","Login / Signup","Address aur phone"],staff:["Manage kholein","Services","Rate batao"]};
var CHIPS={customer:["Services","Rate batao","Order kaise karein","Order track karein","Mera cart"],dealer:["Services","Rate batao","Order kaise karein","Order track karein","Mera cart"],guest:["PIN bhool gaya","Login kaise karein","Dukaan ka address"],staff:["Pending orders","Kitna baki hai","Aaj ka collection","Low stock","Naya order kaise banayein"],admin:["Aaj ka saar","Pending orders","Kitna baki hai","Aaj ka collection","Low stock","Is mahine ka kharcha"]};

function save(){try{sessionStorage.setItem(KEY,JSON.stringify({s:state,l:LOG.slice(-40)}))}catch(_){}}
function load(){try{var j=JSON.parse(sessionStorage.getItem(KEY)||"null");if(j&&j.l){LOG=j.l;state=j.s||""}}catch(_){}}
function add(who,html,noSave){LOG.push({w:who,h:html});drawOne(who,html);if(!noSave)save()}
function drawOne(who,html){var d=document.createElement("div");d.className="m "+(who=="u"?"u":"b");d.innerHTML=html;ms.appendChild(d);ms.scrollTop=ms.scrollHeight}
function redraw(){ms.innerHTML="";LOG.forEach(function(x){drawOne(x.w,x.h)})}
function who(){var c=ctx();return c.k=="guest"?"guest":c.k+":"+c.U.id}
function setChips(){var c=ctx();chips.innerHTML=((faqs().length?["\u2753 FAQ"]:[]).concat(SITE&&SCHIPS[c.k]||CHIPS[c.k])).map(function(x){return "<button type='button'>"+H(x)+"</button>"}).join("");hdsub.textContent=c.k=="guest"?(SITE?"Aapki madad ke liye":"Login se pehle \u00B7 madad ke liye"):({admin:"Admin",staff:"Staff",customer:"Customer",dealer:"Shopkeeper"}[c.k])+" \u00B7 "+c.U.name}
function intro(){var c=ctx();if(SITE)return c.k=="guest"?"Namaste! \uD83D\uDC4B Main <b>Super Assistant</b> hu. Services, product rate, order karna/track karna aur login ke baare me poochh sakte hain.":"Namaste "+H(c.U.name)+"! \uD83D\uDC4B Main <b>Super Assistant</b> hu. Rate, order, track ya apni requests ke baare me poochhein.";return c.k=="guest"?"Namaste! \uD83D\uDC4B Main <b>Super Assistant</b> hu. Login me madad ya dukaan ki jaankari de sakta hu. Login ke baad orders, baki payment, stock wagairah bhi bata dunga.":"Namaste "+H(c.U.name)+"! \uD83D\uDC4B Main <b>Super Assistant</b> hu. Login ho gaya. Orders, baki payment, stock, attendance ya kaam karne ka tarika poochh sakte hain."}

/* When the user logs in/out (or changes), start a clean conversation so shop data never leaks to the next person. */
function sync(){
  var w=who();
  if(w!==state){state=w;LOG=[];ms.innerHTML="";add("b",intro());setChips()}
}
function ask(q){
  q=String(q||"").trim();if(!q)return;touchApp();add("u",H(q));
  var out;try{out=answer(q)}catch(x){out="Maaf kijiye, kuch gadbad ho gayi. Dobara try karein."}
  setTimeout(function(){add("b",out)},180)}
function show(){root.classList.remove("tipon");root.classList.add("open");sync();setTimeout(function(){inp&&inp.focus()},50)}
function hide(){root&&root.classList.remove("open")}

function build(){
  if(SITE)CSS+="#sncbot{z-index:25}";var st=document.createElement("style");st.textContent=CSS;document.head.appendChild(st);
  root=document.createElement("div");root.id="sncbot";
  root.innerHTML="<div class='win' role='dialog' aria-label='Super Assistant'><div class='hd'><span class='av'>"+robot()+"</span><b>Super Assistant<small></small></b><button type='button' data-x='clr' title='Nayi chat'>\u21BB</button><button type='button' data-x='cls' title='Band karein'>\u2715</button></div><div class='ms' aria-live='polite'></div><div class='ch'></div><form autocomplete='off'><input placeholder='Yahan poochhein\u2026' maxlength='200'><button>Bhejein</button></form></div><button class='fab' type='button' aria-label='Super Assistant kholein' title='Super Assistant'>"+robot()+"</button><div class='tip'>Madad chahiye? \uD83D\uDC4B</div>";
  root.insertAdjacentHTML('afterbegin',DEFS);
  document.body.appendChild(root);
  ms=root.querySelector(".ms");inp=root.querySelector("input");chips=root.querySelector(".ch");hdsub=root.querySelector(".hd small");
  try{if(!sessionStorage.getItem('snc_tip')){setTimeout(function(){if(!root.classList.contains('open')){root.classList.add('tipon');setTimeout(function(){root.classList.remove('tipon')},6000)}sessionStorage.setItem('snc_tip','1')},3500)}}catch(_){}
  root.querySelector(".fab").onclick=function(){root.classList.contains("open")?hide():show()};
  root.querySelector("[data-x=cls]").onclick=hide;
  root.querySelector("[data-x=clr]").onclick=function(){state="";sync()};
  root.querySelector("form").onsubmit=function(ev){ev.preventDefault();var v=inp.value;inp.value="";ask(v)};
  chips.onclick=function(ev){var b=ev.target.closest("button");if(b)ask(b.textContent)};
  ms.onclick=function(ev){var a=ev.target.closest("a");if(!a)return;ev.preventDefault();
    if(a.dataset.f){var F=faqs()[+a.dataset.f];if(F){touchApp();add("u",H(F.q));setTimeout(function(){add("b",faqHtml(F))},150)}return}
    if(a.dataset.a)return siteAct(a.dataset.a);
    if(a.dataset.t)return openTab(a.dataset.t);
    if(a.dataset.o){try{openOrder(a.dataset.o);hide()}catch(_){}}};
  document.addEventListener("keydown",function(ev){if(ev.key=="Escape")hide()});
  load();if(LOG.length&&state===who()){redraw();setChips()}else{state="";sync()}
  /* page re-renders (login, logout, auto-logout, session end) do not touch this widget; just watch who is logged in */
  setInterval(function(){if(who()!==state)sync()},700);
}
if(document.readyState=="loading")document.addEventListener("DOMContentLoaded",build);else build();
})();
