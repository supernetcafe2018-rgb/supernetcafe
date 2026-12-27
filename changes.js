/* ===== All Users: customer / shopkeeper / staff accounts ===== */
let UL=[],UQ="",ACC=null; /* ACC = server se aaye login accounts (null = server function abhi nahi hai) */
async function loadUsers(){
  if(admin()&&CLOUD)loadDealers();
  try{ACC=await sr("staff_user_list")||[]}catch(_){ACC=null}
  if(view=="users")render();
}
const go0=go;
go=function(x){go0(x);if(x=="users"){UQ="";loadUsers()}};
const when=t=>t?new Date(t).toLocaleString("en-IN",{day:"numeric",month:"short",year:"numeric",hour:"2-digit",minute:"2-digit"}):"-";
function userRows(){
  const acc=(type,key)=>(ACC||[]).find(a=>a.type==type&&String(a.username).toLowerCase()==String(key).toLowerCase());
  const row=(type,id,username,name,online)=>{const a=acc(type,username)||{};return{type,id,username,name,online,last:a.last_login,web:!!a.username,email:a.email,address:a.address,joined:a.created_at}};
  const C=S.cust.map(c=>row("Customer",c.id,c.mobile,c.name,!!acc("Customer",c.mobile)));
  (ACC||[]).filter(a=>a.type=="Customer"&&!S.cust.some(c=>c.mobile==a.username))
    .forEach(a=>C.push({type:"Customer",id:null,username:a.username,name:a.name,online:true,last:a.last_login,web:true,email:a.email,address:a.address,joined:a.created_at}));
  const D=(Array.isArray(DLR)?DLR:[]).map(d=>row("Shopkeeper",d.id,d.login_id,d.name,true));
  const T=S.staff.map(s=>row(s.role=="admin"?"Admin":"Staff",s.id,s.name,s.name,true));
  return C.concat(D,T);
}
V.users=()=>{
  UL=userRows();
  const canDel=u=>admin()&&!(u.id=="a1"||(U&&u.id==U.id));
  const rows=UL.map((u,i)=>`<tr data-s="${e((u.username+" "+u.name+" "+u.type+" "+(u.email||"")+" "+(u.address||"")+(u.web&&u.type=="Customer"?" website":"")).toLowerCase())}"><td><b>${e(u.username||"-")}</b></td><td>${e(u.name||"-")}</td><td>${u.type}${u.web&&u.type=="Customer"?'<br><small>Website Sign Up</small>':""}</td><td>${e(u.email||"-")}</td><td style="min-width:160px">${e(u.address||"-")}</td><td>${e(when(u.joined))}</td><td>${e(when(u.last))}</td><td>${canDel(u)?`<button class="d" onclick="delUser(${i})">Delete</button>`:""}</td></tr>`);
  setTimeout(findUser);
  return `<h2>All Users (${UL.length})</h2>
  <input placeholder="Mobile / naam / email / address se search karein" value="${e(UQ)}" oninput="UQ=this.value;findUser()" style="margin-bottom:10px">
  ${ACC===null?'<p style="color:var(--mu)">Last Login aur online customer accounts ke liye Supabase me setup abhi baaki hai.</p>':""}
  <div class="c" id="ul" style="overflow-x:auto">${tbl(["User Name","Name","Type","Email","Address","Sign Up Date","Last Login",""],rows)}</div>`;
};
function findUser(){const k=UQ.toLowerCase();document.querySelectorAll("#ul tr[data-s]").forEach(r=>r.hidden=!r.dataset.s.includes(k))}
function delUser(i){
  const u=UL[i];if(!u||!admin())return;
  if(u.type=="Shopkeeper")return dealerDel(u.id);
  if(u.type!="Customer")return ask("Delete staff "+u.name+"? Unka login band ho jayega.",()=>{S.staff=S.staff.filter(s=>s.id!=u.id);commit("Staff deleted")});
  const msg="Delete customer "+(u.name||u.username)+" ("+u.username+")? Purane orders safe rahenge."+(ACC===null?" Note: sirf dukaan ka record hatega; agar online login account hai to wo abhi delete NAHI hoga.":"");
  ask(msg,async()=>{
    try{if(u.online&&ACC!==null)await sr("staff_customer_delete",{p_mobile:u.username})}
    catch(x){return toast("Delete failed: "+x.message)}
    if(u.id)S.cust=S.cust.filter(c=>c.id!=u.id);
    if(ACC)ACC=ACC.filter(a=>!(a.type=="Customer"&&a.username==u.username));
    commit("Customer deleted");
  });
}
document.addEventListener("click",ev=>{const m=document.getElementById("lom");if(m)m.remove();
 if(ev.target.closest(".tb .av")){const b=document.createElement("button");b.id="lom";b.textContent="Logout";b.onclick=()=>{U=null;render()};document.body.append(b)}
 if(ev.target.closest(".k")&&/Online Requests/.test(ev.target.closest(".k").innerText)){ev.stopPropagation();go("req")}},true);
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
