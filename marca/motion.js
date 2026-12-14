"use strict";
(async function () {
  const script = document.currentScript;
  const canvas = document.querySelector("canvas[data-rack]");
  if (!canvas || !window.WebAssembly) return;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  if (reduced.matches) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  try {
    const bytes = await fetch(new URL("rack.wasm", script.src));
    if (!bytes.ok) return;
    const { instance } = await WebAssembly.instantiate(await bytes.arrayBuffer());
    const { frame, geometry, memory } = instance.exports;
    const palette = ["","#556e62","#30483e","#abc5ad","#c7f566","#20352e","#e7eee0"];
    let started;
    function draw(now) {
      if (reduced.matches) {
        canvas.hidden = true;
        canvas.parentElement.classList.remove("rendered");
        return;
      }
      started ??= now;
      const t = Math.min(4.6,(now-started)/1000);
      const n = frame(t);
      const points = new Float32Array(memory.buffer,geometry(),n*10);
      ctx.setTransform(2,0,0,2,0,0);
      ctx.clearRect(0,0,444,310);
      for(let p=0;p<points.length;p+=10) {
        ctx.fillStyle=palette[points[p]];
        ctx.beginPath();
        ctx.moveTo(points[p+2],points[p+3]);
        for(let j=4;j<10;j+=2) ctx.lineTo(points[p+j],points[p+j+1]);
        ctx.closePath();
        ctx.fill();
      }
      canvas.hidden=false;
      canvas.parentElement.classList.add("rendered");
      if(t<4.6 && !reduced.matches) requestAnimationFrame(draw);
    }
    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver((entries) => {
        if (!entries.some(entry => entry.isIntersecting)) return;
        observer.disconnect();
        requestAnimationFrame(draw);
      });
      observer.observe(canvas.parentElement);
    } else {
      requestAnimationFrame(draw);
    }
  } catch { /* The printed rack is already visible. */ }
})();
