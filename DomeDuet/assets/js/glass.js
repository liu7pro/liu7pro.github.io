/* 高斯玻璃：指针高光与环境微光 */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // 顶栏：跟随指针的轻微 3D 倾斜
  var capsule = document.querySelector(".nav.glass");
  if (
    capsule &&
    !reduceMotion &&
    window.matchMedia("(pointer: fine)").matches
  ) {
    capsule.addEventListener(
      "pointermove",
      function (e) {
        if (window.innerWidth <= 720) return;
        var r = capsule.getBoundingClientRect();
        if (!r.width || !r.height) return;
        var nx = (e.clientX - r.left) / r.width - 0.5;
        var ny = (e.clientY - r.top) / r.height - 0.5;
        capsule.style.setProperty("--rx", (-ny * 2.4).toFixed(2) + "deg");
        capsule.style.setProperty("--ry", (nx * 3).toFixed(2) + "deg");
        capsule.style.setProperty("--lift", "1");
      },
      { passive: true }
    );

    capsule.addEventListener("pointerleave", function () {
      capsule.style.setProperty("--rx", "0deg");
      capsule.style.setProperty("--ry", "0deg");
      capsule.style.setProperty("--lift", "0");
    });
  }

  // 背景：跟随指针缓慢视差
  var scene = document.querySelector(".bg-scene");
  if (scene && !reduceMotion && window.matchMedia("(pointer: fine)").matches) {
    var bx = 0;
    var by = 0;
    var tx = 0;
    var ty = 0;
    var sceneRaf = null;

    var sceneTick = function () {
      bx += (tx - bx) * 0.08;
      by += (ty - by) * 0.08;
      scene.style.transform =
        "translate3d(" + bx + "px," + by + "px,0) scale(1.06)";
      if (Math.abs(tx - bx) > 0.1 || Math.abs(ty - by) > 0.1) {
        sceneRaf = requestAnimationFrame(sceneTick);
      } else {
        sceneRaf = null;
      }
    };

    document.addEventListener(
      "pointermove",
      function (e) {
        tx = (e.clientX / window.innerWidth - 0.5) * 16;
        ty = (e.clientY / window.innerHeight - 0.5) * 16;
        if (!sceneRaf) sceneRaf = requestAnimationFrame(sceneTick);
      },
      { passive: true }
    );
  }

  // 鼠标跟随光效已移除（仅保留背景视差与顶栏倾斜）
})();
