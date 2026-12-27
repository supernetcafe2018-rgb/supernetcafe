/* Glassy OTP: #a_o input wahi rehta hai, sirf uska look aur animation badalta hai */
(()=>{
let until=0,prev="";
const q=s=>document.querySelector(s);
function paint(){const i=q("#a_o");if(!i)return;const val=i.value=i.value.replace(/\D/g,"").slice(0,6);
  i.closest(".gotp").querySelectorAll(".gb span").forEach((s,n)=>{
    s.textContent=val[n]||"";s.classList.toggle("f",!!val[n]);
    s.classList.toggle("on",document.activeElement===i&&n===Math.min(val.length,5));
    if(val[n]&&val[n]!==prev[n]){s.classList.remove("p");void s.offsetWidth;s.classList.add("p")}});
  prev=val}
function timer(){const r=q(".gotp .gr");if(!r||!until)return;const s=Math.ceil((until-Date.now())/1000),
  h=s>0?"Code nahi mila? Resend in 00:"+String(s).padStart(2,"0"):'Code nahi mila? <a onclick="sendOtp()">Resend OTP</a>';
  if(r.innerHTML!==h)r.innerHTML=h}
function build(){const i=q("#a_o");if(!i||i.closest(".gotp"))return;
  const d=document.createElement("div");d.className="gotp";prev="";until=0;
  d.innerHTML='<div class="gk">🔑</div><b class="gt">Verify <i>OTP</i></b><div class="gs">Email par aaya 6 digit code likhein</div><div class="gb">'+[0,1,2,3,4,5].map(n=>'<span style="--i:'+n+'"></span>').join("")+'</div><div class="gr"></div>';
  i.closest("label").replaceWith(d);d.querySelector(".gb").appendChild(i);
  i.autocomplete="one-time-code";i.setAttribute("aria-label","OTP");
  ["input","focus","blur"].forEach(e=>i.addEventListener(e,()=>{d.classList.remove("bad");paint()}));paint()}
new MutationObserver(build).observe(document.body,{childList:true,subtree:true});
setInterval(timer,500);
const send=window.sendOtp;
window.sendOtp=async()=>{if(Date.now()<until)return;await send();
  if(/bhej diya/.test(q("#aerr")?.textContent||"")){until=Date.now()+60000;timer();q("#a_o")?.focus()}};
const go=window.doAuth;
window.doAuth=async kind=>{const d=q(".gotp");if(kind!=="forgot"||!d)return go(kind);
  if(d.classList.contains("busy"))return;
  const b=q('.au button[onclick*="forgot"]');d.classList.remove("bad");d.classList.add("busy");b?.classList.add("gload");
  try{await go(kind)}finally{d.classList.remove("busy");b?.classList.remove("gload");
    if(/OTP\.|wrong|Too many/i.test(q("#aerr")?.textContent||"")){void d.offsetWidth;d.classList.add("bad")}}};
})();
