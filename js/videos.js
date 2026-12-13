/* =========================================================
   فيديوهات صفحة الأعمال — عدّل من هنا وبس
   ---------------------------------------------------------
   اللينك ينفع بأي شكل: youtu.be/ID أو watch?v=ID أو shorts/ID

   tag: القسم في الفلاتر · duration: المدة على الكارت
   ========================================================= */

const VIDEOS = [
  { url: "https://youtube.com/shorts/VKfNcl16Gqg", title: "ريلز — مشهد سينمائي", tag: "ريلز",    duration: "0:06" },
  { url: "https://youtube.com/shorts/0rKhFJ04g_s", title: "ريلز — سكريبتس",       tag: "ريلز",    duration: "0:08" },
  { url: "https://youtube.com/shorts/747pCbvxzyo", title: "بودكاست — كليب",       tag: "بودكاست", duration: "0:37" }
];

/* ===== الكروت تظهر في صفحة الأعمال ===== */
(function () {
  "use strict";
  var grid = document.querySelector("[data-grid]");
  if (!grid || !window.MutationObserver) return;
  function show() {
    Array.prototype.forEach.call(grid.querySelectorAll(".bibo-work"), function (c) { c.classList.add("is-in"); });
  }
  new MutationObserver(show).observe(grid, { childList: true });
})();
