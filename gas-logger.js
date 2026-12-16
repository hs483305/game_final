const GAS_WEB_APP_URL = "https://script.google.com/macros/s/AKfycby5rdi6drjHgFmLpWKLMyZAyPz_UI5BvwkfSq7S6dNGMKvBycWED9_9JMeBzZkoWPin/exec";

function sendToTeacherSheet(payload) {
  if (!GAS_WEB_APP_URL || GAS_WEB_APP_URL.includes("https://script.google.com/macros/s/AKfycby5rdi6drjHgFmLpWKLMyZAyPz_UI5BvwkfSq7S6dNGMKvBycWED9_9JMeBzZkoWPin/exec")) return;

  fetch(GAS_WEB_APP_URL, {
    method: "POST",
    headers: {
      "Content-Type": "text/plain;charset=utf-8"
    },
    body: JSON.stringify(payload)
  })
    .then((res) => res.json())
    .then((data) => console.log("[教師後台同步成功]", data))
    .catch((err) => console.error("[教師後台同步失敗]", err));
}
