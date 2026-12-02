/* MedRise Mentors — gift picker (donate page).
   Turns the "Where it goes" tier cards (#giftTiers .feat) into an amount
   picker: choose $50 / $500 / $1,000 / $2,000 or type another amount, see
   what it covers and where it lands on the road to medical school, then
   give that amount. The tier cards in the HTML stay the source of truth
   (amount in <h3>, description in <p>, stage in data-stage); without JS
   they show exactly as before. */
(function(){
  "use strict";
  var grid = document.getElementById("giftTiers");
  if (!grid) return;

  var tiers = Array.prototype.map.call(grid.querySelectorAll(".feat"), function(f){
    return {
      amount: parseInt(f.querySelector("h3").textContent.replace(/[^0-9]/g, ""), 10),
      desc: f.querySelector("p").textContent.trim(),
      stage: f.getAttribute("data-stage") || ""
    };
  }).filter(function(t){ return t.amount > 0; }).sort(function(a, b){ return a.amount - b.amount; });
  if (!tiers.length) return;

  var giveLink = document.querySelector('.give-band a[href^="mailto:"]');
  var email = giveLink ? giveLink.getAttribute("href").replace(/^mailto:/, "").split("?")[0] : "medrmentors@gmail.com";

  function money(n){ return "$" + n.toLocaleString("en-US"); }
  function lowerFirst(s){ return s.charAt(0).toLowerCase() + s.slice(1); }

  var css = [
    ".gp{margin-top:clamp(2.2rem,4.5vw,3rem);background:var(--paper-card,#fff);border:1px solid var(--line,#dbe4d3);border-radius:var(--r,18px);padding:clamp(1.4rem,3.5vw,2.6rem);box-shadow:var(--sh-2,none)}",
    ".gp-amts{display:flex;flex-wrap:wrap;gap:.55rem;align-items:center}",
    ".gp-amt{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif;font-size:.95rem;font-weight:600;color:var(--forest,#1b4332);background:var(--paper,#f8f7f4);border:1.5px solid var(--line,#dbe4d3);border-radius:999px;padding:.6rem 1.15rem;cursor:pointer;transition:background .15s ease,border-color .15s ease,color .15s ease}",
    ".gp-amt:hover{border-color:var(--lime,#7cb94a)}",
    ".gp-amt[aria-checked=true]{background:var(--forest,#1b4332);border-color:var(--forest,#1b4332);color:#f8f7f4}",
    ".gp-amt:focus-visible,.gp-other input:focus-visible,.gp-stop button:focus-visible{outline:2px solid var(--lime,#7cb94a);outline-offset:2px}",
    ".gp-other{position:relative;display:inline-flex;align-items:center}",
    ".gp-other span{position:absolute;left:1rem;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif;font-weight:600;color:var(--muted,#54685b);pointer-events:none}",
    ".gp-other input{width:9.5rem;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif;font-size:.95rem;font-weight:600;color:var(--forest,#1b4332);background:var(--paper,#f8f7f4);border:1.5px solid var(--line,#dbe4d3);border-radius:999px;padding:.6rem 1rem .6rem 1.75rem;-moz-appearance:textfield;appearance:textfield}",
    ".gp-other input::-webkit-outer-spin-button,.gp-other input::-webkit-inner-spin-button{-webkit-appearance:none;margin:0}",
    ".gp-other input.on{border-color:var(--forest,#1b4332);background:#fff}",
    ".gp-body{margin-top:clamp(1.4rem,3vw,2rem);display:grid;grid-template-columns:auto minmax(0,1fr);gap:.4rem clamp(1.2rem,3vw,2.4rem);align-items:start}",
    "@media (max-width:640px){.gp-body{grid-template-columns:1fr}}",
    ".gp-big{font-family:'Playfair Display',serif;font-weight:800;color:var(--lime-deep,#4f8a2c);font-size:clamp(3rem,7vw,4.6rem);line-height:.9;font-variant-numeric:lining-nums}",
    ".gp-desc{font-size:clamp(1.08rem,1.6vw,1.25rem);color:var(--ink,#1c2a22);line-height:1.5;margin:0}",
    ".gp-next{color:var(--muted,#54685b);font-size:.98rem;margin:.55rem 0 0}",
    ".gp-next:empty{display:none}",
    ".gp-cta{display:flex;flex-wrap:wrap;align-items:center;gap:.6rem 1.2rem;margin-top:1.2rem}",
    ".gp-cta .btn{margin-top:0}",
    ".gp-cta small{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif;font-size:.78rem;color:var(--muted,#54685b)}",
    ".gp-road{margin-top:clamp(1.6rem,3.5vw,2.4rem);padding-top:clamp(1.2rem,2.5vw,1.6rem);border-top:1px solid var(--line-soft,#e7ede1)}",
    ".gp-road-title{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif;font-size:.7rem;letter-spacing:.16em;text-transform:uppercase;color:var(--muted,#54685b);margin:0 0 1rem}",
    ".gp-track{position:relative;display:grid;grid-template-columns:repeat(var(--n),1fr);margin:0;padding:0;list-style:none}",
    ".gp-track::before,.gp-fill{content:'';position:absolute;top:11px;left:calc(50% / var(--n));height:4px;border-radius:4px;background:var(--line-soft,#e7ede1)}",
    ".gp-track::before{right:calc(50% / var(--n))}",
    ".gp-fill{background:var(--lime,#7cb94a);width:0;transition:width .5s cubic-bezier(.2,.7,.2,1)}",
    ".gp-stop{position:relative;text-align:center}",
    ".gp-stop button{all:unset;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:.5rem;width:100%;border-radius:8px}",
    ".gp-dot{width:26px;height:26px;border-radius:50%;background:#fff;border:3px solid var(--line,#dbe4d3);box-sizing:border-box;transition:background .3s ease,border-color .3s ease,transform .3s ease}",
    ".gp-stop.past .gp-dot{border-color:var(--lime,#7cb94a)}",
    ".gp-stop.on .gp-dot{background:var(--lime,#7cb94a);border-color:var(--forest,#1b4332);transform:scale(1.15)}",
    ".gp-lbl{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif;font-size:.8rem;line-height:1.25;color:var(--muted,#54685b);padding:0 .2rem}",
    ".gp-lbl b{display:block;font-size:.72rem;letter-spacing:.06em;color:var(--lime-deep,#4f8a2c);margin-bottom:.15rem}",
    ".gp-stop.on .gp-lbl{color:var(--forest,#1b4332);font-weight:600}",
    "@media (max-width:520px){.gp-lbl{font-size:.7rem}}",
    "@media (prefers-reduced-motion:reduce){.gp-fill,.gp-dot{transition:none}}"
  ].join("\n");
  var st = document.createElement("style");
  st.textContent = css;
  document.head.appendChild(st);

  // --- build
  var gp = document.createElement("div");
  gp.className = "gp";

  var amts = document.createElement("div");
  amts.className = "gp-amts";
  amts.setAttribute("role", "radiogroup");
  amts.setAttribute("aria-label", "Choose a gift amount");
  var amtBtns = tiers.map(function(t, i){
    var b = document.createElement("button");
    b.type = "button";
    b.className = "gp-amt";
    b.setAttribute("role", "radio");
    b.textContent = money(t.amount);
    b.addEventListener("click", function(){ other.value = ""; choose(t.amount); });
    b.addEventListener("keydown", function(e){
      var d = (e.key === "ArrowRight" || e.key === "ArrowDown") ? 1 : (e.key === "ArrowLeft" || e.key === "ArrowUp") ? -1 : 0;
      if (!d) return;
      e.preventDefault();
      var j = (i + d + tiers.length) % tiers.length;
      amtBtns[j].focus(); other.value = ""; choose(tiers[j].amount);
    });
    amts.appendChild(b);
    return b;
  });
  var otherWrap = document.createElement("label");
  otherWrap.className = "gp-other";
  otherWrap.innerHTML = '<span aria-hidden="true">$</span>';
  var other = document.createElement("input");
  other.type = "number";
  other.min = "1";
  other.step = "1";
  other.inputMode = "numeric";
  other.placeholder = "Other amount";
  other.setAttribute("aria-label", "Other amount in dollars");
  otherWrap.appendChild(other);
  amts.appendChild(otherWrap);
  gp.appendChild(amts);

  var body = document.createElement("div");
  body.className = "gp-body";
  body.setAttribute("aria-live", "polite");
  body.innerHTML = '<div class="gp-big"></div><div><p class="gp-desc"></p><p class="gp-next"></p>' +
    '<div class="gp-cta"><a class="btn btn-primary btn-lg"></a><small>Most of every gift goes directly to students.</small></div></div>';
  gp.appendChild(body);
  var big = body.querySelector(".gp-big"), desc = body.querySelector(".gp-desc"),
      next = body.querySelector(".gp-next"), give = body.querySelector(".btn");

  var road = document.createElement("div");
  road.className = "gp-road";
  road.innerHTML = '<p class="gp-road-title">Where your gift lands on the road to medical school</p>';
  var track = document.createElement("ol");
  track.className = "gp-track";
  track.style.setProperty("--n", tiers.length);
  var fill = document.createElement("span");
  fill.className = "gp-fill";
  fill.setAttribute("aria-hidden", "true");
  track.appendChild(fill);
  var stops = tiers.map(function(t){
    var li = document.createElement("li");
    li.className = "gp-stop";
    var b = document.createElement("button");
    b.type = "button";
    b.setAttribute("aria-label", t.stage + ": " + money(t.amount));
    b.innerHTML = '<span class="gp-dot" aria-hidden="true"></span><span class="gp-lbl"><b></b></span>';
    b.querySelector("b").textContent = money(t.amount);
    b.querySelector(".gp-lbl").appendChild(document.createTextNode(t.stage));
    b.addEventListener("click", function(){ other.value = ""; choose(t.amount); });
    li.appendChild(b);
    track.appendChild(li);
    return li;
  });
  road.appendChild(track);
  gp.appendChild(road);

  grid.parentNode.insertBefore(gp, grid);
  grid.style.display = "none"; // the picker replaces the tier cards

  // --- behaviour
  function choose(amount){
    var custom = !tiers.some(function(t){ return t.amount === amount; });
    var idx = -1;
    tiers.forEach(function(t, i){ if (amount >= t.amount) idx = i; });

    amtBtns.forEach(function(b, i){
      var on = !custom && tiers[i].amount === amount;
      b.setAttribute("aria-checked", on ? "true" : "false");
      b.tabIndex = on || (custom && i === 0) ? 0 : -1;
    });
    other.classList.toggle("on", custom);

    big.textContent = money(amount);
    var t = tiers[idx], up = tiers[idx + 1];
    desc.textContent = t
      ? "Your " + money(amount) + " gift " + lowerFirst(t.desc)
      : "Every gift helps cover a student's application costs.";
    next.textContent = (custom && up)
      ? money(up.amount - amount) + " more would " + lowerFirst(up.desc).replace(/^covers /, "cover ")
      : "";

    stops.forEach(function(s, i){
      s.classList.toggle("on", i === idx);
      s.classList.toggle("past", i < idx);
    });
    var pct = idx <= 0 ? 0 : idx / (tiers.length - 1);
    fill.style.width = "calc((100% - 100% / " + tiers.length + ") * " + pct.toFixed(4) + ")";

    give.innerHTML = "Give " + money(amount) + ' <span class="arw">&rarr;</span>';
    give.href = "mailto:" + email +
      "?subject=" + encodeURIComponent("I'd like to donate " + money(amount) + " to MedRise Mentors") +
      "&body=" + encodeURIComponent("Hi MedRise Mentors,\n\nI'd like to make a donation of " + money(amount) +
        ". Please send me details on how to give.\n\nThanks,");
  }

  other.addEventListener("input", function(){
    var v = Math.floor(Number(other.value));
    if (v >= 1) choose(Math.min(v, 1000000));
  });
  other.addEventListener("blur", function(){
    if (!other.value) {
      var anyOn = amtBtns.some(function(b){ return b.getAttribute("aria-checked") === "true"; });
      if (!anyOn) choose(tiers[Math.min(1, tiers.length - 1)].amount);
    }
  });

  choose(tiers[Math.min(1, tiers.length - 1)].amount);
})();
