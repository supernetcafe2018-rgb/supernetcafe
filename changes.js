/* Stock page: category filter */
let catSel="";
function catFilter(){
 const a=document.getElementById("s_cat"),t=document.querySelector("table");if(!a||!t)return;
 let f=document.getElementById("catf");
 if(!f){f=document.createElement("select");f.id="catf";f.add(new Option("All categories",""));
  stkCats().forEach(c=>f.add(new Option(c,c)));f.value=catSel;f.onchange=()=>{catSel=f.value;catFilter()};t.before(f)}
 document.querySelectorAll("tr").forEach(r=>{const cells=[...r.cells].map(c=>c.innerText.split("\n")[0].trim());
  const s=S.stock.find(x=>cells.includes(x.name));
  if(s)r.style.display=!catSel||(s.cat||"").trim()==catSel?"":"none"});
}
new MutationObserver(catFilter).observe(document.body,{childList:true,subtree:true});
V.users=()=>{const u=S.cust.map(c=>[c.name,c.mobile,c.email,"Customer"])
 .concat((typeof DLR!="undefined"&&Array.isArray(DLR)?DLR:[]).map(d=>[d.name,d.mobile,d.email,"Shopkeeper"]),S.staff.map(s=>[s.name,s.mobile,s.email,s.role=="admin"?"Admin":"Staff"]));
 return `<h2>All Users (${u.length})</h2><div class="c" style="overflow-x:auto">${tbl(["Name","Mobile","Email","User type"],u.map(r=>`<tr>${r.map(x=>`<td>${e(x||"-")}</td>`).join("")}</tr>`).join(""))}</div>`};
document.addEventListener("click",ev=>{const m=document.getElementById("lom");if(m)m.remove();
 if(ev.target.closest(".tb .av")){const b=document.createElement("button");b.id="lom";b.textContent="Logout";b.onclick=()=>{U=null;render()};document.body.append(b)}
 if(ev.target.closest(".k")&&/Online Requests/.test(ev.target.closest(".k").innerText)){ev.stopPropagation();go("req")}},true);
function quick(){const h=document.querySelector(".bp-h");if(!h||document.querySelector(".bpq"))return;
 const card=h.parentElement,w=document.createElement("div"),q=document.createElement("div");w.className="bpq";q.className="c";
 q.innerHTML="<h3>Quick Actions</h3>";
 [["Add Product","stock"],["Important Note","note"],["Software & Downloads","software"],["Attendance","att"]].forEach(([t,v])=>{
  if((v=="note"||v=="software")&&!admin())return;const b=document.createElement("button");b.textContent=t;b.onclick=()=>go(v);q.append(b)});
 card.before(w);w.append(card,q)}
new MutationObserver(quick).observe(document.body,{childList:true,subtree:true});
const FIVE=["New Orders","Online Requests","In Process","Pending Deliveries","Pending Payments"];
function fiveBoxes(){
 document.querySelectorAll(".kdg .k").forEach(k=>{const i=FIVE.findIndex(n=>k.innerText.includes(n));k.style.order=i<0?10:i});
 const side=document.getElementById("side");if(!side||side.querySelector(".five")||!side.querySelector("a"))return;
 let last=side.querySelector("a");
 FIVE.forEach(n=>{if(n=="Online Requests")return; /* ye sidebar me pehle se hai */
  const a=document.createElement("a");a.className="five";a.textContent=n;
  a.onclick=()=>{go("dash");setTimeout(()=>{const k=[...document.querySelectorAll(".kdg .k")].find(x=>x.innerText.includes(n));if(k)k.click()},50)};
  last.after(a);last=a});
}
new MutationObserver(fiveBoxes).observe(document.body,{childList:true,subtree:true});
fiveBoxes();
