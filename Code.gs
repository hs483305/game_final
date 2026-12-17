// 更新原有網頁應用程式部署後，執行 migrateSummary，或等下一筆結算自動移除角色欄。
function summarySheet_(ss) {
  if (ss.getId() !== "1JBtUCVbjYKWawyw_kMl6EyP1CkZNMOm-W_M71S7d8tQ") {
    throw new Error("試算表不符");
  }
  const sheet = ss.getSheetByName("破關總紀錄");
  const headers = sheet.getRange(1, 1, 1, 8).getValues()[0];
  const expected = ["時間", "探險家名字", "總分", "獲得金幣", "通關秒數", "一次答對題數", "使用提示次數"];
  const old = expected.slice();
  old.splice(2, 0, "角色");
  if (old.every((name, i) => headers[i] === name)) {
    sheet.deleteColumn(3);
    SpreadsheetApp.flush();
  } else if (!expected.every((name, i) => headers[i] === name)) {
    throw new Error("破關總紀錄欄名不符，已停止寫入");
  }
  return sheet;
}

function migrateSummary() {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    summarySheet_(SpreadsheetApp.getActiveSpreadsheet());
  } finally {
    lock.releaseLock();
  }
}

function reply_(status, message) {
  return ContentService.createTextOutput(JSON.stringify({status, message}))
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) return reply_("busy");
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const data = JSON.parse(e.postData.contents);
    const name = data.playerName || "未填寫";
    if (data.recordType === "summary") {
      summarySheet_(ss).appendRow([
        new Date(), name, data.score || 0, data.coins || 0,
        data.elapsedSeconds || 0, data.firstTryCount || 0, data.hintCount || 0
      ]);
    } else if (data.recordType === "step") {
      ss.getSheetByName("各路口明細").appendRow([
        new Date(), name, data.roadIndex || "", data.shapeType || "",
        data.resultStatus || "", data.selectedOption || "", data.usedHint ? "有" : "無"
      ]);
    } else {
      return reply_("error", "未知的紀錄類型");
    }
    SpreadsheetApp.flush();
    return reply_("success");
  } catch (err) {
    return reply_("error", err.toString());
  } finally {
    lock.releaseLock();
  }
}
