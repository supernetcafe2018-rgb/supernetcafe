/* Animated Upload button (styles: upload.css)
   Every <input type="file"> on the page is replaced by an animated button automatically (the real input stays, hidden,
   so existing onchange code keeps working). Default: picking a file plays busy -> green check.
   For custom flows: add data-upl-manual to the input and call uplBusy(inp) / uplOk(inp) / uplErr(inp,"text"). */
(function(){
var ARROW='<svg class="ua" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M5.5 11.5 12 5l6.5 6.5"/></svg>';
var CHECK='<svg class="uk" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
function enhance(inp){
  if(inp._upl||inp.type!=="file")return;
  var b=document.createElement("button");b.type="button";b.className="upl";b.setAttribute("data-s","idle");
  b._lab=inp.getAttribute("data-upl-label")||(inp.multiple?"Upload files":"Upload");
  b.innerHTML='<span class="uf"><i class="up"></i></span><span class="uc"><span class="ut"></span>'+ARROW+'</span>'+CHECK;
  b.querySelector(".ut").textContent=b._lab;
  inp.classList.add("upl-in");inp._upl=b;
  inp.parentNode.insertBefore(b,inp.nextSibling);
  b.onclick=function(e){e.preventDefault();e.stopPropagation();if(b.getAttribute("data-s")==="busy")return;inp.click()};
  inp.addEventListener("change",function(){
    if(inp.hasAttribute("data-upl-manual")||!inp.files||!inp.files.length)return;
    uplBusy(inp);clearTimeout(inp._t0);inp._t0=setTimeout(function(){uplOk(inp)},1100);
  });
}
function set(inp,s,txt){
  if(!inp._upl)enhance(inp);var b=inp._upl;if(!b)return;
  clearTimeout(b._t);b.setAttribute("data-s",s);b.querySelector(".ut").textContent=txt||b._lab;
  if(s==="ok"||s==="err")b._t=setTimeout(function(){set(inp,"idle")},2200);
}
window.uplBusy=function(inp){set(inp,"busy","Uploading\u2026")};
window.uplOk=function(inp){set(inp,"ok")};
window.uplErr=function(inp,t){set(inp,"err",t||"Try again")};
var q=0;function scan(){q=0;var l=document.querySelectorAll("input[type=file]:not(.upl-in)");for(var i=0;i<l.length;i++)enhance(l[i])}
function later(){if(!q)q=requestAnimationFrame(scan)}
new MutationObserver(later).observe(document.documentElement,{childList:true,subtree:true});
if(document.readyState!=="loading")scan();else document.addEventListener("DOMContentLoaded",scan);
})();
