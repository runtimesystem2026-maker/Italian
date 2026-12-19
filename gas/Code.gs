// ===== Un soir bleu 用 Apps Script =====
// 「質問」シートの内容をサイトに渡し、サイトからの回答を「回答」シートに記録してメールで知らせる
// ・質問シートの G 列に「あり」と書いた質問には、画像を送る欄が出る（写真は Google ドライブに保存）
// ・サイトが開かれた回数と滞在時間は「アクセス」シートに記録される
const SHEET_ID = "1-nlzsE6qAIPKIfQ7esPU8xK__b4MgaxcZ7nRw25DfAs";
const Q_SHEET = "質問";
const A_SHEET = "回答";
const ACCESS_SHEET = "アクセス";
const PHOTO_FOLDER = "デートプラン_写真";
const NOTIFY_BY_MAIL = true;

// サイトが開かれたとき：質問一覧と、回答済みの質問番号を返す
function doGet() {
  const ss = SpreadsheetApp.openById(SHEET_ID);

  const qRows = ss.getSheetByName(Q_SHEET).getDataRange().getDisplayValues().slice(1);
  const questions = qRows
    .filter(r => r[0] !== "" && r[2] !== "")
    .map(r => ({
      id: "q" + r[0],
      order: Number(r[0]) || 0,
      type: r[1],
      text: r[2],
      options: r[3] ? r[3].split(/[|｜]/).map(s => s.trim()).filter(Boolean) : [],
      note: r[4],
      comment: r[5] === "あり",
      image: r[6] === "あり"
    }))
    .sort((a, b) => a.order - b.order);

  const aRows = ss.getSheetByName(A_SHEET).getDataRange().getDisplayValues().slice(1);
  const answered = [...new Set(aRows.map(r => r[1]).filter(Boolean))];

  return ContentService
    .createTextOutput(JSON.stringify({ questions, answered, features: { images: true, track: true } }))
    .setMimeType(ContentService.MimeType.JSON);
}

// サイトから送られてきたとき：回答は記録してメール通知、アクセス情報はアクセスシートへ
function doPost(e) {
  const d = JSON.parse(e.postData.contents || "{}");
  if (d.kind === "access") return logAccess_(d);

  const links = savePhotos_(d);
  SpreadsheetApp.openById(SHEET_ID).getSheetByName(A_SHEET).appendRow([
    new Date(), d.qid || "", d.question || "", d.answer || "", d.comment || "", d.userAgent || "", links.join("\n")
  ]);

  if (NOTIFY_BY_MAIL) {
    try {
      const body = "Q. " + (d.question || "") + "\nA. " + (d.answer || "") +
        (d.comment ? "\nひとこと：" + d.comment : "") +
        (links.length ? "\n写真：\n" + links.join("\n") : "") +
        "\n\nシート：https://docs.google.com/spreadsheets/d/" + SHEET_ID;
      MailApp.sendEmail(Session.getEffectiveUser().getEmail(), "【Un soir bleu】回答が届きました", body);
    } catch (err) {}
  }
  return ContentService.createTextOutput("ok");
}

// 写真をドライブに保存して、リンクを返す（最大5枚）
function savePhotos_(d) {
  const imgs = (d.images || []).slice(0, 5);
  if (!imgs.length) return [];
  const it = DriveApp.getFoldersByName(PHOTO_FOLDER);
  const folder = it.hasNext() ? it.next() : DriveApp.createFolder(PHOTO_FOLDER);
  const stamp = Utilities.formatDate(new Date(), "Asia/Tokyo", "yyyyMMdd_HHmmss");
  return imgs.map((im, i) => {
    const blob = Utilities.newBlob(Utilities.base64Decode(im.data), "image/jpeg", stamp + "_" + (d.qid || "q") + "_" + (i + 1) + ".jpg");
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
  DriveApp.getRootFolder();
}
