/* Excel Data Master · ระบบสมาชิกสำหรับเครื่องมือออนไลน์ (เปิดบิล / คำนวณเงินเดือน)
 * - ทดลองใช้ฟรี 7 วัน แล้วซื้อแยกตามระบบ (ระบบละ 149 · ร้านค้า 249 · To-Do 49 · การเงิน 199 บาท / 30 วัน; สมาชิกเดิม 199 / ครบทุกระบบ ใช้ต่อได้)
 * - บัญชีและวันหมดอายุเก็บที่ระบบหลังร้าน (Google Apps Script) · ข้อมูลบิล/เงินเดือนอยู่ในเบราว์เซอร์ของผู้ใช้เท่านั้น
 */
(function () {
  "use strict";
  var API = window.EDM_API || "https://script.google.com/macros/s/AKfycbylmvweKvqw7t8snmpWOFm3Gr6TlN4eKZYX5_CCM_MUvwcgROoNkzwBdVb0DPb2Sqi4/exec";
  /* ---------- สิทธิ์รายระบบ ----------
   * ระบบหลังร้านส่ง sys มากับ login/check เช่น "bill" · "payroll,time" · "shop" · "all"
   * ไม่มี sys (บัญชีเดิม/ระบบหลังร้านรุ่นเก่า) = ใช้ได้ทุกระบบเหมือนเดิม
   * shop = ระบบร้านค้า (เปิดบิล + สต๊อก + บัญชี) · all = ครบทุกระบบ (ไม่รวมลงเวลา ซึ่งขายแยก) */
  var SYS = {
    bill: { n: "เปิดบิลออนไลน์", u: "bill/" }, stock: { n: "สต๊อกสินค้า", u: "stock/" }, account: { n: "บัญชีร้านค้า", u: "account/" },
    shop: { n: "ระบบร้านค้า (บิล · สต๊อก · บัญชี)", u: "app/" }, cafe: { n: "ร้านคาเฟ่ (POS)", u: "cafe/" }, book: { n: "จองห้อง / ให้เช่า", u: "booking/" }, dorm: { n: "ระบบหอพัก / อพาร์ตเมนต์", u: "app/?ed=dorm" }, hotel: { n: "ระบบโรงแรม / โฮมสเตย์", u: "app/?ed=hotel" }, resort: { n: "ระบบรีสอร์ท / บ้านพัก", u: "app/?ed=resort" }, meet: { n: "ระบบห้องประชุม / ให้เช่าอุปกรณ์", u: "app/?ed=meet" }, salon: { n: "ระบบนัดหมาย ร้านเสริมสวย / สปา", u: "app/?ed=salon" }, tech: { n: "ระบบจองช่าง / บริการถึงบ้าน", u: "app/?ed=tech" },
    payroll: { n: "คำนวณเงินเดือน", u: "payroll/" }, time: { n: "ลงเวลา / ตอกบัตร", u: "time/" }, todo: { n: "To-Do งานที่ต้องทำ", u: "todo/" },
    finance: { n: "การเงิน SME & ฟรีแลนซ์", u: "finance/" }, orders: { n: "จัดการออเดอร์ร้านออนไลน์", u: "orders/" }, pos: { n: "POS ร้านค้าปลีก / มินิมาร์ท", u: "pos/" }, tamsang: { n: "ระบบร้านอาหารตามสั่ง", u: "tamsang/" }, ranpang: { n: "ระบบบริหารร้านค้าออนไลน์ ร้านปัง", u: "ranpang/" }, rent: { n: "ระบบร้านเช่าชุด", u: "rent/" }, village: { n: "ระบบเก็บค่าส่วนกลางหมู่บ้าน", u: "village/" }, leave: { n: "สรุปการลา รายเดือน · รายปี", u: "leave/" }, goals: { n: "ตั้งเป้าหมาย Smart Goal", u: "goals/" }, plan: { n: "Project Planner วางแผนโปรเจกต์", u: "plan/" }, pet: { n: "ระบบร้านสัตว์เลี้ยง / คลินิกสัตว์", u: "pet/" }, loan: { n: "ติดตามค่างวด / สัญญาเช่าซื้อ", u: "loan/" }, due: { n: "ติดตามวันครบกำหนด (สัญญา · ค้ำประกัน · ประกันภัย)", u: "due/" }, form: { n: "แบบฟอร์มเอกสาร", u: "form/" }, petbook: { n: "สมุดสุขภาพสัตว์เลี้ยง", u: "petbook/" }, lifeplan: { n: "EDM Planner 2027 แพลนเนอร์ชีวิต ครอบครัว ธุรกิจ", u: "lifeplan/" }, biz: { n: "ระบบบริหารธุรกิจ", u: "biz/" }, daily: { n: "ติดตามยอดเก็บรายวัน", u: "daily/" }, exam: { n: "ฝึกข้อสอบเข้า ม.1", u: "exam/" }, hr: { n: "แดชบอร์ดวิเคราะห์เงินเดือน HR", u: "hr/" }, att: { n: "เช็กชื่อพนักงาน มา ขาด ลา", u: "att/" }, spend: { n: "บันทึกรายรับ-รายจ่าย", u: "spend/" }, sales: { n: "ระบบดูแลทีมขาย", u: "sales/" }, edmacc: { n: "ระบบบัญชี EDM", u: "edm-acc/" },
    practice: { n: "ฝึก Excel (สมาชิก)", u: "practice/" }
  };
  // v44: ระบบจองขายแยกทีละแบบ (hotel/resort/meet/salon/tech/dorm ไม่ใช้ข้ามกัน) · book = แบบเดิมก่อนแยกขาย ครอบทุกแบบให้ลูกค้าเก่า
  var GROUP = { shop: ["shop", "bill", "stock", "account"], book: ["book", "dorm", "hotel", "resort", "meet", "salon", "tech"], kitonline: ["orders", "stock", "finance"], kitsalon: ["salon", "payroll", "time"], all: ["shop", "bill", "stock", "account", "cafe", "book", "dorm", "hotel", "resort", "meet", "salon", "tech", "payroll", "todo"] }   // all = แพ็กเดิม (ยกเลิกขายแล้ว ใช้ต่อได้) ไม่รวม time / finance;
  function curSys() {
    var p = location.pathname, ed = (/[?&]ed=([a-z]+)/.exec(location.search) || [])[1];
    if (/\/app\//.test(p)) return { bill: "bill", stock: "stock", book: "book", cafe: "cafe", hotel: "hotel", resort: "resort", dorm: "dorm", meet: "meet", salon: "salon", tech: "tech" }[ed] || "shop"; // รุ่นที่ edition.js รู้จักเท่านั้น อื่น ๆ = ตัวเต็ม (ระบบร้านค้า)
    if (/\/edm-acc\//.test(p)) return "edmacc"; // ระบบบัญชี EDM (ข้อมูลอยู่ที่หลังบ้านของระบบเอง แยกต่อสมาชิก)
    var m = /\/(bill|stock|account|payroll|time|todo|finance|cafe|booking|orders|pos|goals|spend|sales|plan|pet|loan|hr|att|due|form|petbook|lifeplan|exam|biz|daily|tamsang|ranpang|rent|village|leave|practice)\//.exec(p);
    return m ? (m[1] === "booking" ? "book" : m[1]) : "";
  }
  function sysList(u) {
    var raw = u && u.sys; if (raw == null || raw === "") return null;           // null = ทุกระบบ
    var out = [];
    String(Array.isArray(raw) ? raw.join(",") : raw).toLowerCase().split(/[\s,|]+/).forEach(function (k) {
      if (k === "booking") k = "book";
      (GROUP[k] || (SYS[k] ? [k] : [])).forEach(function (x) { if (out.indexOf(x) < 0) out.push(x); });
    });
    return out;
  }
  function allowed(u, k) { var L = sysList(u); return !k || !L || L.indexOf(k) >= 0; }
  var PRICE = 199, DAYS = 30, TRIAL = 7, KEY = "edm_member", RMK = "edm_member_rm";
  // ราคาต่อ 30 วัน (ตรงกับ PLANS หน้าร้าน) · รายปี = ×10 · แสดงในแถบทดลองใช้/หน้าหมดอายุ
  var PRM = { shop: 249, edmacc: 499, todo: 49, goals: 49, finance: 199, sales: 199, spend: 79, plan: 79, loan: 79, due: 79, att: 79, petbook: 49, lifeplan: 79, exam: 149, biz: 299, daily: 149, tamsang: 149, ranpang: 149, rent: 149, village: 149, leave: 99, practice: 199 };
  var PRY = { practice: 1490 };   // ราคาต่อปีที่ไม่ใช่ ×10
  function priceTxt() { var k = curSys(); if (!k) return ""; var m = PRM[k] || 149; return m.toLocaleString() + " บาท / 30 วัน หรือ " + (PRY[k] || m * 10).toLocaleString() + " บาท / ปี"; }
  var BASE = (document.querySelector('script[src*="member.js"]') || {}).src || "";
  BASE = BASE.replace(/assets\/member\.js.*$/, "");

  var LS = {
    // เก็บการเข้าสู่ระบบไว้แค่ระหว่างเปิดเบราว์เซอร์ ปิดแล้วต้องใส่อีเมล+รหัสผ่านใหม่ทุกครั้ง (เครื่องไม่จำ)
    // 6 ธ.ค. ลูกค้าที่ซื้อแล้ว (me.paid) จำการเข้าสู่ระบบไว้ในเครื่อง 30 วัน (edm_member_rm) ไม่ต้องล็อกอินทุกครั้งที่เปิดเบราว์เซอร์ · ทดลองใช้ = เหมือนเดิม · ออกจากระบบ = ลบ
    get: function () { try { var v = JSON.parse(sessionStorage.getItem(KEY) || "null"); if (v) return v;
      var r = JSON.parse(localStorage.getItem(RMK) || "null"); if (r && r.u && r.u.paid && r.u.token && Date.now() - (r.t || 0) < 30 * 864e5) { sessionStorage.setItem(KEY, JSON.stringify(r.u)); return r.u; }
      if (r) localStorage.removeItem(RMK); } catch (e) {} return null; },
    set: function (v) { try { v ? sessionStorage.setItem(KEY, JSON.stringify(v)) : sessionStorage.removeItem(KEY); } catch (e) {}
      try { if (v && v.paid && v.token) localStorage.setItem(RMK, JSON.stringify({ t: Date.now(), u: v })); else localStorage.removeItem(RMK); } catch (e) {} }
  };
  try { localStorage.removeItem(KEY); localStorage.removeItem("edm_known"); } catch (e) {} // ล้างค่าที่เวอร์ชันก่อนเคยจำไว้
  var me = LS.get();
  // เปิดอยู่ในกรอบของ "ระบบร้านค้า" (/app/) บนเว็บเดียวกัน → หน้าหลักจัดการเข้าสู่ระบบให้
  var EMBED = false; try { EMBED = window.top !== window && window.top.location.origin === location.origin && /\/app\//.test(window.top.location.pathname); } catch (e) {} // อยู่ในกรอบ /app/ เท่านั้น (หน้า /app/ ตรวจสิทธิ์แล้ว)
  function tellFrames() { for (var i = 0; i < window.frames.length; i++) { try { window.frames[i].postMessage({ edm: "member" }, location.origin); } catch (e) {} } }
  var _set = LS.set; LS.set = function (v) { _set(v); tellFrames(); };
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function thDate(ms) { var d = new Date(ms); return d.getDate() + " " + ["ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.", "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค."][d.getMonth()] + " " + (d.getFullYear() + 543); }
  // v32: วันหมดอายุของระบบที่เปิดอยู่ (บัญชีที่แยกวันรายระบบ me.sx) · ไม่แยก = วันหมดอายุของบัญชี
  function expAt() {
    if (!me) return 0; var X = me.sx, k = curSys(), mx = 0;
    if (!X || !Object.keys(X).length || !k) return me.exp || 0;
    Object.keys(X).forEach(function (c) { if ((GROUP[c] || [c]).indexOf(k) >= 0) mx = Math.max(mx, Number(X[c]) || 0); });
    return mx || me.exp || 0;   // ไม่มีวันแยกของระบบนี้ = ใช้วันหมดอายุของบัญชี (เดิมได้ 0 → ขึ้นหมดอายุ 1 ม.ค. 2513)
  }
  function daysLeft() { var e = expAt(); return e ? Math.ceil((e - Date.now()) / 864e5) : 0; }
  function expired() { var e = expAt(); return !me || !e || e < Date.now(); }
  function call(o) {
    return fetch(API, { method: "POST", body: JSON.stringify(o) }).then(function (r) { return r.json(); });
  }

  /* ---------- styles ---------- */
  var css = ".edm-paid .edm-brand{display:none!important}" +
    ".edm-gate{position:fixed;inset:0;z-index:2147480000;background:rgba(244,246,245,.72);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);display:grid;place-items:center;padding:16px;overflow:auto}" +
    "@media (prefers-color-scheme:dark){.edm-gate{background:rgba(13,17,16,.75)}}" +
    ".edm-card{background:var(--card,#fff);color:var(--ink,#0F1513);border-radius:22px;box-shadow:0 0 0 1px var(--line,#E2E6E4),0 30px 60px -30px rgba(0,0,0,.35);width:100%;max-width:420px;padding:26px 22px;display:flex;flex-direction:column;gap:12px;font:15px/1.6 'IBM Plex Sans Thai','Noto Sans Thai',system-ui,sans-serif}" +
    ".edm-card h2{margin:0;font-size:1.35rem;line-height:1.3}.edm-card p{margin:0}.edm-muted{color:var(--muted,#66706B);font-size:.86rem}" +
    ".edm-badge{align-self:flex-start;background:var(--accent,#127A4B);color:var(--accent-ink,#fff);font-size:.78rem;font-weight:600;padding:3px 12px;border-radius:999px}" +
    ".edm-perks{margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:4px;font-size:.9rem}.edm-perks li::before{content:'✓ ';color:var(--accent,#127A4B);font-weight:700}" +
    ".edm-tabs{display:flex;background:var(--soft,#F4F6F5);border-radius:999px;padding:3px;gap:3px}.edm-tabs button{flex:1;border:0;background:none;border-radius:999px;padding:8px;font:inherit;font-weight:600;font-size:.9rem;color:var(--muted,#66706B);cursor:pointer}" +
    ".edm-tabs button.on{background:var(--card,#fff);color:var(--ink,#0F1513);box-shadow:0 1px 3px rgba(0,0,0,.12)}" +
    ".edm-in{width:100%;box-sizing:border-box;border:1px solid var(--line,#E2E6E4);background:var(--card,#fff);color:inherit;border-radius:12px;padding:11px 13px;font:inherit;font-size:16px;outline:none}.edm-in:focus{border-color:var(--accent,#127A4B)}" +
    ".edm-btn{border:0;border-radius:999px;padding:12px 18px;font:inherit;font-weight:600;cursor:pointer;background:var(--accent,#127A4B);color:var(--accent-ink,#fff);text-decoration:none;text-align:center;display:inline-flex;justify-content:center;align-items:center;gap:6px}" +
    ".edm-btn[disabled]{opacity:.55;cursor:wait}.edm-btn.ghost{background:transparent;color:inherit;box-shadow:inset 0 0 0 1px var(--line,#E2E6E4)}" +
    ".edm-link{border:0;background:none;color:var(--accent,#127A4B);font:inherit;font-size:.86rem;cursor:pointer;padding:0;text-decoration:underline}" +
    ".edm-msg{font-size:.88rem;min-height:1.3em}.edm-msg.err{color:var(--danger,#B3261E)}.edm-msg.ok{color:var(--accent,#127A4B)}" +
    ".edm-chip{position:relative}.edm-chip>button{border:0;border-radius:999px;padding:6px 12px;font:inherit;font-size:.84rem;font-weight:600;cursor:pointer;background:var(--soft,#F4F6F5);color:var(--ink,#0F1513);display:inline-flex;gap:6px;align-items:center}" +
    ".edm-chip>button.warn{background:#FFF4DC;color:#8A5A00}.edm-chip>button.bad{background:#FDE8E7;color:#B3261E}" +
    ".edm-menu{position:absolute;right:0;top:calc(100% + 6px);z-index:60;background:var(--card,#fff);color:var(--ink,#0F1513);border-radius:16px;box-shadow:0 0 0 1px var(--line,#E2E6E4),0 20px 40px -20px rgba(0,0,0,.35);padding:14px;width:260px;display:flex;flex-direction:column;gap:8px;font-size:.88rem}" +
    ".edm-menu b{word-break:break-all}" +
    ".edm-bar{position:sticky;top:0;z-index:19;background:#FDE8E7;color:#7A1C16;padding:10px 16px;display:flex;gap:10px;align-items:center;justify-content:center;flex-wrap:wrap;font-size:.9rem;text-align:center}" +
    ".edm-bar.warn{background:#FFF4DC;color:#6B4600}.edm-bar.soft{background:#EAF6EF;color:#1F5B3D;padding:6px 12px;font-size:.84rem}.edm-bar .edm-btn{padding:6px 14px;font-size:.85rem}" +
    "body.edm-ro .editor>*:not(.edm-free){pointer-events:none;opacity:.45;filter:grayscale(.4)}" +
    "body.edm-ro #saveBtn,body.edm-ro #convertBtn,body.edm-ro #newBtn,body.edm-ro #addEmp,body.edm-ro #delEmp,body.edm-ro #demo,body.edm-ro #empCard{display:none!important}" +
    "body.edm-locked main,body.edm-locked .mtabs{filter:blur(2px);pointer-events:none}" +
    ".edm-rvask{position:fixed;left:14px;bottom:14px;z-index:30;max-width:320px;background:#fff;border:1px solid #E6E1E3;border-radius:14px;box-shadow:0 10px 30px rgba(27,27,47,.14);padding:14px 16px;display:flex;flex-direction:column;gap:6px;font-size:.88rem;color:#1B1B2F;line-height:1.5}.edm-rvask span{color:#5E5E70}.edm-rvask div{display:flex;gap:12px;align-items:center;margin-top:4px}.edm-rvask .edm-btn{padding:7px 14px;font-size:.86rem;text-decoration:none}" +
    ".edm-try{font-size:.84rem;padding:6px 12px;gap:8px 12px}.edm-try .edm-btn{padding:5px 12px;font-size:.82rem}.edm-try .edm-try-in{background:#1B1B2F;color:#fff;font-weight:700;padding:6px 16px}.edm-try .edm-btn.ghost{background:#fff}.edm-try-t b{font-weight:700}.edm-tnote{position:fixed;left:16px;bottom:16px;z-index:40;width:min(440px,calc(100% - 24px));background:#fff;border:1px solid #E6E1E3;border-left:4px solid #E2466C;border-radius:14px;box-shadow:0 12px 32px rgba(27,27,47,.18);padding:14px 16px;display:flex;flex-direction:column;gap:5px;font-size:.9rem;color:#1B1B2F;line-height:1.55}.edm-tnote>b{color:#E2466C}.edm-tnote .edm-tn-s{color:#5E5E70;font-size:.82rem}.edm-tnote div{display:flex;gap:14px;align-items:center;margin-top:6px;flex-wrap:wrap}.edm-tnote .edm-try-in{background:#1B1B2F;color:#fff;font-weight:700;padding:7px 18px;width:auto}@media(max-width:559px){.edm-try{justify-content:center;position:static!important;padding:6px 10px;gap:4px 10px}.edm-try-t{flex-basis:100%;text-align:center;font-size:.8rem}.edm-try .edm-try-in{padding:4px 14px}.edm-try .edm-link{font-size:.8rem;padding:0}}" +
    "@media print{.edm-gate,.edm-bar,.edm-chip,.edm-rvask,.edm-tnote{display:none!important}}";
  css += ".edm-embed header.top{position:static}.edm-embed header.top .brand,.edm-embed header.top .nav>a{display:none!important}.edm-embed header.top .nav{margin-left:auto}.edm-embed .tabs{top:8px!important}" +
    // ในระบบร้านค้า: ปุ่มตัวอย่าง / สำรองข้อมูล / โฆษณาเทมเพลต มีที่หน้าหลักแล้ว ไม่ต้องซ้ำในแต่ละหน้า
    ".edm-embed #demoBtn,.edm-embed [data-act=demo],.edm-embed #demo,.edm-embed #dataBtn,.edm-embed #exp,.edm-embed label:has(#imp),.edm-embed .cta,.edm-embed #sellerCard{display:none!important}" +
    ".edm-embed .edm-only{display:block!important}";
  var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  /* ---------- gate (สมัคร / เข้าสู่ระบบ) ---------- */
  var gate = null, mode = "signup", note = "", lastE = "";
  function openGate(m, msg) {
    mode = m || (seen() ? "login" : "signup");
    note = msg || "";
    document.body.classList.add("edm-locked");
    if (!gate) { gate = document.createElement("div"); gate.className = "edm-gate"; gate.setAttribute("role", "dialog"); gate.setAttribute("aria-modal", "true"); document.body.appendChild(gate); }
    renderGate();
  }
  function closeGate() { if (gate) { gate.remove(); gate = null; } document.body.classList.remove("edm-locked"); }
  // ล้างอีเมลที่พิมพ์/วางมา: ช่องว่าง ตัวอักษรล่องหน @ และ . แบบเต็มความกว้าง ตัวพิมพ์ใหญ่
  function cleanEmail(v) {
    return String(v || "").replace(/[\s\u200b-\u200d\u2060\ufeff]/g, "").replace(/[＠]/g, "@").replace(/[．。]/g, ".").replace(/^mailto:/i, "").replace(/[.,;]+$/, "").toLowerCase();
  }
  function emailProblem(E) {
    if (!E) return "กรอกอีเมล";
    if (/[\u0E00-\u0E7F]/.test(E)) return "อีเมลมีตัวอักษรภาษาไทย ลองเปลี่ยนแป้นพิมพ์เป็นภาษาอังกฤษแล้วพิมพ์ใหม่";
    if (E.indexOf("@") < 0) return "อีเมลต้องมีเครื่องหมาย @ เช่น name@gmail.com";
    if (E.split("@").length > 2) return "อีเมลมีเครื่องหมาย @ มากกว่า 1 ตัว";
    if (!/^[^@]+@[^@]+\.[a-z]{2,}$/.test(E)) return "อีเมลไม่ครบ ตรวจส่วนหลัง @ เช่น @gmail.com";
    if (/@gmail\.co$|@gmial\.|@gamil\.|@hotmail\.co$/.test(E)) return "ตรวจสะกดอีเมลอีกครั้ง (เช่น @gmail.com)";
    return "";
  }
  /* ---------- ลองใช้ก่อนไม่ต้องสมัคร (หน้าที่ตั้ง window.EDM_TRY) 7 วัน ข้อมูลอยู่ในเครื่องเท่านั้น ---------- */
  var TRY_DAYS = 7, tryBarEl = null;
  function tryKey() { return "edm_try_" + (curSys() || "x"); }
  function tryStart() { try { if (!localStorage.getItem(tryKey())) localStorage.setItem(tryKey(), String(Date.now())); } catch (e) {} }
  function tryLeft() { var t = 0; try { t = Number(localStorage.getItem(tryKey()) || 0); } catch (e) {} return t ? Math.ceil((t + TRY_DAYS * 864e5 - Date.now()) / 864e5) : TRY_DAYS; }
  // 21 ธ.ค. (v131): ทุกระบบลองได้ทันทีไม่ต้องสมัคร (เดิมเฉพาะหน้าที่ตั้ง window.EDM_TRY) · ยกเว้นระบบที่ข้อมูลอยู่หลังบ้าน (edmacc, practice) และหน้าที่ไม่ใช่ระบบ
  function tryOn() { var k = curSys(); return !!window.EDM_TRY || (!!k && !/^(edmacc|practice)$/.test(k) && window.EDM_TRY !== 0); }
  function tryOk() { return tryOn() && tryLeft() > 0; }
  function tryUsed() { try { return !!localStorage.getItem(tryKey()); } catch (e) { return false; } }
  function tryBar() {
    if (tryBarEl) tryBarEl.remove();
    tryBarEl = document.createElement("div"); tryBarEl.className = "edm-bar soft edm-try";
    var nar = window.innerWidth < 560, d = tryLeft();
    tryBarEl.innerHTML = '<span class="edm-try-t">' + (nar ? '<b>สมาชิกรายเดือน</b> เข้าสู่ระบบก่อนกรอก ข้อมูลเดิมไม่หาย' : '<b>เป็นสมาชิกอยู่แล้ว?</b> กรุณาเข้าสู่ระบบก่อนกรอกข้อมูล · ยังไม่เป็นสมาชิก ลองใช้ฟรีได้เลย (เหลือ ' + d + ' วัน ข้อมูลเก็บในเครื่องนี้)') + '</span>' +
      '<button class="edm-btn edm-try-in" type="button" data-t="login">เข้าสู่ระบบ</button><button class="edm-btn ghost" type="button" data-t="signup">' + (nar ? "สมัครใหม่" : "สมัครทดลองฟรี 7 วัน") + '</button>';
    tryBarEl.querySelectorAll("[data-t]").forEach(function (b) { b.onclick = function () { openGate(b.getAttribute("data-t")); }; });
    var hd = document.querySelector("header.top"); if (hd) hd.parentNode.insertBefore(tryBarEl, hd.nextSibling); else document.body.insertBefore(tryBarEl, document.body.firstChild);
    tryNote();
  }
  // คำแจ้งเตือนสมาชิกเดิม (ครั้งแรกบนเครื่องนี้ · ไม่บังหน้า · กดรับทราบแล้วไม่ขึ้นอีก คีย์ใหม่ edm_try_note)
  var tryNoteEl = null;
  function tryNote() {
    if (window.innerWidth < 760) return;   // มือถือ: ข้อความอยู่ในแถบบนแล้ว (แถบเดียว)
    try { if (localStorage.getItem("edm_try_note")) return; } catch (e) { return; }
    if (tryNoteEl) return;
    tryNoteEl = document.createElement("div"); tryNoteEl.className = "edm-tnote"; tryNoteEl.setAttribute("role", "status");
    tryNoteEl.innerHTML = '<b>แจ้งสมาชิกรายเดือน</b><span>ถ้าสมัครใช้งานอยู่แล้ว กด <b>เข้าสู่ระบบ</b> ก่อนกรอกข้อมูล ข้อมูลเดิมของคุณยังอยู่ครบ ไม่หาย</span><span class="edm-tn-s">ถ้ากรอกก่อนเข้าสู่ระบบ ข้อมูลจะเก็บไว้ในเครื่องนี้เท่านั้น</span>' +
      '<div><button class="edm-btn edm-try-in" type="button" data-n="login">เข้าสู่ระบบ</button><button class="edm-link" type="button" data-n="ok">ยังไม่เป็นสมาชิก ลองใช้เลย</button></div>';
    tryNoteEl.querySelectorAll("[data-n]").forEach(function (b) { b.onclick = function () {
      try { localStorage.setItem("edm_try_note", String(Date.now())); } catch (e) {}
      tryNoteEl.remove(); tryNoteEl = null;
      if (b.getAttribute("data-n") === "login") openGate("login");
    }; });
    document.body.appendChild(tryNoteEl);
  }
  function buyUrl(k, plan) { return API + "?buy=1&sys=" + encodeURIComponent(k || curSys() || "shop") + (plan ? "&plan=" + plan : ""); }
  function perk() { var k = curSys(); return k === "shop" || !k ? "ครบในระบบเดียว: เปิดบิล · ภาษี · สต๊อก · บัญชี" : "บัญชีนี้ใช้กับระบบ " + SYS[k].n; }
  function renderGate() {
    var ck = curSys(), tool = ck && ck !== "shop" && SYS[ck] ? SYS[ck].n : ck === "todo" ? "To-Do งานที่ต้องทำ" : ck === "finance" ? "บริหารการเงิน SME & ฟรีแลนซ์" : ck === "time" ? "ลงเวลา / ตอกบัตร" : /payroll/.test(location.pathname) ? "คำนวณเงินเดือนพร้อมสลิป" : /\/app\//.test(location.pathname) ? "ระบบร้านค้า" : /booking/.test(location.pathname) ? "ระบบจองและให้เช่า" : /cafe/.test(location.pathname) ? "ระบบร้านคาเฟ่" : /stock/.test(location.pathname) ? "ระบบสต๊อกสินค้า" : /account/.test(location.pathname) ? "บัญชีร้านค้า" : "เปิดบิลออนไลน์";
    var h = '<div class="edm-card">';
    if (mode === "sent") {
      h += '<div style="font-size:2.4rem;line-height:1">✅</div><h2>' + (/ยืนยัน/.test(note) ? '📧 เช็กอีเมล แล้วกดยืนยัน' : 'สมัครเรียบร้อย · รอร้านเปิดใช้งาน') + '</h2><p>' + esc(note) + '</p>' +
        (/ยืนยัน/.test(note) ? '<ol class="edm-perks" style="text-align:left"><li>เปิดอีเมล' + (lastE ? ' <b>' + esc(lastE) + '</b>' : '') + ' หาอีเมลจาก Excel Data Master</li><li>ไม่เจอ? ดูในโฟลเดอร์ <b>จดหมายขยะ / Spam / Promotions</b></li><li>กดลิงก์ยืนยัน แล้วกลับมากด “เข้าสู่ระบบ” ที่หน้านี้</li></ol>' : '<p class="edm-muted">ร้านจะตรวจและเปิดใช้งานให้โดยเร็ว เมื่อได้อีเมลแจ้งแล้ว กลับมาเข้าสู่ระบบที่หน้านี้ได้เลย</p>') +
        '<a class="edm-btn" href="https://line.me/R/ti/p/%40856tvnxs" target="_blank" rel="noopener" style="background:#06C755;color:#fff">💬 แจ้งร้านทาง LINE ให้เปิดเร็วขึ้น</a>' +
        '<button class="edm-btn ghost" data-go="login">' + (/ยืนยัน/.test(note) ? 'ยืนยันอีเมลแล้ว · เข้าสู่ระบบ' : 'เปิดใช้งานแล้ว · เข้าสู่ระบบ') + '</button>';
    } else if (mode === "forgot") {
      h += '<h2>ลืมรหัสผ่าน</h2><p class="edm-muted">ใส่อีเมลที่สมัครไว้ ระบบจะส่งลิงก์ตั้งรหัสผ่านใหม่ให้</p>' +
        '<input class="edm-in" id="edmE" type="email" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="อีเมล">' +
        '<button class="edm-btn" id="edmGo">ส่งลิงก์ตั้งรหัสผ่านใหม่</button><div class="edm-msg" id="edmM"></div><button class="edm-link" data-go="login">← กลับไปเข้าสู่ระบบ</button>';
    } else {
      var su = mode === "signup", tryTop = su && tryOk() && !tryUsed();   // หน้าที่เปิดโหมดลองใช้ (EDM_TRY): ปุ่มเริ่มใช้เลยอยู่บนสุด
      h += '<span class="edm-badge">ทดลองใช้ฟรี ' + TRIAL + ' วัน</span><h2>' + esc(tool) + '</h2>' +
        (note ? '<div class="edm-msg err">' + esc(note) + '</div>' : '') +
        (su ? '<ul class="edm-perks"><li>' + esc(perk()) + '</li><li>ไม่ต้องใส่บัตรเครดิต · สมัครแล้วกดยืนยันในอีเมล ใช้ได้ทันที</li><li>ไม่ผูกสัญญา ไม่ตัดบัตรอัตโนมัติ ยกเลิกเมื่อไหร่ก็ได้</li></ul>' : '') +
        (tryTop ? '<button class="edm-btn" data-go="try" type="button" style="background:#06C755;color:#fff">▶ เริ่มใช้เลย ไม่ต้องสมัคร (ฟรี ' + TRY_DAYS + ' วัน)</button><p class="edm-muted" style="text-align:center;margin:2px 0 6px">หรือสมัครด้านล่าง เพื่อเก็บข้อมูลไว้ใช้ได้ทุกเครื่อง</p>' : '') +
        '<div class="edm-tabs"><button data-go="signup" class="' + (su ? "on" : "") + '">สมัครใหม่</button><button data-go="login" class="' + (su ? "" : "on") + '">เข้าสู่ระบบ</button></div>' +
        (su ? '<input class="edm-in" id="edmN" autocomplete="off" placeholder="ชื่อร้าน / ชื่อของคุณ (ไม่บังคับ)">' : '') +
        '<input class="edm-in" id="edmE" type="email" autocomplete="off" autocapitalize="off" spellcheck="false" inputmode="email" placeholder="อีเมล">' +
        '<input class="edm-in" id="edmP" type="password" autocomplete="new-password" placeholder="' + (su ? "ตั้งรหัสผ่าน (อย่างน้อย 8 ตัว)" : "รหัสผ่าน") + '">' +
        '<button class="edm-btn" id="edmGo">' + (su ? "สมัครทดลองใช้ฟรี" : "เข้าสู่ระบบ") + '</button><div class="edm-msg" id="edmM"></div>' +
        (su ? '' : '<button class="edm-link" data-go="forgot" style="align-self:flex-start">ลืมรหัสผ่าน?</button>') +
        (tryOk() && !tryTop ? '<button class="edm-btn ghost" data-go="try" type="button">' + (tryUsed() ? "ใช้ต่อแบบไม่สมัคร (เหลือ " + tryLeft() + " วัน)" : "ลองใช้ก่อน ไม่ต้องสมัคร") + '</button>' : (tryOn() && tryUsed() ? '<p class="edm-muted">ครบ ' + TRY_DAYS + ' วันของโหมดลองใช้แล้ว สมัครเพื่อใช้งานต่อ ข้อมูลที่ทำไว้ยังอยู่ในเครื่องนี้</p>' : '')) +
        '<p class="edm-muted">ข้อมูลของคุณบันทึกในเครื่องนี้ และสำรองไว้ในระบบของร้าน (เฉพาะคุณที่เรียกกลับได้) เพื่อใช้ต่อจากเครื่องอื่น · <a href="' + BASE + 'privacy/" target="_blank" rel="noopener" style="color:inherit">นโยบายความเป็นส่วนตัว</a></p>' +
        '<a class="edm-btn ghost" href="' + buyUrl() + '" target="_blank" rel="noopener">🛒 ซื้อเลย · โอนแล้วแนบสลิป ใช้ได้ทันทีหลังร้านตรวจ</a>' +
        '<a class="edm-link" href="' + BASE + '" style="align-self:center;color:var(--muted,#66706B)">← กลับไปร้าน Excel Data Master</a>';
    }
    h += '</div>';
    gate.innerHTML = h;
    // ไม่ให้เบราว์เซอร์ขึ้นป๊อปอัป "บันทึกรหัสผ่าน?" / "รหัสผ่านรั่วไหล" (ร้านตั้งใจไม่ให้เครื่องจำรหัสอยู่แล้ว)
    // ช่องรหัสเป็นช่องข้อความธรรมดาที่แสดงเป็นจุด เบราว์เซอร์จึงไม่มองว่าเป็นฟอร์มรหัสผ่าน
    var pw = gate.querySelector("#edmP");
    if (pw && window.CSS && CSS.supports && CSS.supports("-webkit-text-security", "disc")) {
      pw.type = "text"; pw.style.webkitTextSecurity = "disc"; pw.setAttribute("autocomplete", "off");
      pw.setAttribute("autocapitalize", "off"); pw.setAttribute("autocorrect", "off"); pw.setAttribute("spellcheck", "false");
      pw.setAttribute("data-lpignore", "true"); pw.setAttribute("data-1p-ignore", "true"); pw.setAttribute("data-form-type", "other");
    }
    gate.querySelectorAll("[data-go]").forEach(function (b) { b.onclick = function () { if (b.dataset.go === "try") { tryStart(); closeGate(); tryBar(); return; } mode = b.dataset.go; note = ""; renderGate(); }; });
    var go = gate.querySelector("#edmGo"), M = gate.querySelector("#edmM");
    if (!go) return;
    var eIn = gate.querySelector("#edmE"); if (eIn && lastE && !eIn.value) eIn.value = lastE;
    var first = gate.querySelector(mode === "signup" ? "#edmN" : "#edmE");
    if (first && innerWidth > 700) setTimeout(function () { first.focus(); }, 30);
    gate.querySelectorAll(".edm-in").forEach(function (i) { i.onkeydown = function (e) { if (e.key === "Enter") go.click(); }; });
    go.onclick = function () {
      var Ei = gate.querySelector("#edmE"), E = cleanEmail(Ei.value), P = gate.querySelector("#edmP"), N = gate.querySelector("#edmN");
      Ei.value = E;
      var bad = emailProblem(E);
      if (bad) { M.className = "edm-msg err"; M.textContent = bad; Ei.focus(); return; }
      if (P && P.value.length < (mode === "signup" ? 8 : 1)) { M.className = "edm-msg err"; M.textContent = mode === "signup" ? "รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร" : "กรอกรหัสผ่าน"; return; }
      go.disabled = true; var t0 = go.textContent; go.textContent = "กำลังดำเนินการ..."; M.className = "edm-msg"; M.textContent = "";
      var req = mode === "signup" ? { a: "signup", email: E, pass: P.value, name: N ? N.value : "", sys: curSys() }
        : mode === "forgot" ? { a: "forgot", email: E }
        : { a: "login", email: E, pass: P.value, device: deviceName() };
      call(req).then(function (r) {
        go.disabled = false; go.textContent = t0;
        try { localStorage.setItem("edm_seen", "1"); } catch (e) {}
        if (!r.ok) { M.className = "edm-msg err"; M.textContent = r.msg || "ไม่สำเร็จ ลองอีกครั้ง"; if (r.code === "exists") { mode = "login"; note = ""; renderGate(); gate.querySelector("#edmM").className = "edm-msg err"; gate.querySelector("#edmM").textContent = r.msg; } return; }
        if (mode === "signup") { lastE = E; mode = "sent"; note = r.msg; renderGate(); return; }
        if (mode === "forgot") { M.className = "edm-msg ok"; M.textContent = r.msg; return; }
        me = { email: r.email, token: r.token, name: r.name, exp: r.exp, status: r.status, paid: r.paid, sys: r.sys, sx: r.sx || null, ts: Date.now() };
        LS.set(me); closeGate(); if (tryBarEl) { tryBarEl.remove(); tryBarEl = null; } apply(); cloudInit(); toast(expired() ? "บัญชีหมดอายุแล้ว ต่ออายุเพื่อใช้งานต่อ" : "ยินดีต้อนรับ ใช้งานได้ถึง " + thDate(expAt()));
      }).catch(function () { go.disabled = false; go.textContent = t0; M.className = "edm-msg err"; M.textContent = "เชื่อมต่อไม่ได้ ตรวจอินเทอร์เน็ตแล้วลองอีกครั้ง"; });
    };
  }
  function seen() { try { return !!localStorage.getItem("edm_seen"); } catch (e) { return false; } }
  function deviceName() {
    var u = navigator.userAgent;
    var os = /iPhone|iPad/.test(u) ? "iOS" : /Android/.test(u) ? "Android" : /Mac/.test(u) ? "Mac" : /Windows/.test(u) ? "Windows" : "อื่น ๆ";
    var br = /Edg\//.test(u) ? "Edge" : /Chrome\//.test(u) ? "Chrome" : /Safari\//.test(u) ? "Safari" : /Firefox\//.test(u) ? "Firefox" : "";
    return os + (br ? " · " + br : "");
  }
  function toast(m) {
    var t = document.getElementById("toast");
    if (t) { t.textContent = m; t.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(function () { t.hidden = true; }, 3200); }
  }

  /* ---------- บัญชีนี้ไม่ได้ซื้อระบบนี้ ---------- */
  var deny = null;
  function showDeny() {
    var k = curSys(), L = sysList(me) || [];
    document.body.classList.add("edm-locked");
    if (!deny) { deny = document.createElement("div"); deny.className = "edm-gate"; deny.setAttribute("role", "dialog"); deny.setAttribute("aria-modal", "true"); document.body.appendChild(deny); }
    var mine = L.filter(function (x) { return x !== "bill" && x !== "stock" && x !== "account" || L.indexOf("shop") < 0; });
    var line = "https://line.me/R/oaMessage/%40856tvnxs/?" + encodeURIComponent("ขอเพิ่มระบบ " + SYS[k].n + " ให้บัญชี " + me.email);
    deny.innerHTML = '<div class="edm-card"><span class="edm-badge">' + esc(me.email) + '</span><h2>' + esc(SYS[k].n) + '</h2>' +
      '<p class="edm-muted">บัญชีนี้ยังไม่ได้เปิดใช้ระบบนี้ · เลือก 1 อย่าง</p>' +
      '<button class="edm-btn" id="edmTry" type="button">🎁 ขอทดลองฟรี 7 วัน (เปิดสิทธิ์ภายใน 2 ชม.)</button><div class="edm-msg" id="edmTryM" hidden></div>' +
      '<a class="edm-btn ghost" href="' + esc(buyUrl(k)) + '" target="_blank" rel="noopener">🛒 ซื้อเลย</a>' +
      (mine.length ? '<p class="edm-muted" style="font-size:.8rem;margin:6px 0 0">ระบบที่บัญชีนี้ใช้อยู่: ' + mine.map(function (x) { return '<a href="' + BASE + SYS[x].u + '">' + esc(SYS[x].n) + '</a>'; }).join(" · ") + '</p>' : '') +
      '<button class="edm-link" id="edmDenyOut" type="button" style="align-self:center">ใช้อีเมลอื่น · ออกจากระบบ</button></div>';
    deny.querySelector("#edmDenyOut").onclick = function () { call({ a: "logout", email: me.email, token: me.token }).catch(function () {}); cloudStop(); me = null; LS.set(null); hideDeny(); apply(); openGate("signup"); };
    deny.querySelector("#edmTry").onclick = function () {
      var bt = this, M = deny.querySelector("#edmTryM"); bt.disabled = true; bt.textContent = "กำลังส่งคำขอ…";
      // ใช้ช่องทางสมัครเดิม (หลังบ้าน v31 ขึ้นไป): บัญชีที่ยืนยันแล้ว = แจ้งร้านทางอีเมล ไม่เปลี่ยนรหัสผ่าน
      call({ a: "signup", email: me.email, pass: "rq-" + Math.random().toString(36).slice(2) + Date.now().toString(36), sys: k }).then(function (r) {
        if (r && !r.ok && r.code === "exists") r = { ok: true, msg: /คำขอ/.test(r.msg || "") ? "✓ ส่งคำขอแล้ว ร้านเปิดสิทธิ์ให้ภายใน 2 ชม. (8:00–22:00) แจ้งทางอีเมล" : r.msg };
        M.hidden = false; M.className = "edm-msg" + (r && r.ok ? " ok" : " err"); M.textContent = (r && r.msg) || "ส่งไม่สำเร็จ ลองใหม่ หรือทัก LINE ร้าน";
        bt.textContent = r && r.ok ? "✓ ส่งคำขอแล้ว" : "🎁 ขอทดลองใช้ระบบนี้ฟรี 7 วัน"; bt.disabled = !!(r && r.ok);
      }).catch(function () { M.hidden = false; M.className = "edm-msg err"; M.textContent = "เชื่อมต่อไม่ได้ ลองใหม่ หรือทัก LINE ร้าน"; bt.disabled = false; bt.textContent = "🎁 ขอทดลองใช้ระบบนี้ฟรี 7 วัน"; });
    };
  }
  /* หมดอายุ = ปิดการใช้งานทั้งหน้า จนกว่าจะต่ออายุ/ซื้อ (ทุกระบบ รวมหน้าในระบบร้านค้า) */
  function showExp() {
    document.body.classList.add("edm-locked");
    if (!deny) { deny = document.createElement("div"); deny.className = "edm-gate"; deny.setAttribute("role", "dialog"); deny.setAttribute("aria-modal", "true"); document.body.appendChild(deny); }
    var tr = me.status === "ทดลองใช้" || !me.paid;
    deny.innerHTML = '<div class="edm-card"><span class="edm-badge">' + esc(me.email) + '</span><h2>' + (tr ? "หมดช่วงทดลองใช้แล้ว" : "บัญชีหมดอายุแล้ว") + '</h2>' +
      '<p class="edm-muted">หมดอายุเมื่อ ' + thDate(expAt()) + ' · ' + (tr ? "สั่งซื้อเพื่อใช้งานต่อ" : "ต่ออายุเพื่อใช้งานต่อ") + ' ข้อมูลเดิมยังอยู่ครบ ใช้ต่อได้ทันทีเมื่อร้านตรวจสลิปแล้ว</p>' +
      (priceTxt() ? '<p style="margin:4px 0 2px;font-size:1.05rem"><b>💰 ราคา ' + priceTxt() + '</b></p>' : '') +
      '<a class="edm-btn" href="' + esc(renewUrl()) + '" target="_blank" rel="noopener">' + (tr ? "🛒 สั่งซื้อ / ใช้งานต่อ" : "🔄 ต่ออายุสมาชิก") + '</a>' +
      '<button class="edm-btn ghost" id="edmExpChk" type="button">โอนแล้ว · ตรวจสอบอีกครั้ง</button>' +
      '<button class="edm-link" id="edmDenyOut" type="button" style="align-self:center">ใช้อีเมลอื่น · ออกจากระบบ</button></div>';
    deny.querySelector("#edmExpChk").onclick = function () { check(true); };
    deny.querySelector("#edmDenyOut").onclick = function () { call({ a: "logout", email: me.email, token: me.token }).catch(function () {}); cloudStop(); me = null; LS.set(null); hideDeny(); apply(); openGate("login"); };
  }
  function hideDeny() { if (deny) { deny.remove(); deny = null; document.body.classList.remove("edm-locked"); } }

  /* ---------- account chip + banners ---------- */
  var chip = null, bar = null;
  function renewUrl() { return API + "?renew=1&e=" + encodeURIComponent(me.email) + "&t=" + encodeURIComponent(me.token); }
  // สมาชิกที่จ่ายเงินแล้ว (ยังไม่หมดอายุ): ซ่อนข้อความ "สร้างด้วย exceldatamaster.com" บนเอกสาร (.edm-brand) · ทดลองใช้ / ยังไม่สมัคร = แสดง
  function paidFlag() { try { document.documentElement.classList.toggle("edm-paid", !!(me && me.paid && !expired())); } catch (e) {} }
  function apply() {
    paidFlag();
    if (!me) { hideDeny(); document.body.classList.remove("edm-ro"); if (chip) chip.remove(), chip = null; if (bar) bar.remove(), bar = null; return; }
    var left = daysLeft(), ex = expired();
    if (!allowed(me, curSys())) showDeny(); else if (ex) showExp(); else hideDeny();
    document.body.classList.toggle("edm-ro", ex);
    var nav = document.querySelector("header .nav") || document.querySelector("header");
    if (!chip) { chip = document.createElement("div"); chip.className = "edm-chip"; nav.insertBefore(chip, nav.firstChild); }
    var nar = window.innerWidth < 560, lbl = ex ? "⛔ หมดอายุ" : nar ? (me.status === "ทดลองใช้" ? "🎁 " : "👤 ") + left + " วัน" : (me.status === "ทดลองใช้" ? "🎁 ทดลองใช้ · เหลือ " + left + " วัน" : "👤 สมาชิก · เหลือ " + left + " วัน");
    chip.innerHTML = '<button type="button" class="' + (ex ? "bad" : left <= 3 ? "warn" : "") + '" aria-haspopup="true">' + esc(lbl) + '</button>';
    chip.firstChild.onclick = function (e) { e.stopPropagation(); toggleMenu(); };
    // banner
    var tri = me.status === "ทดลองใช้" && !me.paid;
    var need = ex || left <= 3 || (tri && priceTxt());
    if (need) {
      if (!bar) { bar = document.createElement("div"); var hd = document.querySelector("header.top"); hd.parentNode.insertBefore(bar, hd.nextSibling); }
      bar.className = "edm-bar" + (ex ? "" : " warn");
      // 10 ธ.ค.: ทดลองใช้ (ยังไม่หมดอายุ) = แถบนับถอยหลัง + ปุ่ม "ใช้ต่อ" (หน้าสั่งซื้อเดิม renewUrl) + ปุ่มเชื่อม LINE · สมาชิกที่จ่ายแล้ว/หมดอายุ = ข้อความเดิมทุกตัวอักษร
      if (tri && !ex) bar.innerHTML = trialBarHtml(left, nar);
      else bar.innerHTML = (ex ? "บัญชีหมดอายุแล้ว · ต่ออายุหรือสั่งซื้อเพื่อใช้งานต่อ"
        : tri ? (nar ? "🎁 ฟรีถึง " + thDate(expAt()) + " · ต่อไป " + priceTxt().replace(" หรือ ", " / ").replace(" บาท / ปี", " ต่อปี") : "🎁 ทดลองใช้ฟรีถึง " + thDate(expAt()) + " (เหลือ " + left + " วัน) · ครบแล้ว " + priceTxt())
        : "บัญชีของคุณจะหมดอายุใน " + left + " วัน (" + thDate(expAt()) + ")") +
        ' <a class="edm-btn" href="' + esc(renewUrl()) + '" target="_blank" rel="noopener">' + (tri ? "🛒 สั่งซื้อ" : "ต่ออายุสมาชิก") + '</a>';
      bar.className = "edm-bar" + (ex ? "" : " warn") + (tri && !ex && left > 3 ? " soft" : "");
      if (tri && !ex) lineBind(bar);
    } else if (bar) { bar.remove(); bar = null; }
    markFree();
  }
  /* ---------- 10 ธ.ค.: นับถอยหลังทดลองใช้ + เชื่อม LINE รับแจ้งเตือน (เฉพาะผู้ใช้สถานะทดลองใช้) ----------
     NOTIFY_API = ลิงก์ /exec ของ Apps Script "EDM แจ้งเตือนทดลองใช้ทาง LINE" (โปรเจกต์แยก ไม่เกี่ยวกับหลังบ้านร้าน)
     ว่าง = ไม่แสดงปุ่ม LINE (แถบนับถอยหลังยังทำงาน) */
  var NOTIFY_API = window.EDM_NOTIFY_API || "https://script.google.com/macros/s/AKfycbz9pM0oTfJ0dQVWXVqAV_QW38khivz-QEQf1p3nFHhQZ2lVY-ISBrOcUAaAaS0Pm2CU/exec";
  var LINE_OA = "@856tvnxs";
  function lineDone() { try { return !!me && localStorage.getItem("edm_line_ok") === me.email; } catch (e) { return false; } }
  function trialBarHtml(left, nar) {
    var e = expAt(), hrs = Math.max(0, Math.ceil((e - Date.now()) / 36e5));
    var cd = left <= 1 ? "⏰ วันสุดท้ายของการทดลองใช้" + (hrs ? " (เหลือ " + hrs + " ชม.)" : "") : "⏳ ทดลองใช้เหลือ " + left + " วัน";
    var txt = nar ? cd + " · ถึง " + thDate(e) + (priceTxt() ? " · ต่อไป " + priceTxt().replace(" หรือ ", " / ").replace(" บาท / ปี", " ต่อปี") : "") : cd + " · ถึง " + thDate(e) + (priceTxt() ? " · ใช้ต่อ " + priceTxt() : "") + " · ข้อมูลเดิมอยู่ครบ";
    return '<span>' + esc(txt) + '</span> <a class="edm-btn" href="' + esc(renewUrl()) + '" target="_blank" rel="noopener">🛒 ใช้ต่อ</a>' +
      (NOTIFY_API && !lineDone() ? ' <button class="edm-btn ghost" type="button" data-edmline>🔔 ' + (nar ? "เตือนทาง LINE" : "เชื่อม LINE รับแจ้งเตือน") + '</button>' : "");
  }
  function lineBind(el) {
    var b = el.querySelector("[data-edmline]"); if (!b) return;
    b.onclick = function () {
      b.disabled = true; var t0 = b.textContent; b.textContent = "กำลังสร้างรหัส…";
      // เปิดแท็บก่อน (กันเบราว์เซอร์มือถือบล็อกป๊อปอัป) แล้วค่อยใส่ลิงก์ LINE
      var w = null; try { w = window.open("", "_blank"); } catch (x) {}
      fetch(NOTIFY_API + "?a=link&e=" + encodeURIComponent(me.email) + "&t=" + encodeURIComponent(me.token)).then(function (r) { return r.json(); }).then(function (r) {
        b.disabled = false; b.textContent = t0;
        if (r && r.linked) { try { localStorage.setItem("edm_line_ok", me.email); } catch (x) {} if (w) w.close(); apply(); return; }
        if (!r || !r.ok || !r.code) throw new Error((r && r.msg) || "x");
        var url = "https://line.me/R/oaMessage/" + encodeURIComponent(LINE_OA) + "/?" + encodeURIComponent("เชื่อมแจ้งเตือน " + r.code);
        if (w) w.location.href = url; else location.href = url;
        lineHelp(r.code, url);
      }).catch(function () {
        if (w) w.close(); b.disabled = false; b.textContent = t0;
        alertBox("เชื่อม LINE ไม่สำเร็จ ลองใหม่อีกครั้ง หรือทัก LINE ร้าน " + LINE_OA);
      });
    };
  }
  function lineHelp(code, url) {
    var d = document.createElement("div"); d.className = "edm-gate"; d.setAttribute("role", "dialog"); d.setAttribute("aria-modal", "true");
    d.innerHTML = '<div class="edm-card"><h2>🔔 เชื่อม LINE รับแจ้งเตือน</h2>' +
      '<p>1) เพิ่มเพื่อน LINE ร้าน <b>' + esc(LINE_OA) + '</b></p><p>2) กดส่งข้อความที่พิมพ์ไว้ให้แล้ว:<br><b style="font-size:1.15rem">เชื่อมแจ้งเตือน ' + esc(code) + '</b></p>' +
      '<p class="edm-muted">ร้านจะส่ง LINE เตือนก่อนหมดช่วงทดลองใช้ 2 วัน และวันสุดท้าย เท่านั้น · รหัสใช้ได้ 30 นาที · เลิกรับได้ทุกเมื่อ พิมพ์ "ยกเลิกแจ้งเตือน"</p>' +
      '<a class="edm-btn" href="' + esc(url) + '" target="_blank" rel="noopener">เปิด LINE</a>' +
      '<button class="edm-btn ghost" type="button" data-x>ส่งแล้ว · ปิด</button></div>';
    document.body.appendChild(d);
    d.querySelector("[data-x]").onclick = function () {
      d.remove();
      fetch(NOTIFY_API + "?a=st&e=" + encodeURIComponent(me.email) + "&t=" + encodeURIComponent(me.token)).then(function (r) { return r.json(); }).then(function (r) {
        if (r && r.linked) { try { localStorage.setItem("edm_line_ok", me.email); } catch (x) {} apply(); }
      }).catch(function () {});
    };
  }
  function alertBox(msg) {
    var d = document.createElement("div"); d.className = "edm-gate"; d.setAttribute("role", "dialog");
    d.innerHTML = '<div class="edm-card"><p>' + esc(msg) + '</p><button class="edm-btn" type="button">ตกลง</button></div>';
    document.body.appendChild(d); d.querySelector("button").onclick = function () { d.remove(); };
  }
  // ส่วนที่ยังใช้ได้ตอนหมดอายุ (เลือกงวด/พนักงานเพื่อดูสลิป, ปุ่มพิมพ์)
  function markFree() {
    ["#printBtn", "#mSel", "#emps"].forEach(function (s) {
      var el = document.querySelector(s); if (!el) return;
      var c = el.closest(".editor > *"); if (c) c.classList.add("edm-free");
    });
  }
  var menu = null;
  function toggleMenu() {
    if (menu) { menu.remove(); menu = null; return; }
    menu = document.createElement("div"); menu.className = "edm-menu";
    menu.innerHTML = '<div><span class="edm-muted">บัญชี</span><br><b>' + esc(me.email) + '</b></div>' +
      '<div class="edm-muted">' + esc(expired() ? "หมดอายุเมื่อ " : (me.status === "ทดลองใช้" ? "ทดลองใช้ถึง " : "ใช้งานได้ถึง ")) + thDate(expAt()) + '</div>' +
      '<a class="edm-btn" href="' + esc(renewUrl()) + '" target="_blank" rel="noopener">ต่ออายุสมาชิก</a>' +
      '<button class="edm-btn ghost" id="edmRe" type="button">↻ ตรวจสถานะล่าสุด</button>' +
      '<div class="edm-muted" id="edmCl">' + esc(cloudLine()) + ' <button class="edm-link" id="edmPush" type="button">สำรองตอนนี้</button></div>' +
      Object.keys(SYS).filter(function (k) { var L = sysList(me); return k !== curSys() && (L ? L.indexOf(k) >= 0 && !(L.indexOf("shop") >= 0 && /^(bill|stock|account)$/.test(k)) : k !== "time" && k !== "bill" && k !== "stock" && k !== "account"); }).map(function (k) { return '<a class="edm-btn ghost" href="' + BASE + SYS[k].u + '">' + esc(SYS[k].n) + '</a>'; }).join("") +
      '<button class="edm-link" id="edmOut" type="button" style="align-self:flex-start">ออกจากระบบ</button>' +
      '<p class="edm-muted" style="margin:0">โอนแล้วแนบสลิป ร้านตรวจแล้วจะต่ออายุให้และส่งอีเมลแจ้ง จากนั้นกด "ตรวจสถานะล่าสุด"</p>';
    chip.appendChild(menu);
    menu.onclick = function (e) { e.stopPropagation(); };
    menu.querySelector("#edmRe").onclick = function () { var b = this; b.disabled = true; b.textContent = "กำลังตรวจ..."; check(true).then(function () { if (menu) { menu.remove(); menu = null; } }); };
    menu.querySelector("#edmPush").onclick = function () { var b = this; b.textContent = "กำลังสำรอง..."; cloudPush(true).then(function (ok) { var c = menu && menu.querySelector("#edmCl"); if (c) c.firstChild.textContent = ok ? cloudLine() + " " : "สำรองไม่สำเร็จ ลองใหม่อีกครั้ง "; b.textContent = "สำรองตอนนี้"; }); };
    menu.querySelector("#edmOut").onclick = function () {
      if (!confirm("ออกจากระบบ? (ข้อมูลในเครื่องนี้ยังอยู่ครบ)")) return;
      var em = me.email, tk = me.token;
      cloudPush(true).catch(function () {}).then(function () { call({ a: "logout", email: em, token: tk }).catch(function () {}); }); // สำรองครั้งสุดท้ายก่อนออก
      cloudStop(); me = null; LS.set(null); menu.remove(); menu = null; apply(); openGate("login");
    };
  }
  document.addEventListener("click", function () { if (menu) { menu.remove(); menu = null; } });

  /* ---------- ตรวจสิทธิ์กับระบบหลังร้าน ---------- */
  function check(loud) {
    if (!me) return Promise.resolve();
    return call({ a: "check", email: me.email, token: me.token }).then(function (r) {
      if (!r.ok) {
        if (r.code === "session" || /อีเมล/.test(r.msg || "")) { me = null; LS.set(null); apply(); openGate("login", r.msg); }
        return;
      }
      var was = expired();
      me.exp = r.exp; me.sx = r.sx || null; me.status = r.status; me.paid = r.paid; me.name = r.name; if ("sys" in r) me.sys = r.sys; me.ts = Date.now(); LS.set(me); apply();
      if (loud) toast(expired() ? "ยังไม่ได้ต่ออายุ ถ้าโอนแล้ว รอร้านตรวจสลิปสักครู่นะคะ" : "ใช้งานได้ถึง " + thDate(expAt()));
      else if (was && !expired()) toast("ต่ออายุแล้ว ใช้งานได้ถึง " + thDate(expAt()));
    }).catch(function () { if (loud) toast("เชื่อมต่อไม่ได้ ลองใหม่อีกครั้ง"); });
  }

  /* ---------- สำรองข้อมูลขึ้นระบบร้าน (Google Drive ของร้าน) ----------
   * เข้าสู่ระบบแล้ว: ดึงข้อมูลล่าสุดจากระบบ (ถ้าใหม่กว่า) แล้วสำรองให้อัตโนมัติทุกครั้งที่ข้อมูลเปลี่ยน
   * ใช้เปลี่ยนเครื่องได้ และข้อมูลไม่หายแม้ล้างเบราว์เซอร์ */
  var CK = ["edm_leave_data", "edm_vlg_data", "edm_rent_data", "edm_rent_img", "edm_rp_data", "edm_ts_data", "edm_daily_data", "edm_biz_data", "edm_exam_data", "edm_lifeplan_data", "edm_petbook_data", "edm_pet_exp", "edm_form_docs", "edm_form_cfg", "edm_due_items", "edm_due_cfg", "edm_acc", "edm_bill_docs", "edm_bill_seller", "edm_bill_counter", "edm_bill_customers", "edm_suppliers", "edm_services", "edm_stock_items", "edm_stock_tx", "edm_stock_cfg", "edm_pay_company", "edm_pay_emps", "edm_pay_records", "edm_pay_summary", "edm_book_res", "edm_book_list", "edm_book_cfg", "edm_cafe_menu", "edm_cafe_orders", "edm_cafe_shifts", "edm_cafe_cfg", "edm_cafe_items", "edm_cafe_stx", "edm_audit", "edm_audit_cfg", "edm_time_cfg", "edm_time_log", "edm_time_day", "edm_time_audit", "edm_todo_items", "edm_todo_log", "edm_todo_cfg", "edm_tdsheet_items", "edm_tdsheet_cfg", "edm_fin_items", "edm_fin_cfg", "edm_book_lease", "edm_users", "edm_ord_items", "edm_ord_cfg", "edm_pos_sales", "edm_pos_cfg", "edm_goal_items", "edm_goal_cfg", "edm_spend_items", "edm_spend_cfg", "edm_plan_tasks", "edm_plan_cfg", "edm_pet_owners", "edm_pet_pets", "edm_pet_recs", "edm_pet_appts", "edm_pet_sales", "edm_pet_cfg", "edm_loan_items", "edm_att_emps", "edm_att_rec", "edm_att_cfg", "edm_loan_cfg", "edm_hr_emps", "edm_hr_pay", "edm_hr_cfg", "edm_sales_cfg", "edm_sales_data"];
  var KEEP = ["edm_leave_data", "edm_vlg_data", "edm_rent_data", "edm_rent_img", "edm_rp_data", "edm_ts_data", "edm_daily_data", "edm_biz_data", "edm_exam_data", "edm_lifeplan_data", "edm_petbook_data", "edm_pet_exp", "edm_form_docs", "edm_form_cfg", "edm_due_items", "edm_due_cfg", "edm_cafe_items", "edm_cafe_stx", "edm_audit", "edm_audit_cfg", "edm_time_cfg", "edm_time_log", "edm_time_day", "edm_time_audit", "edm_todo_items", "edm_todo_log", "edm_todo_cfg", "edm_tdsheet_items", "edm_tdsheet_cfg", "edm_fin_items", "edm_fin_cfg", "edm_book_lease", "edm_users", "edm_ord_items", "edm_ord_cfg", "edm_pos_sales", "edm_pos_cfg", "edm_goal_items", "edm_goal_cfg", "edm_spend_items", "edm_spend_cfg", "edm_plan_tasks", "edm_plan_cfg", "edm_pet_owners", "edm_pet_pets", "edm_pet_recs", "edm_pet_appts", "edm_pet_sales", "edm_pet_cfg", "edm_loan_items", "edm_att_emps", "edm_att_rec", "edm_att_cfg", "edm_loan_cfg", "edm_hr_emps", "edm_hr_pay", "edm_hr_cfg", "edm_sales_cfg", "edm_sales_data"]; // วัตถุดิบคาเฟ่ (เพิ่มภายหลัง): ข้อมูลบนระบบรุ่นเก่ายังไม่มี ไม่ลบของในเครื่อง
  var NEWK = ["edm_book_res", "edm_book_list", "edm_book_cfg", "edm_cafe_menu", "edm_cafe_orders", "edm_cafe_shifts", "edm_cafe_cfg"]; // ระบบจอง (เพิ่มภายหลัง): ถ้าข้อมูลบนระบบยังไม่มี ไม่ลบข้อมูลในเครื่อง
  /* ระบบจองแต่ละรุ่นเก็บข้อมูลแยกชุด edm_book_<รุ่น>_* (ไม่ปนกัน) */
  ["hotel", "resort", "dorm", "meet", "salon", "tech"].forEach(function (e) { var p = "edm_book_" + e + "_"; CK.push(p + "res", p + "list", p + "cfg", p + "lease"); NEWK.push(p + "res", p + "list", p + "cfg"); KEEP.push(p + "lease"); });
  var SK = "edm_sync", cloudTimer = null, dirtySince = 0, pushing = false, cloudOn = false;
  function cGet() { try { return JSON.parse(localStorage.getItem(SK) || "{}") || {}; } catch (e) { return {}; } }
  function cSet(o) { try { localStorage.setItem(SK, JSON.stringify(o)); } catch (e) {} }
  function snapOf(K) { var o = {}; CK.forEach(function (k) { if (K[k] != null) o[k] = K[k]; }); return JSON.stringify({ v: 1, keys: o }); }
  function snap() { return snapOf(keysNow()); }
  function hashOf(str) { var h = 5381; for (var i = 0; i < str.length; i++) h = ((h << 5) + h + str.charCodeAt(i)) | 0; return String(h >>> 0) + ":" + str.length; }
  function emptyLocal() { return ["edm_leave_data", "edm_vlg_data", "edm_rent_data", "edm_rp_data", "edm_ts_data", "edm_daily_data", "edm_biz_data", "edm_exam_data", "edm_lifeplan_data", "edm_petbook_data", "edm_form_docs", "edm_due_items", "edm_bill_docs", "edm_stock_items", "edm_pay_emps", "edm_book_list", "edm_book_res", "edm_book_hotel_list", "edm_book_resort_list", "edm_book_dorm_list", "edm_book_meet_list", "edm_book_salon_list", "edm_book_tech_list", "edm_cafe_menu", "edm_time_log", "edm_todo_items", "edm_tdsheet_items", "edm_fin_items", "edm_ord_items", "edm_pos_sales", "edm_goal_items", "edm_spend_items", "edm_plan_tasks", "edm_pet_pets", "edm_loan_items", "edm_att_emps", "edm_hr_emps"].every(function (k) { var v = localStorage.getItem(k); return !v || v === "[]" || (k === "edm_petbook_data" && !/"pets":\[\{/.test(v)) || (k === "edm_exam_data" && !/"kids":\[\{/.test(v)) || (k === "edm_daily_data" && !/"ln":\[\{/.test(v)) || (k === "edm_ts_data" && !/"orders":\[\{/.test(v)) || (k === "edm_rent_data" && !/"(rentals|dresses)":\[\{/.test(v)) || (k === "edm_vlg_data" && !/"(houses|pays|tx)":\[\{/.test(v)) || (k === "edm_leave_data" && !/"emps":\[\{/.test(v)) || (k === "edm_rp_data" && !/"(orders|products)":\[\{/.test(v)) || (k === "edm_biz_data" && !/"(cust|deals|proj|tasks|ev|docs|tx)":\[\{/.test(v)) || (k === "edm_lifeplan_data" && !/"(tasks|events|tx|fam|goals|journal|subj|habits)":\[\{/.test(v)); }) && !/"pur":\[\{|"cash":\[\{/.test(localStorage.getItem("edm_acc") || ""); }
  function timeTh(ts) { var d = new Date(ts); return thDate(ts) + " " + String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0"); }
  /* ---------- 24 ธ.ค. (v136): หลายเครื่องจดพร้อมกัน ข้อมูลไม่ทับกัน ----------
   * เดิม: ส่งข้อมูลทั้งก้อนขึ้นไปทับ เครื่องที่ส่งทีหลังลบรายการของอีกเครื่อง
   * ใหม่: จำ "ฉบับตั้งต้น" (ข้อมูลที่ตรงกับในระบบครั้งล่าสุด เก็บใน IndexedDB) แล้วรวม 3 ทาง ตั้งต้น / เครื่องนี้ / ในระบบ
   *   - เพิ่มคนละเครื่อง = อยู่ครบ · แก้คนละช่องของรายการเดียวกัน = รวมกัน · แก้ช่องเดียวกัน = ใช้ของเครื่องที่บันทึกทีหลัง (อีกฉบับอยู่ใน edm_sync_log)
   *   - ลบเครื่องหนึ่ง แต่อีกเครื่องเพิ่งแก้ = เก็บไว้ ไม่ลบ
   * หน้าเว็บถือข้อมูลไว้ในหน่วยความจำ จึงเขียนข้อมูลที่รวมแล้วลงเครื่อง + โหลดหน้าใหม่ เฉพาะตอนไม่ได้ใช้งานอยู่ (idle) หรือเมื่อผู้ใช้กดแสดง
   * หลังบ้าน v62: push ส่ง base (เวลาฉบับที่เครื่องนี้รู้จัก) มีคนบันทึกใหม่กว่า = ตอบ conflict พร้อมข้อมูล ไม่เขียนทับ · หลังบ้านเก่า = ดึงก่อนส่ง */
  var same = function (a, b) { return a === b || JSON.stringify(a) === JSON.stringify(b); };
  var isO = function (x) { return !!x && typeof x === "object" && !Array.isArray(x); };
  function idKey(A) {
    var all = [].concat.apply([], A); if (!all.length || !all.every(isO)) return "";
    return ["id", "code", "no", "key", "k", "name", "n"].filter(function (f) {
      return A.every(function (L) { var s = {}; return L.every(function (x) { var v = x[f]; if (v == null || v === "" || typeof v === "object" || s["_" + v]) return false; return (s["_" + v] = 1); }); });
    })[0] || "";
  }
  /* คืนค่าที่รวมแล้ว · c = {n: ช่องที่ชนกันในรายการนี้} · ent = อยู่ในรายการ (บิล/การเช่า 1 ใบ) */
  function merge3(b, l, r, c, path, ent, log) {
    if (same(l, r) || same(r, b)) return l;
    if (same(l, b)) return r;
    if (Array.isArray(l) && Array.isArray(r)) {
      var bb = Array.isArray(b) ? b : [], f = idKey([bb, l, r]);
      if (f) return mergeList(bb, l, r, f, path, log);
      if (!ent) return mergeBag(bb, l, r);
    } else if (isO(l) && isO(r)) {
      var o = {}, B = isO(b) ? b : {};
      Object.keys(l).concat(Object.keys(r)).forEach(function (k) {
        if (k in o || k === "__proto__") return;
        var inL = k in l, inR = k in r, inB = k in B;
        if (inL && inR) o[k] = merge3(B[k], l[k], r[k], c, path + "." + k, ent, log);
        else if (inL) { if (!inB || !same(l[k], B[k])) o[k] = l[k]; }
        else if (!inB || !same(r[k], B[k])) o[k] = r[k];
      });
      return o;
    }
    if (typeof l === "number" && typeof r === "number" && /seq|counter|cnt/i.test(path)) return Math.max(l, r);   // ตัวนับเลขที่เอกสาร
    if (/^edm_att_rec/.test(path) && typeof l === "string" && typeof r === "string") {   // เช็กชื่อ: 1 ตัวอักษรต่อวัน
      var n = Math.max(l.length, r.length), t = ""; b = typeof b === "string" ? b : "";
      for (var i = 0; i < n; i++) { var x = l[i] || ".", y = r[i] || ".", z = b[i] || "."; t += x === z ? y : x; }
      return t;
    }
    c.n++; return l;
  }
  function mergeList(b, l, r, f, path, log) {
    var idx = function (A) { var m = new Map(); A.forEach(function (x) { m.set(String(x[f]), x); }); return m; };
    var B = idx(b), L = idx(l), R = idx(r), out = new Map(), extra = [], rec = {};
    // รายการประจำที่ทุกเครื่องสร้างเองอัตโนมัติ (rid + วันที่เดียวกัน) เก็บรายการเดียว
    r.forEach(function (x) { if (x.rid && x.d && !B.has(String(x[f]))) rec[x.rid + "|" + x.d] = 1; });
    L.forEach(function (x, k) {
      var y = R.get(k), z = B.get(k);
      if (!y) { if (z ? !same(x, z) : !(x.rid && x.d && rec[x.rid + "|" + x.d])) out.set(k, x); return; }
      if (!z && f !== "id" && !same(x, y) && (x.name || x.n) !== (y.name || y.n)) { out.set(k, y); extra.push(x); return; }   // รหัสชนกันแต่คนละรายการ = เก็บทั้งคู่
      var c = { n: 0 }, v = merge3(z, x, y, c, path, true, log);
      if (c.n) { v = x; log.push({ key: path, id: k, lost: y }); }
      out.set(k, v);
    });
    R.forEach(function (y, k) { if (!L.has(k)) { var z = B.get(k); if (!z || !same(y, z)) out.set(k, y); } });
    // เลขที่ซ้ำ: สองเครื่องออกเลขเดียวกันพร้อมกัน → เก็บทั้งคู่ แล้วเตือน
    if (f === "id") { var no = {}; R.forEach(function (y, k) { if (!B.has(k) && y.no) no["_" + y.no] = 1; }); L.forEach(function (x, k) { if (!B.has(k) && !R.has(k) && x.no && no["_" + x.no]) log.dup.push(String(x.no)); }); }
    // ลำดับ: ยึดเครื่องนี้ถ้าเครื่องนี้จัดลำดับใหม่ ไม่งั้นยึดในระบบ แล้วแทรกของอีกฝั่งต่อจากตัวก่อนหน้าเดิม
    var ord = function (A, M) { return Array.from(A.keys()).filter(function (k) { return M.has(k); }).join("\n"); };
    var main = ord(L, B) === ord(B, L) ? R : L, side = main === R ? L : R, after = new Map(), head = [], prev = null, res = [];
    side.forEach(function (_, k) { if (out.has(k) && !main.has(k)) { if (prev == null) head.push(k); else { if (!after.has(prev)) after.set(prev, []); after.get(prev).push(k); } } else if (main.has(k) && out.has(k)) prev = k; });
    head.forEach(function (k) { res.push(out.get(k)); });
    main.forEach(function (_, k) { if (out.has(k)) res.push(out.get(k)); (after.get(k) || []).forEach(function (j) { res.push(out.get(j)); }); });
    return res.concat(extra);
  }
  /* รายการไม่มีรหัส (เช่น ประวัติ, รายชื่อหมวด): เก็บของทั้งสองฝั่ง ตัดเฉพาะที่ฝั่งใดฝั่งหนึ่งลบ */
  function mergeBag(b, l, r) {
    var cnt = function (A) { var m = new Map(); A.forEach(function (x) { var k = JSON.stringify(x); m.set(k, (m.get(k) || 0) + 1); }); return m; };
    var B = cnt(b), L = cnt(l), R = cnt(r), left = new Map(), g = function (M, k) { return M.get(k) || 0; };
    [L, R].forEach(function (M) { M.forEach(function (_, k) { var bn = g(B, k); left.set(k, bn ? Math.max(0, g(L, k) + g(R, k) - bn) : Math.max(g(L, k), g(R, k))); }); });
    var out = [], take = function (x) { var k = JSON.stringify(x), n = g(left, k); if (n > 0) { left.set(k, n - 1); out.push(x); } };
    var lNew = l.findIndex(function (x) { return !B.has(JSON.stringify(x)); });
    if (lNew === 0 && b.length) { r.filter(function (x) { return !B.has(JSON.stringify(x)); }).forEach(take); l.forEach(take); r.forEach(take); }   // ประวัติแบบใหม่สุดอยู่บน
    else { l.forEach(take); r.forEach(take); }
    return out;
  }
  function mergeKeys(B, L, R) {
    var out = {}, log = []; log.dup = []; B = B || {};
    var fam = function (k) { return k.split("_").slice(0, 2).join("_"); };
    CK.forEach(function (k) {
      var b = B[k], l = L[k], r = R[k], v;
      if (r == null) { var may = KEEP.indexOf(k) < 0 && (NEWK.indexOf(k) < 0 || NEWK.some(function (x) { return fam(x) === fam(k) && R[x] != null; })); v = b != null && l === b && may ? null : l; }
      else if (l == null) v = b != null && r === b ? null : r;
      else if (l === r || r === b) v = l; else if (l === b) v = r;
      else {
        var P = function (s) { try { return s == null ? undefined : JSON.parse(s); } catch (e) { return NaN; } }, jl = P(l), jr = P(r), jb = P(b), c = { n: 0 };
        if (jl !== jl || jr !== jr) { v = jl !== jl ? r : l; }
        else { v = JSON.stringify(merge3(jb !== jb ? undefined : jb, jl, jr, c, k, false, log)); if (c.n) log.push({ key: k, id: "", lost: null }); }
      }
      if (v != null) out[k] = v;
    });
    return { keys: out, log: log };
  }
  /* ---------- ฉบับตั้งต้น (IndexedDB) ---------- */
  function idb(mode, fn) {
    return new Promise(function (ok) {
      try {
        var q = indexedDB.open("edm_sync_base", 1);
        q.onupgradeneeded = function () { q.result.createObjectStore("b"); };
        q.onerror = q.onblocked = function () { ok(null); };
        q.onsuccess = function () { var d = q.result, out = null; try { var t = d.transaction("b", mode), g = fn(t.objectStore("b")); if (g) g.onsuccess = function () { out = g.result; }; t.oncomplete = function () { d.close(); ok(out); }; t.onerror = t.onabort = function () { d.close(); ok(null); }; } catch (e) { d.close(); ok(null); } };
      } catch (e) { ok(null); }
    });
  }
  function baseGet(em, at) { return idb("readonly", function (s) { return s.get(em + "|" + at); }).then(function (d) { try { return d ? JSON.parse(d).keys : null; } catch (e) { return null; } }); }
  function basePut(em, at, data) {   // เก็บของเดิมไว้ด้วย 1 ชุด จนกว่าจะเขียนสถานะใหม่เสร็จ
    var keep = em + "|" + (cGet().at || 0), now = em + "|" + at;
    return idb("readwrite", function (s) { s.put(data, now); s.getAllKeys().onsuccess = function (e) { e.target.result.forEach(function (k) { if (k !== keep && k !== now) s.delete(k); }); }; });
  }
  /* เขียนทุกคีย์ หรือไม่เขียนเลย (พื้นที่เต็มกลางทาง = คืนของเดิมทั้งหมด) */
  function writeKeys(next) {
    var old = keysNow(), chg = CK.filter(function (k) { return (next[k] == null ? null : next[k]) !== (old[k] == null ? null : old[k]); });
    var size = function (O, k) { return O[k] == null ? 0 : O[k].length; };
    // เขียนตัวที่เล็กลงก่อน ตัวที่ใหญ่ขึ้นทีหลัง · setItem ที่ล้มเหลวไม่แตะค่าเดิมของคีย์นั้น
    var put = function (T, F, ks) { ks.slice().sort(function (x, y) { return (size(T, x) - size(F, x)) - (size(T, y) - size(F, y)); }).forEach(function (k) { if (T[k] == null) localStorage.removeItem(k); else if (localStorage.getItem(k) !== T[k]) localStorage.setItem(k, T[k]); }); };
    for (var i = 0; i < 2; i++) {
      try { put(next, old, chg); return true; } catch (e) { try { put(old, next, chg); } catch (x) {} if (!i) try { localStorage.removeItem("edm_sync_prev"); } catch (x) {} }
    }
    return false;
  }
  /* ---------- กำลังใช้งานอยู่ไหม (รวมหน้าย่อยใน /app/) ---------- */
  var lastAct = 0, formDirty = false, lastH = "", polledAt = 0, pollWait = 60000, pend = null, pendL = "", frozen = false, applying = false;
  function wins() { var W = [window]; try { [].forEach.call(document.querySelectorAll("iframe"), function (f) { try { if (f.contentWindow && f.contentWindow.document) W.push(f.contentWindow); } catch (e) {} }); } catch (e) {} return W; }
  function watchDoc(w) {
    try {
      var d = w.document; if (d.__edmW) return; d.__edmW = 1;
      ["pointerdown", "keydown", "wheel", "touchmove"].forEach(function (t) { d.addEventListener(t, function () { lastAct = Date.now(); }, { capture: true, passive: true }); });
      ["input", "change"].forEach(function (t) { d.addEventListener(t, function (e) { if (e.isTrusted) { lastAct = Date.now(); formDirty = true; } }, true); });
    } catch (e) {}
  }
  function watchFrames() { wins().forEach(watchDoc); }
  document.addEventListener("load", function (e) { if (e.target && e.target.tagName === "IFRAME") watchFrames(); }, true);
  function openWork() {   // มีหน้าต่างเปิด / พิมพ์ค้าง / ตะกร้าค้าง (หน้านั้นบอกผ่าน window.EDM_BUSY)
    return wins().some(function (w) {
      try {
        if (w.EDM_BUSY && w.EDM_BUSY()) return true;
        var d = w.document, a = d.activeElement;
        if (lastAct && a && (a.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName))) return true;
        return [].some.call(d.querySelectorAll("dialog[open],.ov,#ov,.modal,.mod,#mod,[aria-modal=true]"), function (x) { return !x.closest(".edm-gate") && x.getClientRects().length > 0; });
      } catch (e) { return true; }
    });
  }
  function idle() { return !formDirty && !openWork() && (!lastAct || Date.now() - lastAct > 60000); }
  /* แท็บอื่นในเครื่องเดียวกัน: ถามก่อนว่าว่างไหม แล้วโหลดใหม่พร้อมกัน (ไม่ให้แท็บเก่าบันทึกทับ) */
  var bc = null, tabBusy = false; try { bc = new BroadcastChannel("edm_sync"); bc.onmessage = function (e) { var m = e.data || {}; if (m.ask) { if (cloudOn && !idle()) bc.postMessage({ busy: 1 }); } else if (m.busy) tabBusy = true; else if (m.reload && cloudOn && !frozen) { freeze(); location.reload(); } }; } catch (e) {}
  function tell(m) { try { if (bc) bc.postMessage(m); } catch (e) {} }
  function tabsIdle() { if (!bc) return Promise.resolve(true); tabBusy = false; tell({ ask: 1 }); return new Promise(function (ok) { setTimeout(function () { ok(!tabBusy); }, 250); }); }
  /* ระหว่างรอโหลดหน้าใหม่ ห้ามหน้าเก่าเขียนข้อมูลเก่าทับ */
  function freeze() {
    frozen = true;
    wins().forEach(function (w) { try { var p = w.Storage.prototype, S = p.setItem, D = p.removeItem; p.setItem = function (k) { if (CK.indexOf(String(k)) < 0) return S.apply(this, arguments); }; p.removeItem = function (k) { if (CK.indexOf(String(k)) < 0) return D.apply(this, arguments); }; } catch (e) {} });
  }
  /* แถบเล็กมุมล่าง */
  var barEl = null;
  function syncBar(msg, btn, fn) {
    if (barEl) { barEl.remove(); barEl = null; } if (!msg) return;
    if (!document.getElementById("edmSyncCss")) { var st = document.createElement("style"); st.id = "edmSyncCss"; st.textContent = ".edm-syncbar{position:fixed;left:12px;right:12px;bottom:calc(76px + env(safe-area-inset-bottom,0px));margin:0 auto;z-index:2147470000;max-width:440px;display:flex;gap:10px;align-items:center;background:#1B1B2F;color:#fff;border-radius:14px;padding:10px 12px;font:14px/1.5 'IBM Plex Sans Thai','Noto Sans Thai',system-ui,sans-serif;box-shadow:0 10px 30px -10px rgba(0,0,0,.5)}.edm-syncbar span{flex:1}.edm-syncbar button{min-height:40px;border:0;border-radius:10px;padding:6px 14px;font:inherit;font-weight:600;background:#fff;color:#1B1B2F;cursor:pointer}.edm-syncbar button.x{background:transparent;color:#fff;padding:6px 8px}@media print{.edm-syncbar{display:none!important}}"; document.head.appendChild(st); }
    barEl = document.createElement("div"); barEl.className = "edm-syncbar"; barEl.setAttribute("role", "status");
    var t = document.createElement("span"); t.textContent = msg; barEl.appendChild(t);
    if (btn) { var b = document.createElement("button"); b.type = "button"; b.textContent = btn; b.onclick = fn; barEl.appendChild(b); }
    var x = document.createElement("button"); x.type = "button"; x.className = "x"; x.textContent = "✕"; x.setAttribute("aria-label", "ปิด"); x.onclick = function () { syncBar(""); }; barEl.appendChild(x);
    document.body.appendChild(barEl);
  }
  function said() { try { var m = sessionStorage.getItem("edm_sync_msg"); if (m) { sessionStorage.removeItem("edm_sync_msg"); setTimeout(function () { syncBar(m); if (!/ซ้ำ/.test(m)) setTimeout(function () { syncBar(""); }, 6000); }, 600); } } catch (e) {} }
  /* ---------- ส่ง / ดึง / รวม ---------- */
  function failed(r) { var S = cGet(); S.err = (r && r.msg) || "เชื่อมต่อไม่ได้"; S.errAt = Date.now(); cSet(S); return false; }
  function cloudPush(force) {
    if (!me || !me.token || pushing || frozen) return Promise.resolve(false);
    var data = snap(), h = hashOf(data), S = cGet(), wipe = localStorage.getItem("edm_sync_wipe") === "1", over = !!force || wipe, em = me.email, tk = me.token;
    if (!force && h === S.h) return Promise.resolve(true);
    if (emptyLocal() && !wipe) { S.h = h; cSet(S); return Promise.resolve(true); } // ไม่สำรองทับด้วยข้อมูลว่าง (เช่น เครื่องใหม่)
    if (pend && !over) return h === pendL ? Promise.resolve(true) : pushMerged();
    pushing = true;
    var pre = over || S.cas ? Promise.resolve(null) : call({ a: "pull", email: em, token: tk, since: S.at || 0 });
    return pre.then(function (q) {
      if (q && !q.ok) { pushing = false; return failed(q); }
      if (q && q.data && !q.same && !q.none) { pushing = false; return remoteNew(q); }
      var o = { a: "push", email: em, token: tk, data: data }; if (!over) o.base = S.at || 0;
      return call(o).then(function (r) {
        pushing = false;
        if (r && r.code === "conflict" && r.data) { var C = cGet(); C.cas = 1; cSet(C); return remoteNew(r); }
        if (!r || !r.ok) return failed(r);
        return basePut(em, r.ts, data).then(function () {
          cSet({ email: em, h: h, at: r.ts, ok: Date.now(), cas: r.cas ? 1 : S.cas }); dirtySince = 0; if (over) { pend = null; pendL = ""; }
          if (wipe) try { localStorage.removeItem("edm_sync_wipe"); } catch (e) {}
          return true;
        });
      });
    }).catch(function () { pushing = false; return false; });
  }
  function poll() {   // ดูว่ามีเครื่องอื่นบันทึกใหม่ไหม: เฉพาะตอนเปิดหน้าอยู่ และใช้งานใน 15 นาทีที่ผ่านมา
    var t = Date.now();
    if (pushing || pend || document.visibilityState === "hidden" || t - polledAt < pollWait || (lastAct && t - lastAct > 9e5)) return;
    polledAt = t; var S = cGet(); if (!S.at) return;
    call({ a: "pull", email: me.email, token: me.token, since: S.at }).then(function (r) {
      pollWait = r && r.ok ? 60000 : 300000; if (!r || !r.ok) return;
      if (r.cas && !S.cas) { var C = cGet(); C.cas = 1; cSet(C); }
      if (r.data && !r.same && !r.none && cGet().at === S.at) return remoteNew(r);
    }).catch(function () { pollWait = 300000; });
  }
  function remoteNew(r) {   // มีข้อมูลใหม่กว่าในระบบ
    var o; try { o = JSON.parse(r.data); } catch (e) { return false; } if (!o || !o.keys) return false;
    pend = { ts: r.ts, data: r.data, keys: o.keys }; pendL = "";
    if (idle()) return applyRemote();
    return pushMerged().then(function (ok) { showNew(); return ok; });
  }
  function showNew() { if (pend && !frozen) syncBar("มีข้อมูลใหม่จากอีกเครื่อง บันทึกงานที่กรอกอยู่ก่อน แล้วกดแสดง", "แสดง", function () { applyRemote(true); }); }
  var tries = 0;
  function pushMerged() {   // กำลังใช้งานอยู่: ส่งฉบับที่รวมแล้วขึ้นระบบก่อน ยังไม่แตะข้อมูลในเครื่อง
    var P = pend, S = cGet(), em = me && me.email; if (!P || !em || pushing) return Promise.resolve(false);
    if (emptyLocal() || hashOf(snap()) === S.h) { pendL = hashOf(snap()); return Promise.resolve(true); }
    pushing = true;
    return baseGet(em, S.at).then(function (B) {
      var L = keysNow(), lh = hashOf(snapOf(L)), M = mergeKeys(B || (lh === S.h ? L : null), L, P.keys), data = snapOf(M.keys);
      if (data === snapOf(P.keys)) { pushing = false; pendL = lh; return true; }
      return call({ a: "push", email: em, token: me.token, data: data, base: P.ts }).then(function (r) {
        pushing = false;
        if (r && r.code === "conflict" && r.data) { if (++tries > 4) { tries = 0; return false; } return remoteNew(r); }
        if (!r || !r.ok) return failed(r);
        tries = 0; pend = { ts: r.ts, data: data, keys: M.keys, log: (P.log || []).concat(M.log), dup: (P.dup || []).concat(M.log.dup) }; pendL = lh; dirtySince = 0;
        var C = cGet(); C.ok = Date.now(); cSet(C); return true;
      });
    }).catch(function () { pushing = false; return false; });
  }
  function applyRemote(now) {   // เขียนฉบับที่รวมแล้วลงเครื่อง แล้วโหลดหน้าใหม่
    var P = pend, S = cGet(), em = me && me.email; if (!P || !em || applying || pushing || frozen) return Promise.resolve(false);
    applying = true;
    return Promise.all([baseGet(em, S.at), tabsIdle()]).then(function (a) {
      if (!now && (!a[1] || !idle())) { applying = false; return pushMerged().then(function () { showNew(); return true; }); }
      return basePut(em, P.ts, P.data).then(function () {
        applying = false; if (pend !== P || cGet().at !== S.at) return false;   // แท็บอื่นทำไปแล้ว
        var L = keysNow(), before = snapOf(L), M = mergeKeys(emptyLocal() || (!a[0] && hashOf(before) === S.h) ? L : a[0], L, P.keys);
        var log = (P.log || []).concat(M.log), dup = (P.dup || []).concat(M.log.dup);
        if (log.length) { keepPrev("ก่อนรวมข้อมูลจากอีกเครื่อง"); try { var J = JSON.parse(localStorage.getItem("edm_sync_log") || "[]"); log.forEach(function (x) { var s = JSON.stringify(x.lost) || ""; J.unshift({ at: Date.now(), key: x.key, id: x.id, lost: s.length > 3000 ? "" : x.lost }); }); localStorage.setItem("edm_sync_log", JSON.stringify(J.slice(0, 40))); } catch (e) {} }
        if (!writeKeys(M.keys)) { syncBar("พื้นที่เก็บข้อมูลในเครื่องนี้เต็ม จึงยังรวมข้อมูลจากอีกเครื่องไม่ได้ ข้อมูลเดิมยังอยู่ครบ"); return false; }
        cSet({ email: em, h: hashOf(snapOf(P.keys)), at: P.ts, ok: Date.now(), cas: S.cas }); pend = null; pendL = ""; dirtySince = 0; syncBar("");
        dup = dup.filter(function (x, i) { return dup.indexOf(x) === i; });
        var msg = dup.length ? "สองเครื่องออกเลขที่ซ้ำกัน: " + dup.slice(0, 5).join(", ") + " เก็บไว้ทั้งคู่แล้ว กรุณาแก้เลขที่ 1 รายการ" : log.length ? "รวมข้อมูลจากอีกเครื่องแล้ว มี " + log.length + " รายการที่แก้ชนกัน ใช้ฉบับของเครื่องที่บันทึกทีหลัง" : "รวมข้อมูลจากอีกเครื่องแล้ว";
        if (snap() === before) { if (dup.length) syncBar(msg); return true; }   // หน้านี้มีข้อมูลครบอยู่แล้ว ไม่ต้องโหลดใหม่
        try { sessionStorage.setItem("edm_sync_msg", msg); } catch (e) {}
        freeze(); tell({ reload: 1 }); location.reload(); return true;
      });
    }).catch(function () { applying = false; return false; });
  }
  /* สรุปข้อมูลชุดหนึ่ง (ใช้ถามผู้ใช้ตอนข้อมูลในเครื่องกับในระบบไม่ตรงกัน) */
  function keysNow() { var o = {}; CK.forEach(function (k) { var v = null; try { v = localStorage.getItem(k); } catch (e) {} if (v != null) o[k] = v; }); return o; }
  function summ(K) {
    var P = function (k) { try { return JSON.parse(K[k] || "null"); } catch (e) { return null; } }, n = function (k) { var v = P(k); return Array.isArray(v) ? v.length : 0; };
    var sel = P("edm_bill_seller") || {}, bk = P("edm_book_cfg") || P("edm_book_hotel_cfg") || P("edm_book_resort_cfg") || P("edm_book_dorm_cfg") || P("edm_book_meet_cfg") || P("edm_book_salon_cfg") || P("edm_book_tech_cfg") || {}, fin = P("edm_fin_cfg") || {}, td = P("edm_todo_cfg") || {}, shop = sel.name || (bk.shop && bk.shop.name) || "";
    var parts = [["บิล", n("edm_bill_docs")], ["สินค้า", n("edm_stock_items")], ["ออเดอร์คาเฟ่", n("edm_cafe_orders")], ["ใบจอง", ["", "hotel_", "resort_", "dorm_", "meet_", "salon_", "tech_"].reduce(function (t, e) { return t + n("edm_book_" + e + "list"); }, 0)], ["พนักงาน", n("edm_pay_emps")], ["รายการการเงิน", n("edm_fin_items")], ["งาน To-Do", n("edm_tdsheet_items") + n("edm_todo_items")], ["สัตว์เลี้ยง", ((P("edm_petbook_data") || {}).pets || []).length], ["แพลนเนอร์ (งาน)", ((P("edm_lifeplan_data") || {}).tasks || []).length], ["ลูกค้า (บริหารธุรกิจ)", ((P("edm_biz_data") || {}).cust || []).length], ["เอกสาร (บริหารธุรกิจ)", ((P("edm_biz_data") || {}).docs || []).length], ["สัญญาเก็บรายวัน", ((P("edm_daily_data") || {}).ln || []).length], ["ออเดอร์ตามสั่ง", ((P("edm_ts_data") || {}).orders || []).length], ["รายการเช่าชุด", ((P("edm_rent_data") || {}).rentals || []).length], ["บ้านในหมู่บ้าน", ((P("edm_vlg_data") || {}).houses || []).length], ["ออเดอร์ร้านปัง", ((P("edm_rp_data") || {}).orders || []).length], ["ข้อสอบที่ทำ (ครั้ง)", ((P("edm_exam_data") || {}).kids || []).reduce(function (t, x) { return t + ((x && x.h) || []).length; }, 0)]].filter(function (x) { return x[1]; });
    var demo = /ตัวอย่าง/.test(shop) || fin.demo === true || td.demo === true || (((P("edm_petbook_data") || {}).cfg || {}).demo === true) || !!(((P("edm_ts_data") || {}).cfg || {}).demo) || ((P("edm_rp_data") || {}).sample === true) || ((P("edm_rent_data") || {}).sample === true) || ((P("edm_vlg_data") || {}).sample === true) || ((P("edm_leave_data") || {}).sample === true);
    return { shop: shop, demo: demo, total: parts.reduce(function (a, x) { return a + x[1]; }, 0), txt: (shop ? "ร้าน: " + shop + "\n" : "") + (parts.length ? parts.map(function (x) { return x[0] + " " + x[1]; }).join(" · ") : "ไม่มีข้อมูล") + (demo ? "\n(เป็นข้อมูลตัวอย่าง)" : "") };
  }
  /* เก็บข้อมูลในเครื่องไว้ก่อนถูกแทน (ย้อนกลับได้ที่หน้า สำรอง / กู้คืนข้อมูล) */
  function keepPrev(why) { try { var d = snap(); if (emptyLocal() || d.length > 2500000) return; localStorage.setItem("edm_sync_prev", JSON.stringify({ at: Date.now(), why: why, data: d })); } catch (e) {} }
  function cloudRestore(r) {
    var o; try { o = JSON.parse(r.data); } catch (e) { return; }
    if (!o || !o.keys) return;
    keepPrev("ก่อนดึงข้อมูลจากระบบ (บันทึกในระบบเมื่อ " + timeTh(r.ts) + ")");
    // ระบบที่เพิ่มภายหลัง (จอง / คาเฟ่): ถ้าข้อมูลบนระบบยังไม่มีระบบนั้นเลย ให้เก็บข้อมูลในเครื่องไว้ ไม่ลบทิ้ง
    var fam = function (k) { return k.split("_").slice(0, 2).join("_"); };
    var hasFam = function (k) { return NEWK.some(function (x) { return fam(x) === fam(k) && o.keys[x] != null; }); };
    var now = keysNow(), next = {};
    CK.forEach(function (k) { if (o.keys[k] != null) next[k] = o.keys[k]; else if (KEEP.indexOf(k) >= 0 || (NEWK.indexOf(k) >= 0 && !hasFam(k))) { if (now[k] != null) next[k] = now[k]; } });
    var email = me.email;
    return basePut(email, r.ts, r.data).then(function () {
      if (!writeKeys(next)) { syncBar("พื้นที่เก็บข้อมูลในเครื่องนี้เต็ม จึงยังดึงข้อมูลล่าสุดไม่ได้ ข้อมูลเดิมยังอยู่ครบ"); return false; }
      try { localStorage.removeItem("edm_bill_draft"); } catch (e) {}
      cSet({ email: email, h: hashOf(snap()), at: r.ts, ok: Date.now(), cas: cGet().cas });
      freeze(); tell({ reload: 1 });
      toast("ดึงข้อมูลล่าสุดจากระบบแล้ว (บันทึกเมื่อ " + timeTh(r.ts) + ")");
      setTimeout(function () { location.reload(); }, 900); return true;
    });
  }
  function cloudTick() {
    if (!me || !me.token || frozen) return;
    watchFrames();
    var h = hashOf(snap()), S = cGet();
    if (h !== lastH) { if (lastH) formDirty = false; lastH = h; }   // เพิ่งบันทึก = ไม่มีงานค้างในฟอร์ม
    if (pend) { if (idle()) { applyRemote(); return; } if (h === pendL) return; }
    if (h === S.h) { dirtySince = 0; poll(); return; }
    if (!dirtySince) dirtySince = Date.now();
    if (Date.now() - dirtySince > 20000) cloudPush(); else poll();
  }
  function cloudInit() {
    if (cloudOn || !me || !me.token) return; cloudOn = true; watchDoc(window); watchFrames(); said();
    var S = cGet(), mine = S.email === me.email, other = !mine && S.email ? S.email : ""; // other = เครื่องนี้เคยเป็นข้อมูลของอีเมลอื่น
    if (!mine) S = { email: me.email, h: "", at: 0 };
    var wipe = localStorage.getItem("edm_sync_wipe") === "1";
    var begin = function (quiet) { if (!cloudTimer) cloudTimer = setInterval(cloudTick, 15000); lastH = lastH || hashOf(snap()); polledAt = Date.now(); if (quiet === true) return; if (!cGet().h) cloudPush(); else cloudTick(); };
    if (wipe) { cloudPush(true).then(function () { begin(); }); return; }
    call({ a: "pull", email: me.email, token: me.token, since: mine ? S.at || 0 : 0 }).then(function (r) {
      if (other && r && r.ok && !emptyLocal()) {
        // เปลี่ยนบัญชีบนเครื่องเดียวกัน: ไม่เอาข้อมูลของบัญชีเดิมไปปนกับบัญชีนี้
        if (r.data && !r.none) { CK.forEach(function (k) { try { localStorage.removeItem(k); } catch (e) {} }); return cloudRestore(r); }
        if (confirm("เครื่องนี้มีข้อมูลของบัญชี " + other + "\n\nตกลง = เริ่มบัญชีนี้แบบว่าง (ข้อมูลของ " + other + " ยังอยู่ในระบบของบัญชีนั้น)\nยกเลิก = ใช้ข้อมูลในเครื่องนี้ต่อกับบัญชีนี้")) {
          CK.forEach(function (k) { try { localStorage.removeItem(k); } catch (e) {} });
          cSet({ email: me.email, h: "", at: 0 }); setTimeout(function () { location.reload(); }, 300); return;
        }
        cSet(S); cloudPush(true).then(function () { begin(); }); return;
      }
      if (r && r.cas) { S.cas = 1; if (mine) { var Sc = cGet(); Sc.cas = 1; cSet(Sc); } }
      if (!r || !r.ok || r.none || r.same || !r.data) {
        if (r && r.ok && (r.same || r.none) && !mine) cSet(S);
        var cur = snap();   // สมาชิกเดิม: เครื่องที่ตรงกับในระบบอยู่แล้ว จำไว้เป็นฉบับตั้งต้นสำหรับรวมรายการ
        if (r && r.same && mine && S.at && hashOf(cur) === S.h) baseGet(me.email, S.at).then(function (b) { if (!b) return basePut(me.email, S.at, cur); }).then(begin, begin); else begin();
        return;
      }
      if (!mine || !S.at) return firstMeet(r, S, mine, begin);
      return baseGet(me.email, S.at).then(function (b) {
        if (!b || emptyLocal()) return firstMeet(r, S, mine, begin);
        begin(true); return remoteNew(r);   // รู้ฉบับตั้งต้น → รวมรายการของทุกเครื่อง ไม่ต้องถาม
      });
    }).catch(function () { begin(); });
    document.addEventListener("visibilitychange", function () { if (document.visibilityState === "hidden") cloudPush(); else { polledAt = 0; cloudTick(); } });
  }
  /* เครื่องนี้ยังไม่มีฉบับตั้งต้น (เพิ่งเข้าสู่ระบบ / ข้อมูลเก่าก่อนมีระบบรวม) → ทางเดิมทุกอย่าง */
  function firstMeet(r, S, mine, begin) {
      var local = snap();
      if (emptyLocal() || (mine && hashOf(local) === S.h)) return cloudRestore(r); // เครื่องนี้ไม่มีอะไรใหม่ → ใช้ข้อมูลจากระบบ
      var cl = {}; try { cl = summ(JSON.parse(r.data).keys || {}); } catch (e) { cl = { txt: "", total: 0 }; }
      var lo = summ(keysNow());
      // ข้อมูลตัวอย่าง ไม่ทับข้อมูลจริง: เครื่องนี้มีแต่ตัวอย่าง → ใช้ข้อมูลจากระบบ · ระบบมีแต่ตัวอย่าง → สำรองข้อมูลจริงในเครื่องขึ้นระบบ
      if (lo.demo && !cl.demo && cl.total) return cloudRestore(r);
      if (cl.demo && !lo.demo && lo.total) { cSet(S); cloudPush(true).then(function () { begin(); }); return; }
      var msg = "ข้อมูลในเครื่องนี้ ไม่ตรงกับข้อมูลที่สำรองไว้ในระบบ\n\n☁️ ในระบบ (บันทึกเมื่อ " + timeTh(r.ts) + ")\n" + cl.txt + "\n\n📱 ในเครื่องนี้\n" + lo.txt +
        "\n\nตกลง = ใช้ข้อมูลในระบบ ☁️\nยกเลิก = ใช้ข้อมูลในเครื่องนี้ 📱 แล้วสำรองทับในระบบ\n\n(ข้อมูลอีกชุดเก็บสำรองไว้ ย้อนกลับได้ที่ สำรอง / กู้คืนข้อมูล)";
      if (confirm(msg)) return cloudRestore(r);
      try { localStorage.setItem("edm_sync_prev", JSON.stringify({ at: Date.now(), why: "ข้อมูลในระบบที่ถูกแทน (บันทึกเมื่อ " + timeTh(r.ts) + ")", data: r.data })); } catch (e) {}
      cSet(S); cloudPush(true).then(function () { begin(); });
  }
  function cloudStop() { cloudOn = false; if (cloudTimer) clearInterval(cloudTimer); cloudTimer = null; pend = null; pendL = ""; syncBar(""); }
  function cloudLine() { var S = cGet(); return S.email && me && S.email === me.email && S.ok ? "☁️ สำรองขึ้นระบบแล้ว · " + timeTh(S.ok) : "☁️ ยังไม่ได้สำรองขึ้นระบบ"; }

  function startEmbed() {
    document.documentElement.classList.add("edm-embed");
    var hd = document.querySelector("header.top"), nav = hd && hd.querySelector(".nav");
    if (hd && (!nav || ![].some.call(nav.querySelectorAll("button"), function (b) { return getComputedStyle(b).display !== "none"; }))) hd.style.display = "none";
    var lite = function () { me = LS.get(); paidFlag(); document.body.classList.toggle("edm-ro", !!me && expired()); markFree(); };
    lite();
    window.addEventListener("message", function (e) { if (e.origin === location.origin && e.data && e.data.edm === "member") lite(); });
    // ลิงก์ไปหน้าอื่นของระบบ → ให้ระบบร้านค้าเปลี่ยนเมนู
    document.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest("a[href]"); if (!a || a.target === "_blank") return;
      var u; try { u = new URL(a.href, location.href); } catch (x) { return; }
      if (u.origin !== location.origin) return;
      var m = /^\/(bill|stock|account|payroll|booking|cafe)?\/?$/.exec(u.pathname); if (!m) return;
      e.preventDefault(); window.top.postMessage({ edm: "go", tool: m[1] || "home", hash: u.hash }, location.origin);
    }, true);
  }
  function start() {
    paidFlag();
    if (EMBED) return startEmbed();
    if (!me || !me.token) {
      // เปิดหน้าสมัคร/เข้าสู่ระบบ เมื่อระบบหลังร้านพร้อมแล้วเท่านั้น
      // (ถ้ายังไม่ได้ติดตั้งโค้ดสมาชิก จะไม่ขึ้นหน้าต่างเลย และใช้งานได้ตามปกติ — ไม่มีหน้าต่างขึ้นแล้วเด้งหาย)
      var want = (/[?&]start=(signup|login)/.exec(location.search) || [])[1]; // ลิงก์จากหน้าร้าน: ?start=signup (ทดลองใช้) / ?start=login
      if (!want && tryOk() && tryUsed()) { tryBar(); return; }   // กำลังลองใช้แบบไม่สมัคร
      // 21 ธ.ค. (v131): ผู้มาใหม่ (เครื่องนี้ไม่เคยสมัคร/เข้าสู่ระบบ) เปิดระบบแล้วใช้ได้เลย ไม่มีหน้าต่างบัง · แถบเล็กด้านบนชวนสมัคร
      // เครื่องที่เคยเข้าสู่ระบบ (edm_seen) ยังเห็นหน้าเข้าสู่ระบบเหมือนเดิม กันสมาชิกกรอกข้อมูลแยกโดยไม่รู้ตัว
      if (!want && tryOk() && !seen()) { tryStart(); tryBar(); return; }
      openGate(want);   // ต้องสมัคร/เข้าสู่ระบบทุกครั้ง (แม้ติดต่อหลังบ้านไม่ได้ ก็ไม่เปิดให้ใช้ฟรี)
      return;
    }
    apply(); check(false); cloudInit(); rvAsk();
    document.addEventListener("visibilitychange", function () { if (document.visibilityState === "visible" && me && Date.now() - (me.ts || 0) > 30 * 60e3) check(false); });
  }
  /* ---------- 21 ธ.ค. (v131): ชวนลูกค้าที่ใช้จริงเขียนรีวิว ----------
     ขึ้นเฉพาะคนที่เข้าสู่ระบบ เปิดระบบนี้มาแล้ว 5 วันขึ้นไป (นับในเครื่อง) · กล่องเล็กมุมล่าง ปิดได้ ไม่บังงาน
     ตอบแล้ว/ปิดแล้ว ไม่ถามซ้ำ 90 วัน · ไม่แตะข้อมูลระบบ ใช้คีย์ใหม่ edm_rv_d_<ระบบ> / edm_rv_ask_<ระบบ> */
  function rvAsk() {
    try {
      var k = curSys(); if (!k || !me || !me.token || expired() || /^(practice)$/.test(k)) return;
      var dk = "edm_rv_d_" + k, ak = "edm_rv_ask_" + k, today = new Date().toISOString().slice(0, 10);
      var D = JSON.parse(localStorage.getItem(dk) || "[]"); if (D.indexOf(today) < 0) { D.push(today); D = D.slice(-10); localStorage.setItem(dk, JSON.stringify(D)); }
      var last = Number(localStorage.getItem(ak) || 0); if (D.length < 5 || Date.now() - last < 90 * 864e5) return;
      setTimeout(function () {
        if (document.querySelector(".edm-rvask") || gate) return;
        var n = SYS[k] ? SYS[k].n : "ระบบนี้", el = document.createElement("div"); el.className = "edm-rvask"; el.setAttribute("role", "status");
        el.innerHTML = '<b>ใช้' + esc(n) + 'มาหลายวันแล้ว</b><span>ช่วยเล่าสั้น ๆ ว่าช่วยงานคุณได้แค่ไหน รีวิวของคุณช่วยร้านเล็ก ๆ อย่างเราได้มากค่ะ</span>' +
          '<div><a class="edm-btn" href="' + BASE + 'review/?k=' + encodeURIComponent(k) + '" target="_blank" rel="noopener">เขียนรีวิว</a><button type="button" class="edm-link">ไว้ทีหลัง</button></div>';
        var done = function () { try { localStorage.setItem(ak, String(Date.now())); } catch (e) {} el.remove(); };
        el.querySelector("a").addEventListener("click", done); el.querySelector("button").onclick = done;
        document.body.appendChild(el);
      }, 20000);
    } catch (e) {}
  }
  function prevGet() { try { return JSON.parse(localStorage.getItem("edm_sync_prev") || "null"); } catch (e) { return null; } }
  function prevRestore() {
    var p = prevGet(); if (!p) return false; var o; try { o = JSON.parse(p.data); } catch (e) { return false; } if (!o || !o.keys) return false;
    var cur = snap(); CK.forEach(function (k) { try { if (o.keys[k] != null) localStorage.setItem(k, o.keys[k]); else localStorage.removeItem(k); } catch (e) {} });
    try { localStorage.setItem("edm_sync_prev", JSON.stringify({ at: Date.now(), why: "ข้อมูลก่อนกดย้อนกลับ", data: cur })); localStorage.removeItem("edm_bill_draft"); } catch (e) {}
    if (me && me.token) cloudPush(true); return true;
  }
  window.EDM_MERGE = mergeKeys;
  window.EDM_MEMBER = { get me() { return me; }, prev: prevGet, prevRestore: prevRestore, summ: function (data) { try { return summ(JSON.parse(data).keys || {}); } catch (e) { return null; } }, allowed: function (k) { return allowed(me, k); }, buyUrl: buyUrl, sysList: function () { return sysList(me); }, call: call, check: check, openGate: openGate, push: cloudPush, cloud: cGet, ping: function () { return call({ a: "ping" }); } };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();

/* มือถือ: ช่องกรอกตัวอักษร 16px กัน iPhone ซูมจอตอนแตะช่อง · ตารางกว้างเลื่อนซ้าย-ขวาได้แทนการบีบ */
(function () {
  var st = document.createElement("style");
  st.textContent = "@media (max-width:760px){input:not([type=checkbox]):not([type=radio]):not([type=range]),select,textarea{font-size:16px!important}" +
    "}@media (max-width:600px){.tbl-wrap{margin:0!important;overflow:visible!important}.tbl-wrap>table.t{min-width:0!important}.tbl-wrap>table.t,.tbl-wrap>table.t>tbody,.tbl-wrap>table.t>tfoot{display:block;width:100%}.tbl-wrap>table.t>thead{display:none}" +
    ".tbl-wrap>table.t tr{display:block;padding:10px 2px;border-bottom:1px solid var(--line,#e5e5e5)}.tbl-wrap>table.t td{display:flex;justify-content:space-between;align-items:baseline;gap:12px;border:0!important;padding:3px 0!important;text-align:right!important;white-space:normal!important}" +
    ".tbl-wrap>table.t td::before{content:attr(data-l);color:var(--muted,#777);font-size:.8rem;font-weight:400;text-align:left;flex:none;max-width:48%}.tbl-wrap>table.t td:not([data-l])::before{content:none}.tbl-wrap>table.t td:not([data-l]):not(:first-child){justify-content:flex-end}" +
    ".tbl-wrap>table.t td:first-child{display:block;text-align:left!important;font-size:.98rem;padding-bottom:4px!important}.tbl-wrap>table.t td:first-child::before{content:none}.tbl-wrap>table.t td:empty{display:none}" +
    ".tbl-wrap>table.t td .acts{justify-content:flex-end;margin-left:auto}.tbl-wrap>table.t td[colspan]{display:block;text-align:center!important}}";
  (document.head || document.documentElement).appendChild(st);
  // ใส่ชื่อคอลัมน์ให้ทุกช่อง เพื่อแสดงเป็นการ์ดบนมือถือ
  function label() { document.querySelectorAll(".tbl-wrap>table.t").forEach(function (t) { var hs = [].map.call(t.querySelectorAll("thead th"), function (h) { return h.textContent.trim(); }); if (!hs.length) return;
    t.querySelectorAll("tbody tr,tfoot tr").forEach(function (tr) { var i = 0; [].forEach.call(tr.children, function (td) { if (i > 0 && hs[i] && !td.hasAttribute("data-l") && td.textContent.trim()) td.setAttribute("data-l", hs[i]); i += td.colSpan || 1; }); }); }); }
  var tm = 0; function sched() { if (tm) return; tm = setTimeout(function () { tm = 0; label(); }, 30); }
  function go() { label(); new MutationObserver(sched).observe(document.body, { childList: true, subtree: true }); }
  if (document.body) go(); else document.addEventListener("DOMContentLoaded", go);
})();

/* ข้อความแจ้งเตือน (.toast) ต้องเห็นได้แม้มีหน้าต่าง (dialog แบบ modal) เปิดอยู่
 * เดิม toast อยู่ใต้หน้าต่าง → กดบันทึกแล้วข้อความเตือน เช่น "ใส่ชื่อสินค้า" ไม่ขึ้น ดูเหมือนกดไม่ได้
 * แก้: ขณะมีหน้าต่างเปิด ย้าย .toast เข้าไปในหน้าต่างบนสุด · ปิดหน้าต่างแล้วย้ายกลับ body */
(function () {
  "use strict";
  if (!window.MutationObserver) return;
  function topModal() {
    var a = document.querySelectorAll("dialog[open]"), m = null;
    for (var i = 0; i < a.length; i++) { try { if (a[i].matches(":modal")) m = a[i]; } catch (e) { m = a[i]; } }
    return m;
  }
  function fix() {
    var ts = document.querySelectorAll(".toast"); if (!ts.length) return;
    var d = topModal(), home = d || document.body;
    for (var i = 0; i < ts.length; i++) if (ts[i].parentNode !== home) home.appendChild(ts[i]);
  }
  var q = 0; function sched() { if (q) return; q = requestAnimationFrame(function () { q = 0; fix(); }); }
  function go() {
    new MutationObserver(sched).observe(document.body, { attributes: true, attributeFilter: ["open"], subtree: true });
    document.addEventListener("close", function () { setTimeout(fix, 0); }, true);
  }
  if (document.body) go(); else document.addEventListener("DOMContentLoaded", go);
})();
