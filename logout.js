/* Animated Log Out button helper (styles: logout.css)
   lgoBtn(fn, cls) -> <button> element   |   lgoHTML(code, cls) -> html string for innerHTML templates
   lgoGo(btn, fn)  -> plays the "run into the door" animation, then calls fn (the real logout). */
(function(){
var SVG='<svg viewBox="0 0 46 34" aria-hidden="true">'
 +'<rect class="dr" x="28" y="3" width="15" height="28" rx="2"/>'
 +'<g class="dl"><rect x="28" y="3" width="15" height="28" rx="2"/><circle class="dk" cx="39.5" cy="18" r="1.4"/></g>'
 +'<g class="pp mn"><circle cx="12" cy="8" r="3.4"/><path d="M12 12.5 L11 21"/><path d="M11.6 14.5 L7 17.5 M11.6 14.5 L16 16"/>'
 +'<path class="lg1" d="M11 21 L11 30"/><path class="lg2" d="M11 21 L11 30"/></g></svg>';
window.LGO_SVG=SVG;
window.lgoGo=function(el,fn){
  if(!el||el.classList.contains("go"))return;
  el.classList.add("go");
  setTimeout(function(){try{fn&&fn()}finally{setTimeout(function(){el.classList.remove("go")},1500)}},950);
};
window.lgoBtn=function(fn,cls){
  var b=document.createElement("button");b.type="button";b.className="lgo"+(cls?" "+cls:"");b.setAttribute("aria-label","Log Out");
  b.innerHTML="<span>Log Out</span>"+SVG;b.onclick=function(){lgoGo(b,fn)};return b;
};
/* code = JS source that performs the logout, e.g. "logoutAll()" */
window.lgoHTML=function(code,cls){
  return '<button type="button" class="lgo'+(cls?" "+cls:"")+'" aria-label="Log Out" onclick="lgoGo(this,function(){'+code+'})"><span>Log Out</span>'+SVG+'</button>';
};
})();
