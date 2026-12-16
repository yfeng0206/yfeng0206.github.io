(() => {
  "use strict";
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const methods = JSON.parse($("#oct-methods").textContent);
  const masks = JSON.parse($("#oct-data").textContent);
  const state = { preview: "targets", method: "CENTROID", view: "all", layer: "targets", epoch: "100" };
  const palette = ["#ffbc47", "#61c7ff", "#39deba", "#f89cca"];
  // One marker per group. Text can extend outside thin or overlapping regions.
  const markers = {
    RANDOM: [[.7,1.7],[8.3,11.3],[2.7,3.7],[10.7,1.7]],
    CENTROID: [[14.3,12.3],[9.3,15.3],[4.7,7.7],[13.3,5.7]],
    ENVELOPE: [[15.3,7.7],[10.3,3.7],[1.7,7.7],[4.7,4.7]],
    "ANATOMY-V2": [[13.5,4.5],[1,9.5],[14.5,7.5],[12,9.5]],
    COVER: [[1.7,11.3],[12.3,11.3],[.7,.7],[3.7,2.7]]
  };

  // Redraw the 16 x 16 Figure 1 proposals before batch equalization. Indices
  // are row-major. Soft maps encode the printed tint, not MIRAGE probabilities.
  function region(indices, color, opacity) {
    const cells = new Set(indices);
    let fill = "", edge = "";
    for (const n of cells) {
      const x = n % 16, y = Math.floor(n / 16);
      fill += `M${x} ${y}h1v1h-1z`;
      if (!cells.has(n - 16)) edge += `M${x} ${y}h1`;
      if (!cells.has(n + 16)) edge += `M${x} ${y + 1}h1`;
      if (x === 0 || !cells.has(n - 1)) edge += `M${x} ${y}v1`;
      if (x === 15 || !cells.has(n + 1)) edge += `M${x + 1} ${y}v1`;
    }
    return `<path d="${fill}" fill="${color}" fill-opacity="${opacity}"/>
      <path d="${edge}" fill="none" stroke="${color}" stroke-width=".06" stroke-linecap="square"/>`;
  }
  function render(el, id, kind, small = false) {
    const mask = masks[id];
    let ink = "";
    if (kind === "targets") {
      mask.targets.forEach((cells, i) => { ink += region(cells, palette[i], small ? .52 : .31); });
      if (!small) markers[id].forEach(([x,y], i) => {
        ink += `<g transform="translate(${x} ${y})"><rect x="-.45" y="-.45" width=".9" height=".9" rx=".16" fill="${palette[i]}"/>
          <text y=".219" text-anchor="middle" fill="#0a0a0b" font-size=".6" font-weight="700">${i+1}</text></g>`;
      });
    } else if (kind === "guide") {
      const guide = mask.guide.flat();
      if (id === "CENTROID" || id === "ENVELOPE") {
        ink = region(guide.flatMap((v,i) => v > .5 ? [i] : []), "#ffe066", .38);
      } else {
        guide.forEach((value,i) => {
          if (value > 0) ink += `<rect x="${i%16}" y="${Math.floor(i/16)}" width="1" height="1" fill="#ffe056" fill-opacity="${value*.75}"/>`;
        });
      }
    }
    const old = $("svg", el);
    if (old) old.remove();
    if (!ink) return;
    const svg = document.createElementNS("http://www.w3.org/2000/svg","svg");
    svg.setAttribute("viewBox","0 0 16 16");
    svg.setAttribute("aria-hidden","true");
    const grid = Array.from({length:15}, (_,i) => `M0 ${i+1}h16M${i+1} 0v16`).join("");
    svg.innerHTML = ink + (small ? "" : `<path d="${grid}" fill="none" stroke="white" stroke-opacity=".16" stroke-width=".023"/>`);
    el.append(svg);
  }
  function preview() {
    const el = $("#cover-scan");
    const labels = { scan: "The original retinal OCT scan.", guide: "A yellow band follows the center of brightness across the retina.", targets: "Four overlapping rectangles guided by the center of brightness." };
    render(el,"CENTROID",state.preview);
    el.setAttribute("aria-label", labels[state.preview]);
  }
  function compare() {
    const all = state.view === "all";
    $("#split-view").hidden = all;
    $("#all-view").hidden = !all;
    const method = methods.find(m => m.id === state.method);
    $("#layer-key").textContent = state.layer === "targets"
      ? "Each color marks one of four target groups. Groups can overlap."
      : "Yellow shows the placement guide. Random uses the scan alone, without a guide.";
    if (all) {
      $$("[data-method]").forEach(button => render($(".oct-scan",button),button.dataset.method,state.layer));
    } else {
      render($("#reveal-layer"),method.id,state.layer);
      $("#method-note").textContent = method.description;
      const noGuide = method.id === "RANDOM" && state.layer === "guide";
      $("#layer-label").textContent = noGuide ? "No guide" : method.name;
      $("#comparison input").disabled = noGuide;
      $("#divider").hidden = noGuide;
      $("#slide-help").textContent = noGuide ? "Random has no placement guide. Select Targets to see the rectangles." : "Drag the divider or use the arrow keys to reveal the overlay.";
    }
  }
  function changeEpoch() {
    $$("[data-epoch]").forEach(t => { t.hidden = t.dataset.epoch !== state.epoch; });
    $("#epoch-label").textContent = "Epoch " + state.epoch + " · Higher AUC is better";
  }
  function select(key, value) {
    state[key] = value;
    $$(`[data-controls="${key}"] button`).forEach(b => b.setAttribute("aria-pressed", String(b.dataset.value === value)));
    if (key === "epoch") changeEpoch();
    else if (key === "preview") preview();
    else compare();
  }
  $$("[data-controls]").forEach(group => {
    group.addEventListener("click", e => {
      const btn = e.target.closest("button");
      if (btn) select(group.dataset.controls, btn.dataset.value);
    });
  });
  $$("[data-method]").forEach(button => button.addEventListener("click", () => {
    select("method",button.dataset.method);
    select("view","split");
    $(`[data-controls="method"] [aria-pressed="true"]`).focus({preventScroll:true});
    $(".oct-demo").scrollIntoView({block:"start"});
  }));
  const slider = $("#comparison input");
  function split() {
    $("#comparison").style.setProperty("--split", slider.value + "%");
    slider.setAttribute("aria-valuetext", slider.value + "% original scan, " + (100 - slider.value) + "% overlay");
  }
  slider.addEventListener("input", split);
  $$('[data-controls="method"] button').forEach(b => render($(".oct-scan", b), b.dataset.value, "targets", true));
  preview();
  compare();
  split();
  changeEpoch();
  $(".oct-demo").hidden = false;

  const dialog = $("#walkthrough");
  if (dialog.showModal) {
    $$("[data-video]").forEach(link => link.addEventListener("click", event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const frame = document.createElement("iframe");
      frame.src = "https://www.youtube-nocookie.com/embed/" + new URL(link.href).searchParams.get("v") + "?autoplay=1";
      frame.title = "I-JEPA Overview and OCT Inference";
      frame.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
      frame.allowFullscreen = true;
      $("#player").replaceChildren(frame);
      dialog.showModal();
    }));
    dialog.addEventListener("close", () => $("#player").replaceChildren());
  }

  // Old articles now land at these disclosures, including their deep links.
  function revealSection() {
    const target = document.getElementById(location.hash.slice(1));
    const details = target && target.closest("details");
    if (details) {
      details.open = true;
      target.scrollIntoView({block:"start"});
    }
  }
  addEventListener("hashchange", revealSection);
  revealSection();
})();
