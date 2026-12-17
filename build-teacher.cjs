const fs=require('fs')
const html=fs.readFileSync('teacher.html','utf8')
const script=html.match(/<script>([\s\S]*?)<\/script>/)[1]
new Function(script)
const backend=`// 新增至試算表綁定的 Apps Script，保留原有 doPost。儲存後重新整理試算表。
function onOpen() {
  SpreadsheetApp.getUi().createMenu('王城探險隊')
    .addItem('全班成績即時統計', 'openCastleGrades').addToUi();
}

function openCastleGrades() {
  let initial;
  try {
    initial = {rows:readCastleGrades()};
  } catch (err) {
    initial = {error:String(err.message || err)};
  }
  const encoded = encodeURIComponent(JSON.stringify(initial));
  const page = HtmlService.createHtmlOutput(castleHtml_().replace('__CASTLE_INITIAL__',()=>encoded)).setWidth(1220).setHeight(820);
  SpreadsheetApp.getUi().showModelessDialog(page, '全班成績即時統計');
}

// 限試算表編輯器內的授權工作階段，不提供公開的 doGet 或成績查詢網址。
function readCastleGrades() {
  SpreadsheetApp.getUi();
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss || ss.getId() !== '1JBtUCVbjYKWawyw_kMl6EyP1CkZNMOm-W_M71S7d8tQ') throw new Error('請從指定的遊戲試算表開啟');
  const headers = [
    ['時間','探險家名字','總分','獲得金幣','通關秒數','一次答對題數','使用提示次數'],
    ['時間','探險家名字','路口編號','圖形類別','作答狀態','選擇答案','是否使用提示']
  ];
  return ['破關總紀錄', '各路口明細'].map(function(title,k) {
    const sheet = ss.getSheetByName(title);
    if (!sheet) throw new Error('缺少分頁 ' + title);
    const rows = sheet.getRange(1,1,Math.max(1,sheet.getLastRow()),7).getValues();
    const top = rows.shift();
    if (headers[k].some((h,i)=>top[i] !== h)) throw new Error(title+' 欄名不符');
    return rows.filter(r=>r[0] instanceof Date && r[1] && !/^00/.test(String(r[1]).trim())).map(r=>{
      const time = Utilities.formatDate(r[0],'Asia/Taipei','yyyy-MM-dd HH:mm:ss');
      return k ? [time,String(r[1]),'',String(r[3]),String(r[4])] :
        [time,String(r[1]),r[2],r[3],r[4],r[5],parseInt(r[6],10)||0];
    });
  });
}

function castleHtml_() {
  return ${JSON.stringify(html)};
}
`
new Function(backend)
fs.writeFileSync('Teacher.gs',backend)
