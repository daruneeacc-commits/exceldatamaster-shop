#!/usr/bin/env python3
"""สร้าง acc/index.html (ระบบบัญชีออนไลน์) จาก cashflow/index.html + addon
ใช้: python3 tools/acc/build.py   (รันจากรากของ repo)
ห้ามแก้ acc/index.html ตรง ๆ — แก้ addon.js / addon.css / build.py แล้วรันใหม่"""
import json, os, re, sys
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
D = os.path.join(R, "tools", "acc")
s = open(os.path.join(R, "cashflow", "index.html"), encoding="utf-8").read()

def rep(old, new, n=None):
    global s
    c = s.count(old)
    if c == 0 or (n is not None and c != n):
        sys.exit("ไม่พบ/จำนวนไม่ตรง (%d): %s" % (c, old[:80]))
    s = s.replace(old, new)

# 1) ข้อมูลแยกชุด: edm_cf_ -> edm_ac_
s = s.replace("edm_cf_", "edm_ac_")
assert "edm_cf_" not in s
# 2) ชื่อระบบ
rep("<title>งบกระแสเงินสด | Cash Flow · Excel Data Master</title>", "<title>บัญชีออนไลน์ · Excel Data Master</title>", 1)
rep('th:{app:"งบกระแสเงินสด"', 'th:{app:"บัญชีออนไลน์"', 1)
rep('ja:{app:"キャッシュフロー計算書"', 'ja:{app:"オンライン会計"', 1)
rep('en:{app:"Cash Flow Statement"', 'en:{app:"Online Accounting"', 1)
rep('<span data-t="app">งบกระแสเงินสด</span>', '<span data-t="app">บัญชีออนไลน์</span>', 1)
# 3) Drive: ไม่ชนกับสำรองของ cashflow (id ขึ้นต้น ac_)
rep('function drvId(id){return id||"main"}', 'function drvId(id){return"ac_"+(id||"main")}', 1)
rep('j.list.map(function(c){var lid=c.id==="main"?"":c.id', 'j.list.filter(function(c){return/^ac_/.test(c.id)}).map(function(c){var lid=c.id==="ac_main"?"":c.id.replace(/^ac_/,"")', 1)
rep('lid=id==="main"?"":id', 'lid=id==="ac_main"?"":id.replace(/^ac_/,"")')
rep('if(!j.list.length){msg("ยังไม่มีข้อมูลบน Drive");return}', 'j.list=j.list.filter(function(c){return/^ac_/.test(c.id)});if(!j.list.length){msg("ยังไม่มีข้อมูลบน Drive");return}', 1)
# 4) ฟอนต์ Anuphan
rep("css2?family=IBM+Plex+Sans+Thai", "css2?family=Anuphan:wght@400;500;600;700&family=IBM+Plex+Sans+Thai", 1)
# 5) ยอดยกมา (ob.js)
rep('function docTx(){var R=[];docs.forEach(function(d){if(d.st==="void")return;', 'function docTx(){var R=[];docs.forEach(function(d){if(d.st==="void"||d.ob)return;', 1)
rep('function allTx(){return tx.concat(docTx())}', 'function allTx(){return tx.concat(docTx(),obStk(),sadjTx(),prodTx())}', 1)
rep('var p0=+(cfg.co||{}).paid0||0;if(p0)L.push(J("3110",0,p0));', 'var OG=(cfg.ob||{}).gl||{};Object.keys(OG).forEach(function(c){var v=+OG[c]||0;if(v){L.push(J(c,v>0?v:0,v<0?-v:0));tot+=v}});var p0=+(cfg.co||{}).paid0||0;if(p0)L.push(J("3110",0,p0));', 1)
rep('(typeof jeM!=="undefined"?jeM:[]).forEach(function(j){var o=0', 'obCfg().chq.forEach(function(c){var q=c.chq||{};G["ob|"+c.id]={k:"ob|"+c.id,t:c.t,no:c.no||"",bank:c.bank||"",br:c.br||"",d:c.d,rd:c.d,p:c.p||"",a:+c.a||0,st:q.st||"p",cd:q.cd||"",ctx:q.ctx||"",xs:[],js:[c]}});\n(typeof jeM!=="undefined"?jeM:[]).forEach(function(j){var o=0', 1)
rep('h+=v==="tax"?vTax()', 'h+=v==="ob"?vOb():v==="ord"?vOrd():v==="age"?vAge():v==="appt"?vAppt():v==="count"?vCount():v==="ana"?vAna():v==="whtr"?vWhtR():v==="bud"?vBud():v==="prod"?vProd():v==="tax"?vTax()', 1)
# 6) CSS + JS addon
css = open(os.path.join(D, "addon.css"), encoding="utf-8").read()
i = s.index("</style>"); s = s[:i] + css + s[i:]
js = open(os.path.join(D, "addon.js"), encoding="utf-8").read()
ic = json.load(open(os.path.join(D, "icons.json"), encoding="utf-8"))
for f in ("ob.js", "ord.js", "ext.js", "ext2.js", "prod.js"):
    js += "\n" + open(os.path.join(D, f), encoding="utf-8").read()
js = js.replace("__ICONS__", json.dumps(ic, ensure_ascii=False))
rep("\nrender();\n})();\n</script>", "\n" + js + "\nrender();\n})();\n</script>", 1)
s = s.replace("<!doctype html>", "<!doctype html>\n<!-- สร้างอัตโนมัติจาก tools/acc/build.py (ต้นทาง cashflow/index.html) ห้ามแก้ไฟล์นี้ตรง ๆ -->", 1)
os.makedirs(os.path.join(R, "acc"), exist_ok=True)
open(os.path.join(R, "acc", "index.html"), "w", encoding="utf-8").write(s)
print("ok acc/index.html", len(s))
