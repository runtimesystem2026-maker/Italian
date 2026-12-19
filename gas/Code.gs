// Google Apps Script（script.google.com で新しいプロジェクトを作って貼り付け）
const SHEET_ID = "1-nlzsE6qAIPKIfQ7esPU8xK__b4MgaxcZ7nRw25DfAs";
const SHEET_NAME = "シート1";

function doPost(e) {
  const sheet = SpreadsheetApp.openById(SHEET_ID).getSheetByName(SHEET_NAME);
  const data = JSON.parse(e.postData.contents || "{}");
  sheet.appendRow([new Date(), data.planId || "", data.planName || "", data.message || "", data.userAgent || ""]);
  return ContentService.createTextOutput("ok");
}
