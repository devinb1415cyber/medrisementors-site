/* MedRise Mentors — reach map.
   Draws a U.S. map inside every .states-band, filling the states listed in
   its .reach-states chips and pinning partner schools. The chip list in the
   HTML is the source of truth for which states are lit: add or remove a
   <span>XX</span> there and the map follows. Without JS the card shows the
   chip list exactly as before.
   Needs assets/js/us-states.js loaded first (state shapes). */
(function(){
  "use strict";
  if (!window.MR_US_STATES) return;
  var DATA = {
    states: window.MR_US_STATES,
    // Partner-school pins, in map coordinates (975 x 610, Albers USA).
    pins: [{"city":"Memphis, TN","st":"TN","schools":["Rhodes College","University of Memphis"],"x":609.1,"y":383.0},{"city":"Sewanee, TN","st":"TN","schools":["Sewanee: The University of the South"],"x":682.9,"y":375.3},{"city":"Knoxville, TN","st":"TN","schools":["University of Tennessee"],"x":717.1,"y":354.0},{"city":"Lexington, KY","st":"KY","schools":["University of Kentucky"],"x":701.0,"y":308.1},{"city":"New Orleans, LA","st":"LA","schools":["Tulane University"],"x":613.4,"y":501.6}]
  };

  var css = [
    ".states-band.has-map .reach-body{display:grid;grid-template-columns:minmax(0,.85fr) minmax(0,1.6fr);gap:clamp(1.5rem,4vw,3.5rem);align-items:center}",
    ".states-band.has-map .reach-head{align-self:start}",
    ".reach-map{position:relative;margin:0}",
    ".reach-map svg{display:block;width:100%;height:auto;overflow:visible}",
    ".reach-map .st{fill:rgba(255,255,255,.055);stroke:#1b4332;stroke-width:.8;stroke-linejoin:round;transition:fill .5s ease}",
    ".reach-map.lit .st.on{fill:#7cb94a;transition-delay:var(--dl,0s)}",
    ".reach-map .st.on.hl,.reach-map.lit .st.on.hl{fill:#a8d97a;transition-delay:0s;transition-duration:.15s}",
    ".reach-map .st.on{cursor:default}",
    ".reach-map .pin{opacity:0;transition:opacity .4s ease;transition-delay:var(--dl,0s)}",
    ".reach-map.lit .pin{opacity:1}",
    ".reach-map .pin .dot{fill:#f8f7f4;stroke:#10261b;stroke-width:2.2}",
    ".reach-map .pin .ring{fill:none;stroke:#f8f7f4;stroke-width:1.6;opacity:0;transform-box:fill-box;transform-origin:center}",
    ".reach-map .pin .hit{fill:transparent}",
    ".reach-map.lit .pin .ring{animation:rmPulse 2.6s ease-out infinite;animation-delay:calc(var(--dl,0s) + .4s)}",
    "@keyframes rmPulse{0%{opacity:.75;transform:scale(1)}70%,100%{opacity:0;transform:scale(2.6)}}",
    ".reach-tip{position:absolute;left:0;top:0;transform:translate(-50%,calc(-100% - 12px));background:#f8f7f4;color:#10261b;border-radius:8px;padding:.45rem .65rem;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif;font-size:.78rem;line-height:1.35;white-space:nowrap;pointer-events:none;opacity:0;transition:opacity .15s ease;box-shadow:0 6px 20px rgba(0,0,0,.25);z-index:2}",
    ".reach-tip.show{opacity:1}",
    ".reach-tip b{display:block;font-weight:600}",
    ".reach-tip span{color:#54685b}",
    ".reach-legend{display:flex;flex-wrap:wrap;gap:.5rem 1.4rem;margin:1rem 0 0;padding:0;list-style:none;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif;font-size:.7rem;letter-spacing:.08em;text-transform:uppercase;color:#bcd0ba}",
    ".reach-legend li{display:flex;align-items:center;gap:.5rem}",
    ".reach-legend i{display:inline-block;width:12px;height:12px;border-radius:3px;background:#7cb94a}",
    ".reach-legend i.p{width:10px;height:10px;border-radius:50%;background:#f8f7f4;box-shadow:0 0 0 2px #10261b,0 0 0 3px rgba(248,247,244,.5)}",
    ".reach-legend i.c{background:none;width:auto;height:auto;font-style:normal;color:#7cb94a;font-size:.95rem;line-height:1}",
    ".states-band.has-map .reach-states span{transition:color .15s ease}",
    ".states-band.has-map .reach-states span.hl{color:#f8f7f4}",
    "@media (max-width:820px){.states-band.has-map .reach-body{grid-template-columns:1fr}}",
    "@media (prefers-reduced-motion:reduce){.reach-map .st,.reach-map .pin{transition:none!important}.reach-map .pin .ring{animation:none!important}}"
  ].join("\n");

  var NS = "http://www.w3.org/2000/svg";
  function el(name, attrs){
    var n = document.createElementNS(NS, name);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    return n;
  }
  function listNames(arr){
    if (arr.length < 2) return arr.join("");
    return arr.slice(0, -1).join(", ") + " and " + arr[arr.length - 1];
  }

  function build(band){
    var chipBox = band.querySelector(".reach-states");
    var head = band.querySelector(".reach-head");
    if (!chipBox || !head || band.querySelector(".reach-map")) return;

    var chips = {}, lit = [];
    Array.prototype.forEach.call(chipBox.querySelectorAll("span"), function(s){
      var code = s.textContent.trim().toUpperCase();
      if (DATA.states[code]) { chips[code] = s; lit.push(code); }
    });
    if (!lit.length) return;

    var fig = document.createElement("figure");
    fig.className = "reach-map";
    var schoolNames = [];
    DATA.pins.forEach(function(p){ schoolNames = schoolNames.concat(p.schools); });
    var svg = el("svg", {viewBox: "0 0 975 610", role: "img",
      "aria-label": "Map of the United States with the " + lit.length +
        " states where MedRise Mentors has reached students highlighted, and pins for partner schools: " +
        listNames(schoolNames) + "."});

    var states = el("g", {}), pins = el("g", {});
    var paths = {};
    Object.keys(DATA.states).forEach(function(code){
      var on = chips[code] !== undefined;
      var p = el("path", {d: DATA.states[code][1], "class": "st" + (on ? " on" : ""), "data-st": code});
      paths[code] = p;
      states.appendChild(p);
    });
    svg.appendChild(states);
    svg.appendChild(pins);
    fig.appendChild(svg);

    var tip = document.createElement("div");
    tip.className = "reach-tip";
    tip.setAttribute("aria-hidden", "true");
    fig.appendChild(tip);

    DATA.pins.forEach(function(p, i){
      var g = el("g", {"class": "pin"});
      g.style.setProperty("--dl", (1.1 + i * 0.12).toFixed(2) + "s");
      g.appendChild(el("circle", {"class": "ring", cx: p.x, cy: p.y, r: 7}));
      g.appendChild(el("circle", {"class": "dot", cx: p.x, cy: p.y, r: 7}));
      g.appendChild(el("circle", {"class": "hit", cx: p.x, cy: p.y, r: 16}));
      g.addEventListener("pointerenter", function(){ clearHl(); show(p.x, p.y - 6, p.schools.join(" · "), p.city); });
      g.addEventListener("pointerleave", function(e){ if (e.pointerType !== "touch") hide(); });
      pins.appendChild(g);
    });

    var body = document.createElement("div");
    body.className = "reach-body";
    head.parentNode.insertBefore(body, head);
    body.appendChild(head);
    var right = document.createElement("div");
    right.appendChild(fig);
    var legend = document.createElement("ul");
    legend.className = "reach-legend";
    legend.innerHTML = '<li><i></i>Students reached</li><li><i class="p"></i>Partner school</li><li><i class="c">+</i>Canada</li>';
    right.appendChild(legend);
    body.appendChild(right);
    band.classList.add("has-map");

    // Stagger west → east once the boxes exist.
    var boxes = lit.map(function(code){ var b = paths[code].getBBox(); return [code, b.x + b.width / 2]; });
    boxes.sort(function(a, b){ return a[1] - b[1]; });
    boxes.forEach(function(b, i){ paths[b[0]].style.setProperty("--dl", (i * 0.035).toFixed(3) + "s"); });

    function show(x, y, title, sub){
      var r = svg.getBoundingClientRect(), f = fig.getBoundingClientRect();
      var scale = r.width / 975;
      tip.innerHTML = "<b></b><span></span>";
      tip.firstChild.textContent = title;
      tip.lastChild.textContent = sub;
      var left = (r.left - f.left) + x * scale, top = (r.top - f.top) + y * scale;
      // keep the tip inside the card horizontally
      var half = tip.offsetWidth / 2, maxX = f.width - half;
      tip.style.left = Math.max(half, Math.min(maxX, left)) + "px";
      tip.style.top = top + "px";
      tip.classList.add("show");
    }
    function hide(){ tip.classList.remove("show"); }

    var current = null;
    function clearHl(){ if (current) { highlight(current, false); current = null; } }
    function highlight(code, on){
      if (paths[code]) paths[code].classList.toggle("hl", on);
      if (chips[code]) chips[code].classList.toggle("hl", on);
    }
    lit.forEach(function(code){
      var p = paths[code];
      p.addEventListener("pointerenter", function(){
        var b = p.getBBox();
        clearHl(); current = code;
        highlight(code, true);
        show(b.x + b.width / 2, b.y + b.height * 0.35, DATA.states[code][0], "Students reached");
      });
      // On touch, "leave" fires as the finger lifts: keep the label up until
      // the next tap elsewhere instead.
      p.addEventListener("pointerleave", function(e){ if (e.pointerType !== "touch") { clearHl(); hide(); } });
      chips[code].addEventListener("pointerenter", function(){ highlight(code, true); });
      chips[code].addEventListener("pointerleave", function(){ highlight(code, false); });
    });

    // Keep pins a readable size on small screens: at least ~4.5px radius on
    // screen, never smaller than the desktop size.
    function sizePins(){
      var w = svg.getBoundingClientRect().width;
      if (!w) return;
      var k = Math.max(1, (4.5 * 975 / w) / 7);
      Array.prototype.forEach.call(pins.querySelectorAll(".dot,.ring"), function(c){
        c.setAttribute("r", (7 * k).toFixed(1));
        c.style.strokeWidth = ((c.classList.contains("dot") ? 2.2 : 1.6) * k).toFixed(2);
      });
    }
    document.addEventListener("pointerdown", function(e){
      if (!fig.contains(e.target)) { clearHl(); hide(); }
    });
    sizePins();
    window.addEventListener("resize", sizePins);

    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || !("IntersectionObserver" in window)) { fig.classList.add("lit"); return; }
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(e){
        if (e.isIntersecting) { fig.classList.add("lit"); io.disconnect(); }
      });
    }, {threshold: 0.35});
    io.observe(fig);
  }

  function init(){
    var bands = document.querySelectorAll(".states-band");
    if (!bands.length) return;
    var st = document.createElement("style");
    st.textContent = css;
    document.head.appendChild(st);
    Array.prototype.forEach.call(bands, build);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
