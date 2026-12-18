/* Public Supabase settings. */
window.SNC_CONFIG={
  url:"https://tydmpzbvgijvpesfivwi.supabase.co",
  key:"sb_publishable__UGX8N2oDpNwSGMDK5pnPg_kpBdIfkp",

  /* Social links shown in the footer of the home page. Paste your full link between the quotes
     (e.g. "https://www.instagram.com/yourname"). Leave "" to hide that button. */
  /* Auto logout after this many minutes without any activity (all logins). */
  idleMinutes: 10,

  /* Home page "Welcome" pictures. Optional: put your own real photo file name (uploaded to GitHub next to index.html,
     e.g. "wedding.jpg") or a full https link. Leave "" to use the built-in pictures. */
  heroImages:{ wedding:"", visiting:"", insurance:"", poster:"", printing:"" },


  /* ===== Super Assistant FAQ (aksar pooche jane wale sawal) =====
     Har sawal ka format:  { q:"Sawal", a:"Jawab", k:"keyword1, keyword2" , page:"index" }
       q    = sawal jo chatbot me button/list me dikhega
       a    = jawab (nayi line ke liye \n likhein; https:// link apne aap clickable ho jata hai)
       k    = (optional) comma se alag keywords. Customer inme se koi shabd likhe to ye jawab mil jata hai
       page = (optional) "index" = sirf customer site, "manage" = sirf staff app, "both" ya khali = dono
     Naya sawal jodne ke liye ek line copy karke badlein (har line ke baad comma ,). GitHub par config.js save karein. */
  faq:[
    { q:"Order track kaise karein?", a:"Track order page par order/request number (jaise SNC-0012) aur mobile ke aakhri 4 digit daalein.", k:"track, status, order kahan", page:"index" },
    { q:"Payment kaise kar sakte hain?", a:"Cash ya UPI se. Order form me UPI QR bhi milta hai. Advance order ke samay ya baad me de sakte hain.", k:"payment, upi, paytm, gpay, cash", page:"index" },
    { q:"Design ya file kaise bhejein?", a:"Order form me file upload kar sakte hain (jpg, png, pdf, cdr, psd aadi). Design nahi hai to dukaan banane me madad karegi.", k:"design, file, upload, cdr", page:"index" },
    { q:"Dukaan ka address aur phone number?", a:"Super Net Cafe, Sultanpur Road, Para Chauraha, Sultanpur U.P.\nPhone/WhatsApp: 800-500-7742", k:"address, phone, number, contact, whatsapp", page:"index" },
    { q:"Password ya PIN bhool gaye?", a:"Customer: Login window me Forgot password se reset request bhejein.\nStaff: Admin se Staff page par naya PIN set karwayein.", k:"password, pin, bhool, forgot" },
    { q:"Naya order kaise banayein?", a:"New Order kholein, customer ka naam-mobile, items, rate aur advance bharein, phir Save karein.", k:"naya order, new order", page:"manage" }
  ],

  social:{ instagram:"https://www.instagram.com/supernetcafe?hvrq=YnFuaml6NnM5YzRz", youtube:"" },
};
