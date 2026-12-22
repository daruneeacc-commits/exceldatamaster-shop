/* ห้องเรียน: ตารางแบบ Excel จริง (22 ธ.ค. 2026)
 * หน้า practice/index.html ยังเป็นคนตรวจคำตอบ คะแนน และล็อกสมาชิกเหมือนเดิม ไฟล์นี้แค่แสดงตารางและส่งสูตรกลับไปตรวจ
 * ถ้าไฟล์นี้โหลดไม่ได้ หน้าเว็บใช้ตารางแบบเดิมต่อ */
import {makeSheet} from './engine.js?v=1';
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const PINK='#FFE3EA',GREEN='#DDF3E4',HEAD='#F1F1F1';
const MKEY='edm-practice-menu-v1';
const A=(r,c)=>{let s='';c++;while(c>0){s=String.fromCharCode(65+(c-1)%26)+s;c=Math.floor((c-1)/26)}return s+(r+1)};
const RC=a=>{const m=/^([A-Z]+)(\d+)$/.exec(a);let c=0;for(const x of m[1])c=c*26+x.charCodeAt(0)-64;return[+m[2]-1,c-1]};

/* ---------- บทเรียนกดเมนูจริง: ใบแจ้งหนี้ 2 ชีต ---------- */
const INV='ใบแจ้งหนี้',BILL='บิล';
const BILLS=[['INV-2026-001','ร้านบ้านสวน','เทมเพลตบัญชีรายรับรายจ่าย',1,390],['INV-2026-001','ร้านบ้านสวน','เทมเพลตสต๊อกสินค้า',1,490],['INV-2026-002','ร้านเครื่องเขียนใจดี','กระดาษ A4 80 แกรม (รีม)',10,125],['INV-2026-002','ร้านเครื่องเขียนใจดี','หมึกพิมพ์',4,250],['INV-2026-002','ร้านเครื่องเขียนใจดี','แฟ้มสันกว้าง 3 นิ้ว',12,65],['INV-2026-003','คุณสมชาย','ติดตั้งระบบเงินเดือน',1,1500],['INV-2026-003','คุณสมชาย','อบรมการใช้งาน (ชั่วโมง)',2,500],['INV-2026-004','คาเฟ่ริมทาง','เมล็ดกาแฟคั่วกลาง 1 กก.',5,650],['INV-2026-004','คาเฟ่ริมทาง','นมสด 2 ลิตร',12,95],['INV-2026-004','คาเฟ่ริมทาง','แก้วกระดาษ 12 oz (แพ็ก)',6,120],['INV-2026-004','คาเฟ่ริมทาง','ไซรัปคาราเมล',2,280]];
const LAST=BILLS.length+1;
const cells=rows=>Object.fromEntries(rows.map((r,i)=>[i,Object.fromEntries(r.map((v,j)=>[j,v===''?null:{v}]).filter(x=>x[1]))]));
const menuBook=id=>({id,name:'ใบแจ้งหนี้',sheetOrder:['inv','bill'],styles:{},sheets:{
  inv:{id:'inv',name:INV,rowCount:40,columnCount:14,defaultColumnWidth:84,columnData:{0:{w:180},1:{w:150},2:{w:92},3:{w:104}},cellData:cells([['ใบแจ้งหนี้'],['เลขที่บิล'],['ลูกค้า'],['รายการ','จำนวน','ราคา','รวม'],[],[],[],[],['รวมเป็นเงิน'],['ส่วนลด','','',130],['VAT 7%'],['ยอดชำระ'],['ตัวหนังสือ']])},
  bill:{id:'bill',name:BILL,rowCount:40,columnCount:14,defaultColumnWidth:84,columnData:{0:{w:120},1:{w:150},2:{w:190},5:{w:96}},cellData:cells([['เลขที่บิล','ลูกค้า','รายการ','จำนวน','ราคา','รวม'],...BILLS])}}});
function menuSteps(U){
  const sh=n=>U.getActiveWorkbook().getSheetByName(n);
  const rg=(n,a)=>{const s=sh(n);if(!s)throw Error(`ไม่พบชีต ${n} กด "เริ่มตารางใหม่" เพื่อเอาชีตกลับมา`);return s.getRange(a)};
  const val=(n,a)=>{const v=rg(n,a).getValue();return v===undefined||v===''?null:v};
  const fx=(n,a)=>(rg(n,a).getFormula()||'').replace(/\$|\s/g,'').toUpperCase();
  const near=(a,b)=>typeof a==='number'&&typeof b==='number'?Math.abs(a-b)<.005:a===b;
  const bills=()=>{const o=[];for(let r=2;r<=LAST;r++)o.push([...'ABCDE'].map(c=>val(BILL,c+r)));return o};
  const show=v=>v===null?'ว่าง':typeof v==='number'?v.toLocaleString('en-US',{maximumFractionDigits:2}):v;
  /* เฉลยคิดจากข้อมูลในตารางตอนนั้น */
  const want=()=>{const no=val(INV,'B2'),L=bills().filter(b=>b[0]===no),sum=L.reduce((s,b)=>s+b[3]*b[4],0),d=val(INV,'D10')||0,vat=(sum-d)*.07;return{L,sum,vat,net:sum-d+vat}};
  function need(n,a,exp,refs=[]){
    const f=fx(n,a),v=val(n,a);
    if(!f)return v===null?`ช่อง ${a} ในชีต ${n} ยังว่างอยู่`:`ช่อง ${a} เป็นค่าที่พิมพ์เอง ต้องใส่เป็นสูตรที่ขึ้นต้นด้วย =`;
    if(typeof v==='string'&&v.startsWith('#'))return`ช่อง ${a} ขึ้น ${v} ${{'#NAME?':'เช็กการสะกดชื่อสูตร','#REF!':'มีเซลล์ที่อ้างถึงหายไป','#SPILL!':'มีข้อมูลขวางช่องที่ผลจะไหลลงมา','#VALUE!':'ช่วงในสูตรยาวไม่เท่ากันหรือชนิดข้อมูลไม่ตรง','#N/A':'หาค่าไม่เจอ'}[v]||'ลองเช็กสูตรอีกครั้ง'}`;
    const m=refs.find(r=>!f.includes(r));if(m)return`สูตรใน ${a} ยังไม่ได้อ้างถึง ${m} ถ้าพิมพ์ค่าลงไปตรง ๆ พอเปลี่ยนบิลแล้วจะไม่เปลี่ยนตาม`;
    if(!near(v,exp))return`ช่อง ${a} ได้ ${show(v)} แต่ควรได้ ${show(exp)}`;
  }
  const hasBill=()=>want().L.length?undefined:'เลือกเลขบิลที่ B2 ในชีต ใบแจ้งหนี้ ก่อน';
  const cName=()=>hasBill()||need(INV,'B3',want().L[0][1],['B2']);
  function cList(){const w=want(),f=fx(INV,'A5'),e=hasBill()||(f&&!f.includes('FILTER(')?'ข้อนี้ให้ใช้สูตร FILTER ที่ A5':need(INV,'A5',w.L[0][2],['B2']));if(e)return e;
    for(let i=0;i<w.L.length;i++)for(const[c,x]of[['A',w.L[i][2]],['B',w.L[i][3]],['C',w.L[i][4]],['D',w.L[i][3]*w.L[i][4]]])if(!near(val(INV,c+(5+i)),x))return`ช่อง ${c}${5+i} ได้ ${show(val(INV,c+(5+i)))} แต่ควรได้ ${show(x)} ช่วงแรกของ FILTER ต้องครอบ C ถึง F และทุกแถว`}
  const cSum=()=>hasBill()||need(INV,'D9',want().sum),cVat=()=>hasBill()||need(INV,'D11',want().vat,['D9','D10']),cNet=()=>hasBill()||need(INV,'D12',want().net,['D9','D10','D11']);
  const cTxt=()=>{const e=cNet();if(e)return e;const f=fx(INV,'B13');if(!f)return'ช่อง B13 ยังไม่มีสูตร';if(!/BAHTTEXT\(.*D12/.test(f))return'ใช้ BAHTTEXT กับช่อง D12';const v=val(INV,'B13');if(!/(บาท|สตางค์)/.test(v||''))return`ช่อง B13 ได้ ${show(v)}`};
  function cTot(){for(let r=2;r<=LAST;r++){const e=need(BILL,'F'+r,val(BILL,'D'+r)*val(BILL,'E'+r),['D'+r,'E'+r]);if(e)return e}}
  const set=(n,a,f)=>rg(n,a).setValue(f.startsWith('=')?{f}:f);
  const S=[
   [BILL,'F2',()=>need(BILL,'F2',val(BILL,'D2')*val(BILL,'E2'),['D2','E2']),()=>set(BILL,'F2','=D2*E2')],
   [BILL,'F2',cTot,()=>{for(let r=2;r<=LAST;r++)set(BILL,'F'+r,`=D${r}*E${r}`)}],
   [INV,'A1:D1',()=>{if(!rg(INV,'A1:D1').isMerged())return'ยังไม่ได้ผสาน A1:D1 เป็นช่องเดียว';if(rg(INV,'A1').getHorizontalAlignment()!=='center')return'ผสานแล้ว เหลือจัดกึ่งกลาง (Horizontal Align › Center)'},()=>{rg(INV,'A1:D1').merge();rg(INV,'A1').setHorizontalAlignment('center')}],
   [INV,'B2',()=>{const v=rg(INV,'B2').getDataValidation();if(!v)return'B2 ยังไม่มีรายการให้เลือก';const m=v.getCriteriaValues().join(' ').replace(/[$']/g,'').toUpperCase().match(/บิล!A(\d+):A(\d+)/);if(!m)return'ตัวเลือกต้องมาจากช่วงในชีตบิล คอลัมน์ A';if(+m[1]>2||+m[2]<LAST)return`ช่วงยังไม่ครบ ต้องเริ่มแถว 2 ถึงแถว ${LAST}`;if(!want().L.length)return'ได้รายการแล้ว กดลูกศรที่ B2 เลือก INV-2026-002'},()=>{rg(INV,'B2').setDataValidation(U.newDataValidation().requireValueInRange(rg(BILL,`$A$2:$A$${LAST}`)).build());if(!want().L.length)set(INV,'B2','INV-2026-002')}],
   [INV,'B3',cName,()=>set(INV,'B3',`=XLOOKUP(B2,บิล!A2:A${LAST},บิล!B2:B${LAST},"ไม่พบบิล")`)],
   [INV,'A5',cList,()=>set(INV,'A5',`=FILTER(บิล!C2:F${LAST},บิล!A2:A${LAST}=B2)`)],
   [INV,'D9',()=>{const e=cSum();if(e)return e;if(!fx(INV,'D9').includes('D8'))return'รวมให้ถึง D8 เผื่อบิลที่มี 4 รายการ'},()=>set(INV,'D9','=SUM(D5:D8)')],
   [INV,'D11',cVat,()=>set(INV,'D11','=(D9-D10)*7%')],
   [INV,'D12',cNet,()=>set(INV,'D12','=D9-D10+D11')],
   [INV,'B13',cTxt,()=>set(INV,'B13','=BAHTTEXT(D12)')],
   [INV,'C5:D12',()=>{for(const a of['C5','D5','D9','D10','D11','D12'])if(!/#,##0\.00/.test(rg(INV,a).getNumberFormat()||''))return`ช่อง ${a} ยังไม่เป็นรูปแบบ 1,234.00`},()=>rg(INV,'C5:D12').setNumberFormat('#,##0.00')],
   [INV,'A4:D4',()=>{for(const c of'ABCD'){const s=rg(INV,c+'4').getCellStyleData()||{};if(!s.bg?.rgb||/^(#fff(fff)?|rgb\(255, ?255, ?255\))$/i.test(s.bg.rgb))return`ช่อง ${c}4 ยังไม่มีสีพื้น`;if(s.bl!==1)return`ช่อง ${c}4 ยังไม่เป็นตัวหนา`}},()=>{rg(INV,'A4:D4').setBackgroundColor('#F9C6D3').setFontWeight('bold')}],
   [INV,'B2',()=>val(INV,'B2')!=='INV-2026-004'?'เลือกบิล INV-2026-004 ที่ B2 ก่อน':cTot()||cName()||cList()||cSum()||cVat()||cNet()||cTxt(),()=>set(INV,'B2','INV-2026-004')]];
  return S.map(([n,a,c,d])=>({n,a,d,test(){try{return c()||null}catch(e){return e.message}}}));
}

/* ---------- ตัวแสดงตาราง ----------
 * P = {el,mobile,XL,toSheet,isD,info(i),onFormula(src),onSubmit(),onPick(a),onSheet(diff),onMenu(ok,msg,loud)} */
export function openRoom(P){
  const U=makeSheet({container:P.el,mobile:P.mobile});
  if(P.mobile)keepView(U);
  const cur=()=>U.getActiveWorkbook();
  const cell=a=>cur().getActiveSheet().getRange(a);
  const STEPS=menuSteps(U);
  let on=null,seq=0,busy=true,tm=0;

  function build(I){
    const{e,done,wb,ws,fx}=I,ck=e.k==='click',sh=Object.assign(P.toSheet(e.d),wb?ws:{}),F={},cd={},wide={},n=e.d.length,m=Math.max(...e.d.map(r=>r.length));
    (e.pre||[]).forEach(([a,f])=>{F[a]=fx(a)||f});const mine=fx(e.c);if(!ck&&mine&&mine.startsWith('='))F[e.c]=mine;else if(wb)F[e.c]=e.a;
    const put=(a,o)=>{const[r,c]=RC(a);(cd[r]||(cd[r]={}))[c]=Object.assign(cd[r][c]||{},o)};
    const base={ff:'Arial',fs:11,vt:2};
    for(const a in sh){if(F[a])continue;const v=sh[a];put(a,typeof v==='boolean'?{v:v?1:0,t:3}:typeof v==='number'?{v,t:2}:{v:String(v),t:1})}
    for(const a in F)put(a,{f:F[a]});
    if(!ck)for(let r=0;r<n;r++)for(let c=0;c<m;c++){const a=A(r,c),s={...base};
      if(r===0||(e.hr||[]).includes(a)){s.bl=1;s.bg={rgb:HEAD}}
      if(P.isD(e,a)&&r>0)s.n={pattern:'dd/mm/yyyy'};
      if(a===e.c&&!wb)s.bg={rgb:done?GREEN:PINK};
      else if(wb&&e.dl&&e.dl[a])s.bg={rgb:'#FFF6D6'};
      /* ผลลัพธ์ทศนิยมยาว แสดง 2 ตำแหน่ง กันตารางโชว์เป็น 2.27E+00 */
      if(!s.n&&(F[a]||a===e.c)){const v=P.XL.run(a===e.c?e.a:F[a],P.base(e)).v;if(typeof v==='number'&&Math.abs(v*1e4-Math.round(v*1e4))>1e-6)s.n={pattern:'0.00'}}
      put(a,{s})}
    for(let c=0;c<m;c++){let w=0;for(let r=0;r<n;r++){const v=sh[A(r,c)];if(F[A(r,c)])w=Math.max(w,9);if(v!==undefined&&!(e.cs&&e.cs[A(r,c)]))w=Math.max(w,String(v).replace(/[\u0E31\u0E34-\u0E3A\u0E47-\u0E4E]/g,'').length)}wide[c]={w:Math.max(P.mobile?76:92,Math.min(230,Math.round(w*8.4+22)))}}
    return{id:'ex'+(++seq),name:'practice',sheetOrder:['s'],styles:{},sheets:{s:{id:'s',name:'Sheet1',rowCount:Math.max(30,n+12),columnCount:Math.max(12,m+4),defaultColumnWidth:84,defaultRowHeight:26,cellData:cd,columnData:wide,mergeData:Object.entries(e.cs||{}).map(([a,k])=>{const[r,c]=RC(a);return{startRow:r,endRow:r,startColumn:c,endColumn:c+k-1}})}}};
  }
  function dress(I){const{e,wb}=I,bl=[];
    e.d.forEach((r,i)=>r.forEach((v,j)=>{if(typeof v==='boolean')bl.push([i,j])}));
    if(bl.length){const r0=Math.min(...bl.map(x=>x[0])),r1=Math.max(...bl.map(x=>x[0])),c0=Math.min(...bl.map(x=>x[1])),c1=Math.max(...bl.map(x=>x[1]));cell(A(r0,c0)+':'+A(r1,c1)).setDataValidation(U.newDataValidation().requireCheckbox('TRUE','FALSE').build())}
    if(wb)for(const a in e.dl||{}){const k=e.dl[a];cell(a).setDataValidation(U.newDataValidation().requireValueInRange(cell(k[0]+':'+k[k.length-1])).build())}}
  function swap(data){const o=cur();U.createWorkbook(data);if(o)U.disposeUnit(o.getId())}
  const loadMenu=()=>{try{const o=JSON.parse(localStorage.getItem(MKEY)||'null');if(o&&o.sheets){o.id='menu'+(++seq);return o}}catch(x){}return menuBook('menu'+(++seq))};
  const saveMenu=()=>{try{localStorage.setItem(MKEY,JSON.stringify(cur().save()))}catch(x){}};

  async function show(i,force){
    const I=P.info(i),mode=I.e.k==='menu'?'menu':I.wb?'wb':'ex';
    if(on&&!force&&on.mode===mode&&(mode==='menu'?on.i===i:on.i===i)){if(mode==='ex'&&I.done&&!on.done){on.done=true;if(I.e.k!=='click')cell(I.e.c).setBackgroundColor(GREEN)}return}
    const my={i,mode,done:I.done,I};
    if(mode==='menu'){
      busy=true;const keep=on&&on.mode==='menu'&&!force;on=my;if(!keep)swap(force==='reset'?menuBook('menu'+(++seq)):loadMenu());
      if(I.locked){busy=false;return}
      await wait(keep?50:900);if(on!==my)return;
      /* ข้ามขั้นมาก็ทำต่อได้: เติมขั้นก่อนหน้าที่ยังไม่มีในตารางให้ */
      for(let k=0;k<I.e.m;k++)if(STEPS[k].test()){try{STEPS[k].d()}catch(x){}await wait(350);if(on!==my)return}
      busy=false;later();return}
    busy=true;on=my;swap(build(I));dress(I);
    try{cell(I.e.k==='click'?'A1':mode==='wb'?'A2':I.e.c).activate()}catch(x){}
    await wait(400);if(on!==my)return;
    if(mode==='ex'&&I.e.k!=='click'){const[r,c]=RC(I.e.c);try{await U.executeCommand('sheet.command.scroll-to-cell',{range:{startRow:r,endRow:r,startColumn:c,endColumn:c}});if(P.mobile&&c>2)cur().getActiveSheet().scrollToCell(0,c-1)}catch(x){}}
    if(on===my)busy=false;
  }
  const raw=a=>{const r=cell(a),f=r.getFormula();if(f)return f;const v=r.getValue();return v===null||v===undefined?'':String(v)};
  /* ปุ่มตรวจคำตอบ */
  async function check(){
    if(!on||on.I.locked)return;const my=on;
    busy=true;try{if(cur().isCellEditing())await cur().endEditingAsync(true)}catch(x){}await wait(250);busy=false;if(on!==my)return;
    if(on.mode==='menu'){const m=STEPS[on.I.e.m].test();P.onMenu(!m,m,true);return}
    if(on.mode==='ex'&&on.I.e.k!=='click'){P.onFormula(raw(on.I.e.c));P.onSubmit()}
  }
  async function answer(){if(!on)return;busy=true;
    if(on.mode==='menu'){const s=STEPS[on.I.e.m];try{cur().getSheetByName(s.n).activate();s.d();cur().getSheetByName(s.n).getRange(s.a).activate()}catch(x){}await wait(800);busy=false;P.onMenu(!s.test(),s.test(),true);later()}
    else{cell(on.I.e.c).setValue({f:on.I.e.a});busy=false}}
  function collect(){const{e}=on.I,skip=P.skip(e),d={};
    e.d.forEach((r,i)=>{if(i>0)r.forEach((b,j)=>{const a=A(i,j);if(skip[a])return;let v=cell(a).getValue();if(v===undefined||v===null)v='';if(typeof b==='boolean')v=v===true||v===1||v==='TRUE'||v==='1';if(v!==(b??''))d[a]=v})});P.onSheet(d)}
  function later(){clearTimeout(tm);tm=setTimeout(()=>{if(!on||busy||on.I.locked)return;
    if(on.mode==='wb')collect();
    else if(on.mode==='menu'){if(cur().isCellEditing())return;const m=STEPS[on.I.e.m].test();P.onMenu(!m,m,false);saveMenu()}},500)}
  U.addEvent(U.Event.CommandExecuted,later);
  U.addEvent(U.Event.SheetEditEnded,ev=>{if(busy||!on||on.mode!=='ex'||on.done||!ev.isConfirm||on.I.locked||on.I.e.k==='click')return;if(A(ev.row,ev.column)!==on.I.e.c)return;const my=on;
    setTimeout(()=>{if(on!==my||on.done)return;const s=raw(my.I.e.c);P.onFormula(s);if(s.trim())P.onSubmit()},200)});
  U.addEvent(U.Event.SelectionMoveEnd,ev=>{if(busy||!on||on.done||on.I.locked||on.I.e.k!=='click')return;const s=ev.selections&&ev.selections[0];if(s)P.onPick(A(s.startRow,s.startColumn))});
  return{show,check,answer,get mode(){return on&&on.mode},U,STEPS,raw};
}

/* มือถือ: พอเปิดแป้นพิมพ์ ตัวตารางเลื่อนไปไกลจนไม่เห็นข้อมูล (มันคิดว่าใช้เต็มจอ) จึงเลื่อนกลับมาที่ช่องที่กำลังพิมพ์ */
function keepView(U){U.addEvent(U.Event.BeforeCommandExecute,ev=>{if(ev.id==='sheet.command.set-scroll-relative'&&Math.abs((ev.params||{}).offsetY||0)>400)ev.cancel=true});U.addEvent(U.Event.SheetEditStarted,ev=>{const back=()=>{try{const s=U.getActiveWorkbook().getActiveSheet(),t=s.getScrollState();if(t.sheetViewStartRow>Math.max(0,ev.row-2)||t.sheetViewStartRow<ev.row-9)s.scrollToCell(Math.max(0,ev.row-6),Math.max(0,ev.column-2))}catch(x){}};[30,250,600].forEach(ms=>setTimeout(back,ms))})}

/* ---------- สมุดลองเอง (หน้า /practice/sheet/) ---------- */
export function openBook({el,mobile,load,save}){
  const U=makeSheet({container:el,mobile});let n=0;if(mobile)keepView(U);
  const open=c=>{const o=U.getActiveWorkbook(),cd={};
    if(c&&c.sheets)U.createWorkbook(Object.assign(c,{id:'book'+(++n)}));
    else{for(const a in c||{}){const[r,k]=RC(a),v=c[a];(cd[r]||(cd[r]={}))[k]=typeof v==='string'&&v.startsWith('=')?{f:v}:typeof v==='boolean'?{v:v?1:0,t:3}:typeof v==='number'?{v,t:2}:{v:String(v),t:1}}
      U.createWorkbook({id:'book'+(++n),name:'สมุดลองเอง',sheetOrder:['s'],styles:{},sheets:{s:{id:'s',name:'Sheet1',rowCount:200,columnCount:26,defaultColumnWidth:92,defaultRowHeight:26,cellData:cd}}});
      for(const a in c||{})if(typeof c[a]==='boolean')U.getActiveWorkbook().getActiveSheet().getRange(a).setDataValidation(U.newDataValidation().requireCheckbox('TRUE','FALSE').build())}
    if(o)U.disposeUnit(o.getId())};
  open(load());let t;const sv=()=>{clearTimeout(t);t=setTimeout(()=>save(U.getActiveWorkbook().save()),700)};
  U.addEvent(U.Event.CommandExecuted,sv);
  return{open:c=>{open(c);sv()},U};
}
