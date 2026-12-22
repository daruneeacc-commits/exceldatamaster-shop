/* ห้องเรียน: ตารางแบบ Excel จริง (22 ธ.ค. 2026)
 * หน้า practice/index.html ยังเป็นคนตรวจคำตอบ คะแนน และล็อกสมาชิกเหมือนเดิม ไฟล์นี้แค่แสดงตารางและส่งสูตรกลับไปตรวจ
 * ถ้าไฟล์นี้โหลดไม่ได้ หน้าเว็บใช้ตารางแบบเดิมต่อ */
import {makeSheet} from './engine.js?v=2';
import {makeRibbon} from './ribbon.js?v=1';
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const PINK='#FFE3EA',GREEN='#DDF3E4',HEAD='#F1F1F1';
const MKEY={inv:'edm-practice-menu-v1',tips:'edm-practice-tips-v1'};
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

/* ---------- บทเคล็ดลับ 8 ขั้น: ลากสูตร ล็อกเซลล์ ตั้งชื่อช่วง แสดงสูตร แปลงเป็นค่า ตรึงหัว ---------- */
const TIP='ขาย',ROWS=[2,3,4,5,6];
const tipBook=id=>({id,name:'เคล็ดลับสูตร',sheetOrder:['t'],styles:{},sheets:{t:{id:'t',name:TIP,rowCount:60,columnCount:14,defaultColumnWidth:84,columnData:{0:{w:130},6:{w:96}},cellData:(()=>{const c=cells([['สินค้า','จำนวน','ราคา','ยอดขาย','VAT','','ค่าคงที่',''],['เสื้อยืด',12,190],['หมวกปีก',7,250],['ถุงผ้า',20,89],['แก้วเก็บเย็น',5,320],['พวงกุญแจ',31,45],['รวม'],['เฉลี่ย']]);
  c[0][6]={v:'อัตรา VAT'};c[0][7]={v:.07,t:2,s:{n:{pattern:'0%'}}};c[1][3]={f:'=B2*C2'};for(const k of[0,1,2,3,4])c[0][k].s={bl:1,bg:{rgb:HEAD}};return c})()}}});
function tipSteps(U){
  const sh=()=>{const s=U.getActiveWorkbook().getSheetByName(TIP);if(!s)throw Error(`ไม่พบชีต ${TIP} กด "เริ่มตารางใหม่" เพื่อเอาชีตกลับมา`);return s};
  const rg=a=>sh().getRange(a),val=a=>{const v=rg(a).getValue();return v===undefined||v===''?null:v},raw=a=>(rg(a).getFormula()||'').replace(/\s/g,'').toUpperCase(),near=(a,b)=>typeof a==='number'&&Math.abs(a-b)<.005;
  const amt=r=>val('B'+r)*val('C'+r),sum=()=>ROWS.reduce((s,r)=>s+amt(r),0),names=()=>U.getActiveWorkbook().getDefinedNames();
  const isF=(a,exp)=>!raw(a)?(val(a)===null?`ช่อง ${a} ยังว่างอยู่`:`ช่อง ${a} เป็นค่าที่พิมพ์เอง ต้องเป็นสูตรที่ขึ้นต้นด้วย =`):near(val(a),exp)?null:`ช่อง ${a} ได้ ${val(a)} ยังไม่ตรง ลองเช็กสูตรอีกครั้ง`;
  const first=L=>{for(const f of L){const m=f();if(m)return m}return null};
  const set=(a,f)=>rg(a).setValue({f});
  return[
   ['D2',()=>first(ROWS.map(r=>()=>isF('D'+r,amt(r)))),()=>ROWS.forEach(r=>set('D'+r,`=B${r}*C${r}`))],
   ['E2',()=>first(ROWS.map(r=>()=>{const f=raw('E'+r);if(f&&/H\d/.test(f.replace(/\$/g,''))&&!/H\$1/.test(f))return`สูตรใน E${r} ยังไม่ได้ล็อก H1 พิมพ์เป็น $H$1 แล้วลากลงใหม่`;if(f&&!/H\$1/.test(f))return`สูตรใน E${r} ต้องดึงอัตราจาก $H$1`;return isF('E'+r,val('D'+r)*val('H1'))})),()=>ROWS.forEach(r=>set('E'+r,`=D${r}*$H$1`))],
   ['D7',()=>isF('D7',sum())||(/SUM\(/.test(raw('D7'))?null:'ข้อนี้ลองใช้ SUM ที่ D7'),()=>set('D7','=SUM(D2:D6)')],
   ['D2',()=>{const n=names().find(x=>x.getName().toLowerCase()==='sales');if(!n)return'ยังไม่มีชื่อ Sales';return/D2:D6$/.test(n.getFormulaOrRefString().replace(/\$/g,'').toUpperCase())?null:'ชื่อ Sales ต้องชี้ไปที่ D2:D6'},()=>{const w=U.getActiveWorkbook(),o=names().find(x=>x.getName().toLowerCase()==='sales');if(o)w.deleteDefinedName(o.getName());w.insertDefinedName('Sales',`${TIP}!$D$2:$D$6`)}],
   ['D8',()=>isF('D8',sum()/5)||(/SALES/.test(raw('D8'))?null:'ค่าถูกแล้ว ลองเปลี่ยน D2:D6 ในสูตรเป็นคำว่า Sales'),()=>set('D8','=AVERAGE(Sales)')],
   ['A1',()=>U.showFormulas()?null:'ตารางยังแสดงตัวเลขอยู่ กด Formulas › Show Formulas',()=>U.showFormulas(true)],
   ['G2',()=>first(ROWS.map(r=>()=>raw('G'+r)?`ช่อง G${r} ยังเป็นสูตรอยู่ ลบแล้ววางใหม่แบบ Values`:val('G'+r)===null?`ช่อง G${r} ยังว่างอยู่`:near(val('G'+r),amt(r))?null:`ช่อง G${r} ยังไม่ตรงกับ D${r}`)),()=>ROWS.forEach(r=>rg('G'+r).setValue({v:amt(r),t:2,f:null}))],
   ['A1',()=>{const f=sh().getFreeze();return f&&f.ySplit===1?null:'แถวแรกยังไม่ถูกตรึง'},()=>sh().setFrozenRows(1)]
  ].map(([a,c,d],i)=>({n:TIP,a,d,view:i===5,test(){try{return c()||null}catch(e){return e.message}}}));
}

/* ---------- ตัวแสดงตาราง ----------
 * P = {el,mobile,XL,toSheet,isD,info(i),onFormula(src),onSubmit(),onPick(a),onSheet(diff),onMenu(ok,msg,loud)} */
export function openRoom(P){
  const U=makeSheet({container:P.el,mobile:P.mobile,toolbar:false});
  if(P.mobile)keepView(U);
  const cur=()=>U.getActiveWorkbook();
  const cell=a=>cur().getActiveSheet().getRange(a);
  const BOOK={inv:{steps:menuSteps(U),make:menuBook},tips:{steps:tipSteps(U),make:tipBook}},bkOf=e=>e.bk||'inv',step=()=>BOOK[bkOf(on.I.e)].steps[on.I.e.m];
  let on=null,seq=0,busy=true,tm=0;
  const bar=TOUCH?typeBar(U,{host:document.getElementById(P.el),cancel:P.mobile,canType:()=>on&&!on.I.locked&&on.I.e.k!=='click',
    onCommit:(a,t)=>{if(!on||on.mode!=='ex'||a!==on.I.e.c||on.done)return;P.onFormula(t);if(t)P.onSubmit()}}):null;
  const host=document.getElementById(P.el),rib=makeRibbon(U,{before:bar?bar.el:host,host,mobile:P.mobile,bar});

  function build(I){
    const{e,done,wb,ws,fx}=I,ck=e.k==='click',sh=Object.assign(P.toSheet(e.d),wb?ws:{}),F={},cd={},wide={},n=e.d.length,m=Math.max(...e.d.map(r=>r.length));
    (e.pre||[]).forEach(([a,f])=>{F[a]=fx(a)||f});const mine=fx(e.c);if(!ck&&mine&&mine.startsWith('='))F[e.c]=mine;else if(wb)F[e.c]=e.a;
    const put=(a,o)=>{const[r,c]=RC(a);(cd[r]||(cd[r]={}))[c]=Object.assign(cd[r][c]||{},o)};
    const base={ff:'Arial',fs:11,vt:2};
    for(const a in sh){if(F[a])continue;const v=sh[a];put(a,typeof v==='boolean'?{v:v?1:0,t:3}:typeof v==='number'?{v,t:2}:{v:String(v),t:1})}
    for(const a in F)put(a,{f:F[a]});
    if(!ck)for(let r=0;r<n;r++)for(let c=0;c<m;c++){const a=A(r,c),s={...base};
      if(r===0||(e.hr||[]).includes(a)){s.bl=1;s.bg={rgb:HEAD}}
      if(P.isD(e,a)&&r>0)s.n={pattern:'dd/mm/yyyy'};else if((e.tm||[]).includes(a))s.n={pattern:e.tf||'hh:mm'};
      if(a===e.c&&!wb)s.bg={rgb:done?GREEN:PINK};
      else if(wb&&e.dl&&e.dl[a])s.bg={rgb:'#FFF6D6'};
      /* ผลลัพธ์ทศนิยมยาว แสดง 2 ตำแหน่ง กันตารางโชว์เป็น 2.27E+00 */
      if(!s.n&&(F[a]||a===e.c)){const v=P.XL.run(a===e.c?e.a:F[a],P.base(e)).v;if(typeof v==='number'&&Math.abs(v*1e4-Math.round(v*1e4))>1e-6)s.n={pattern:'0.00'}}
      put(a,{s})}
    for(let c=0;c<m;c++){let w=0;for(let r=0;r<n;r++){const v=sh[A(r,c)];if(F[A(r,c)])w=Math.max(w,9);if(v!==undefined&&!(e.cs&&e.cs[A(r,c)]))w=Math.max(w,String(v).replace(/[\u0E31\u0E34-\u0E3A\u0E47-\u0E4E]/g,'').length)}wide[c]={w:Math.max(P.mobile&&!(e.df&&String(e.df).includes("ABCDEFGHIJKLMNOPQRSTUVWXYZ"[c]))?76:92,Math.min(230,Math.round(w*8.4+22)))}}
    return{id:'ex'+(++seq),name:'practice',sheetOrder:['s'],styles:{},sheets:{s:{id:'s',name:'Sheet1',rowCount:Math.max(30,n+12),columnCount:Math.max(12,m+4),defaultColumnWidth:84,defaultRowHeight:26,cellData:cd,columnData:wide,mergeData:Object.entries(e.cs||{}).map(([a,k])=>{const[r,c]=RC(a);return{startRow:r,endRow:r,startColumn:c,endColumn:c+k-1}})}}};
  }
  function dress(I){const{e,wb}=I,bl=[];
    e.d.forEach((r,i)=>r.forEach((v,j)=>{if(typeof v==='boolean')bl.push([i,j])}));
    if(bl.length){const r0=Math.min(...bl.map(x=>x[0])),r1=Math.max(...bl.map(x=>x[0])),c0=Math.min(...bl.map(x=>x[1])),c1=Math.max(...bl.map(x=>x[1]));cell(A(r0,c0)+':'+A(r1,c1)).setDataValidation(U.newDataValidation().requireCheckbox('TRUE','FALSE').build())}
    if(wb)for(const a in e.dl||{}){const k=e.dl[a];cell(a).setDataValidation(U.newDataValidation().requireValueInRange(cell(k[0]+':'+k[k.length-1])).build())}}
  function swap(data){const o=cur();U.createWorkbook(data);if(o)U.disposeUnit(o.getId())}
  const loadMenu=k=>{try{const o=JSON.parse(localStorage.getItem(MKEY[k])||'null');if(o&&o.sheets){o.id='menu'+(++seq);return o}}catch(x){}return BOOK[k].make('menu'+(++seq))};
  const saveMenu=()=>{try{localStorage.setItem(MKEY[bkOf(on.I.e)],JSON.stringify(cur().save()))}catch(x){}};

  async function show(i,force){
    const I=P.info(i),mode=I.e.k==='menu'?'menu':I.wb?'wb':'ex';
    if(on&&!force&&on.mode===mode&&(mode==='menu'?on.i===i:on.i===i)){if(mode==='ex'&&I.done&&!on.done){on.done=true;if(I.e.k!=='click')cell(I.e.c).setBackgroundColor(GREEN)}return}
    if(!on||on.i!==i)U.closeSide();const my={i,mode,done:I.done,I},bk=bkOf(I.e);if(!(mode==='menu'&&bk==='tips'&&I.e.m===5))U.showFormulas(false);if(bar){bar.reset();bar.show(!I.locked&&I.e.k!=='click')}
    if(mode==='menu'){
      busy=true;const keep=on&&on.mode==='menu'&&bkOf(on.I.e)===bk&&!force,L=BOOK[bk].steps;on=my;if(!keep)swap(force==='reset'?BOOK[bk].make('menu'+(++seq)):loadMenu(bk));
      if(I.locked){busy=false;return}
      await wait(keep?50:900);if(on!==my)return;
      /* ข้ามขั้นมาก็ทำต่อได้: เติมขั้นก่อนหน้าที่ยังไม่มีในตารางให้ */
      for(let k=0;k<I.e.m;k++)if(!L[k].view&&L[k].test()){try{L[k].d()}catch(x){}await wait(350);if(on!==my)return}
      busy=false;later();if(bar)bar.load();return}
    busy=true;on=my;swap(build(I));dress(I);
    try{cell(I.e.k==='click'?'A1':mode==='wb'?'A2':I.e.c).activate()}catch(x){}
    await wait(400);if(on!==my)return;
    if(mode==='ex'&&I.e.k!=='click'){const[r,c]=RC(I.e.c);try{await U.executeCommand('sheet.command.scroll-to-cell',{range:{startRow:r,endRow:r,startColumn:c,endColumn:c}});if(P.mobile&&c>2)cur().getActiveSheet().scrollToCell(0,c-1)}catch(x){}}
    if(on===my){busy=false;if(bar)bar.load()}
  }
  const raw=a=>{const r=cell(a),f=r.getFormula();if(f)return f;const v=r.getValue();return v===null||v===undefined?'':String(v)};
  /* ปุ่มตรวจคำตอบ */
  async function check(){
    if(!on||on.I.locked)return;const my=on;
    if(bar)bar.commit(true);busy=true;try{if(cur().isCellEditing())await cur().endEditingAsync(true)}catch(x){}await wait(250);busy=false;if(on!==my)return;
    if(on.mode==='menu'){const m=step().test();P.onMenu(!m,m,true);return}
    if(on.mode==='ex'&&on.I.e.k!=='click'){P.onFormula(raw(on.I.e.c));P.onSubmit()}
  }
  async function answer(){if(!on)return;if(bar){bar.reset();setTimeout(bar.load,1100)}busy=true;
    if(on.mode==='menu'){const s=step();try{cur().getSheetByName(s.n).activate();s.d();cur().getSheetByName(s.n).getRange(s.a).activate()}catch(x){}await wait(800);busy=false;P.onMenu(!s.test(),s.test(),true);later()}
    else{cell(on.I.e.c).setValue({f:on.I.e.a});busy=false}}
  function collect(){const{e}=on.I,skip=P.skip(e),d={};
    e.d.forEach((r,i)=>{if(i>0)r.forEach((b,j)=>{const a=A(i,j);if(skip[a])return;let v=cell(a).getValue();if(v===undefined||v===null)v='';if(typeof b==='boolean')v=v===true||v===1||v==='TRUE'||v==='1';if(v!==(b??''))d[a]=v})});P.onSheet(d)}
  function later(){clearTimeout(tm);tm=setTimeout(()=>{if(!on||busy||on.I.locked)return;
    if(on.mode==='wb')collect();
    else if(on.mode==='menu'){if(cur().isCellEditing())return;const m=step().test();P.onMenu(!m,m,false);saveMenu()}},500)}
  U.addEvent(U.Event.CommandExecuted,later);
  const sf=U.showFormulas;U.showFormulas=v=>{const r=sf(v);if(v!==undefined)later();return r};
  U.addEvent(U.Event.SheetEditEnded,ev=>{if(busy||!on||on.mode!=='ex'||on.done||!ev.isConfirm||on.I.locked||on.I.e.k==='click')return;if(A(ev.row,ev.column)!==on.I.e.c)return;const my=on;
    setTimeout(()=>{if(on!==my||on.done)return;const s=raw(my.I.e.c);P.onFormula(s);if(s.trim())P.onSubmit()},200)});
  U.addEvent(U.Event.SelectionMoveEnd,ev=>{if(busy||!on||on.done||on.I.locked||on.I.e.k!=='click')return;const s=ev.selections&&ev.selections[0];if(s)P.onPick(A(s.startRow,s.startColumn))});
  if(P.mobile)U.addEvent(U.Event.CellClicked,ev=>{if(busy||!on||on.done||on.I.locked||on.I.e.k!=='click')return;P.onPick(A(ev.row,ev.column))});
  return{show,check,answer,get mode(){return on&&on.mode},U,BOOK,raw,rib};
}

/* มือถือ: พอเปิดแป้นพิมพ์ ตัวตารางเลื่อนไปไกลจนไม่เห็นข้อมูล (มันคิดว่าใช้เต็มจอ) จึงเลื่อนกลับมาที่ช่องที่กำลังพิมพ์ */
function keepView(U){U.addEvent(U.Event.BeforeCommandExecute,ev=>{if(ev.id==='sheet.command.set-scroll-relative'&&Math.abs((ev.params||{}).offsetY||0)>400)ev.cancel=true});U.addEvent(U.Event.SheetEditStarted,ev=>{const back=()=>{try{const s=U.getActiveWorkbook().getActiveSheet(),t=s.getScrollState();if(t.sheetViewStartRow>Math.max(0,ev.row-2)||t.sheetViewStartRow<ev.row-9)s.scrollToCell(Math.max(0,ev.row-6),Math.max(0,ev.column-2))}catch(x){}};[30,250,600].forEach(ms=>setTimeout(back,ms))})}

/* ---------- แถบพิมพ์สำหรับจอสัมผัส ----------
 * iPhone/iPad ไม่เปิดแป้นพิมพ์ให้ช่องพิมพ์ของตัวตาราง (โฟกัสด้วยโค้ดหลังแตะ) จึงใช้ <input> จริงเหนือตาราง แล้วเขียนค่าลงเซลล์ให้
 * o = {host,cancel,canType(),onCommit(a,text)} · onCommit คืน true = หน้าเว็บจัดการต่อเอง */
export const TOUCH=matchMedia('(pointer:coarse)').matches||matchMedia('(max-width:700px)').matches;
const KEYS=['=','+','-','*','/','(',')',':',',','"','%','&','>','<'];
function typeBar(U,o){
  if(!document.getElementById('tbCss')){const st=document.createElement('style');st.id='tbCss';st.textContent=`.tb{background:#fff;border-bottom:1px solid #D9D9D9;padding:8px 10px;display:grid;gap:8px;position:relative;z-index:1}.tb[hidden]{display:none}.tb form{display:flex;gap:8px;align-items:center;margin:0}.tb b{min-width:42px;text-align:center;font-size:15px;color:#1E7145}.tb input{flex:1;min-width:0;width:100%;height:46px;padding:0 12px;border:2px solid #1E7145;border-radius:10px;background:#fff;color:#1F1A1C;font:16px/1.4 "IBM Plex Sans Thai",system-ui,sans-serif;box-sizing:border-box;user-select:text;-webkit-user-select:text}.tb button{flex:none;min-height:42px;border:1px solid #D9D9D9;border-radius:9px;background:#fff;color:#1F1A1C;font:600 17px/1 system-ui,sans-serif;padding:0 14px;touch-action:manipulation}.tb form button{height:46px;background:#1E7145;border-color:#1E7145;color:#fff;font-size:15px}.tb div{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none}.tb div button{min-width:42px}[aria-label^="Start Editing"]{display:none!important}`;document.head.append(st)}
  const box=document.createElement('div');box.className='tb';
  box.innerHTML='<form><b></b><input type="text" inputmode="text" enterkeyhint="done" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="พิมพ์ข้อมูลหรือสูตรของช่องที่เลือก" placeholder="แตะตรงนี้เพื่อพิมพ์"><button type="submit">ตกลง</button></form><div>'+KEYS.map(k=>`<button type="button" data-k='${k}'>${k==='*'?'×':k==='/'?'÷':k}</button>`).join('')+'</div>';
  o.host.before(box);
  const lb=box.querySelector('b'),inp=box.querySelector('input'),wb=()=>U.getActiveWorkbook();
  let at=null,sheet=null,dirty=false,car=0,ref=null;
  const read=()=>{const r=sheet.getRange(at),f=r.getFormula();if(f)return f;const v=r.getValue();return v===null||v===undefined?'':String(v)};
  const load=()=>{const s=wb().getActiveSheet(),g=s.getActiveRange();if(!g)return;sheet=s;at=A(g.getRow(),g.getColumn());lb.textContent=at;inp.value=read();dirty=false;ref=null;car=inp.value.length};
  /* แป้นพิมพ์ iOS เปลี่ยน " เป็นเครื่องหมายคำพูดแบบโค้ง ทำให้สูตรผิด */
  const clean=t=>t.trim().replace(/^[＝]/,'=').replace(/^=.*/s,x=>x.replace(/[\u201C\u201D\u201E]/g,'"').replace(/[\u2018\u2019]/g,"'").replace(/[\u2013\u2014]/g,'-').replace(/×/g,'*').replace(/÷/g,'/'));
  function commit(silent){if(!dirty||!at||!o.canType())return false;const t=clean(inp.value),r=sheet.getRange(at);inp.value=t;dirty=false;ref=null;
    if(t.startsWith('='))r.setValue({f:t,v:null,p:null});else if(t==='')r.setValue({v:null,f:null,p:null});else if(/^-?(\d+|\d{1,3}(,\d{3})+)(\.\d+)?$/.test(t)&&!/^-?0\d/.test(t))r.setValue({v:Number(t.replace(/,/g,'')),t:2,f:null,p:null});else r.setValue({v:t,t:1,f:null,p:null});
    if(!silent)o.onCommit&&o.onCommit(at,t);return true}
  const put=(t,isRef)=>{if(!o.canType())return;let v=inp.value,p=Math.min(car,v.length);if(!v){v='=';p=1;if(t==='=')t=''}
    if(isRef&&ref&&ref[1]===p){v=v.slice(0,ref[0])+v.slice(p);p=ref[0]}
    inp.value=v.slice(0,p)+t+v.slice(p);car=p+t.length;ref=isRef?[p,car]:null;dirty=true;if(document.activeElement===inp)inp.setSelectionRange(car,car)};
  const keep=()=>{const c=inp.selectionStart;if(c!==car)ref=null;car=c};
  inp.addEventListener('input',()=>{dirty=true;ref=null;car=inp.selectionStart});
  ['keyup','click','select'].forEach(t=>inp.addEventListener(t,keep));
  inp.addEventListener('keydown',ev=>ev.stopPropagation());
  box.querySelector('form').addEventListener('submit',ev=>{ev.preventDefault();if(!o.canType())return;const same=!dirty;inp.blur();if(same){o.onCommit&&o.onCommit(at,clean(inp.value));return}commit()});
  const div=box.querySelector('div');div.addEventListener('mousedown',ev=>ev.preventDefault());
  div.addEventListener('click',ev=>{const b=ev.target.closest('button');if(b){put(b.dataset.k);inp.focus({preventScroll:true})}});
  /* บนมือถือ SelectionMoveEnd ไม่ยิงตอนแตะ จึงฟังคำสั่งเลือกเซลล์แทน */
  U.addEvent(U.Event.CommandExecuted,ev=>{if(ev.id!=='sheet.operation.set-selections')return;const g=((ev.params||{}).selections||[]).map(x=>x.range).pop();if(!g||box.hidden||!at)return;const s=wb().getActiveSheet(),a=A(g.startRow,g.startColumn),b=A(g.endRow,g.endColumn);
    if(dirty&&inp.value.trim().startsWith('=')){const same=s.getSheetId()===sheet.getSheetId();if(same&&a===at)return;
      /* กำลังพิมพ์สูตร: แตะเซลล์ = ใส่ชื่อเซลล์ให้ ถ้าตำแหน่งนั้นรับเซลล์ได้ */
      const before=inp.value.slice(0,ref&&ref[1]===car?ref[0]:car);if(/[=+\-*/(,:&<>^×÷]\s*$/.test(before))put((same?'':(/^[\w\u0E00-\u0E7F]+$/.test(s.getSheetName())?s.getSheetName():"'"+s.getSheetName()+"'")+'!')+(a===b?a:a+':'+b),true);return}
    if(dirty)commit();setTimeout(load,0)});
  if(o.cancel)U.addEvent(U.Event.BeforeSheetEditStart,ev=>{ev.cancel=true});
  let lt=0;U.addEvent(U.Event.CommandExecuted,()=>{clearTimeout(lt);lt=setTimeout(()=>{if(box.hidden||dirty||document.activeElement===inp)return;try{load()}catch(x){}},250)});
  /* กดชื่อสูตรจากแถบเมนู: ใส่ชื่อสูตรในช่องพิมพ์ให้ (range = ช่วงที่ AutoSum เดาให้) */
  const fn=(n,range)=>{if(!o.canType())return;if(!at)load();if(dirty&&inp.value.trim())put(n+'(');else{inp.value='='+n+'('+(range?range+')':'');car=inp.value.length;dirty=true;ref=null}inp.focus({preventScroll:true});inp.setSelectionRange(car,car)};
  return{load,commit,fn,el:box,get hidden(){return box.hidden},get dirty(){return dirty},get at(){return at},show(v){box.hidden=!v},reset(){dirty=false;ref=null;at=null;inp.value='';lb.textContent=''}};
}

/* ---------- สมุดลองเอง (หน้า /practice/sheet/) ---------- */
export function openBook({el,mobile,load,save}){
  const U=makeSheet({container:el,mobile,toolbar:false});let n=0,bar=null;if(mobile)keepView(U);
  const open=c=>{const o=U.getActiveWorkbook(),cd={};
    if(c&&c.sheets)U.createWorkbook(Object.assign(c,{id:'book'+(++n)}));
    else{for(const a in c||{}){const[r,k]=RC(a),v=c[a];(cd[r]||(cd[r]={}))[k]=typeof v==='string'&&v.startsWith('=')?{f:v}:typeof v==='boolean'?{v:v?1:0,t:3}:typeof v==='number'?{v,t:2}:{v:String(v),t:1}}
      U.createWorkbook({id:'book'+(++n),name:'สมุดลองเอง',sheetOrder:['s'],styles:{},sheets:{s:{id:'s',name:'Sheet1',rowCount:200,columnCount:26,defaultColumnWidth:92,defaultRowHeight:26,cellData:cd}}});
      for(const a in c||{})if(typeof c[a]==='boolean')U.getActiveWorkbook().getActiveSheet().getRange(a).setDataValidation(U.newDataValidation().requireCheckbox('TRUE','FALSE').build())}
    if(o)U.disposeUnit(o.getId())};
  open(load());if(TOUCH){bar=typeBar(U,{host:document.getElementById(el).parentNode,cancel:mobile,canType:()=>true});setTimeout(bar.load,600)}
  const box=document.getElementById(el).parentNode;makeRibbon(U,{before:bar?bar.el:box,host:box,mobile,bar});
  let t;const sv=()=>{clearTimeout(t);t=setTimeout(()=>save(U.getActiveWorkbook().save()),700)};
  U.addEvent(U.Event.CommandExecuted,sv);
  return{open:c=>{if(bar)bar.reset();open(c);sv();if(bar)setTimeout(bar.load,300)},U};
}
