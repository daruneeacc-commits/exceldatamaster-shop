/**
 * TenantBackup.gs · สำรองข้อมูลลูกค้าสมาชิก (ระบบบัญชี EDM) อัตโนมัติทุกวัน
 * 6 ธ.ค. 2569 · ไฟล์เพิ่มใหม่ ไม่แก้ไฟล์เดิม
 *
 * ทำอะไร: ทุกคืน 03:00 คัดลอก "ไฟล์หลัก" + "ไฟล์บริษัททุกบริษัท" ของลูกค้าแต่ละอีเมล (Script Properties T|อีเมล)
 *         ไปไว้ที่ Drive โฟลเดอร์ "EDM Accounting สำรองลูกค้า (ห้ามแชร์)/<อีเมล>/<ปปปปดดวว>" เก็บย้อนหลัง TBK_KEEP วัน
 * ติดตั้งครั้งเดียว: รันฟังก์ชัน setupTenantBackup  (สร้างตัวตั้งเวลา + สำรองรอบแรกทันที)
 * ดูผล: รัน tenantBackupStatus (ดูใน บันทึกการดำเนินการ)
 * กู้คืน: เปิดโฟลเดอร์วันที่ต้องการ → ไฟล์ที่ชื่อขึ้นต้น MAIN = ไฟล์หลัก, CO_ = ไฟล์บริษัท
 *         (ทำสำเนากลับ แล้วแก้ id ใน T|อีเมล หรือคัดลอกชีตทับ · ให้เจ้าของทำเอง ระบบไม่กู้คืนอัตโนมัติ)
 * ลูกค้าหมดอายุเกิน TBK_SKIP_DAYS วัน = ข้าม (สำเนาเก่ายังอยู่จนครบกำหนดลบ)
 * งานยาวเกิน 5 นาที = เก็บตำแหน่งไว้ แล้วตั้งให้ทำต่ออีก 2 นาที (Apps Script จำกัด 6 นาทีต่อรอบ)
 */
var TBK_ROOT_NAME = 'EDM Accounting สำรองลูกค้า (ห้ามแชร์)';
var TBK_KEEP = 14;          // เก็บสำเนาย้อนหลังกี่วัน (ต่อลูกค้า)
var TBK_SKIP_DAYS = 60;     // หมดอายุนานกว่านี้ไม่สำรองแล้ว
var TBK_MAX_MS = 5 * 60 * 1000;

function setupTenantBackup() {
  ScriptApp.getProjectTriggers().forEach(function (t) {
    var h = t.getHandlerFunction();
    if (h === 'tenantBackupAll' || h === 'tenantBackupResume') ScriptApp.deleteTrigger(t);
  });
  ScriptApp.newTrigger('tenantBackupAll').timeBased().everyDays(1).atHour(3).inTimezone('Asia/Bangkok').create();
  Logger.log('ตั้งเวลาสำรองข้อมูลลูกค้าทุกวัน 03:00 แล้ว · กำลังสำรองรอบแรก…');
  tenantBackupAll();
  tenantBackupStatus();
}

/** รายชื่อลูกค้าจาก Script Properties (T|อีเมล → {ss, f, exp}) */
function tbkTenants_() {
  var all = PropertiesService.getScriptProperties().getProperties(), out = [];
  Object.keys(all).forEach(function (k) {
    if (k.indexOf('T|') !== 0) return;
    try { var t = JSON.parse(all[k]); if (t && t.ss) out.push({ email: k.slice(2), t: t }); } catch (e) { }
  });
  out.sort(function (a, b) { return a.email < b.email ? -1 : 1; });
  return out;
}

function tbkRoot_() {
  var P = PropertiesService.getScriptProperties(), id = P.getProperty('TBK_ROOT_ID');
  if (id) { try { var f = DriveApp.getFolderById(id); if (!f.isTrashed()) return f; } catch (e) { } }
  var it = DriveApp.getFoldersByName(TBK_ROOT_NAME);
  var r = it.hasNext() ? it.next() : DriveApp.createFolder(TBK_ROOT_NAME);
  r.setDescription('สำเนาข้อมูลลูกค้าระบบบัญชี EDM อัตโนมัติทุกวัน · ห้ามแชร์โฟลเดอร์นี้');
  P.setProperty('TBK_ROOT_ID', r.getId());
  return r;
}
function tbkSub_(parent, name) {
  var it = parent.getFoldersByName(name);
  return it.hasNext() ? it.next() : parent.createFolder(name);
}

/** ไฟล์บริษัทของลูกค้า: อ่านคอลัมน์ file_id / code ในชีต Companies ของไฟล์หลักลูกค้า */
function tbkCompanies_(ss) {
  var sh = ss.getSheetByName('Companies');
  if (!sh || sh.getLastRow() < 2) return [];
  var v = sh.getDataRange().getValues(), h = v[0].map(String);
  var iF = h.indexOf('file_id'), iC = h.indexOf('code'), iI = h.indexOf('id');
  if (iF < 0) return [];
  return v.slice(1).filter(function (r) { return r[iF]; }).map(function (r) {
    return { fid: String(r[iF]), name: 'CO_' + (iI >= 0 ? r[iI] : '') + ' ' + (iC >= 0 ? r[iC] : '') };
  });
}

function tbkOne_(root, x, day) {
  var dir = tbkSub_(root, x.email);
  var set = tbkSub_(dir, day);
  var have = {}, it = set.getFiles();
  while (it.hasNext()) have[it.next().getName()] = 1;   // ทำซ้ำในวันเดียวกัน = ข้ามไฟล์ที่มีแล้ว
  var n = 0;
  if (!have['MAIN ไฟล์หลัก']) { DriveApp.getFileById(x.t.ss).makeCopy('MAIN ไฟล์หลัก', set); n++; }
  tbkCompanies_(SpreadsheetApp.openById(x.t.ss)).forEach(function (c) {
    if (have[c.name]) return;
    try { DriveApp.getFileById(c.fid).makeCopy(c.name, set); n++; }
    catch (e) { console.warn('TBK ' + x.email + ' ' + c.name + ': ' + e); }
  });
  // ลบสำเนาเก่าเกิน TBK_KEEP ชุด (ใหม่สุดอยู่ก่อน)
  var sets = [], s2 = dir.getFolders();
  while (s2.hasNext()) sets.push(s2.next());
  sets.sort(function (a, b) { return a.getName() < b.getName() ? 1 : -1; });
  sets.slice(TBK_KEEP).forEach(function (f) { f.setTrashed(true); });
  return n;
}

/** ทริกเกอร์รายวัน · ทำทุกลูกค้า (ทำต่อจากตำแหน่งเดิมถ้ารอบก่อนหมดเวลา) */
function tenantBackupAll() {
  var P = PropertiesService.getScriptProperties();
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(30000)) { console.warn('TBK: มีรอบอื่นกำลังทำอยู่'); return; }
  try {
    var t0 = Date.now(), day = Utilities.formatDate(new Date(), 'Asia/Bangkok', 'yyyyMMdd');
    var cur = JSON.parse(P.getProperty('TBK_CURSOR') || 'null');
    if (!cur || cur.day !== day) cur = { day: day, i: 0, ok: 0, files: 0, err: [] };
    var list = tbkTenants_(), root = tbkRoot_(), skipBefore = Date.now() - TBK_SKIP_DAYS * 864e5;
    for (; cur.i < list.length; cur.i++) {
      if (Date.now() - t0 > TBK_MAX_MS) {
        P.setProperty('TBK_CURSOR', JSON.stringify(cur));
        ScriptApp.newTrigger('tenantBackupResume').timeBased().after(2 * 60 * 1000).create();
        console.log('TBK: หมดเวลารอบนี้ ทำต่อที่ลูกค้าลำดับ ' + (cur.i + 1) + '/' + list.length);
        return;
      }
      var x = list[cur.i];
      if (x.t.exp && Number(x.t.exp) < skipBefore) continue;
      try { cur.files += tbkOne_(root, x, day); cur.ok++; }
      catch (e) { cur.err.push(x.email + ': ' + String(e).slice(0, 120)); console.warn('TBK ' + x.email + ': ' + e); }
    }
    P.deleteProperty('TBK_CURSOR');
    P.setProperty('TBK_LAST', JSON.stringify({ at: new Date().toISOString(), day: day, tenants: list.length, ok: cur.ok, files: cur.files, err: cur.err.slice(0, 20) }));
    if (cur.err.length) {
      try {
        var to = P.getProperty('ADMIN_EMAIL') || Session.getEffectiveUser().getEmail();
        MailApp.sendEmail(to, 'EDM Accounting: สำรองข้อมูลลูกค้าไม่สำเร็จ ' + cur.err.length + ' ราย',
          'วันที่ ' + day + '\nสำเร็จ ' + cur.ok + '/' + list.length + ' ราย\n\n' + cur.err.join('\n'));
      } catch (e) { }
    }
  } finally { lock.releaseLock(); }
}
function tenantBackupResume() {
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === 'tenantBackupResume') ScriptApp.deleteTrigger(t); });
  tenantBackupAll();
}

/** ดูผลสำรองล่าสุด (รันจากตัวแก้ไข แล้วดูใน บันทึกการดำเนินการ) */
function tenantBackupStatus() {
  var P = PropertiesService.getScriptProperties();
  var trig = ScriptApp.getProjectTriggers().filter(function (t) { return t.getHandlerFunction() === 'tenantBackupAll'; }).length;
  Logger.log('ตัวตั้งเวลา: ' + (trig ? 'ติดตั้งแล้ว (ทุกวัน 03:00)' : 'ยังไม่ได้ติดตั้ง → รัน setupTenantBackup'));
  Logger.log('ลูกค้าทั้งหมด: ' + tbkTenants_().length + ' ราย');
  Logger.log('ผลล่าสุด: ' + (P.getProperty('TBK_LAST') || 'ยังไม่เคยสำรอง'));
  Logger.log('โฟลเดอร์: ' + tbkRoot_().getUrl());
}
