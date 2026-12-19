// Google Apps Script（スプレッドシートの「拡張機能 > Apps Script」に貼り付け）
const SHEET_NAME = "回答";

function doPost(e) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
    sheet.appendRow(["日時", "プランID", "お店", "ひとこと", "端末"]);
  }
  const data = JSON.parse(e.postData.contents || "{}");
  sheet.appendRow([
    new Date(),
    data.planId || "",
    data.planName || "",
    data.message || "",
    data.userAgent || ""
  ]);
  return ContentService.createTextOutput("ok");
}
