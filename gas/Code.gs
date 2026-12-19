// ===== Un soir bleu 用 Apps Script =====
// 「質問」シートの内容をサイトに渡し、サイトからの回答を「回答」シートに記録してメールで知らせる
// ・質問シートの H 列「公開日時」になると、その質問が出る（答えそびれた質問は繰り越される）
// ・質問シートの G 列に「あり」と書いた質問には、画像・写真・動画を送る欄が出る（Google ドライブに保存）
// ・F 列は「あり」、または「あり：欄の見出し」と書くと、メッセージ欄の見出しを変えられる
// ・サイトが開かれた回数と滞在時間は「アクセス」シートに記録される
const SHEET_ID = "1-nlzsE6qAIPKIfQ7esPU8xK__b4MgaxcZ7nRw25DfAs";
const Q_SHEET = "質問";
const A_SHEET = "回答";
const ACCESS_SHEET = "アクセス";
const PHOTO_FOLDER = "デートプラン_写真";
const NOTIFY_BY_MAIL = true;

// サイトが開かれたとき：公開日時を過ぎた質問と、回答ずみの質問番号を返す
// （まだ出す日になっていない質問の中身は、サイトに渡さない）
function doGet() {
  const ss = SpreadsheetApp.openById(SHEET_ID);
  const now = new Date();

  const qRows = ss.getSheetByName(Q_SHEET).getDataRange().getDisplayValues().slice(1);
  const all = qRows
    .filter(r => r[0] !== "" && r[2] !== "")
    .map(r => ({
      id: "q" + r[0],
      order: Number(r[0]) || 0,
      type: r[1],
      text: r[2],
      options: r[3] ? r[3].split(/[|｜]/).map(s => s.trim()).filter(Boolean) : [],
      note: r[4],
      comment: String(r[5]).indexOf("あり") === 0,
      commentLabel: (String(r[5]).match(/^あり[:：](.+)$/) || [])[1] || "",
      image: r[6] === "あり",
      openAt: parseJst_(r[7])
    }))
    .sort((a, b) => a.order - b.order)
    .map((q, i) => { q.no = i + 1; return q; });   // 画面に出す「Q1, Q2…」の番号

  // 公開日時が空なら最初から出す。答えそびれた質問は、公開後もずっと残る（繰り越し）
  const questions = all
    .filter(q => !q.openAt || q.openAt <= now)
    .map(q => { delete q.openAt; return q; });

  // まだ出ていない質問は、中身は渡さず、番号と出る日だけ渡す
  const later = all
    .filter(q => q.openAt && q.openAt > now)
    .map(q => ({ no: q.no, date: Utilities.formatDate(q.openAt, "Asia/Tokyo", "M/d") }));

  const aRows = ss.getSheetByName(A_SHEET).getDataRange().getDisplayValues().slice(1);
  const answered = [...new Set(aRows.map(r => r[1]).filter(Boolean))];
  // 修正に備えて、質問ごとの最新の回答も返す（行が下にあるほど新しい）
  const answers = {};
  aRows.forEach(r => { if (r[1]) answers[r[1]] = { answer: r[3], comment: r[4] }; });

  return ContentService
    .createTextOutput(JSON.stringify({
      questions, answered, answers, later, total: all.length,
      features: { images: true, track: true, schedule: true }
    }))
    .setMimeType(ContentService.MimeType.JSON);
}

// 「2026-12-21 00:00」「2026/12/21 0:00:00」など、シートの日時の書き方を日本時間として読む
function parseJst_(s) {
  const m = String(s || "").match(/(\d{4})\D+(\d{1,2})\D+(\d{1,2})(?:\D+(\d{1,2})\D+(\d{1,2}))?/);
  if (!m) return null;
  return new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], (+m[4] || 0) - 9, +m[5] || 0));
}

// サイトから送られてきたとき：回答は記録してメール通知、アクセス情報はアクセスシートへ
function doPost(e) {
  const d = JSON.parse(e.postData.contents || "{}");
  if (d.kind === "access") return logAccess_(d);

  // 写真の保存に失敗しても、回答そのものは必ず記録する
  let links = [];
  try { links = savePhotos_(d); } catch (err) { links = ["写真の保存に失敗：" + err]; }
  SpreadsheetApp.openById(SHEET_ID).getSheetByName(A_SHEET).appendRow([
    new Date(), d.qid || "", d.question || "", d.answer || "", d.comment || "", d.userAgent || "", links.join("\n"), d.edit ? "修正" : ""
  ]);

  if (NOTIFY_BY_MAIL) {
    try {
      const body = (d.edit ? "（回答の修正です）\n" : "") + "Q. " + (d.question || "") + "\nA. " + (d.answer || "") +
        (d.comment ? "\nひとこと：" + d.comment : "") +
        (links.length ? "\n添付：\n" + links.join("\n") : "") +
        "\n\nシート：https://docs.google.com/spreadsheets/d/" + SHEET_ID;
      MailApp.sendEmail(Session.getEffectiveUser().getEmail(), (d.edit ? "【Un soir bleu】回答が修正されました" : "【Un soir bleu】回答が届きました"), body);
    } catch (err) {}
  }
  return ContentService.createTextOutput("ok");
}

// 写真・動画をドライブに保存して、リンクを返す（最大5つ）
function savePhotos_(d) {
  const imgs = (d.images || []).slice(0, 5);
  if (!imgs.length) return [];
  const it = DriveApp.getFoldersByName(PHOTO_FOLDER);
  const folder = it.hasNext() ? it.next() : DriveApp.createFolder(PHOTO_FOLDER);
  const stamp = Utilities.formatDate(new Date(), "Asia/Tokyo", "yyyyMMdd_HHmmss");
  const EXT = { "image/jpeg": "jpg", "image/png": "png", "video/mp4": "mp4", "video/quicktime": "mov", "video/webm": "webm", "video/3gpp": "3gp" };
  return imgs.map((im, i) => {
    const mime = im.mime || "image/jpeg";
    const ext = EXT[mime] || (String(im.name || "").split(".").pop() || "bin").toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 5) || "bin";
    const blob = Utilities.newBlob(Utilities.base64Decode(im.data), mime, stamp + "_" + (d.qid || "q") + "_" + (i + 1) + "." + ext);
    return folder.createFile(blob).getUrl();
  });
}

// アクセス記録：1回開くごとに1行。閉じる・アプリを切り替えるたびに滞在秒数を更新
function logAccess_(d) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const ss = SpreadsheetApp.openById(SHEET_ID);
    const sh = ss.getSheetByName(ACCESS_SHEET) || ss.insertSheet(ACCESS_SHEET);
    if (sh.getLastRow() === 0) {
      sh.appendRow(["開いた日時", "何回目", "滞在秒数", "端末", "最終更新", "visitId"]);
      sh.setFrozenRows(1);
    }
    const now = new Date();
    if (d.type === "open") {
      sh.appendRow([now, Number(d.visitNo || 0), 0, d.device || "", now, d.visitId || ""]);
    } else {
      const last = sh.getLastRow();
      const from = Math.max(2, last - 300);
      if (last >= 2) {
        const ids = sh.getRange(from, 6, last - from + 1, 1).getValues();
        for (let i = ids.length - 1; i >= 0; i--) {
          if (ids[i][0] === d.visitId) {
            sh.getRange(from + i, 3).setValue(Number(d.seconds || 0));
            sh.getRange(from + i, 5).setValue(now);
            break;
          }
        }
      }
    }
  } finally {
    lock.releaseLock();
  }
  return ContentService.createTextOutput("ok");
}

// 最初に1回だけエディタで実行して、メール送信とドライブの許可を出す
function setup() {
  SpreadsheetApp.openById(SHEET_ID).getName();
  MailApp.getRemainingDailyQuota();
  // 写真フォルダを先に作っておく（ドライブへの書き込み許可もここで出る）
  const it = DriveApp.getFoldersByName(PHOTO_FOLDER);
  if (!it.hasNext()) DriveApp.createFolder(PHOTO_FOLDER);
}
