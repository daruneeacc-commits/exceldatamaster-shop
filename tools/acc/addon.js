/* ===== ระบบบัญชีออนไลน์ (acc/) · เชลล์แถบซ้าย + แดชบอร์ด · สร้างจาก tools/acc/build.py ห้ามแก้ acc/index.html ตรง ๆ ===== */
var ACI=__ICONS__;
function aci(k){return'<svg class="aci" viewBox="0 0 24 24">'+(ACI[k]||"")+"</svg>"}
/* เมนู: [ชื่อ, view, opts] · view "" = เร็ว ๆ นี้ · view "!xx" = คำสั่งพิเศษ */
function S_(n,v,o){return{n:n,v:v,o:o}}
var SIDE=[
 ["dash","แดชบอร์ด","home",[S_("แดชบอร์ด","dash")]],
 ["sell","ขาย","bill",[["ทำรายการ",[S_("ใบเสนอราคา","bill",{bf:"qt"}),S_("ใบสั่งขาย","ord",{ok:"so"}),S_("รับเงินมัดจำ","bill",{bf:"dp"}),S_("ขายเงินสด","bill",{bf:"cs"}),S_("ขายเงินเชื่อ","bill",{bf:"all"}),S_("บันทึกรายได้อื่น ๆ","tx",{f:"in"})]],
  ["ทะเบียน",[S_("ลูกค้า","bill",{bf:"cu"}),S_("หมวดรายได้อื่น ๆ","set"),S_("พนักงานขาย",""),S_("เลขเครื่อง (Serial)",""),S_("ราคาขายตามลูกค้า","")]],
  ["เครื่องมือ",[S_("คำนวณยอดลูกหนี้ใหม่","!recalc")]]]],
 ["buy","ซื้อ","cart",[["ทำรายการ",[S_("ใบสั่งซื้อ","ord",{ok:"po"}),S_("จ่ายเงินมัดจำ",""),S_("ซื้อเงินสด","tx",{f:"out"}),S_("ซื้อเงินเชื่อ","buy",{pf:"all"}),S_("บันทึกค่าใช้จ่ายอื่น ๆ","!exp")]],
  ["ทะเบียน",[S_("ผู้จำหน่าย","buy",{pf:"sup"}),S_("หมวดค่าใช้จ่ายอื่น ๆ","set")]],
  ["เครื่องมือ",[S_("คำนวณยอดเจ้าหนี้ใหม่","!recalc")]]]],
 ["fin","การเงิน","bank",[["รับเงิน",[S_("ใบวางบิล","bill",{bf:"bn"}),S_("บันทึกวันนัดรับชำระ","appt",{ag:"ar"}),S_("ใบเพิ่มหนี้ · ใบลดหนี้","bill",{bf:"adj"}),S_("รับชำระหนี้","bill",{bf:"ar"}),S_("ใบเสร็จรับเงิน","bill",{bf:"rc"}),S_("ลูกหนี้คงค้างยกมา","ob",{ob:"ar"})]],
  ["จ่ายเงิน",[S_("รับวางบิล",""),S_("บันทึกวันนัดจ่ายชำระ","appt",{ag:"ap"}),S_("ใบเพิ่มหนี้ · ลดหนี้จากผู้จำหน่าย",""),S_("จ่ายชำระหนี้","buy",{pf:"open"}),S_("ใบสำคัญจ่าย","buy",{pf:"pv"}),S_("เจ้าหนี้คงค้างยกมา","ob",{ob:"ap"})]],
  ["ธนาคาร",[S_("รายการเงินทั้งหมด","tx",{f:"all"}),S_("ฝาก · ถอน · โอนระหว่างบัญชี","tx",{f:"tr"}),S_("เช็ครับ","chq",{cq:"in"}),S_("เช็คจ่าย","chq",{cq:"out"}),S_("กระทบยอดธนาคาร","acc",{av:"rec"}),S_("เช็คยกมา","ob",{ob:"chq"}),S_("ดอกเบี้ยรับ","!int"),S_("ค่าธรรมเนียมธนาคาร","!fee")]],
  ["ภาษีมูลค่าเพิ่ม",[S_("ภาษีซื้อ · ภาษีขาย · ภ.พ.30","vat"),S_("ภาษีซื้อยังไม่ถึงกำหนด",""),S_("ยื่นเพิ่มเติม","")]],
  ["ภาษีหัก ณ ที่จ่าย",[S_("สรุปภาษีที่ต้องนำส่ง","tax"),S_("หนังสือรับรอง 50 ทวิ","docs",{df:"wc"}),S_("ภาษีที่ถูกหัก (เครดิตภาษี)","whtr")]]]],
 ["stk","สินค้า","box",[["รายการประจำวัน",[S_("สต๊อก · ต้นทุนสินค้า","cost"),S_("ตรวจนับ · ปรับยอดสต๊อก","count"),S_("โอนย้ายระหว่างคลัง","")]],
  ["การผลิต",[S_("ผลิตสินค้า (เบิกวัตถุดิบ · รับสำเร็จรูป)","prod",{pk:"mo"}),S_("แบ่งบรรจุ · แปลงสินค้า","prod",{pk:"cv"})]],
  ["ทะเบียน",[S_("สินค้า · บริการ","bill",{bf:"it"}),S_("สูตรผลิต · สินค้าชุด","prod",{pk:"bom"}),S_("หน่วยนับ · คลัง","")]]]],
 ["gl","บัญชี","book",[["ลงประจำวัน",[S_("สมุดรายวันทั้งหมด","acc",{av:"jnl",jt:"all"}),S_("สมุดรายวันรับ","acc",{av:"jnl",jt:"rv"}),S_("สมุดรายวันจ่าย","acc",{av:"jnl",jt:"pv"}),S_("สมุดรายวันขาย","acc",{av:"jnl",jt:"sj"}),S_("สมุดรายวันซื้อ","acc",{av:"jnl",jt:"pj"}),S_("สมุดรายวันทั่วไป","acc",{av:"jnl",jt:"jv"})]],
  ["ทรัพย์สิน",[S_("ทะเบียนทรัพย์สิน · ค่าเสื่อม","acc",{av:"fa"})]],
  ["วางแผน",[S_("งบประมาณ","bud"),S_("แผนก · โครงการ","")]],
  ["สิ้นงวด",[S_("ปิดงวดบัญชี","!lock")]]]],
 ["rep","รายงาน","chart",[["งบการเงิน",[S_("งบทดลอง","acc",{av:"tb"}),S_("งบกำไรขาดทุน","acc",{av:"pl"}),S_("งบดุล","acc",{av:"bs"}),S_("งบกระแสเงินสด","direct"),S_("บัญชีแยกประเภท","acc",{av:"gl"})]],
  ["เอกสาร",[S_("พิมพ์เอกสารทั้งหมด","docs",{df:"all"}),S_("เอกสารขาย","docs",{df:"sale"}),S_("ใบเสร็จ","docs",{df:"rc"}),S_("ใบสำคัญจ่าย","docs",{df:"pv"})]],
  ["รายงานอื่น",[S_("รายงานส่งผู้บริหาร","rep"),S_("วิเคราะห์การขาย","ana",{an:"sale"}),S_("วิเคราะห์การซื้อ","ana",{an:"buy"}),S_("อายุลูกหนี้","age",{ag:"ar"}),S_("อายุเจ้าหนี้","age",{ag:"ap"})]]]],
 ["setup","เริ่มระบบ","coa",[["กิจการ",[S_("ตั้งค่าเริ่มต้น","!setup"),S_("ข้อมูลกิจการ · บัญชีเงิน","set")]],
  ["บัญชี",[S_("ผังบัญชี","acc",{av:"coa"})]],
  ["ยอดยกมา",[S_("งบทดลองยกมา","ob",{ob:"gl"}),S_("ลูกหนี้ยกมา","ob",{ob:"ar"}),S_("เจ้าหนี้ยกมา","ob",{ob:"ap"}),S_("สินค้ายกมา","ob",{ob:"stk"}),S_("เช็คยกมา","ob",{ob:"chq"})]],
  ["ทะเบียน",[S_("ลูกค้า","bill",{bf:"cu"}),S_("ผู้จำหน่าย","buy",{pf:"sup"}),S_("สินค้า · บริการ","bill",{bf:"it"})]]]],
 ["oth","อื่น ๆ","users",[["",[S_("เงินเดือน · ประกันสังคม","pay",{pw:"run"}),S_("พนักงาน","pay",{pw:"emp"}),S_("เปลี่ยนบริษัท · สำรอง Drive","!co"),S_("สำรอง · กู้คืนข้อมูล","set"),S_("ผู้ใช้และสิทธิ์",""),S_("นำเข้า · ส่งออก Excel","")]]]]];
function sdOn(it){if(!it.v||it.v.charAt(0)==="!"||it.v!==ui.v)return false;var o=it.o||{};for(var k in o)if((ui[k]||SUBDEF[k])!==o[k])return false;return true}
function sdItems(g){return g[0]==="dash"?g[3]:[].concat.apply([],g[3].map(function(s){return s[1]}))}
function sdCur(){for(var i=0;i<SIDE.length;i++)if(sdItems(SIDE[i]).some(sdOn))return SIDE[i][0];return""}
function sdHtml(){var cur=sdCur(),O=ui.sdo||{};if(cur&&O[cur]==null)O[cur]=1;ui.sdo=O;var id=0;SDI=[];
 return SIDE.map(function(g){if(g[0]==="dash"){var it=g[3][0];SDI.push(it);return'<a class="sg1'+(sdOn(it)?" on":"")+'" data-sdi="'+(id++)+'">'+aci(g[2])+"<span>"+g[1]+"</span></a>"}
  var op=!!O[g[0]],h='<a class="sg1'+(cur===g[0]?" cur":"")+(op?" op":"")+'" data-sdg="'+g[0]+'">'+aci(g[2])+"<span>"+g[1]+'</span><i class="cv">'+(op?"⌃":"⌄")+"</i></a>";
  if(!op)return h;var many=g[3].length>1;h+='<div class="sdm">';
  g[3].forEach(function(s,si){var k=g[0]+"."+si,act=s[1].some(sdOn),o2=!many||!s[0]||O[k]!=null?(O[k]!==0||act):act||si===0;
   if(many&&s[0])h+='<a class="sg2'+(act?" cur":"")+'" data-sdk="'+k+'" data-st="'+(o2?0:1)+'">'+s[0]+'<i class="cv">'+(o2?"⌃":"›")+"</i></a>";
   else if(s[0])h+='<div class="sgh">'+s[0]+"</div>";
   if(o2||!many)h+='<div class="'+(many&&s[0]?"sd3":"")+'">'+s[1].map(function(it){SDI.push(it);return'<a class="si'+(sdOn(it)?" on":"")+(it.v?"":" soon")+'" data-sdi="'+(id++)+'">'+it.n+(it.v?"":'<em>เร็ว ๆ นี้</em>')+"</a>"}).join("")+"</div>"});
  return h+"</div>"}).join("")}
var SDI=[];
function sdRender(){var s=$("#side");if(!s)return;s.innerHTML=sdHtml();var tb=$("#acTab");if(tb)tb.innerHTML=[["dash","แดชบอร์ด","home",S_("","dash")],["sell","ขาย","bill",S_("","bill",{bf:"all"})],["buy","ซื้อ","cart",S_("","buy",{pf:"all"})],["rep","รายงาน","chart",S_("","acc",{av:"pl"})]].map(function(b,i){return'<button data-sdt="'+i+'" class="'+(sdCur()===b[0]?"on":"")+'">'+aci(b[2])+b[1]+"</button>"}).join("")+'<button data-sdmenu>'+aci("coa")+"เมนู</button>"}
var TABS=[S_("","dash"),S_("","bill",{bf:"all"}),S_("","buy",{pf:"all"}),S_("","acc",{av:"pl"})];
function sdGo(it){document.body.classList.remove("sdOpen");if(!it.v){toast("เมนูนี้กำลังพัฒนา จะเปิดให้ใช้เร็ว ๆ นี้");return}
 if(it.v==="!co"){$("#coBtn").click();return}if(it.v==="!setup"){setupDlg();return}if(it.v==="!exp"){newTx("out","oout");return}if(it.v==="!int"){newTx("in","oin","ดอกเบี้ยรับ");return}if(it.v==="!fee"){newTx("out","oout","ค่าธรรมเนียมธนาคาร");return}
 if(it.v==="!lock"){goSub(["set","set"]);setTimeout(function(){var e=$("#sLk");if(e){e.scrollIntoView({block:"center"});e.focus()}},80);return}
 if(it.v==="!recalc"){render();toast("✅ คำนวณยอดใหม่แล้ว (ระบบคำนวณจากรายการจริงทุกครั้งที่เปิด)");return}
 goSub(["",it.v,it.o])}
document.addEventListener("click",function(e){var a=e.target.closest("[data-sdi]");if(a){sdGo(SDI[+a.dataset.sdi]);return}
 var g=e.target.closest("[data-sdg]");if(g){var O=ui.sdo||(ui.sdo={});O[g.dataset.sdg]=O[g.dataset.sdg]?0:1;sui();sdRender();return}
 var k=e.target.closest("[data-sdk]");if(k){var O2=ui.sdo||(ui.sdo={});O2[k.dataset.sdk]=+k.dataset.st;sui();sdRender();return}
 var tb=e.target.closest("[data-sdt]");if(tb){sdGo(TABS[+tb.dataset.sdt]);return}
 if(e.target.closest("[data-sdmenu]")||e.target.closest("#acBurger")){document.body.classList.toggle("sdOpen");return}
 if(e.target.id==="sdMask")document.body.classList.remove("sdOpen")});
(function(){document.body.classList.add("acs");var hd=$("header.top .hd");if(hd){var b=document.createElement("button");b.id="acBurger";b.type="button";b.innerHTML="☰";hd.insertBefore(b,hd.firstChild)}
 var lg=$("header.top .logo i");if(lg)lg.innerHTML=aci("book");
 var s=document.createElement("aside");s.id="side";document.body.appendChild(s);var m=document.createElement("div");m.id="sdMask";document.body.appendChild(m);var t2=document.createElement("nav");t2.id="acTab";document.body.appendChild(t2)})();
var nav0=nav;nav=function(){nav0();var hd=$("header.top");if(hd)document.documentElement.style.setProperty("--hh",hd.offsetHeight+"px");sdRender()};

/* ---------- แดชบอร์ดใหม่ ---------- */
var vDash0=vDash;
function dk(lb,v,ic,bg,fg,sub,cls,go){return'<div class="dk'+(cls?" "+cls:"")+'"'+(go?' data-dgo="'+go+'"':"")+'><div class="t"><i style="background:'+bg+";color:"+fg+'">'+aci(ic)+"</i>"+lb+"</div><b>"+symb()+fm(v)+"</b><small>"+(sub||"")+"</small></div>"}
function dChart(P,m){var W=640,H=260,P0=34,mx=1;for(var i=0;i<12;i++)mx=Math.max(mx,P.mR[i],P.mC[i]+P.mE[i]);var y=function(v){return H-28-Math.max(0,v)/mx*(H-48)},st=(W-40)/12,bw=Math.min(16,st/2-3),s='<svg viewBox="0 0 '+W+" "+H+'" class="dch">';
 [0,.25,.5,.75,1].forEach(function(f){var v=mx*f;s+='<line x1="36" x2="'+W+'" y1="'+y(v)+'" y2="'+y(v)+'" stroke="#F3EAE1"/><text x="30" y="'+(y(v)+4)+'" text-anchor="end">'+(mx>1?fs(v):"")+"</text>"});
 var pts=[],ny=function(v){return Math.max(8,Math.min(H-28,y(0)-v/mx*(H-48)))};
 for(var i=0;i<12;i++){var x=40+i*st+st/2,e=P.mC[i]+P.mE[i];s+='<rect x="'+(x-bw-1)+'" y="'+y(P.mR[i])+'" width="'+bw+'" height="'+(y(0)-y(P.mR[i]))+'" rx="4" fill="'+(i===m?"#C8714F":"#E59A72")+'"/><rect x="'+(x+1)+'" y="'+y(e)+'" width="'+bw+'" height="'+(y(0)-y(e))+'" rx="4" fill="#F3D9C9"/><text x="'+x+'" y="'+(H-8)+'" text-anchor="middle">'+MON.th[i]+"</text>";pts.push(x+","+ny(P.mNI[i]))}
 return s+'<polyline points="'+pts.join(" ")+'" fill="none" stroke="#3E8A5E" stroke-width="2.2"/>'+pts.map(function(p){var q=p.split(",");return'<circle cx="'+q[0]+'" cy="'+q[1]+'" r="3" fill="#fff" stroke="#3E8A5E" stroke-width="2"/>'}).join("")+"</svg>"}
function dDonut(P,m){var C=["#C8714F","#E59A72","#7FB596","#7DA6D2","#B39DDB","#E8C36A"],L=P.C.concat(P.E).map(function(r){return{n:r.a.th||r.a.c,v:r.m[m]||0}}).filter(function(r){return r.v>0}).sort(function(a,b){return b.v-a.v});
 if(L.length>6){var o=sum(L.slice(5).map(function(r){return r.v}));L=L.slice(0,5).concat([{n:"อื่น ๆ",v:o}])}var T=sum(L.map(function(r){return r.v}));
 if(!T)return'<div class="dem">ยังไม่มีค่าใช้จ่ายเดือนนี้</div>';var a0=-Math.PI/2,s='<div class="dnt"><svg viewBox="0 0 120 120">';
 L.forEach(function(d,i){var a1=a0+d.v/T*Math.PI*2-(L.length>1?.0001:0),r=46,c=60,l=a1-a0>Math.PI?1:0;if(L.length===1)s+='<circle cx="60" cy="60" r="46" stroke="'+C[0]+'" stroke-width="18" fill="none"/>';else s+='<path d="M'+(c+r*Math.cos(a0))+" "+(c+r*Math.sin(a0))+" A"+r+" "+r+" 0 "+l+" 1 "+(c+r*Math.cos(a1))+" "+(c+r*Math.sin(a1))+'" stroke="'+C[i]+'" stroke-width="18" fill="none"/>';a0=a1});
 s+='<text x="60" y="58" text-anchor="middle" font-size="14" font-weight="700" fill="#3B2F2A">'+fs(T)+'</text><text x="60" y="73" text-anchor="middle" font-size="9" fill="#8C7B70">บาท</text></svg><div class="dlg">';
 return s+L.map(function(d,i){return'<div><i style="background:'+C[i]+'"></i><span>'+esc(d.n)+"</span><em>"+Math.round(d.v/T*100)+"%</em></div>"}).join("")+"</div></div>"}
function dueTag(d){var n=Math.round((new Date(d+"T00:00:00")-new Date(today()+"T00:00:00"))/864e5);return n<0?'<span class="bd r">เลย '+(-n)+" วัน</span>":n<=7?'<span class="bd y">อีก '+n+" วัน</span>":'<span class="bd g">อีก '+n+" วัน</span>"}
vDash=function(){var td=today(),cy=+td.slice(0,4),y=ui.y||cy,m=y===cy?+td.slice(5,7)-1:11,P=plData(y),hr=new Date().getHours();
 var empty=!tx.length&&!docs.length&&!(jeM||[]).length&&!DEMO;
 var h='<div class="dhi"><div><h1>'+(hr<12?"สวัสดีตอนเช้าค่ะ":hr<17?"สวัสดีตอนบ่ายค่ะ":"สวัสดีตอนเย็นค่ะ")+"</h1><p>"+esc(cfg.name||"กิจการของฉัน")+" · ภาพรวมเดือน "+MON.th[m]+" "+(y+543)+'</p></div><select class="sm" id="yy">'+yearOpts()+"</select></div>";
 if(empty)h+='<div class="dwel"><b>เริ่มใช้ระบบบัญชีใน 3 ขั้น</b><div class="dws"><button data-dws="setup"><em>1</em>ตั้งค่ากิจการ<small>ชื่อ เลขภาษี VAT บัญชีเงิน</small></button><button data-dws="coa"><em>2</em>ผังบัญชี · ยอดยกมา<small>ใช้ผังมาตรฐานได้เลย</small></button><button data-dws="inv"><em>3</em>เปิดบิลแรก<small>ขายเงินเชื่อ / ขายเงินสด</small></button></div><a class="btn" href="?demo=1">ลองดูข้อมูลตัวอย่าง</a></div>';
 var inv=docs.filter(function(d){return d.type==="inv"&&d.st!=="void"}).map(function(d){return{d:d,l:invLeft(d)}}).filter(function(o){return o.l>.01}),ar=sum(inv.map(function(o){return o.l})),ov=inv.filter(function(o){return o.d.due&&o.d.due<td});
 var pi=docs.filter(function(d){return d.type==="pi"&&d.st!=="void"}).map(function(d){return{d:d,l:apLeft(d)}}).filter(function(o){return o.l>.01}),ap=sum(pi.map(function(o){return o.l})),ap7=pi.filter(function(o){return o.d.due&&o.d.due<=addDays(td,7)});
 var A=acctData(y).filter(function(o){return!/^chq/.test(o.id)}),cash=sum(A.map(function(o){return o.end})),c0=sum(A.map(function(o){return m?o.close[m-1]:o.open}));
 var r0=m?P.mR[m-1]:0,chg=r0?Math.round((P.mR[m]-r0)/Math.abs(r0)*1000)/10:0;
 h+='<div class="dkp">'+dk("รายได้เดือนนี้ (ก่อน VAT)",P.mR[m],"bill","rgba(255,255,255,.22)","#fff",r0?(chg>=0?"▲ ":"▼ ")+Math.abs(chg)+"% จากเดือนก่อน":"เดือนก่อนยังไม่มีรายได้","hot","sell|o_ar")+
  dk("ลูกหนี้ค้างรับ",ar,"recv","#E2EEF9","#3B73A8",ov.length?'<span class="r">เลยกำหนด '+ov.length+" ใบ · "+fm(sum(ov.map(function(o){return o.l})))+"</span>":inv.length+" ใบ","","sell|o_ar")+
  dk("เจ้าหนี้ค้างจ่าย",ap,"pay","#FFF3D6","#A77A12",ap7.length?"ครบกำหนดใน 7 วัน "+ap7.length+" ใบ":pi.length+" ใบ","","buyG|o_ap")+
  dk("เงินสด + ธนาคาร",cash,"bank","#DDEFE3","#3E8A5E",'<span class="'+(cash>=c0?"g":"r")+'">'+(cash>=c0?"▲ ":"▼ ")+fm(Math.abs(cash-c0))+" จากต้นเดือน</span>","","money|allTx")+"</div>";
 h+='<div class="drw r2"><div class="dc"><h3>รายได้ · ค่าใช้จ่าย · กำไร ปี '+(y+543)+'<small>บาท</small></h3><div class="dlgd"><span><i style="background:#E59A72"></i>รายได้</span><span><i style="background:#F3D9C9"></i>ค่าใช้จ่าย</span><span><i style="background:#3E8A5E;height:3px"></i>กำไรสุทธิ</span></div>'+dChart(P,m)+"</div>"+
  '<div class="dc"><h3>ค่าใช้จ่ายตามบัญชี<small>'+MON.th[m]+" "+String(y+543).slice(2)+"</small></h3>"+dDonut(P,m)+"</div>"+
  '<div class="dc"><h3>ทำต่อได้เลย</h3><div class="dqa"><button data-dq="inv" style="background:#FBE9DF;color:#C8714F"><i>'+aci("bill")+'</i>เปิดบิลขาย</button><button data-dq="pi" style="background:#FFF3D6;color:#A77A12"><i>'+aci("cart")+'</i>บันทึกซื้อ / ค่าใช้จ่าย</button><button data-dq="ar" style="background:#E2EEF9;color:#3B73A8"><i>'+aci("recv")+'</i>รับชำระหนี้</button><button data-dq="ap" style="background:#FCE5EA;color:#C04E6A"><i>'+aci("pay")+'</i>จ่ายชำระหนี้</button><button data-dq="jv" style="background:#DDEFE3;color:#3E8A5E"><i>'+aci("book")+'</i>บันทึกสมุดรายวัน</button><button data-dq="vat" style="background:#ECE6F7;color:#7357A8"><i>'+aci("tax")+"</i>ภาษี ภ.พ.30</button></div></div></div>";
 var arT=inv.slice().sort(function(a,b){return(a.d.due||"9")<(b.d.due||"9")?-1:1}).slice(0,6);
 h+='<div class="drw r3"><div class="dc"><h3>ลูกหนี้ต้องติดตาม<small>เรียงตามวันครบกำหนด</small></h3>'+(arT.length?'<div class="dtbw"><table class="dtbl"><tr><th>ลูกค้า</th><th>เลขที่</th><th>ครบกำหนด</th><th class="n">ค้างรับ</th><th></th></tr>'+arT.map(function(o){return'<tr data-dpd="'+o.d.id+'"><td>'+esc((o.d.cu||{}).n||"-")+"</td><td>"+esc(o.d.no||"")+"</td><td>"+(o.d.due?dDisp(o.d.due):"-")+'</td><td class="n">'+fm(o.l)+"</td><td>"+(o.d.due?dueTag(o.d.due):"")+"</td></tr>"}).join("")+"</table></div>":'<div class="dem">ไม่มีลูกหนี้ค้างรับ</div>')+"</div>";
 h+='<div class="dc">'+todoCard().replace('class="card todo" style="margin-bottom:14px"','class="todo"')+"</div>";
 h+='<div class="dc"><h3>เงินแต่ละบัญชี</h3>'+A.map(function(o){var c=/สด|cash/i.test(o.n);return'<div class="dac" data-acb="'+o.id+'"><i style="background:'+(c?"#FFF3D6;color:#A77A12":"#DDEFE3;color:#3E8A5E")+'">'+aci(c?"cash":"bank")+"</i><div>"+esc(o.n)+"<small>"+acCode(o.id)+"</small></div><b>"+fm(o.end)+"</b></div>"}).join("")+
  '<h3 style="margin-top:14px">กำไรขาดทุนเดือนนี้</h3><div class="dpl"><div><span>รายได้</span><b>'+fm(P.mR[m])+'</b></div><div class="s"><span>ต้นทุนขาย</span><span>'+fm(-P.mC[m])+'</span></div><div class="s"><span>ค่าใช้จ่าย</span><span>'+fm(-P.mE[m])+'</span></div><div class="tt"><span>กำไรสุทธิ</span><span class="'+(P.mNI[m]>=0?"g":"r")+'">'+fm(P.mNI[m])+"</span></div></div></div></div>";
 return h};
document.addEventListener("click",function(e){var q=e.target.closest("[data-dq]");if(q){var k=q.dataset.dq;if(k==="inv")docDlg(null,"inv");else if(k==="pi")whatDlg();else if(k==="ar")goSub(["","bill",{bf:"ar"}]);else if(k==="ap")goSub(["","buy",{pf:"open"}]);else if(k==="jv")jeDlg(null,"jv");else if(k==="vat")goSub(["","vat"]);return}
 var w=e.target.closest("[data-dws]");if(w){var s=w.dataset.dws;if(s==="setup")setupDlg();else if(s==="coa")goSub(["","ob",{ob:"gl"}]);else docDlg(null,"inv");return}
 var g=e.target.closest("[data-dgo]");if(g&&!e.target.closest("[data-acb]")){var p=g.dataset.dgo.split("|");pickMenu();var G=MENU.filter(function(x){return x[0]===p[0]})[0];if(G){var sb=G[2].filter(function(x){return x[0]===p[1]})[0]||G[2][0];goSub(sb)}return}
 var r=e.target.closest("[data-dpd]");if(r){var d=docById(r.dataset.dpd);if(d)docDlg(d)}});
