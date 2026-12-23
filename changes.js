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
