/* MedRise Mentors — "where our mentors call home" map (mentors page).
   Reads every mentor card's hometown (.m-home), shades each state by how many
   mentors come from it, and lets visitors click a state (or its chip) to
   filter the mentor grid to that state. No list to keep up to date here: add
   a mentor card with a hometown like "Memphis, TN", "Florida" or
   "Calgary, Canada" and the map counts them.
   Needs assets/js/us-states.js loaded first (state shapes). */
(function(){
  "use strict";
  var STATES = window.MR_US_STATES;
  var grid = document.querySelector("#roster .mentor-grid");
  if (!STATES || !grid) return;

  var CAN = "CAN";
  var byName = {};
  Object.keys(STATES).forEach(function(code){ byName[STATES[code][0].toLowerCase()] = code; });

  function regionOf(home){
    var parts = home.split(",").map(function(s){ return s.trim(); });
    var last = parts[parts.length - 1];
    if (/^canada$/i.test(last)) return CAN;
    if (STATES[last.toUpperCase()] && last.length === 2) return last.toUpperCase();
    return byName[last.toLowerCase()] || null;
  }
  function regionName(code){ return code === CAN ? "Canada" : STATES[code][0]; }
  function plural(n){ return n + (n === 1 ? " mentor" : " mentors"); }

  var cards = Array.prototype.slice.call(grid.querySelectorAll(".mentor"));
  var counts = {};
  cards.forEach(function(c){
    var h = c.querySelector(".m-home");
    var r = h ? regionOf(h.textContent) : null;
    c.setAttribute("data-region", r || "");
    if (r) counts[r] = (counts[r] || 0) + 1;
    else if (h && window.console) console.warn("Mentor map: can't place hometown", h.textContent);
  });
  var regions = Object.keys(counts).sort(function(a, b){
    if (a === CAN) return 1; if (b === CAN) return -1;
    return counts[b] - counts[a] || regionName(a).localeCompare(regionName(b));
  });
  var stateCount = regions.filter(function(r){ return r !== CAN; }).length;
  if (!stateCount) return;

  function tier(n){ return n >= 6 ? 3 : n >= 2 ? 2 : 1; }

  var css = [
    ".mm-card{margin-top:1.6rem;background:var(--paper-card,#fff);border:1px solid var(--line,#dbe4d3);border-radius:var(--r,18px);padding:clamp(1.25rem,3vw,2rem);display:grid;grid-template-columns:minmax(0,1.55fr) minmax(0,1fr);gap:clamp(1.25rem,3.5vw,2.75rem);align-items:center}",
    "@media (max-width:860px){.mm-card{grid-template-columns:1fr}}",
    ".mm-map{position:relative;margin:0}",
    ".mm-map svg{display:block;width:100%;height:auto}",
    ".mm-map .st{fill:#eef2ea;stroke:#fff;stroke-width:1;stroke-linejoin:round;transition:fill .45s ease,opacity .2s ease;transition-delay:var(--dl,0s)}",
    ".mm-map.done .st{transition-delay:0s}",
    ".mm-map .st.t1,.mm-map .st.t2,.mm-map .st.t3{cursor:pointer}",
    ".mm-map.lit .st.t1{fill:#c4e0a6}",
    ".mm-map.lit .st.t2{fill:#7cb94a}",
    ".mm-map.lit .st.t3{fill:#4f8a2c}",
    ".mm-map.lit .st.hl{fill:#3a7350;transition-duration:.15s}",
    ".mm-map.lit .st.sel{fill:#1b4332;transition-duration:.15s}",
    ".mm-map.lit.has-sel .st.t1:not(.sel),.mm-map.lit.has-sel .st.t2:not(.sel),.mm-map.lit.has-sel .st.t3:not(.sel){opacity:.45}",
    ".mm-tip{position:absolute;left:0;top:0;transform:translate(-50%,calc(-100% - 10px));background:#1b4332;color:#f8f7f4;border-radius:8px;padding:.4rem .6rem;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif;font-size:.78rem;line-height:1.35;white-space:nowrap;pointer-events:none;opacity:0;transition:opacity .15s ease;z-index:2}",
    ".mm-tip.show{opacity:1}",
    ".mm-tip b{font-weight:600}",
    ".mm-kicker{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif;font-size:.72rem;letter-spacing:.16em;text-transform:uppercase;color:var(--lime-deep,#4f8a2c);font-weight:500;margin:0 0 .9rem}",
    ".mm-big{font-family:'Playfair Display',serif;font-weight:800;color:var(--forest,#1b4332);font-size:clamp(1.7rem,3.2vw,2.3rem);line-height:1.1;margin:0}",
    ".mm-big b{color:var(--lime-deep,#4f8a2c);font-weight:800}",
    ".mm-hint{color:var(--muted,#54685b);font-size:.98rem;margin:.6rem 0 0}",
    ".mm-chips{display:flex;flex-wrap:wrap;gap:.45rem;margin:1.1rem 0 0;padding:0;list-style:none}",
    ".mm-chip{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif;font-size:.78rem;color:var(--forest,#1b4332);background:var(--paper,#f8f7f4);border:1px solid var(--line,#dbe4d3);border-radius:999px;padding:.38rem .7rem;cursor:pointer;display:inline-flex;align-items:center;gap:.45rem;transition:background .15s ease,border-color .15s ease,color .15s ease}",
    ".mm-chip span{font-weight:600;color:var(--lime-deep,#4f8a2c)}",
    ".mm-chip:hover,.mm-chip.hl{border-color:var(--lime,#7cb94a);background:var(--lime-wash,#edf4e0)}",
    ".mm-chip[aria-pressed=true]{background:var(--forest,#1b4332);border-color:var(--forest,#1b4332);color:#f8f7f4}",
    ".mm-chip[aria-pressed=true] span{color:var(--lime,#7cb94a)}",
    ".mm-chip:focus-visible,.mm-clear:focus-visible{outline:2px solid var(--lime,#7cb94a);outline-offset:2px}",
    ".mm-legend{display:flex;flex-wrap:wrap;gap:.4rem 1.1rem;margin:1.1rem 0 0;padding:0;list-style:none;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif;font-size:.68rem;letter-spacing:.08em;text-transform:uppercase;color:var(--muted,#54685b)}",
    ".mm-legend li{display:flex;align-items:center;gap:.4rem}",
    ".mm-legend i{width:12px;height:12px;border-radius:3px;display:inline-block}",
    ".mm-clear{margin-left:.6rem;font:inherit;font-size:.78rem;letter-spacing:.04em;text-transform:uppercase;color:var(--lime-deep,#4f8a2c);background:none;border:0;padding:0;cursor:pointer;text-decoration:underline;text-underline-offset:3px}",
    "@media (prefers-reduced-motion:reduce){.mm-map .st{transition:none!important}}"
  ].join("\n");
  var st = document.createElement("style");
  st.textContent = css;
  document.head.appendChild(st);

  var NS = "http://www.w3.org/2000/svg";
  function el(name, attrs){
    var n = document.createElementNS(NS, name);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    return n;
  }

  // --- build the card
  var card = document.createElement("div");
  card.className = "mm-card";

  var fig = document.createElement("figure");
  fig.className = "mm-map";
  var svg = el("svg", {viewBox: "0 0 975 610", role: "img",
    "aria-label": "Map of the United States showing where our mentors are from: " +
      regions.map(function(r){ return regionName(r) + " (" + counts[r] + ")"; }).join(", ") + "."});
  var paths = {};
  Object.keys(STATES).forEach(function(code){
    var n = counts[code] || 0;
    var p = el("path", {d: STATES[code][1], "class": "st" + (n ? " t" + tier(n) : "")});
    paths[code] = p;
    svg.appendChild(p);
  });
  fig.appendChild(svg);
  var tip = document.createElement("div");
  tip.className = "mm-tip";
  tip.setAttribute("aria-hidden", "true");
  fig.appendChild(tip);

  var side = document.createElement("div");
  side.innerHTML =
    '<p class="mm-kicker">Where our mentors call home</p>' +
    '<p class="mm-big"><b>' + stateCount + '</b> states' + (counts[CAN] ? ' <b>+</b> Canada' : '') + '</p>' +
    '<p class="mm-hint">Pick a state to meet the mentors who grew up there.</p>';
  var chipList = document.createElement("ul");
  chipList.className = "mm-chips";
  var chips = {};
  regions.forEach(function(r){
    var li = document.createElement("li");
    var b = document.createElement("button");
    b.type = "button";
    b.className = "mm-chip";
    b.setAttribute("aria-pressed", "false");
    b.setAttribute("aria-label", regionName(r) + ", " + plural(counts[r]));
    b.appendChild(document.createTextNode(regionName(r)));
    var s = document.createElement("span");
    s.textContent = counts[r];
    b.appendChild(s);
    b.addEventListener("click", function(){ select(selected === r ? null : r); });
    b.addEventListener("pointerenter", function(){ hover(r, true); });
    b.addEventListener("pointerleave", function(){ hover(r, false); });
    chips[r] = b;
    li.appendChild(b);
    chipList.appendChild(li);
  });
  side.appendChild(chipList);
  var legend = document.createElement("ul");
  legend.className = "mm-legend";
  legend.setAttribute("aria-hidden", "true");
  legend.innerHTML = '<li><i style="background:#c4e0a6"></i>1 mentor</li><li><i style="background:#7cb94a"></i>2–5</li><li><i style="background:#4f8a2c"></i>6+</li>';
  side.appendChild(legend);

  card.appendChild(fig);
  card.appendChild(side);
  grid.parentNode.insertBefore(card, grid);

  // --- filtering (works alongside the page's text search)
  var search = document.getElementById("mentorSearch");
  var countEl = document.getElementById("mentorCount");
  var empty = document.getElementById("noResults");
  var total = cards.length;
  var selected = null;
  var clearBtn = document.createElement("button");
  clearBtn.type = "button";
  clearBtn.className = "mm-clear";
  clearBtn.textContent = "Show all";
  clearBtn.addEventListener("click", function(){ select(null); });

  function select(r){
    if (selected) {
      if (paths[selected]) paths[selected].classList.remove("sel");
      chips[selected].setAttribute("aria-pressed", "false");
    }
    selected = r;
    fig.classList.toggle("has-sel", !!r);
    if (r) {
      if (paths[r]) paths[r].classList.add("sel");
      chips[r].setAttribute("aria-pressed", "true");
      if (search) search.value = "";
    }
    var shown = 0;
    cards.forEach(function(c){
      var match = !r || c.getAttribute("data-region") === r;
      c.style.display = match ? "" : "none";
      if (match) shown++;
    });
    if (countEl) {
      countEl.textContent = r ? (shown + " of " + total + " mentors · " + regionName(r)) : (total + " mentors");
      if (r) countEl.appendChild(clearBtn);
    }
    if (empty) empty.style.display = shown === 0 ? "block" : "none";
  }
  // Typing in the search box takes over from a map selection.
  if (search) search.addEventListener("input", function(){
    if (!selected) return;
    var r = selected; selected = null;
    if (paths[r]) paths[r].classList.remove("sel");
    chips[r].setAttribute("aria-pressed", "false");
    fig.classList.remove("has-sel");
  });

  // --- hover / tap labels
  function show(code){
    var b = paths[code].getBBox();
    var r = svg.getBoundingClientRect(), f = fig.getBoundingClientRect();
    var k = r.width / 975;
    tip.innerHTML = "<b></b> · <span></span>";
    tip.firstChild.textContent = regionName(code);
    tip.lastChild.textContent = plural(counts[code]);
    var half = tip.offsetWidth / 2;
    var x = (r.left - f.left) + (b.x + b.width / 2) * k;
    tip.style.left = Math.max(half, Math.min(f.width - half, x)) + "px";
    tip.style.top = ((r.top - f.top) + (b.y + b.height * 0.3) * k) + "px";
    tip.classList.add("show");
  }
  function hover(r, on){
    if (paths[r]) paths[r].classList.toggle("hl", on);
    chips[r].classList.toggle("hl", on);
  }
  regions.forEach(function(r){
    var p = paths[r];
    if (!p) return;
    p.addEventListener("pointerenter", function(){ hover(r, true); show(r); });
    p.addEventListener("pointerleave", function(){ hover(r, false); tip.classList.remove("show"); });
    p.addEventListener("click", function(){ select(selected === r ? null : r); });
  });

  // --- fill states in, west to east, when the card scrolls into view
  regions.filter(function(r){ return paths[r]; })
    .map(function(r){ var b = paths[r].getBBox(); return [r, b.x + b.width / 2]; })
    .sort(function(a, b){ return a[1] - b[1]; })
    .forEach(function(a, i){ paths[a[0]].style.setProperty("--dl", (i * 0.05).toFixed(2) + "s"); });
  // The stagger only applies to the first fill; drop it so hovers respond at once.
  function light(){
    fig.classList.add("lit");
    setTimeout(function(){ fig.classList.add("done"); }, regions.length * 50 + 600);
  }
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce || !("IntersectionObserver" in window)) { light(); return; }
  var io = new IntersectionObserver(function(entries){
    entries.forEach(function(e){ if (e.isIntersecting) { light(); io.disconnect(); } });
  }, {threshold: 0.3});
  io.observe(fig);
})();
