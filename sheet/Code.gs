// شجرة أسرة آل نعيم: حفظ الإضافات والصور والمقترحات في هذا الجدول.
// ألصق الملف كله في: الإضافات (Extensions) ← Apps Script. ثم اكتب رمز المشرف بين علامتي التنصيص في السطر التالي.
// لا تكتب الرمز في GitHub، فالمستودع عام.
const ADMIN = "";

// بصمة رمز الأسرة. تتغير إذا تغيّر الرمز، ولا يُعرف منها الرمز.
const FAMILY = "189ee3d53b176e7eea5428e3d10506004e6aef256cf05920cf64443d1aa35514";

const PEOPLE = "الإضافات والتعديلات", SUGGEST = "المقترحات", FOLDER = "صور شجرة آل نعيم";
const HEAD = { [PEOPLE]: ["المعرّف", "الاسم", "معرّف الأب", "الحالة", "البيانات", "آخر تحديث"], [SUGGEST]: ["المعرّف", "المرسل", "على", "أسماء مقترحة", "ملاحظة", "الجهاز", "الوقت"] };

function tab_(name) {
  const ss = SpreadsheetApp.getActiveSpreadsheet(); let sh = ss.getSheetByName(name);
  if (!sh) { sh = ss.insertSheet(name); sh.getRange(1, 1, 1, HEAD[name].length).setValues([HEAD[name]]).setFontWeight("bold"); sh.setFrozenRows(1); sh.getRange(1, 1, sh.getMaxRows(), HEAD[name].length).setNumberFormat("@"); }
  return sh;
}
function rows_(name) { const sh = tab_(name), n = sh.getLastRow(); return n > 1 ? sh.getRange(2, 1, n - 1, HEAD[name].length).getValues() : []; }
function out_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function text_(s, n) { return String(s == null ? "" : s).slice(0, n).replace(/^[\s=+\-@]+/, ""); }   // لا يُفسَّر النص معادلةً في الجدول
const ID = /^[bx][\w]{1,40}$/;

function doGet() { return out_({ ok: true }); }
// لا قراءة ولا اقتراح إلا لمن فتح الشجرة برمز الأسرة
function family_(t) { return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(t || "")).map(b => ((b + 256) % 256).toString(16).padStart(2, "0")).join("") === FAMILY; }
function people_() {
  const people = {};
  for (const r of rows_(PEOPLE)) { try { people[r[0]] = JSON.parse(r[4]); } catch (e) {} }
  return out_({ ok: true, people });
}

// خمس عشرة محاولة خاطئة تقفل الدخول عشر دقائق
function admin_(pass) {
  if (ADMIN.length < 8) return "setup";
  const c = CacheService.getScriptCache(), bad = Number(c.get("bad") || 0);
  if (bad >= 15) return "locked";
  if (String(pass || "") === ADMIN) return "";
  c.put("bad", String(bad + 1), 600); return "pass";
}

function doPost(e) {
  let b; try { b = JSON.parse(e.postData.contents); } catch (err) { return out_({ ok: false, error: "json" }); }
  if (!family_(b.family)) return out_({ ok: false, error: "family" });
  if (b.op === "read") return people_();
  if (b.op !== "suggest") { const no = admin_(b.pass); if (no) return out_({ ok: false, error: no }); }
  if (b.op === "login") return out_({ ok: true });
  if (b.op === "photo") return photo_(b);
  if (b.op === "inbox") return out_({ ok: true, items: rows_(SUGGEST).map(r => ({ id: r[0], from: r[1], target: r[2], names: r[3] ? r[3].split("، ") : [], note: r[4], uid: r[5], at: Number(r[6]) || 0 })) });
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    if (b.op === "put") {
      if (!ID.test(b.id || "") || !b.data || typeof b.data !== "object") return out_({ ok: false, error: "data" });
      const d = b.data; if (d.name != null) d.name = text_(d.name, 60);
      const json = JSON.stringify(d); if (json.length > 20000) return out_({ ok: false, error: "data" });
      const sh = tab_(PEOPLE), ids = rows_(PEOPLE).map(r => r[0]), i = ids.indexOf(b.id), row = i < 0 ? sh.getLastRow() + 1 : i + 2;
      sh.getRange(row, 1, 1, 6).setNumberFormat("@").setValues([[b.id, d.name || "", ID.test(d.parent || "") ? d.parent : "", d.deleted ? "محذوف" : b.id[0] === "x" ? "مضاف" : "معدّل", json, new Date().toISOString()]]);
      return out_({ ok: true });
    }
    if (b.op === "suggest") {
      const c = CacheService.getScriptCache(), n = Number(c.get("sug") || 0); if (n >= 40) return out_({ ok: false, error: "busy" }); c.put("sug", String(n + 1), 600);
      const s = b.item || {}; if (!ID.test(s.target || "") || !/^\w{4,40}$/.test(s.id || "")) return out_({ ok: false, error: "data" });
      const sh = tab_(SUGGEST);
      sh.getRange(sh.getLastRow() + 1, 1, 1, 7).setNumberFormat("@").setValues([[s.id, text_(s.from, 120), s.target, (s.names || []).slice(0, 30).map(x => text_(x, 60)).filter(Boolean).join("، "), text_(s.note, 2000), text_(b.uid, 40).replace(/\W/g, ""), String(Date.now())]]);
      return out_({ ok: true });
    }
    if (b.op === "unsuggest") {
      const sh = tab_(SUGGEST), i = rows_(SUGGEST).map(r => r[0]).indexOf(b.id); if (i >= 0) sh.deleteRow(i + 2);
      return out_({ ok: true });
    }
    return out_({ ok: false, error: "op" });
  } finally { lock.releaseLock(); }
}

function folder_() { const f = DriveApp.getFoldersByName(FOLDER); return f.hasNext() ? f.next() : DriveApp.createFolder(FOLDER); }
function photo_(b) {
  if (b.remove) {   // يُنقل إلى سلة المحذوفات إن كان داخل مجلد الصور
    const it = folder_().getFiles(); while (it.hasNext()) { const f = it.next(); if (f.getId() === b.remove) f.setTrashed(true); }
    return out_({ ok: true });
  }
  if (!/^[A-Za-z0-9+/=]{100,4000000}$/.test(b.jpeg || "")) return out_({ ok: false, error: "data" });
  const f = folder_().createFile(Utilities.newBlob(Utilities.base64Decode(b.jpeg), "image/jpeg", "photo-" + Date.now() + ".jpg"));
  f.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  return out_({ ok: true, id: f.getId() });
}
