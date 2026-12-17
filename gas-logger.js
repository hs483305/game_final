const GAS_WEB_APP_URL = "https://script.google.com/macros/s/AKfycby5rdi6drjHgFmLpWKLMyZAyPz_UI5BvwkfSq7S6dNGMKvBycWED9_9JMeBzZkoWPin/exec";

function sendToTeacherSheet(payload) {
  if (!GAS_WEB_APP_URL || GAS_WEB_APP_URL.includes("你的部署ID")) return;

  return fetch(GAS_WEB_APP_URL, {
    keepalive: true,
    method: "POST",
    headers: {
      "Content-Type": "text/plain;charset=utf-8"
    },
    body: JSON.stringify(payload)
  })
    .then((res) => {
      if (!res.ok) throw new Error("HTTP " + res.status);
      return res.json();
    })
    .then((data) => {
      if (data.success === false || data.ok === false || data.error || data.status === "error") {
        throw new Error(data.error || data.message || "後端拒絕寫入");
      }
      console.log("[教師後台同步成功]", data);
      return data;
    })
    .catch((err) => console.error("[教師後台同步失敗]", err));
}
