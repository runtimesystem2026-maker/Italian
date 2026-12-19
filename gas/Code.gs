// ===== Un soir bleu 用 Apps Script =====
// 「質問」シートの内容をサイトに渡し、サイトからの回答を「回答」シートに記録してメールで知らせる
const SHEET_ID = "1-nlzsE6qAIPKIfQ7esPU8xK__b4MgaxcZ7nRw25DfAs";
const Q_SHEET = "質問";
const A_SHEET = "回答";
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
      comment: r[5] === "あり"
    }))
    .sort((a, b) => a.order - b.order);

  const aRows = ss.getSheetByName(A_SHEET).getDataRange().getDisplayValues().slice(1);
  const answered = [...new Set(aRows.map(r => r[1]).filter(Boolean))];

  return ContentService
    .createTextOutput(JSON.stringify({ questions, answered }))
    .setMimeType(ContentService.MimeType.JSON);
}

// 回答が送られてきたとき：記録してメール通知
function doPost(e) {
  const d = JSON.parse(e.postData.contents || "{}");
  SpreadsheetApp.openById(SHEET_ID).getSheetByName(A_SHEET).appendRow([
    new Date(), d.qid || "", d.question || "", d.answer || "", d.comment || "", d.userAgent || ""
  ]);

  if (NOTIFY_BY_MAIL) {
    try {
      const body = "Q. " + (d.question || "") + "\nA. " + (d.answer || "") +
        (d.comment ? "\nひとこと：" + d.comment : "") +
        "\n\nシート：https://docs.google.com/spreadsheets/d/" + SHEET_ID;
      MailApp.sendEmail(Session.getEffectiveUser().getEmail(), "【Un soir bleu】回答が届きました", body);
    } catch (err) {}
  }
  return ContentService.createTextOutput("ok");
}

// 最初に1回だけエディタで実行して、メール送信の許可を出す
function setup() {
  SpreadsheetApp.openById(SHEET_ID).getName();
  MailApp.getRemainingDailyQuota();
}
