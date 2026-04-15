(function () {
  "use strict";

  var listEl = document.getElementById("diary-list");

  function formatDate(isoDate) {
    // isoDate: "YYYY-MM-DD"
    var parts = (isoDate || "").split("-");
    if (parts.length !== 3) return isoDate || "";
    return parts[0] + " 年 " + Number(parts[1]) + " 月 " + Number(parts[2]) + " 日";
  }

  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function renderEntry(meta, mdText) {
    var article = document.createElement("article");
    article.className = "diary-entry";

    var header = document.createElement("header");
    var h2 = document.createElement("h2");
    h2.textContent = meta.title || meta.file;
    var date = document.createElement("div");
    date.className = "date";
    date.textContent = formatDate(meta.date);
    header.appendChild(h2);
    header.appendChild(date);

    var body = document.createElement("div");
    body.className = "body";
    if (window.marked && typeof window.marked.parse === "function") {
      body.innerHTML = window.marked.parse(mdText);
    } else {
      body.innerHTML = "<pre>" + escapeHtml(mdText) + "</pre>";
    }

    article.appendChild(header);
    article.appendChild(body);
    return article;
  }

  function showError(message) {
    listEl.innerHTML = "";
    var p = document.createElement("p");
    p.className = "error";
    p.textContent = message;
    listEl.appendChild(p);
  }

  function loadDiaries() {
    fetch("diary/index.json", { cache: "no-cache" })
      .then(function (res) {
        if (!res.ok) throw new Error("无法读取日记清单 (HTTP " + res.status + ")");
        return res.json();
      })
      .then(function (entries) {
        if (!Array.isArray(entries) || entries.length === 0) {
          listEl.innerHTML =
            '<p class="loading">暂时还没有日记，敬请期待。</p>';
          return;
        }
        // Sort by date descending
        entries.sort(function (a, b) {
          return (b.date || "").localeCompare(a.date || "");
        });

        return Promise.all(
          entries.map(function (meta) {
            return fetch("diary/" + meta.file, { cache: "no-cache" })
              .then(function (res) {
                if (!res.ok) throw new Error(meta.file + " 读取失败");
                return res.text();
              })
              .then(function (md) {
                return { meta: meta, md: md };
              });
          }),
        ).then(function (items) {
          listEl.innerHTML = "";
          items.forEach(function (item) {
            listEl.appendChild(renderEntry(item.meta, item.md));
          });
        });
      })
      .catch(function (err) {
        console.error(err);
        showError(
          "加载日记失败：" +
            (err && err.message ? err.message : "未知错误") +
            "。如在本地打开，请使用 `python3 -m http.server` 启动静态服务器。",
        );
      });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", loadDiaries);
  } else {
    loadDiaries();
  }
})();
