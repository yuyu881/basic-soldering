/* Embedded in index.html by tools/build-p11.mjs; no network dependencies. */
const SolderingLesson = (() => {
  "use strict";
  const clamp = value => Math.max(0, Math.min(1, value));
  const progress = (time, start, end) => clamp((time - start) / (end - start));
  const smooth = value => value * value * (3 - 2 * value);
  const phaseKeys = ["heat", "feed", "wire-out", "observe", "iron-out", "cool"];
  const phaseNames = ["加熱", "送錫", "退焊錫", "看流動", "退烙鐵", "等凝固"];

  function sample(seconds, mode = "normal") {
    const wetAt = mode === "slow" ? 8.8 : 7.1;
    const removeAt = wetAt + 0.25;
    const duration = removeAt + 2.5;
    const time = Math.max(0, Math.min(duration, seconds));
    const wetting = time < 3.8 ? 0.42 * smooth(progress(time, 2.9, 3.8))
      : mode === "slow" ? (time < 7.1 ? 0.42 + 0.32 * smooth(progress(time, 3.8, 7.1)) : 0.74 + 0.26 * smooth(progress(time, 7.1, wetAt)))
      : 0.42 + 0.58 * smooth(progress(time, 3.8, wetAt));
    const wireOut = smooth(progress(time, 3.8, 4.5));
    const wireIn = smooth(progress(time, 2.3, 3.2));
    const ironOffset = time < 1.2 ? 1 - smooth(progress(time, 0, 1.2)) : smooth(progress(time, removeAt, removeAt + 0.9));
    const observed = Math.max(0, Math.min(time, removeAt) - 4.5);
    const phase = time < 2.3 ? 0 : time < 3.8 ? 1 : time < 4.5 ? 2 : time < wetAt ? 3 : time < removeAt + 0.9 ? 4 : 5;
    return {
      time, duration, phase, key: phaseKeys[phase], wetting, wireOut, wireIn, ironOffset, observed,
      wireClear: time >= 4.5, ironContact: time >= 1.2 && time <= removeAt,
      ready: wetting >= 1 && observed >= 2.5,
      extended: mode === "slow" && time >= 7.1 && time < wetAt,
      liquid: time >= 2.9 && time < removeAt + 1.7,
      finished: time >= duration
    };
  }

  const markup = [
    '<section class="p11-lesson" aria-label="P11 焊錫流動動畫">',
    '<div class="p11-heading"><div><span class="p11-eyebrow">P11 · 放大觀察焊點</span><h2>先退焊錫，再看流動。</h2></div><button type="button" data-command="original" aria-pressed="false">查看原圖</button></div>',
    '<div class="p11-animation">',
    '<div class="p11-scenarios" role="group" aria-label="選擇焊錫流動情境"><span class="p11-scenario-label">示範情境</span><button type="button" data-scenario="normal" aria-pressed="true">正常流動</button><button type="button" data-scenario="slow" aria-pressed="false">流動較慢</button></div>',
    '<div class="p11-scene">',
    '<svg class="p11-diagram" viewBox="0 0 820 460" role="img" aria-label="烙鐵接觸焊盤與接腳，焊錫先退出，熔錫充分鋪展後烙鐵才離開；剖面流程示意">',
    '<defs>',
    '<linearGradient id="p11Pin" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#748278"/><stop offset=".42" stop-color="#f4f6f1"/><stop offset=".65" stop-color="#bac5b9"/><stop offset="1" stop-color="#738579"/></linearGradient>',
    '<linearGradient id="p11Solder" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#f8faf8"/><stop offset=".4" stop-color="#cdd7d1"/><stop offset="1" stop-color="#84998d"/></linearGradient>',
    '<linearGradient id="p11Iron" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#d1d9cf"/><stop offset=".48" stop-color="#8b9b8f"/><stop offset=".52" stop-color="#e6ebe3"/><stop offset="1" stop-color="#596e60"/></linearGradient>',
    '<radialGradient id="p11Heat"><stop stop-color="#eca14c" stop-opacity=".42"/><stop offset="1" stop-color="#eca14c" stop-opacity="0"/></radialGradient>',
    '</defs>',
    '<text x="38" y="45" class="p11-small-label">接合處剖面示意</text>',
    '<ellipse cx="430" cy="365" rx="210" ry="29" fill="#dbe3d3" opacity=".6"/>',
    '<rect x="165" y="363" width="510" height="35" rx="3" fill="#7c9a77"/><rect x="165" y="363" width="510" height="8" fill="#b1c1a1"/>',
    '<rect x="297" y="350" width="266" height="13" rx="2" fill="#b87e4a"/><rect x="297" y="350" width="266" height="4" fill="#e2b37a"/>',
    '<rect x="418" y="170" width="24" height="257" rx="2" fill="url(#p11Pin)" stroke="#899c8b" stroke-width="1.5"/>',
    '<ellipse data-part="heat" cx="438" cy="347" rx="110" ry="80" fill="url(#p11Heat)" opacity="0"/>',
    '<path data-part="solder" d="M418 350H442Z" fill="url(#p11Solder)" stroke="#8c9f92" stroke-width="1.5"/>',
    '<path data-part="meniscus" d="" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round" opacity=".8"/>',
    '<g data-part="flow" fill="#ffffff" stroke="#dce8e0" stroke-width="1"><circle r="3"/><circle r="2.5"/><circle r="2.5"/></g>',
    '<g data-part="wire"><path d="M204 146L414 337" fill="none" stroke="#7d8e82" stroke-width="10" stroke-linecap="round"/><path d="M204 144L414 335" fill="none" stroke="#e2e8df" stroke-width="5" stroke-linecap="round"/><circle cx="414" cy="337" r="4" fill="#f5f4d7"/></g>',
    '<g data-part="iron" transform="translate(443 350)">',
    '<path d="M52 -70L224 -241Q236 -253 247 -242L275 -214Q287 -203 274 -191L104 -20Z" fill="#375e50" stroke="#294d40" stroke-width="2"/>',
    '<path d="M0 0L16 -35L81 -104L115 -69L36 -5Z" fill="url(#p11Iron)" stroke="#61796a" stroke-width="2"/>',
    '<path d="M2 -1L17 -32L46 -63L71 -38L34 -6Z" fill="#b5c2b5"/>',
    '<path d="M93 -116L127 -82M104 -128L139 -94" stroke="#9cad9d" stroke-width="5"/>',
    '<path d="M0 0L9 -1" stroke="#53695a" stroke-width="3" stroke-linecap="round"/>',
    '</g>',
    '<g fill="none" stroke="#9eac98" stroke-width="1.5"><path d="M147 94L202 139"/><path d="M352 118L415 175"/><path d="M190 431H291L307 393"/></g>',
    '<text x="71" y="86">焊錫</text><text x="302" y="105">接腳</text><text x="80" y="438">電路板</text>',
    '<text x="547" y="48">烙鐵頭</text><path d="M606 58L594 159" fill="none" stroke="#9eac98" stroke-width="1.5"/>',
    '<text data-part="contact-label" x="315" y="315" class="p11-contact-label">兩側一起受熱</text>',
    '</svg>',
    '<div class="p11-topview"><span>焊盤俯視</span><svg viewBox="0 0 120 116" role="img" aria-label="銀色區域為焊錫鋪展範圍，銅色區域尚未潤濕"><circle cx="60" cy="58" r="43" fill="none" stroke="#bb8a55" stroke-width="22"/><circle data-part="wet-ring" cx="60" cy="58" r="43" fill="none" stroke="#c4d1c6" stroke-width="22" transform="rotate(-90 60 58)" stroke-dasharray="0 271"/><circle data-part="wet-front" cx="60" cy="15" r="3" fill="#fff"/><circle cx="60" cy="58" r="17" fill="#b6c4b7" stroke="#7f9584" stroke-width="2"/></svg><span class="p11-wet-note">潤濕範圍示意</span></div>',
    '</div>',
    '<div class="p11-status"><span class="p11-stage-number">01</span><div><p class="p11-phase-title" role="status">先讓接合的兩側受熱</p><p class="p11-phase-detail"></p></div><output class="p11-timer" aria-label="焊錫退出後的示範時間"><small>退焊錫後</small><span>—</span></output></div>',
    '<ol class="p11-steps" aria-label="焊接動畫步驟">' + phaseNames.map((name, i) => '<li data-step="' + i + '">' + name + '</li>').join("") + '</ol>',
    '<div class="p11-controls"><button type="button" data-command="play">▶ 播放</button><button type="button" data-command="replay">重播</button><label class="p11-speed-label">速度<select aria-label="動畫播放速度"><option value="1">1×</option><option value="0.5">0.5×</option></select></label><span class="p11-timecode">0.0 / 9.8 秒</span></div>',
    '<input type="range" min="0" max="9.85" step="0.01" value="0" aria-label="焊接動畫進度">',
    '<p class="p11-caution">2～3 秒是本動畫的示範觀察時間。以接合區充分潤濕為準；若持續不流動，應停止加熱並檢查，不能一直延長。</p>',
    '</div><div class="p11-original" hidden></div></section>'
  ].join("");

  function mount(host, originalImage, onViewChange) {
    const holder = document.createElement("div");
    holder.innerHTML = markup;
    const root = holder.firstElementChild;
    const find = selector => root.querySelector(selector);
    const part = name => find('[data-part="' + name + '"]');
    const original = find(".p11-original");
    original.append(originalImage);
    host.classList.add("has-soldering");
    host.replaceChildren(root);
    const slider = find('input[type="range"]');
    const playButton = find('[data-command="play"]');
    const viewButton = find('[data-command="original"]');
    let mode = "normal", time = 0, speed = 1, playing = false, showingOriginal = false;
    let frame = 0, last = 0, destroyed = false, previousTitle = "";

    function paint() {
      const state = sample(time, mode);
      const left = 418 - 107 * state.wetting, right = 442 + 107 * state.wetting;
      const top = 350 - 66 * Math.sqrt(state.wetting);
      const shape = "M" + left + " 350C" + (left + 36) + " 350 407 341 418 " + top + "L442 " + top + "C454 341 " + (right - 36) + " 350 " + right + " 350Z";
      part("solder").setAttribute("d", shape);
      part("solder").setAttribute("opacity", state.wetting > 0 ? "1" : "0");
      part("meniscus").setAttribute("d", "M" + (left + 8) + " 347Q405 345 418 " + (top + 7));
      part("meniscus").setAttribute("opacity", state.wetting > 0.1 ? "0.75" : "0");
      const wireOffset = 1 - state.wireIn + state.wireOut;
      part("wire").setAttribute("transform", "translate(" + (-120 * wireOffset) + " " + (-98 * wireOffset) + ")");
      part("iron").setAttribute("transform", "translate(" + (443 + 116 * state.ironOffset) + " " + (350 - 120 * state.ironOffset) + ")");
      part("heat").setAttribute("opacity", state.ironContact ? "1" : "0");
      part("wet-ring").setAttribute("stroke-dasharray", (270.18 * state.wetting) + " 271");
      const angle = -Math.PI / 2 + 2 * Math.PI * state.wetting;
      part("wet-front").setAttribute("cx", 60 + 43 * Math.cos(angle));
      part("wet-front").setAttribute("cy", 58 + 43 * Math.sin(angle));
      part("wet-front").setAttribute("opacity", state.wetting > 0 && state.wetting < 1 ? "1" : "0");
      const flow = part("flow");
      flow.setAttribute("opacity", state.liquid && state.ironContact ? ".85" : "0");
      [...flow.children].forEach((dot, i) => {
        const along = (state.time * 0.75 + i / 3) % 1;
        const direction = i % 2 ? 1 : -1;
        dot.setAttribute("cx", 430 + direction * (12 + along * 105) * state.wetting);
        dot.setAttribute("cy", top + 12 + (340 - top) * Math.sqrt(along));
      });
      part("contact-label").setAttribute("opacity", state.phase === 0 && state.ironContact ? "1" : "0");
      const titles = [
        "先讓接合的兩側受熱", "焊錫送到已加熱的接合處", "先移開焊錫，烙鐵保持接觸",
        state.extended ? "還沒充分潤濕，烙鐵先留住" : "焊錫已退出，觀察焊錫流動",
        "充分潤濕後，才移開烙鐵", state.finished ? "示範完成：先退焊錫，再退烙鐵" : "工件保持不動，等待焊錫凝固"
      ];
      const details = [
        "烙鐵頭同時接觸焊盤與接腳，先把接合處加熱。",
        "適量送錫。看焊錫沿接合處鋪展，不是只抹在烙鐵頭上。",
        "停止送錫，讓焊錫退出；熔錫留在焊點，繼續流動。",
        state.extended ? "錫量已足但仍有銅面未潤濕，短暫延長接觸；持續無改善時應停止並排查。" : "觀察約 2～3 秒：看銀色焊錫是否沿焊盤與接腳充分鋪展。",
        "確認接合區已充分潤濕，再移開烙鐵；不是秒數到了就退出。",
        "等待凝固再檢查；充分潤濕不是把焊錫堆成大球。"
      ];
      const title = titles[state.phase];
      if (title !== previousTitle) { find(".p11-phase-title").textContent = title; previousTitle = title; }
      find(".p11-phase-detail").textContent = details[state.phase];
      find(".p11-stage-number").textContent = String(state.phase + 1).padStart(2, "0");
      find(".p11-status").dataset.tone = state.phase === 3 ? "observe" : state.ready ? "ready" : "heat";
      find(".p11-timer span").textContent = state.wireClear ? state.observed.toFixed(1) + " 秒" : "—";
      root.dataset.phase = state.key;
      root.dataset.wetting = state.wetting.toFixed(4);
      root.dataset.ironContact = String(state.ironContact);
      root.dataset.wireClear = String(state.wireClear);
      root.dataset.playing = String(playing);
      root.dataset.mode = mode;
      [...root.querySelectorAll("[data-step]")].forEach((step, i) => {
        if (i === state.phase) step.setAttribute("aria-current", "step"); else step.removeAttribute("aria-current");
        step.dataset.complete = String(i < state.phase);
      });
      slider.max = String(state.duration);
      slider.value = String(state.time);
      slider.setAttribute("aria-valuetext", phaseNames[state.phase] + "，示範時間 " + state.time.toFixed(1) + " 秒");
      find(".p11-timecode").textContent = state.time.toFixed(1) + " / " + state.duration.toFixed(1) + " 秒";
      playButton.textContent = playing ? "Ⅱ 暫停" : state.finished ? "▶ 再播放" : "▶ 播放";
    }
    function stop() { playing = false; cancelAnimationFrame(frame); frame = 0; last = 0; }
    function tick(now) {
      if (destroyed || !playing) return;
      if (last) time += Math.min((now - last) / 1000, 0.1) * speed;
      last = now;
      const state = sample(time, mode);
      time = state.time;
      if (state.finished) stop();
      paint();
      if (playing) frame = requestAnimationFrame(tick);
    }
    function start() { if (sample(time, mode).finished) time = 0; playing = true; last = 0; paint(); frame = requestAnimationFrame(tick); }
    function toggleOriginal() {
      stop();
      showingOriginal = !showingOriginal;
      original.hidden = !showingOriginal;
      root.classList.toggle("is-original", showingOriginal);
      viewButton.textContent = showingOriginal ? "返回動畫" : "查看原圖";
      viewButton.setAttribute("aria-pressed", String(showingOriginal));
      onViewChange(showingOriginal);
      paint();
    }
    function click(event) {
      const button = event.target.closest("button");
      if (!button || !root.contains(button)) return;
      if (button.dataset.scenario) {
        stop(); time = 0; mode = button.dataset.scenario;
        root.querySelectorAll("[data-scenario]").forEach(item => item.setAttribute("aria-pressed", String(item === button)));
      } else if (button.dataset.command === "play") {
        if (playing) stop(); else start();
      } else if (button.dataset.command === "replay") {
        stop(); time = 0; start();
      } else if (button.dataset.command === "original") toggleOriginal();
      paint();
    }
    function seek() { stop(); time = Number(slider.value); paint(); }
    function changeSpeed(event) { speed = Number(event.target.value); last = 0; }
    function visibility() { if (document.hidden) { stop(); paint(); } }
    root.addEventListener("click", click);
    slider.addEventListener("input", seek);
    find("select").addEventListener("change", changeSpeed);
    document.addEventListener("visibilitychange", visibility);
    onViewChange(false);
    paint();
    return {
      destroy() {
        destroyed = true; stop();
        root.removeEventListener("click", click);
        slider.removeEventListener("input", seek);
        find("select").removeEventListener("change", changeSpeed);
        document.removeEventListener("visibilitychange", visibility);
        host.classList.remove("has-soldering");
      }
    };
  }
  return Object.freeze({ mount, sample });
})();
