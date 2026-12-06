/* ภาพวาดน่ารักประจำแต่ละระบบ (หน้า ระบบของฉัน) · วาดเป็น SVG ในไฟล์ ไม่โหลดรูป
   MY_ART(k) → svg string · ตุ๊กตาเด็กผู้หญิงประจำร้าน (ผมยาวน้ำตาล แว่นกลม ชุดเอี๊ยมชมพู ตามโลโก้) ท่าทางตามระบบ บนพื้นพาสเทล */
(function () {
  // [พื้นหลัง, สีตัว, สีแก้ม/เน้น, ของที่ถือ]
  var T = {
    bill: ["#E6F6EE", "#7CCFA4", "#2E9A66", "receipt"], shop: ["#E6F6EE", "#7CCFA4", "#2E9A66", "store"],
    stock: ["#FFF4D9", "#F2C55C", "#C28A12", "box"], account: ["#EAF3E3", "#9CCB7E", "#4F8A2E", "calc"],
    cafe: ["#F7EBDD", "#D9A574", "#9B6230", "cup"], book: ["#EEE9FB", "#B3A1EC", "#6B53C9", "key"],
    dorm: ["#EEE9FB", "#B3A1EC", "#6B53C9", "key"], hotel: ["#EEE9FB", "#B3A1EC", "#6B53C9", "bed"],
    resort: ["#E3F4F6", "#86CBD3", "#2B8C98", "palm"], meet: ["#E7F0FB", "#8DB4E8", "#3769B5", "people"],
    salon: ["#FCE8F0", "#F0A2C0", "#C2457A", "scissors"], tech: ["#E7F0FB", "#8DB4E8", "#3769B5", "wrench"],
    payroll: ["#FFEDE4", "#F4AE8C", "#C9602F", "coins"], time: ["#E4F1FB", "#8EC3EA", "#2F7DB8", "clock"],
    todo: ["#FCE8F0", "#F0A2C0", "#C2457A", "check"], finance: ["#E4F1FB", "#8EC3EA", "#2F7DB8", "chart"],
    orders: ["#FFE9E4", "#F4A595", "#C4513C", "cart"], pos: ["#E4F1FB", "#8EC3EA", "#2F7DB8", "scan"],
    goals: ["#EEE9FB", "#B3A1EC", "#6B53C9", "target"], plan: ["#EEE9FB", "#B3A1EC", "#6B53C9", "gantt"],
    pet: ["#FFE9E4", "#F4A595", "#C4513C", "paw"], petbook: ["#FFF4D9", "#F2C55C", "#C28A12", "paw"],
    loan: ["#E6F6EE", "#7CCFA4", "#2E9A66", "car"], due: ["#FFF4D9", "#F2C55C", "#C28A12", "bell"],
    form: ["#E4F1FB", "#8EC3EA", "#2F7DB8", "doc"], lifeplan: ["#FCE8F0", "#F0A2C0", "#C2457A", "cal"],
    biz: ["#E6F6EE", "#7CCFA4", "#2E9A66", "chart"], exam: ["#FFF4D9", "#F2C55C", "#C28A12", "pencil"],
    hr: ["#E7F0FB", "#8DB4E8", "#3769B5", "chart"], att: ["#E4F1FB", "#8EC3EA", "#2F7DB8", "check"],
    spend: ["#FFE9E4", "#F4A595", "#C4513C", "wallet"], sales: ["#E7F0FB", "#8DB4E8", "#3769B5", "trophy"],
    edmacc: ["#EAF3E3", "#9CCB7E", "#4F8A2E", "calc"]
  };
  var W = "#fff", K = "#3A3A46";
  // ของที่ถือ วาดในกรอบ 0..40 (ตำแหน่งมือขวาของตัวละคร) · c = สีเน้น
  var P = {
    receipt: function (c) { return '<path d="M8 2h24v36l-4-3-4 3-4-3-4 3-4-3-4 3z" fill="' + W + '" stroke="' + K + '" stroke-width="2" stroke-linejoin="round"/><path d="M13 11h14M13 17h14M13 23h9" stroke="' + c + '" stroke-width="2.4" stroke-linecap="round"/>'; },
    store: function (c) { return '<path d="M4 16h32v20H4z" fill="' + W + '" stroke="' + K + '" stroke-width="2"/><path d="M2 16l4-10h28l4 10" fill="' + c + '" stroke="' + K + '" stroke-width="2" stroke-linejoin="round"/><path d="M16 36V25h8v11" fill="#FFE7A8" stroke="' + K + '" stroke-width="2"/>'; },
    box: function (c) { return '<path d="M4 13l16-8 16 8v18l-16 8-16-8z" fill="#F7D98A" stroke="' + K + '" stroke-width="2" stroke-linejoin="round"/><path d="M4 13l16 8 16-8M20 21v18" stroke="' + K + '" stroke-width="2" fill="none"/><path d="M12 9l16 8" stroke="' + c + '" stroke-width="3"/>'; },
    calc: function (c) { return '<rect x="7" y="2" width="26" height="36" rx="4" fill="' + W + '" stroke="' + K + '" stroke-width="2"/><rect x="11" y="6" width="18" height="8" rx="2" fill="' + c + '"/><g fill="' + K + '"><circle cx="14" cy="21" r="2"/><circle cx="20" cy="21" r="2"/><circle cx="26" cy="21" r="2"/><circle cx="14" cy="28" r="2"/><circle cx="20" cy="28" r="2"/><circle cx="26" cy="28" r="2"/><circle cx="14" cy="34" r="2"/><circle cx="20" cy="34" r="2"/></g><rect x="24" y="32" width="4" height="4" rx="1" fill="' + c + '"/>'; },
    cup: function (c) { return '<path d="M6 14h24l-3 22H9z" fill="' + W + '" stroke="' + K + '" stroke-width="2" stroke-linejoin="round"/><path d="M30 18h3a4 4 0 010 8h-4" fill="none" stroke="' + K + '" stroke-width="2"/><path d="M7.5 22h21" stroke="' + c + '" stroke-width="5"/><path d="M14 4c-2 3 2 4 0 7M21 3c-2 3 2 4 0 7" stroke="' + c + '" stroke-width="2" fill="none" stroke-linecap="round"/>'; },
    key: function (c) { return '<circle cx="13" cy="13" r="9" fill="#FFE07A" stroke="' + K + '" stroke-width="2"/><circle cx="13" cy="13" r="3" fill="' + W + '" stroke="' + K + '" stroke-width="2"/><path d="M19 19l15 15M27 27l-4 4M31 31l-3 3" stroke="' + K + '" stroke-width="3" stroke-linecap="round"/>'; },
    bed: function (c) { return '<path d="M3 34V10M3 22h34v12" fill="none" stroke="' + K + '" stroke-width="2.4" stroke-linecap="round"/><rect x="3" y="16" width="34" height="8" rx="3" fill="' + c + '" stroke="' + K + '" stroke-width="2"/><rect x="5" y="11" width="10" height="6" rx="3" fill="' + W + '" stroke="' + K + '" stroke-width="2"/>'; },
    palm: function (c) { return '<path d="M20 38c0-10 1-18 4-24" stroke="#B07A45" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M24 14c-6-6-14-4-17 1 6-2 11-1 17-1zM24 14c3-7 11-9 15-5-6 0-10 2-15 5zM24 14c6-2 12 2 13 8-4-4-8-6-13-8zM24 14c-3 4-9 7-14 6 5-2 9-4 14-6z" fill="' + c + '" stroke="' + K + '" stroke-width="1.6" stroke-linejoin="round"/><circle cx="35" cy="6" r="4" fill="#FFD25E"/>'; },
    people: function (c) { return '<circle cx="12" cy="13" r="6" fill="' + W + '" stroke="' + K + '" stroke-width="2"/><circle cx="28" cy="13" r="6" fill="' + c + '" stroke="' + K + '" stroke-width="2"/><path d="M2 36c0-8 5-12 10-12s10 4 10 12zM18 36c0-8 5-12 10-12s10 4 10 12z" fill="' + W + '" stroke="' + K + '" stroke-width="2" stroke-linejoin="round"/>'; },
    scissors: function (c) { return '<circle cx="9" cy="30" r="6" fill="' + W + '" stroke="' + c + '" stroke-width="3"/><circle cx="31" cy="30" r="6" fill="' + W + '" stroke="' + c + '" stroke-width="3"/><path d="M13 26L30 3M27 26L10 3" stroke="' + K + '" stroke-width="3" stroke-linecap="round"/><circle cx="20" cy="15" r="2" fill="' + K + '"/>'; },
    wrench: function (c) { return '<path d="M31 4a9 9 0 00-11 11L4 31a3.5 3.5 0 005 5l16-16a9 9 0 0011-11l-5 5-5-1-1-5z" fill="#C9D3E0" stroke="' + K + '" stroke-width="2" stroke-linejoin="round"/><circle cx="7.5" cy="32.5" r="1.6" fill="' + c + '"/>'; },
    coins: function (c) { return '<ellipse cx="20" cy="32" rx="14" ry="5" fill="#F7C948" stroke="' + K + '" stroke-width="2"/><path d="M6 32v-6M34 32v-6" stroke="' + K + '" stroke-width="2"/><ellipse cx="20" cy="26" rx="14" ry="5" fill="#FFD966" stroke="' + K + '" stroke-width="2"/><circle cx="24" cy="12" r="10" fill="#FFE07A" stroke="' + K + '" stroke-width="2"/><path d="M24 6v12M21 9h5a2 2 0 010 4h-4a2 2 0 000 4h5" stroke="' + c + '" stroke-width="2" fill="none" stroke-linecap="round"/>'; },
    clock: function (c) { return '<circle cx="20" cy="21" r="16" fill="' + W + '" stroke="' + K + '" stroke-width="2.4"/><path d="M20 11v10l7 5" stroke="' + c + '" stroke-width="3" stroke-linecap="round" fill="none"/><path d="M8 5l-4 4M32 5l4 4" stroke="' + K + '" stroke-width="2.4" stroke-linecap="round"/>'; },
    check: function (c) { return '<rect x="5" y="3" width="30" height="34" rx="4" fill="' + W + '" stroke="' + K + '" stroke-width="2"/><path d="M10 12l3 3 5-6M10 22l3 3 5-6" stroke="' + c + '" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M22 13h8M22 23h8M10 31h20" stroke="' + K + '" stroke-width="2" stroke-linecap="round"/>'; },
    chart: function (c) { return '<rect x="3" y="4" width="34" height="32" rx="4" fill="' + W + '" stroke="' + K + '" stroke-width="2"/><rect x="9" y="22" width="5" height="9" rx="1" fill="' + c + '" opacity=".55"/><rect x="17.5" y="16" width="5" height="15" rx="1" fill="' + c + '" opacity=".8"/><rect x="26" y="10" width="5" height="21" rx="1" fill="' + c + '"/><path d="M9 17l9-6 5 3 9-6" stroke="#F2A541" stroke-width="2" fill="none" stroke-linecap="round"/>'; },
    cart: function (c) { return '<path d="M2 5h6l4 22h20l4-15H10" fill="none" stroke="' + K + '" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/><path d="M11 12h24l-3 12H13z" fill="' + c + '" opacity=".7"/><circle cx="14" cy="33" r="3" fill="' + K + '"/><circle cx="29" cy="33" r="3" fill="' + K + '"/>'; },
    scan: function (c) { return '<rect x="4" y="8" width="32" height="24" rx="3" fill="' + W + '" stroke="' + K + '" stroke-width="2"/><path d="M9 13v14M12 13v14M16 13v14M18 13v14M22 13v14M26 13v14M28 13v14M31 13v14" stroke="' + K + '" stroke-width="1.6"/><path d="M2 20h36" stroke="#F0506E" stroke-width="2.4"/>'; },
    target: function (c) { return '<circle cx="18" cy="22" r="15" fill="' + W + '" stroke="' + K + '" stroke-width="2"/><circle cx="18" cy="22" r="10" fill="' + c + '" opacity=".35"/><circle cx="18" cy="22" r="5" fill="' + c + '"/><path d="M18 22L35 5M30 4l5 1 1 5" stroke="' + K + '" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'; },
    gantt: function (c) { return '<rect x="3" y="4" width="34" height="32" rx="4" fill="' + W + '" stroke="' + K + '" stroke-width="2"/><rect x="8" y="10" width="14" height="5" rx="2.5" fill="' + c + '"/><rect x="14" y="18" width="16" height="5" rx="2.5" fill="#F2A541"/><rect x="20" y="26" width="12" height="5" rx="2.5" fill="#6FC3A0"/>'; },
    paw: function (c) { return '<ellipse cx="20" cy="27" rx="10" ry="9" fill="' + c + '"/><ellipse cx="8" cy="15" rx="4" ry="5" fill="' + c + '"/><ellipse cx="16" cy="8" rx="4" ry="5" fill="' + c + '"/><ellipse cx="25" cy="8" rx="4" ry="5" fill="' + c + '"/><ellipse cx="33" cy="15" rx="4" ry="5" fill="' + c + '"/><path d="M15 26c3 3 7 3 10 0" stroke="' + W + '" stroke-width="2" fill="none" stroke-linecap="round"/>'; },
    car: function (c) { return '<path d="M3 26v-6l5-9h22l6 9v6z" fill="' + c + '" stroke="' + K + '" stroke-width="2" stroke-linejoin="round"/><path d="M11 13h7v7H8zM21 13h8l4 7H21z" fill="' + W + '"/><circle cx="11" cy="28" r="4" fill="' + K + '"/><circle cx="29" cy="28" r="4" fill="' + K + '"/><text x="20" y="40" font-size="8" text-anchor="middle" fill="' + K + '" font-weight="700">฿</text>'; },
    bell: function (c) { return '<path d="M20 4a3 3 0 013 3v1c5 1 9 6 9 12v7l4 4H4l4-4v-7c0-6 4-11 9-12V7a3 3 0 013-3z" fill="#FFE07A" stroke="' + K + '" stroke-width="2" stroke-linejoin="round"/><path d="M16 35a4 4 0 008 0" fill="' + c + '" stroke="' + K + '" stroke-width="2"/><path d="M34 6l3-3M37 11h3" stroke="' + c + '" stroke-width="2.4" stroke-linecap="round"/>'; },
    doc: function (c) { return '<path d="M8 2h17l8 8v28H8z" fill="' + W + '" stroke="' + K + '" stroke-width="2" stroke-linejoin="round"/><path d="M25 2v8h8" fill="#E6EEF6" stroke="' + K + '" stroke-width="2" stroke-linejoin="round"/><path d="M13 17h15M13 23h15M13 29h9" stroke="' + c + '" stroke-width="2.4" stroke-linecap="round"/>'; },
    cal: function (c) { return '<rect x="3" y="6" width="34" height="31" rx="4" fill="' + W + '" stroke="' + K + '" stroke-width="2"/><path d="M3 10a4 4 0 014-4h26a4 4 0 014 4v5H3z" fill="' + c + '"/><path d="M12 2v8M28 2v8" stroke="' + K + '" stroke-width="2.4" stroke-linecap="round"/><path d="M20 22c-2-3-7-1-5 3l5 5 5-5c2-4-3-6-5-3z" fill="#F0506E"/>'; },
    pencil: function (c) { return '<path d="M30 3l7 7-21 21-9 2 2-9z" fill="#FFD25E" stroke="' + K + '" stroke-width="2" stroke-linejoin="round"/><path d="M26 7l7 7" stroke="' + K + '" stroke-width="2"/><path d="M9 24l7 7" stroke="' + K + '" stroke-width="2"/><path d="M7 33l2-9 7 7z" fill="#F4D3B0"/><text x="30" y="38" font-size="11" font-weight="800" fill="' + c + '">A+</text>'; },
    wallet: function (c) { return '<rect x="3" y="10" width="34" height="26" rx="5" fill="' + c + '" stroke="' + K + '" stroke-width="2"/><path d="M8 10l18-7 3 7" fill="#7CCFA4" stroke="' + K + '" stroke-width="2" stroke-linejoin="round"/><rect x="24" y="18" width="13" height="10" rx="3" fill="' + W + '" stroke="' + K + '" stroke-width="2"/><circle cx="29" cy="23" r="2" fill="' + K + '"/>'; },
    trophy: function (c) { return '<path d="M11 4h18v10a9 9 0 01-18 0z" fill="#FFD25E" stroke="' + K + '" stroke-width="2"/><path d="M11 7H5c0 6 3 8 6 8M29 7h6c0 6-3 8-6 8" fill="none" stroke="' + K + '" stroke-width="2"/><path d="M20 23v6M13 36h14l-2-7H15z" fill="' + c + '" stroke="' + K + '" stroke-width="2" stroke-linejoin="round"/><path d="M20 8l1.5 3 3 .5-2 2 .5 3-3-1.5-3 1.5.5-3-2-2 3-.5z" fill="' + W + '"/>'; }
  };
  // ท่าทางของน้องแอดมิน (ตุ๊กตาเด็กผู้หญิงประจำร้าน) ต่อระบบ: hold = ถือไว้หน้าอก · up = ชูขึ้น · side = ยืนชี้ของข้างตัว โบกมือ
  var POSE = {
    bill: "hold", account: "hold", form: "hold", todo: "hold", att: "hold", loan: "side", due: "up", cafe: "hold", petbook: "hold",
    lifeplan: "hold", edmacc: "hold", spend: "hold", payroll: "up", goals: "up", sales: "up", salon: "up", tech: "up", book: "up",
    dorm: "up", pos: "up", exam: "up", time: "up", shop: "side", stock: "side", hotel: "side", resort: "side", meet: "side",
    orders: "side", plan: "side", biz: "side", hr: "side", finance: "side", pet: "side"
  };
  var HAIR = "#9B5A3C", HAIR2 = "#7A4029", SKIN = "#FDE6D8", EYE = "#5A321F";
  function arm(x, y, a, sl) { // a องศา จากแนวดิ่ง (+ = ไปทางขวา)
    var r = a * Math.PI / 180, hx = x + 21 * Math.sin(r), hy = y + 21 * Math.cos(r);
    return { hx: hx, hy: hy, svg: '<path d="M' + x + ' ' + y + 'L' + hx.toFixed(1) + ' ' + hy.toFixed(1) + '" stroke="' + SKIN + '" stroke-width="6.5" stroke-linecap="round"/>' +
      '<path d="M' + x + ' ' + y + 'L' + (x + 8 * Math.sin(r)).toFixed(1) + ' ' + (y + 8 * Math.cos(r)).toFixed(1) + '" stroke="' + sl + '" stroke-width="11" stroke-linecap="round"/>',
      hand: '<circle cx="' + hx.toFixed(1) + '" cy="' + hy.toFixed(1) + '" r="4.2" fill="' + SKIN + '" stroke="#E7B9A2" stroke-width="1"/>' };
  }
  function girl(pose, dress, sleeve, prop) {
    var la = pose === "hold" ? 55 : pose === "up" ? -18 : -150, ra = pose === "hold" ? -55 : pose === "up" ? 150 : 45;
    var L = arm(36, 70, la, sleeve), R = arm(64, 70, ra, sleeve), pr = "";
    if (pose === "hold") pr = '<g transform="translate(35 69) scale(.75)">' + prop + '</g>';
    else if (pose === "up") pr = '<g transform="translate(' + (R.hx - 13).toFixed(1) + ' ' + (R.hy - 31).toFixed(1) + ') rotate(-8 15 15) scale(.78)">' + prop + '</g>';
    else pr = '<g transform="translate(86 62) scale(1.05)">' + prop + '</g>';
    var g = '';
    g += '<ellipse cx="50" cy="117" rx="26" ry="4" fill="#000" opacity=".08"/>';
    // ผมด้านหลัง ยาวลอน
    g += '<path d="M22 40C18 60 20 80 16 98c6 3 12 1 15-3 2 5 9 6 13 2l12 0c4 4 11 3 13-2 3 4 9 6 15 3-4-18-2-38-6-58C80 18 66 8 50 8S20 18 22 40z" fill="' + HAIR + '"/>';
    // ขา + รองเท้า
    g += '<path d="M44 102v10M56 102v10" stroke="' + SKIN + '" stroke-width="5.5" stroke-linecap="round"/><ellipse cx="43" cy="114" rx="5" ry="3" fill="#8A5A44"/><ellipse cx="57" cy="114" rx="5" ry="3" fill="#8A5A44"/>';
    // ชุด: เสื้อขาว + เอี๊ยมกระโปรงชมพู
    g += '<path d="M38 66h24l9 38H29z" fill="' + dress + '" stroke="#D88FA6" stroke-width="1.2" stroke-linejoin="round"/>';
    g += '<path d="M38 66c3 5 21 5 24 0v10H38z" fill="#fff"/><path d="M41 66v12M59 66v12" stroke="' + dress + '" stroke-width="2.6"/>';
    g += '<circle cx="50" cy="84" r="1.6" fill="#C9607F"/><circle cx="50" cy="91" r="1.6" fill="#C9607F"/><path d="M50 67l-2 4h4z" fill="#C9607F"/>';
    // หน้า
    g += '<ellipse cx="50" cy="42" rx="23" ry="22" fill="' + SKIN + '"/>';
    // หน้าม้า แสกกลาง
    g += '<path d="M27 42C25 22 37 12 50 12s25 10 23 30c-3-9-9-15-17-18 0 6-3 10-6 12 0-6-2-10-4-12-8 3-15 9-19 18z" fill="' + HAIR + '"/>';
    g += '<path d="M50 14c-2 6-2 11 0 16" stroke="' + HAIR2 + '" stroke-width="1.2" fill="none"/>';
    // ตา + แว่นกลม
    g += '<ellipse cx="41" cy="45" rx="4.6" ry="5.6" fill="' + EYE + '"/><ellipse cx="59" cy="45" rx="4.6" ry="5.6" fill="' + EYE + '"/>';
    g += '<circle cx="42.6" cy="43" r="1.8" fill="#fff"/><circle cx="60.6" cy="43" r="1.8" fill="#fff"/><circle cx="39.8" cy="47.5" r=".9" fill="#fff"/><circle cx="57.8" cy="47.5" r=".9" fill="#fff"/>';
    g += '<circle cx="41" cy="45" r="8.6" fill="none" stroke="#3B2A24" stroke-width="1.5"/><circle cx="59" cy="45" r="8.6" fill="none" stroke="#3B2A24" stroke-width="1.5"/><path d="M49.6 44.5q.4-1.2.8 0" stroke="#3B2A24" stroke-width="1.5" fill="none"/>';
    g += '<ellipse cx="34" cy="54" rx="4" ry="2.4" fill="#F7A1B0" opacity=".55"/><ellipse cx="66" cy="54" rx="4" ry="2.4" fill="#F7A1B0" opacity=".55"/>';
    g += '<path d="M47.5 55q2.5 2.2 5 0" stroke="#B5644E" stroke-width="1.5" fill="none" stroke-linecap="round"/>';
    // ปอยผมด้านข้าง
    g += '<path d="M27 40c-3 12 1 20-3 30q-2 5 1 8M73 40c3 12-1 20 3 30q2 5-1 8" stroke="' + HAIR + '" stroke-width="6" fill="none" stroke-linecap="round"/>';
    // กิ๊บโบว์ชมพู + ไฮไลต์ผม
    g += '<path d="M64 17l7-5 1 8zM64 17l9 3-6 5z" fill="#F38BA8" stroke="#D4607F" stroke-width=".8"/><circle cx="65" cy="18" r="2" fill="#D4607F"/>';
    g += '<path d="M33 22q6-6 13-7" stroke="#C07A55" stroke-width="2" fill="none" stroke-linecap="round" opacity=".7"/>';
    g += L.svg + R.svg + pr + L.hand + R.hand;
    return g;
  }
  function deco(c) {
    return '<g><circle cx="24" cy="24" r="6" fill="#fff" opacity=".7"/><circle cx="306" cy="22" r="8" fill="#fff" opacity=".7"/><circle cx="318" cy="92" r="4" fill="#fff" opacity=".7"/>' +
      '<path d="M60 30l2.4-6 2.4 6-6-2.4 6 0z" fill="' + c + '" opacity=".45"/><path d="M276 44l2.4-6 2.4 6-6-2.4 6 0z" fill="' + c + '" opacity=".45"/>' +
      '<path d="M44 86c-2-3-6-1-4 2l4 4 4-4c2-3-2-5-4-2z" fill="#F7A1B0" opacity=".7"/><path d="M292 66c-1.6-2.4-5-.8-3.2 1.6l3.2 3.2 3.2-3.2c1.8-2.4-1.6-4-3.2-1.6z" fill="#F7A1B0" opacity=".7"/>' +
      '<path d="M0 108c40-12 80-12 120-4s90 10 130 0 70-8 90-2v18H0z" fill="#fff" opacity=".75"/></g>';
  }
  window.MY_ART = function (k) {
    var t = T[k] || ["#EEF1F4", "#C9D3DC", "#5B6B7A", "check"];
    var prop = (P[t[3]] || P.check)(t[2]);
    return '<svg viewBox="0 0 340 120" xmlns="http://www.w3.org/2000/svg" role="img" aria-hidden="true" preserveAspectRatio="xMidYMid slice">' +
      '<rect width="340" height="120" fill="' + t[0] + '"/>' + deco(t[2]) +
      '<g transform="translate(118 0)">' + girl(POSE[k] || "hold", "#F6B8C8", t[1], prop) + '</g></svg>';
  };
})();
