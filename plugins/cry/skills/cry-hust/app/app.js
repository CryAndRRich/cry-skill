/* cry-hust UI. Pure logic lives in core.js (window.TKBCore). */
(function () {
  "use strict";
  const C = window.TKBCore;
  const $ = (id) => document.getElementById(id);

  // Course colours: distinct hues that keep contrast on light and dark surfaces.
  const PALETTE = [
    "#2f6fde", "#11968c", "#d64570", "#c98a00", "#7a52d1",
    "#3f9a3a", "#dd6a1f", "#1f8fb8", "#b54bb0", "#5f7186",
    "#a0522d", "#4f6bd6",
  ];
  const DAY_NAMES = { 2: "Thứ 2", 3: "Thứ 3", 4: "Thứ 4", 5: "Thứ 5", 6: "Thứ 6", 7: "Thứ 7", 8: "Chủ nhật" };
  const HALF_NAMES = { S: "Sáng", C: "Chiều", T: "Tối" };
  const KEY_PREFS = "cryhust:prefs";
  const DRAG_HINT = "Bấm vào một ô để xem các lớp khác của môn đó. Bấm giữ rồi kéo để đổi lớp ngay trên lưới.";
  const KEY_PLANS = "cryhust:plans";
  const keySel = (term) => "cryhust:sel:" + (term || "unknown");

  const state = {
    data: null,
    fileName: "",
    groups: new Map(), // courseId -> groups (cache)
    selected: [], // courseIds in order
    cfg: {}, // courseId -> { excluded: [optionId], skipLab: bool }
    prefs: {
      off: [],
      from: "",
      to: "",
      hideClosed: true,
      hideUnopened: true,
      hideFull: false,
      programs: null, // null = all
      sort: "days",
      theme: "",
      icsWeek: "",
      icsDate: "",
    },
    result: null, // { vars, res, order }
    page: 0,
    shown: null, // { options, title, alts: Map optionId -> [regId] }
  };

  /* ---------- storage ---------- */
  function loadJSON(key, fallback) {
    try {
      const v = localStorage.getItem(key);
      return v ? JSON.parse(v) : fallback;
    } catch {
      return fallback;
    }
  }
  function saveJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* storage full or disabled: the page still works */
    }
  }
  function savePrefs() {
    saveJSON(KEY_PREFS, state.prefs);
  }
  function saveSelection() {
    if (!state.data) return;
    saveJSON(keySel(state.data.term), { selected: state.selected, cfg: state.cfg });
  }

  function idb() {
    return new Promise((resolve, reject) => {
      const req = indexedDB.open("cryhust", 1);
      req.onupgradeneeded = () => req.result.createObjectStore("files");
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }
  async function storeFile(name, rows) {
    try {
      const db = await idb();
      db.transaction("files", "readwrite").objectStore("files").put({ name, rows }, "last");
    } catch {
      /* IndexedDB unavailable on some file:// setups */
    }
  }
  // Resolves null if the browser does not answer in time (some file:// setups never do).
  async function readStoredFile() {
    const timeout = new Promise((resolve) => setTimeout(() => resolve(null), 3000));
    return Promise.race([timeout, readStoredFileNow()]);
  }
  async function readStoredFileNow() {
    try {
      const db = await idb();
      return await new Promise((resolve) => {
        const req = db.transaction("files").objectStore("files").get("last");
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => resolve(null);
      });
    } catch {
      return null;
    }
  }

  /* ---------- helpers ---------- */
  function el(tag, attrs, ...kids) {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v == null || v === false) continue;
      if (k === "class") node.className = v;
      else if (k === "style") node.style.cssText = v;
      else if (k.startsWith("on")) node.addEventListener(k.slice(2), v);
      else node.setAttribute(k, v === true ? "" : v);
    }
    for (const kid of kids.flat()) {
      if (kid == null || kid === false) continue;
      node.append(kid.nodeType ? kid : document.createTextNode(String(kid)));
    }
    return node;
  }
  let toastTimer = 0;
  function toast(text) {
    const t = $("toast");
    t.textContent = text;
    t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => (t.hidden = true), 2200);
  }
  function download(name, blob) {
    const a = el("a", { href: URL.createObjectURL(blob), download: name });
    document.body.append(a);
    a.click();
    setTimeout(() => {
      URL.revokeObjectURL(a.href);
      a.remove();
    }, 1000);
  }
  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = el("textarea", { style: "position:fixed;opacity:0" });
      ta.value = text;
      document.body.append(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
  }
  function colorOf(courseId) {
    const i = state.selected.indexOf(courseId);
    return PALETTE[(i < 0 ? 0 : i) % PALETTE.length];
  }
  function groupsOf(courseId) {
    if (!state.groups.has(courseId)) {
      state.groups.set(courseId, C.buildGroups(state.data.courses.get(courseId)));
    }
    return state.groups.get(courseId);
  }
  function cfgOf(courseId) {
    if (!state.cfg[courseId]) state.cfg[courseId] = { excluded: [], skipLab: false };
    if (!state.cfg[courseId].pins) state.cfg[courseId].pins = {};
    return state.cfg[courseId];
  }
  function prefsFor(courseId) {
    const p = state.prefs;
    return {
      off: new Set(p.off),
      from: p.from === "" ? null : +p.from,
      to: p.to === "" ? null : +p.to,
      hideClosed: p.hideClosed,
      hideUnopened: p.hideUnopened,
      hideFull: p.hideFull,
      programs: p.programs ? new Set(p.programs) : null,
      excluded: new Set(cfgOf(courseId).excluded),
      pins: cfgOf(courseId).pins,
    };
  }
  function pinLabel(courseId, kind) {
    const id = cfgOf(courseId).pins[kind];
    if (!id) return "";
    const g = groupsOf(courseId).find((x) => x.kind === kind);
    const o = g && g.options.find((x) => x.id === id);
    return o ? o.regId : id;
  }
  function sessionText(s) {
    return DAY_NAMES[s.day] + " " + C.hhmm(s.start) + "–" + C.hhmm(s.end);
  }
  function optionLabel(o) {
    if (o.classes.length > 1) return o.classes.map((c) => c.type + " " + c.id).join(" + ");
    return o.classes[0].id;
  }
  function optionTags(o) {
    const tags = [];
    const c = o.classes[o.classes.length - 1];
    if (o.closed) tags.push(el("span", { class: "tag err" }, "Kết thúc ĐK"));
    if (o.unopened) tags.push(el("span", { class: "tag warn" }, "Chưa mở ĐK"));
    if (o.full) tags.push(el("span", { class: "tag err" }, "Đầy"));
    if (c.capacity != null) tags.push(el("span", { class: "tag" }, (c.enrolled || 0) + "/" + c.capacity));
    for (const p of o.programs) tags.push(el("span", { class: "tag" }, p));
    if (c.teaching) tags.push(el("span", { class: "tag" }, c.teaching));
    return tags;
  }

  /* ---------- file loading ---------- */
  function decodeCsv(bytes) {
    try {
      return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
    } catch {
      return new TextDecoder("windows-1252").decode(bytes);
    }
  }
  function rowsFrom(name, bytes) {
    if (/\.csv$/i.test(name)) return C.parseCSV(decodeCsv(bytes));
    const wb = XLSX.read(bytes, {
      type: "array",
      dense: true,
      cellFormula: false,
      cellHTML: false,
      cellNF: false,
      cellStyles: false,
      sheetStubs: false,
    });
    const ws = wb.Sheets[wb.SheetNames[0]];
    return XLSX.utils.sheet_to_json(ws, { header: 1, raw: false, defval: "" });
  }
  async function openFile(file) {
    $("fileStatus").textContent = "Đang đọc " + file.name + "...";
    const bytes = new Uint8Array(await file.arrayBuffer());
    await new Promise((r) => setTimeout(r, 10)); // let the status paint
    let rows;
    try {
      rows = rowsFrom(file.name, bytes);
    } catch (err) {
      $("fileStatus").textContent = "Không đọc được file: " + err.message;
      return;
    }
    // Cache the parsed rows, not the file: reopening the page then skips parsing.
    if (loadRows(file.name, rows)) storeFile(file.name, rows);
  }
  function loadRows(name, rows) {
    let data;
    try {
      data = C.parseRows(rows);
    } catch (err) {
      $("fileStatus").innerHTML = "";
      $("fileStatus").append(el("span", { style: "color:var(--err-text)" }, "Không đọc được file: " + err.message));
      return false;
    }
    state.data = data;
    state.fileName = name;
    state.groups.clear();
    state.result = null;
    state.shown = null;

    const saved = loadJSON(keySel(data.term), null);
    if (saved) {
      state.selected = saved.selected.filter((id) => data.courses.has(id));
      state.cfg = saved.cfg || {};
    } else {
      state.selected = state.selected.filter((id) => data.courses.has(id));
    }

    $("dropZone").classList.add("loaded");
    const status = $("fileStatus");
    status.innerHTML = "";
    status.append(
      el("div", null, el("b", null, name)),
      el("div", null, data.title || "Kỳ " + data.term),
      el("div", null, data.courses.size.toLocaleString("vi") + " học phần · " + data.classCount.toLocaleString("vi") + " lớp")
    );
    if (data.lossy) {
      status.append(
        el(
          "div",
          { class: "alert warn", style: "margin-top:8px" },
          "File CSV này bị mất dấu tiếng Việt (Excel lưu bằng mã ANSI), nên tên môn có thể hiện dấu ?. ",
          "Xếp lịch vẫn đúng. Muốn đủ dấu, mở file .xlsx gốc hoặc lưu lại bằng ",
          el("b", null, "CSV UTF-8"),
          "."
        )
      );
    }
    const chip = $("fileChip");
    chip.hidden = false;
    chip.textContent = (data.title || name) + " · " + name;
    $("courseSearch").disabled = false;
    $("bulkBtn").disabled = false;
    renderPrograms();
    renderCourses();
    renderSaved();
    showEmpty(true);
    return true;
  }

  /* ---------- sidebar ---------- */
  function renderCourses() {
    const list = $("courseList");
    list.innerHTML = "";
    let credits = 0;
    for (const id of state.selected) {
      const course = state.data.courses.get(id);
      credits += course.credits || 0;
      const groups = groupsOf(id);
      const cfg = cfgOf(id);
      const meta = [];
      meta.push((course.credits != null ? course.credits + " TC" : course.load) || "");
      const pinMain = pinLabel(id, "main");
      const pinLab = pinLabel(id, "lab");
      meta.push(pinMain ? "ghim " + pinMain : groups[0].options.length + " lựa chọn lớp");
      if (groups[1]) {
        meta.push(cfg.skipLab ? "bỏ qua TN/TH" : pinLab ? "ghim TN " + pinLab : groups[1].options.length + " lớp TN/TH");
      }
      if (cfg.excluded.length) meta.push("đã bỏ " + cfg.excluded.length);
      list.append(
        el(
          "div",
          { class: "course" },
          el("div", { class: "course-swatch", style: "background:" + colorOf(id) }),
          el(
            "div",
            null,
            el("div", { class: "course-name" }, id + " · " + course.name),
            el("div", { class: "course-meta" }, meta.filter(Boolean).join(" · "))
          ),
          el(
            "div",
            { class: "course-actions" },
            el("button", { class: "btn small", type: "button", onclick: () => openClassDialog(id) }, "Lớp"),
            el(
              "button",
              {
                class: "btn small",
                type: "button",
                title: "Bỏ học phần",
                onclick: () => {
                  state.selected = state.selected.filter((x) => x !== id);
                  saveSelection();
                  renderCourses();
                },
              },
              "×"
            )
          )
        )
      );
    }
    $("creditSum").textContent = state.selected.length
      ? state.selected.length + " học phần · " + credits + " tín chỉ"
      : "Chưa chọn học phần nào.";
    $("solveBtn").disabled = !state.selected.length;
  }

  let suggestIndex = 0;
  let suggestItems = [];
  function renderSuggest() {
    const box = $("suggest");
    const q = C.fold($("courseSearch").value);
    box.innerHTML = "";
    if (!q || !state.data) {
      box.hidden = true;
      return;
    }
    const tokens = q.split(/\s+/).filter(Boolean);
    const hits = [];
    for (const course of state.data.courses.values()) {
      if (tokens.every((t) => course.search.includes(t))) hits.push(course);
    }
    hits.sort((a, b) => {
      const pa = C.fold(a.id).startsWith(q) ? 0 : 1;
      const pb = C.fold(b.id).startsWith(q) ? 0 : 1;
      return pa - pb || a.id.localeCompare(b.id);
    });
    suggestItems = hits.slice(0, 40);
    suggestIndex = 0;
    if (!suggestItems.length) {
      box.append(el("div", { class: "suggest-item" }, "Không tìm thấy học phần."));
    }
    suggestItems.forEach((course, i) => {
      const added = state.selected.includes(course.id);
      box.append(
        el(
          "div",
          {
            class: "suggest-item" + (i === 0 ? " active" : ""),
            onmousedown: (e) => {
              e.preventDefault();
              addCourse(course.id);
            },
          },
          el("b", null, course.id),
          course.name,
          el("br"),
          el("small", null, (course.load || "") + " · " + course.classes.length + " lớp" + (added ? " · đã thêm" : ""))
        )
      );
    });
    box.hidden = false;
  }
  // Add every known course code found in text; report what was added or missing.
  function addFromText(text, replace) {
    const codes = C.extractCodes(text);
    if (!codes.length) {
      showBulkMsg("Không tìm thấy mã học phần nào trong đoạn đã dán.");
      return;
    }
    if (replace) state.selected = [];
    const added = [];
    const already = [];
    const missing = [];
    for (const code of codes) {
      if (!state.data.courses.has(code)) missing.push(code);
      else if (state.selected.includes(code)) already.push(code);
      else {
        state.selected.push(code);
        added.push(code);
      }
    }
    saveSelection();
    renderCourses();
    const parts = ["Đã thêm " + added.length + " học phần"];
    if (already.length) parts.push(already.length + " môn đã có sẵn");
    if (missing.length) parts.push("không có trong file TKB: " + missing.join(", "));
    showBulkMsg(parts.join(" · ") + ".", missing.length > 0);
  }
  function showBulkMsg(text, warn) {
    const box = $("bulkMsg");
    box.hidden = false;
    box.textContent = text;
    box.classList.toggle("warn", !!warn);
  }
  function previewBulk() {
    const codes = C.extractCodes($("bulkText").value);
    if (!codes.length) {
      $("bulkPreview").textContent = "";
      return;
    }
    const known = codes.filter((c) => state.data.courses.has(c));
    const missing = codes.filter((c) => !state.data.courses.has(c));
    $("bulkPreview").textContent =
      "Tìm thấy " + codes.length + " mã: " + known.join(", ") + (missing.length ? ". Không có trong file: " + missing.join(", ") : "") + ".";
  }

  function addCourse(id) {
    if (!state.selected.includes(id)) state.selected.push(id);
    $("courseSearch").value = "";
    $("suggest").hidden = true;
    saveSelection();
    renderCourses();
  }

  function renderOffGrid() {
    const g = $("offGrid");
    g.innerHTML = "";
    g.append(el("div"));
    for (let d = 2; d <= 7; d++) g.append(el("div", { class: "head" }, "T" + d));
    for (const h of ["S", "C"]) {
      g.append(el("div", { class: "rowlbl" }, HALF_NAMES[h]));
      for (let d = 2; d <= 7; d++) {
        const key = d + h;
        g.append(
          el("button", {
            type: "button",
            class: "off-cell" + (state.prefs.off.includes(key) ? " on" : ""),
            title: DAY_NAMES[d] + " " + HALF_NAMES[h].toLowerCase(),
            onclick: (e) => {
              const on = state.prefs.off.includes(key);
              state.prefs.off = on ? state.prefs.off.filter((k) => k !== key) : [...state.prefs.off, key];
              e.currentTarget.classList.toggle("on", !on);
              savePrefs();
            },
          })
        );
      }
    }
  }

  function fillTimeSelect(sel, values, current) {
    sel.innerHTML = "";
    sel.append(el("option", { value: "" }, "Không giới hạn"));
    for (const v of values) sel.append(el("option", { value: v, selected: String(v) === String(current) }, C.hhmm(v)));
  }

  function renderPrograms() {
    const box = $("programBox");
    box.innerHTML = "";
    const all = new Set();
    for (const course of state.data.courses.values()) for (const c of course.classes) if (c.program) all.add(c.program);
    const list = [...all].sort();
    for (const p of list) {
      const on = !state.prefs.programs || state.prefs.programs.includes(p);
      box.append(
        el(
          "label",
          {
            class: "chip" + (on ? " on" : ""),
            onclick: (e) => {
              e.preventDefault();
              const cur = state.prefs.programs || list.slice();
              const next = cur.includes(p) ? cur.filter((x) => x !== p) : [...cur, p];
              state.prefs.programs = next.length === list.length ? null : next;
              savePrefs();
              renderPrograms();
            },
          },
          p
        )
      );
    }
    if (!list.length) box.append(el("span", { class: "hint" }, "File không có cột chương trình."));
  }

  /* ---------- class dialog ---------- */
  function openClassDialog(courseId) {
    renderClassDialog(courseId);
    if (!$("classDialog").open) $("classDialog").showModal();
  }

  function renderClassDialog(courseId) {
    const course = state.data.courses.get(courseId);
    const cfg = cfgOf(courseId);
    const filterPrefs = prefsFor(courseId);
    filterPrefs.excluded = new Set();
    filterPrefs.pins = {};
    $("dlgTitle").textContent = course.id + " · " + course.name;
    $("dlgSub").textContent =
      [course.nameEn, course.load].filter(Boolean).join(" · ") +
      ". Bỏ tích lớp không muốn học, hoặc Ghim để bắt buộc dùng đúng lớp đó. Lớp mờ là lớp đang bị bộ lọc loại.";
    const body = $("dlgBody");
    const scroll = body.scrollTop;
    body.innerHTML = "";
    const changed = () => {
      saveSelection();
      renderCourses();
      renderClassDialog(courseId);
    };
    for (const g of groupsOf(courseId)) {
      const isLab = g.kind === "lab";
      const pin = cfg.pins[g.kind];
      const setAll = (on) => {
        const others = new Set(cfg.excluded);
        for (const o of g.options) on ? others.delete(o.id) : others.add(o.id);
        cfg.excluded = [...others];
        changed();
      };
      const head = el(
        "div",
        { class: "grp-head" },
        el(
          "div",
          null,
          el("div", { class: "grp-title" }, isLab ? "Lớp thí nghiệm / thực hành" : "Lớp lý thuyết / bài tập"),
          el(
            "div",
            { class: "hint" },
            pin
              ? "Đang ghim lớp " + pinLabel(courseId, g.kind) + ": mọi cách xếp đều dùng lớp này."
              : isLab
                ? "Môn có thí nghiệm phải chọn thêm một lớp TN/TH."
                : "Với cặp LT + BT, chỉ cần đăng ký mã lớp BT, lớp LT đi kèm tự thêm."
          )
        ),
        el(
          "div",
          { class: "actions" },
          isLab &&
            el(
              "label",
              { class: "check" },
              el("input", {
                type: "checkbox",
                checked: cfg.skipLab,
                onchange: (e) => {
                  cfg.skipLab = e.target.checked;
                  changed();
                },
              }),
              "Không cần học TN/TH"
            ),
          pin &&
            el("button", { class: "btn small", type: "button", onclick: () => { delete cfg.pins[g.kind]; changed(); } }, "Bỏ ghim"),
          !pin && el("button", { class: "btn small", type: "button", onclick: () => setAll(true) }, "Chọn tất cả"),
          !pin && el("button", { class: "btn small", type: "button", onclick: () => setAll(false) }, "Bỏ tất cả")
        )
      );
      const grid = el("div", { class: "opt-grid" });
      for (const o of g.options) {
        const reason = C.rejectReason(o, filterPrefs);
        const pinned = pin === o.id;
        const c = o.classes[o.classes.length - 1];
        grid.append(
          el(
            "div",
            { class: "opt" + (pinned ? " pinned" : "") + ((pin && !pinned) || reason ? " off" : "") },
            el("input", {
              type: "checkbox",
              checked: !cfg.excluded.includes(o.id),
              disabled: !!pin,
              title: "Cho phép dùng lớp này",
              onchange: (e) => {
                const set = new Set(cfg.excluded);
                e.target.checked ? set.delete(o.id) : set.add(o.id);
                cfg.excluded = [...set];
                changed();
              },
            }),
            el(
              "div",
              { class: "opt-body" },
              el(
                "div",
                { class: "opt-top" },
                el("span", { class: "code" }, optionLabel(o)),
                el(
                  "button",
                  {
                    class: "btn small" + (pinned ? " primary" : ""),
                    type: "button",
                    onclick: () => {
                      if (pinned) delete cfg.pins[g.kind];
                      else cfg.pins[g.kind] = o.id;
                      changed();
                    },
                  },
                  pinned ? "Đã ghim" : "Ghim"
                )
              ),
              el("div", null, c.note),
              o.sessions.length
                ? o.sessions.map((s) =>
                    el("div", { class: "sess" }, sessionText(s) + " · " + (s.room || "?") + " · tuần " + C.weekText(s.weekList))
                  )
                : el("div", { class: "hint" }, "Không có lịch cố định"),
              el("div", null, optionTags(o), reason && el("span", { class: "tag" }, reason)),
              c.remark && el("div", { class: "hint" }, c.remark)
            )
          )
        );
      }
      body.append(head, grid);
    }
    body.scrollTop = scroll;
  }

  /* ---------- solving ---------- */
  function runSolve() {
    if (!state.data || !state.selected.length) return;
    $("solveBtn").disabled = true;
    $("solveBtn").textContent = "Đang xếp...";
    setTimeout(() => {
      try {
        solveNow();
      } finally {
        $("solveBtn").disabled = false;
        $("solveBtn").textContent = "Xếp thời khoá biểu";
      }
    }, 30);
  }

  function solveNow() {
    const { vars, alerts } = buildVars();
    let res = { count: 0, solutions: new Int32Array(0), capped: false, space: 0, n: vars.length };
    if (!alerts.length) res = C.solve(vars);
    finishSolve(vars, alerts, res);
  }

  // One search variable per course part (main, lab) with its filtered, merged options.
  function buildVars() {
    const vars = [];
    const alerts = [];
    for (const id of state.selected) {
      const course = state.data.courses.get(id);
      const prefs = prefsFor(id);
      for (const g of groupsOf(id)) {
        if (g.kind === "lab" && cfgOf(id).skipLab) continue;
        const reasons = new Map();
        const keep = [];
        for (const o of g.options) {
          const r = C.rejectReason(o, prefs);
          if (r) reasons.set(r, (reasons.get(r) || 0) + 1);
          else keep.push(o);
        }
        if (!keep.length) {
          const why = [...reasons].map(([r, n]) => n + " lớp " + r).join(", ");
          alerts.push([
            "err",
            el(
              "span",
              null,
              "Môn ",
              el("b", null, id + " " + course.name),
              g.kind === "lab" ? " (phần TN/TH)" : "",
              " không còn lớp nào: " + (why || "không có lớp") + "."
            ),
          ]);
        }
        vars.push({ courseId: id, kind: g.kind, options: C.mergeSameSchedule(keep) });
      }
    }
    return { vars, alerts };
  }

  function finishSolve(vars, alerts, res) {
    if (!alerts.length && !res.count) {
      const pairs = C.explainNoResult(vars);
      for (const [a, b] of pairs.slice(0, 8)) {
        alerts.push([
          "err",
          el(
            "span",
            null,
            "Mọi lớp của ",
            el("b", null, labelVar(a)),
            " đều trùng lịch với mọi lớp của ",
            el("b", null, labelVar(b)),
            "."
          ),
        ]);
      }
      if (!pairs.length) {
        alerts.push([
          "err",
          "Không có cách xếp nào: từ ba môn trở lên chồng lịch nhau. Thử bỏ bớt buổi nghỉ, mở lại lớp đã bỏ, hoặc bỏ một môn.",
        ]);
      }
    }
    if (res.capped) {
      alerts.push([
        "warn",
        "Có hơn " +
          C.MAX_RESULTS.toLocaleString("vi") +
          " cách xếp nên chỉ xét " +
          res.count.toLocaleString("vi") +
          " cách đầu tiên. Thêm buổi nghỉ hoặc bỏ bớt lớp để kết quả xếp hạng chính xác hơn.",
      ]);
    }
    state.result = { vars, res, order: C.rank(vars, res, state.prefs.sort), alerts };
    state.page = 0;
    showResult();
  }

  function labelVar(v) {
    const course = state.data.courses.get(v.courseId);
    return v.courseId + " " + course.name + (v.kind === "lab" ? " (TN/TH)" : "");
  }

  function resort() {
    if (!state.result) return;
    toast("Đang sắp xếp...");
    setTimeout(() => {
      const r = state.result;
      r.order = C.rank(r.vars, r.res, state.prefs.sort);
      state.page = 0;
      showResult();
    }, 20);
  }

  /* ---------- result rendering ---------- */
  function showEmpty(on) {
    $("emptyState").hidden = !on;
    $("resultView").hidden = on;
  }

  function showResult() {
    const r = state.result;
    showEmpty(false);
    $("sortSel").disabled = false;
    $("resultCount").textContent = r.res.count.toLocaleString("vi") + " cách xếp";
    $("resultSub").textContent = r.res.space
      ? "Trong " + Math.round(r.res.space).toLocaleString("vi") + " tổ hợp lịch khác nhau"
      : "";
    const alerts = $("alerts");
    alerts.innerHTML = "";
    for (const [kind, content] of r.alerts) alerts.append(el("div", { class: "alert " + kind }, content));
    $("prevBtn").parentElement.hidden = !r.res.count;
    if (!r.res.count) {
      $("planBox").hidden = true;
      return;
    }
    showPage();
  }

  function showPage() {
    const r = state.result;
    const row = r.order[state.page];
    const n = r.vars.length;
    const options = r.vars.map((v, i) => v.options[r.res.solutions[row * n + i]]);
    $("pageText").textContent = (state.page + 1).toLocaleString("vi") + " / " + r.res.count.toLocaleString("vi");
    state.manual = false;
    renderPlan(options);
  }

  function renderPlan(options) {
    state.shown = options;
    $("planBox").hidden = false;
    const tag = $("manualTag");
    if (tag) tag.remove();
    if (state.manual) $("resultCount").append(el("span", { id: "manualTag", class: "manual-tag" }, "đã chỉnh tay"));
    const ordered = options
      .slice()
      .sort((a, b) => state.selected.indexOf(a.courseId) - state.selected.indexOf(b.courseId) || (a.kind === "lab") - (b.kind === "lab"));

    // Registration codes
    const reg = $("regCodes");
    reg.innerHTML = "";
    for (const o of ordered) {
      const c = colorOf(o.courseId);
      reg.append(el("span", { class: "reg-code", style: "border-color:" + c + ";color:" + c, title: o.courseId }, o.regId));
    }

    // Stats
    const sessions = [];
    for (const o of options) for (const s of o.sessions) sessions.push({ ...s, opt: o });
    const m = sessions.length ? C.metrics(sessions) : { days: 0, halves: 0, gaps: 0, morning: 0, afternoon: 0 };
    let credits = 0;
    for (const id of new Set(options.map((o) => o.courseId))) credits += state.data.courses.get(id).credits || 0;
    const hours = (min) => (Math.round((min / 60) * 10) / 10).toLocaleString("vi");
    const stats = $("stats");
    stats.innerHTML = "";
    const stat = (v, t) => stats.append(el("div", { class: "stat" }, el("b", null, v), t));
    stat(m.days, "ngày lên trường");
    stat(m.halves, "buổi học");
    const busy = new Set(sessions.filter((x) => x.day >= 2 && x.day <= 7 && x.start < 18 * 60).map((x) => x.day + (x.start < 12 * 60 ? "S" : "C")));
    stat(12 - busy.size, "buổi nghỉ (sáng/chiều T2–T7)");
    stat(hours(m.gaps), "giờ trống giữa ca");
    stat(hours(m.morning + m.afternoon), "giờ học/tuần (tối đa)");
    stat(credits, "tín chỉ");

    renderGrid(sessions);

    const un = $("unscheduled");
    un.innerHTML = "";
    const noTime = ordered.filter((o) => !o.sessions.length);
    if (noTime.length) {
      un.append(
        el(
          "div",
          { class: "alert warn", style: "margin-top:12px" },
          "Không có lịch cố định (đồ án, thực tập...): ",
          noTime.map((o) => o.courseId + " (" + o.regId + ")").join(", ")
        )
      );
    }

    const body = $("detailBody");
    body.innerHTML = "";
    for (const o of ordered) {
      const course = state.data.courses.get(o.courseId);
      const alts = (o.alts || []).filter((a) => a.id !== o.id).map((a) => a.regId);
      body.append(
        el(
          "tr",
          null,
          el("td", null, el("span", { class: "sw", style: "background:" + colorOf(o.courseId) }), el("b", null, o.courseId), " ", course.name),
          el("td", { class: "code" }, optionLabel(o)),
          el("td", null, [...new Set(o.classes.map((c) => c.type))].join(", ")),
          el(
            "td",
            null,
            o.sessions.length
              ? o.sessions.map((s) => el("div", null, sessionText(s) + " · " + (s.room || "?") + " · tuần " + C.weekText(s.weekList)))
              : "Không có lịch cố định"
          ),
          el("td", null, optionTags(o), el("div", { class: "hint" }, o.classes[o.classes.length - 1].note)),
          el("td", null, alts.length ? alts.join(", ") : el("span", { class: "hint" }, "Không có")),
          el("td", null, el("button", { class: "btn small", type: "button", onclick: () => openSwap(o.courseId, o.kind) }, "Đổi"))
        )
      );
    }
  }

  function timeRange(sessions) {
    let lo = 6 * 60 + 45;
    let hi = 17 * 60 + 30;
    for (const s of sessions) {
      lo = Math.min(lo, s.start);
      hi = Math.max(hi, s.end);
    }
    return [Math.floor(lo / 60) * 60, Math.ceil(hi / 60) * 60];
  }

  function daysOf(sessions) {
    const days = [2, 3, 4, 5, 6, 7];
    if (sessions.some((s) => s.day === 8)) days.push(8);
    return days;
  }

  /*
   * One block per option, day and time: an LT and a BT held in the same slot on
   * alternating weeks become one block with a line per class.
   */
  function blocksOf(sessions) {
    const map = new Map();
    for (const s of sessions) {
      const key = s.opt.id + "|" + s.day + "|" + s.start + "|" + s.end;
      if (!map.has(key)) map.set(key, { day: s.day, start: s.start, end: s.end, opt: s.opt, parts: [] });
      map.get(key).parts.push(s);
    }
    for (const b of map.values()) {
      b.room = [...new Set(b.parts.map((p) => p.room || "?"))].join(", ");
      b.lines = b.parts.map((p) =>
        b.parts.length > 1
          ? p.cls.type + " " + p.cls.id + " · tuần " + C.weekText(p.weekList)
          : p.cls.type + " · " + p.cls.id + " · tuần " + C.weekText(p.weekList)
      );
    }
    return [...map.values()];
  }

  // Side-by-side lanes for blocks that overlap in time (different weeks).
  function layoutDay(list) {
    list.sort((a, b) => a.start - b.start || b.end - a.end);
    const out = [];
    let cluster = [];
    let clusterEnd = -1;
    const flush = () => {
      const lanes = [];
      for (const s of cluster) {
        let lane = lanes.findIndex((end) => end <= s.start);
        if (lane < 0) {
          lane = lanes.length;
          lanes.push(0);
        }
        lanes[lane] = s.end;
        out.push({ s, lane });
      }
      for (const item of out.slice(out.length - cluster.length)) item.lanes = lanes.length;
      cluster = [];
    };
    for (const s of list) {
      if (cluster.length && s.start >= clusterEnd) flush();
      cluster.push(s);
      clusterEnd = Math.max(clusterEnd, s.end);
    }
    if (cluster.length) flush();
    return out;
  }

  // extra: sessions that only widen the day/time range (drop zones while dragging).
  function renderGrid(sessions, extra) {
    const box = $("timetable");
    box.innerHTML = "";
    const all = extra ? sessions.concat(extra) : sessions;
    const days = daysOf(all);
    const [lo, hi] = timeRange(all);
    const ppm = 1.15;
    const height = Math.round((hi - lo) * ppm);
    box.style.gridTemplateColumns = "56px repeat(" + days.length + ", minmax(0, 1fr))";
    box.append(el("div", { class: "tt-corner" }));
    const used = new Set(sessions.map((s) => s.day));
    for (const d of days) box.append(el("div", { class: "tt-dayhead" + (used.has(d) ? "" : " off") }, DAY_NAMES[d]));

    const times = el("div", { class: "tt-times", style: "height:" + height + "px" });
    for (let t = lo; t <= hi; t += 60) {
      if (t > lo && t < hi) times.append(el("div", { class: "tt-time", style: "top:" + Math.round((t - lo) * ppm) + "px" }, C.hhmm(t)));
    }
    box.append(times);

    state.grid = { lo, ppm, cols: new Map() };
    for (const d of days) {
      const col = el("div", { class: "tt-col", style: "height:" + height + "px" });
      state.grid.cols.set(d, col);
      for (let t = lo + 60; t < hi; t += 60) col.append(el("div", { class: "tt-hour", style: "top:" + Math.round((t - lo) * ppm) + "px" }));
      for (const { s, lane, lanes } of layoutDay(blocksOf(sessions.filter((x) => x.day === d)))) {
        const color = colorOf(s.opt.courseId);
        const course = state.data.courses.get(s.opt.courseId);
        const top = Math.round((s.start - lo) * ppm);
        const h = Math.max(18, Math.round((s.end - s.start) * ppm) - 2);
        const width = 100 / lanes;
        const title =
          s.opt.courseId + " " + course.name + "\n" + C.hhmm(s.start) + "–" + C.hhmm(s.end) + " · " + s.room +
          "\n" + s.lines.join("\n");
        col.append(
          el(
            "div",
            {
              class: "tt-block",
              title: title + "\nBấm để xem lớp khác, bấm giữ rồi kéo để đổi lớp",
              "data-var": s.opt.courseId + "|" + s.opt.kind,
              onpointerdown: (e) => startPress(e, s.opt),
              style:
                "top:" + (top + 1) + "px;height:" + h + "px;left:calc(" + lane * width + "% + 3px);width:calc(" + width +
                "% - 6px);border-left-color:" + color + ";background:color-mix(in srgb, " + color +
                " calc(var(--block-alpha) * 100%), var(--surface))",
            },
            el("div", { class: "t" }, C.hhmm(s.start) + "–" + C.hhmm(s.end) + " · " + s.room),
            el("div", { class: "n" }, s.opt.courseId + " · " + course.name),
            s.lines.map((t) => el("div", { class: "m" }, t))
          )
        );
      }
      box.append(col);
    }
  }

  /* ---------- drag a block to another class of the same course ---------- */
  const HOLD_MS = 220;
  const MOVE_PX = 6;

  // Short press opens the swap dialog; hold or move starts a drag.
  function startPress(e, opt) {
    if (e.button !== 0) return;
    e.preventDefault();
    const source = e.currentTarget;
    let x = e.clientX;
    let y = e.clientY;
    const x0 = x;
    const y0 = y;
    let dragging = false;
    const begin = () => {
      if (dragging) return;
      dragging = beginDrag(opt, source, x, y);
    };
    const timer = setTimeout(begin, HOLD_MS);
    const move = (ev) => {
      x = ev.clientX;
      y = ev.clientY;
      if (!dragging && Math.hypot(x - x0, y - y0) > MOVE_PX) begin();
      if (dragging) dragMove(x, y);
    };
    const up = () => {
      cleanup();
      if (dragging) dragEnd();
      else openSwap(opt.courseId, opt.kind);
    };
    const key = (ev) => {
      if (ev.key !== "Escape") return;
      cleanup();
      if (dragging) dragCancel();
    };
    function cleanup() {
      clearTimeout(timer);
      document.removeEventListener("pointermove", move);
      document.removeEventListener("pointerup", up);
      document.removeEventListener("pointercancel", up);
      document.removeEventListener("keydown", key);
    }
    document.addEventListener("pointermove", move);
    document.addEventListener("pointerup", up);
    document.addEventListener("pointercancel", up);
    document.addEventListener("keydown", key);
  }

  function shownSessions(options) {
    const out = [];
    for (const o of options) for (const s of o.sessions) out.push({ ...s, opt: o });
    return out;
  }

  function beginDrag(opt, source, x, y) {
    const v = buildVars().vars.find((w) => w.courseId === opt.courseId && w.kind === opt.kind);
    const current = state.shown.find((o) => o.courseId === opt.courseId && o.kind === opt.kind);
    if (!v || !current) return false;
    const others = state.shown.filter((o) => o !== current);
    const isCurrent = (o) => o.id === current.id || (o.alts || []).some((a) => a.id === current.id);
    const cands = v.options
      .filter((o) => !isCurrent(o) && o.sessions.length)
      .map((o) => ({
        o,
        clash: others.filter((w) => C.optionsClash(o, w)).map((w) => w.courseId + (w.kind === "lab" ? " (TN)" : "")),
      }));
    if (!cands.length) {
      toast("Môn này không còn lớp nào khác để đổi.");
      return false;
    }

    const ghost = source.cloneNode(true);
    const rect = source.getBoundingClientRect();
    ghost.className = "tt-block drag-ghost";
    ghost.removeAttribute("title");
    ghost.style.cssText += ";top:0;left:0;width:" + rect.width + "px;height:" + Math.min(rect.height, 120) + "px";

    const extra = [];
    for (const c of cands) for (const s of c.o.sessions) extra.push({ ...s, opt: c.o });
    renderGrid(shownSessions(state.shown), extra);
    const box = $("timetable");
    box.classList.add("dragging");
    for (const b of box.querySelectorAll(".tt-block")) {
      if (b.dataset.var === opt.courseId + "|" + opt.kind) b.classList.add("src");
    }

    // Drop zones: one per candidate, day and time, laid out in lanes like blocks.
    const { lo, ppm, cols } = state.grid;
    const byDay = new Map();
    cands.forEach((c, ci) => {
      const seen = new Set();
      for (const s of c.o.sessions) {
        const k = s.day + "|" + s.start + "|" + s.end;
        if (seen.has(k)) continue;
        seen.add(k);
        if (!byDay.has(s.day)) byDay.set(s.day, []);
        byDay.get(s.day).push({ start: s.start, end: s.end, room: s.room, ci });
      }
    });
    for (const [day, list] of byDay) {
      const col = cols.get(day);
      if (!col) continue;
      for (const { s: z, lane, lanes } of layoutDay(list)) {
        const c = cands[z.ci];
        const width = 100 / lanes;
        col.append(
          el(
            "div",
            {
              class: "tt-zone " + (c.clash.length ? "bad" : "ok"),
              "data-ci": z.ci,
              style:
                "top:" + (Math.round((z.start - lo) * ppm) + 1) + "px;height:" +
                Math.max(18, Math.round((z.end - z.start) * ppm) - 2) + "px;left:calc(" + lane * width +
                "% + 2px);width:calc(" + width + "% - 4px)",
            },
            el("div", { class: "z-code" }, c.o.regId),
            lanes <= 3 && el("div", null, C.hhmm(z.start) + "–" + C.hhmm(z.end) + " · " + (z.room || "?")),
            lanes <= 3 && c.clash.length > 0 && el("div", { class: "z-why" }, "Trùng " + c.clash.join(", "))
          )
        );
      }
    }
    const okCount = cands.filter((c) => !c.clash.length).length;
    $("dragHint").textContent =
      "Đang kéo " + opt.courseId + (opt.kind === "lab" ? " (TN)" : "") + ": " + okCount + " lớp xanh đổi được, " +
      (cands.length - okCount) + " lớp gạch chéo bị trùng. Thả vào ô xanh để đổi, Esc để huỷ.";
    $("dragHint").classList.add("active");
    document.body.classList.add("no-select");
    document.body.append(ghost);
    state.drag = { opt, cands, others, ghost, hover: -1, dx: rect.width / 2, dy: 12 };
    dragMove(x, y);
    return true;
  }

  function dragMove(x, y) {
    const d = state.drag;
    if (!d) return;
    d.ghost.style.transform = "translate(" + (x - d.dx) + "px," + (y - d.dy) + "px)";
    const hit = document.elementFromPoint(x, y);
    const zone = hit && hit.closest(".tt-zone");
    const ci = zone ? +zone.dataset.ci : -1;
    if (ci === d.hover) return;
    d.hover = ci;
    for (const z of $("timetable").querySelectorAll(".tt-zone")) z.classList.toggle("hover", +z.dataset.ci === ci);
    if (ci >= 0) {
      const c = d.cands[ci];
      $("dragHint").textContent = c.clash.length
        ? "Lớp " + c.o.regId + " trùng với " + c.clash.join(", ") + ", không đổi được."
        : "Thả để đổi sang lớp " + c.o.regId + " (" + c.o.sessions.map(sessionText).join("; ") + ").";
    }
  }

  function dragFinish() {
    const d = state.drag;
    state.drag = null;
    if (d) d.ghost.remove();
    document.body.classList.remove("no-select");
    $("timetable").classList.remove("dragging");
    $("dragHint").classList.remove("active");
    $("dragHint").textContent = DRAG_HINT;
    return d;
  }

  function dragEnd() {
    const d = dragFinish();
    const c = d && d.hover >= 0 ? d.cands[d.hover] : null;
    if (c && !c.clash.length) {
      state.manual = true;
      renderPlan([...d.others, c.o]);
      toast("Đã đổi " + d.opt.courseId + " sang lớp " + c.o.regId + ".");
    } else {
      renderPlan(state.shown);
      if (c) toast("Lớp " + c.o.regId + " bị trùng lịch, giữ nguyên lớp cũ.");
    }
  }

  function dragCancel() {
    dragFinish();
    renderPlan(state.shown);
  }

  /* ---------- manual swap ---------- */
  function openSwap(courseId, kind) {
    if (!state.shown) return;
    const v = buildVars().vars.find((x) => x.courseId === courseId && x.kind === kind);
    const current = state.shown.find((o) => o.courseId === courseId && o.kind === kind);
    if (!v || !current) return;
    const others = state.shown.filter((o) => o !== current);
    const course = state.data.courses.get(courseId);
    const isCurrent = (o) => o.id === current.id || (o.alts || []).some((a) => a.id === current.id);
    const rows = v.options.map((o) => ({
      o,
      clash: others.filter((x) => C.optionsClash(o, x)).map((x) => x.courseId + (x.kind === "lab" ? " (TN)" : "")),
    }));
    rows.sort((a, b) => isCurrent(b.o) - isCurrent(a.o) || a.clash.length - b.clash.length);

    $("dlgTitle").textContent = "Đổi lớp: " + courseId + " · " + course.name + (kind === "lab" ? " (TN/TH)" : "");
    $("dlgSub").textContent =
      rows.filter((r) => !r.clash.length).length +
      " lớp không trùng với các môn còn lại. Chọn \"Dùng\" để thay ngay, \"Dùng & ghim\" để giữ lớp này cho các lần xếp sau.";
    const body = $("dlgBody");
    body.innerHTML = "";
    const grid = el("div", { class: "opt-grid" });
    const use = (o, pin) => {
      if (pin) {
        cfgOf(courseId).pins[kind] = o.id;
        saveSelection();
        renderCourses();
      }
      state.manual = true;
      renderPlan([...others, o]);
      $("classDialog").close();
      toast(pin ? "Đã đổi và ghim lớp " + o.regId + "." : "Đã đổi sang lớp " + o.regId + ".");
    };
    for (const { o, clash } of rows) {
      const cur = isCurrent(o);
      const c = o.classes[o.classes.length - 1];
      const alts = (o.alts || []).filter((a) => a.id !== o.id).map((a) => a.regId);
      grid.append(
        el(
          "div",
          { class: "opt" + (cur ? " current" : clash.length ? " clash" : "") },
          el(
            "div",
            { class: "opt-body" },
            el(
              "div",
              { class: "opt-top" },
              el("span", { class: "code" }, optionLabel(o)),
              cur
                ? el("span", { class: "tag" }, "Đang dùng")
                : el(
                    "span",
                    { class: "actions" },
                    el("button", { class: "btn small", type: "button", disabled: clash.length > 0, onclick: () => use(o, false) }, "Dùng"),
                    el("button", { class: "btn small", type: "button", disabled: clash.length > 0, onclick: () => use(o, true) }, "Dùng & ghim")
                  )
            ),
            el("div", null, c.note),
            o.sessions.length
              ? o.sessions.map((s) =>
                  el("div", { class: "sess" }, sessionText(s) + " · " + (s.room || "?") + " · tuần " + C.weekText(s.weekList))
                )
              : el("div", { class: "hint" }, "Không có lịch cố định"),
            clash.length > 0 && el("div", { class: "clash-note" }, "Trùng với " + clash.join(", ")),
            el("div", null, optionTags(o)),
            alts.length > 0 && el("div", { class: "hint" }, "Cùng lịch: " + alts.join(", "))
          )
        )
      );
    }
    body.append(grid);
    if (!$("classDialog").open) $("classDialog").showModal();
  }

  /* ---------- export ---------- */
  function exportPNG() {
    if (!state.shown) return;
    const sessions = [];
    for (const o of state.shown) for (const s of o.sessions) sessions.push({ ...s, opt: o });
    const days = daysOf(sessions);
    const [lo, hi] = timeRange(sessions);
    const scale = 2;
    const W = 1400;
    const timeW = 64;
    const headH = 44;
    const titleH = 56;
    const ppm = 1.3;
    const H = titleH + headH + Math.round((hi - lo) * ppm) + 20;
    const colW = (W - timeW - 20) / days.length;
    const cv = document.createElement("canvas");
    cv.width = W * scale;
    cv.height = H * scale;
    const g = cv.getContext("2d");
    g.scale(scale, scale);
    const font = (size, weight) => (g.font = (weight || 400) + " " + size + "px " + getComputedStyle(document.body).fontFamily);
    g.fillStyle = "#ffffff";
    g.fillRect(0, 0, W, H);

    font(20, 700);
    g.fillStyle = "#1c2330";
    g.fillText("Thời khoá biểu " + (state.data.term ? "kỳ " + state.data.term : ""), 10, 30);
    font(13, 400);
    g.fillStyle = "#5d6777";
    g.fillText("Mã lớp: " + state.shown.map((o) => o.regId).join(", "), 10, 48);

    const top0 = titleH;
    const bodyTop = top0 + headH;
    g.fillStyle = "#f8f9fb";
    g.fillRect(10, top0, W - 20, headH);
    g.strokeStyle = "#dde2e9";
    g.lineWidth = 1;
    g.strokeRect(10.5, top0 + 0.5, W - 21, H - top0 - 11);
    font(14, 700);
    g.fillStyle = "#1c2330";
    g.textAlign = "center";
    days.forEach((d, i) => g.fillText(DAY_NAMES[d], 10 + timeW + colW * (i + 0.5), top0 + 27));
    g.textAlign = "right";
    font(11, 400);
    for (let t = lo + 60; t < hi; t += 60) {
      const y = bodyTop + (t - lo) * ppm;
      g.fillStyle = "#5d6777";
      g.fillText(C.hhmm(t), 10 + timeW - 8, y + 4);
      g.strokeStyle = "#eceff3";
      g.beginPath();
      g.moveTo(10 + timeW, Math.round(y) + 0.5);
      g.lineTo(W - 10, Math.round(y) + 0.5);
      g.stroke();
    }
    g.strokeStyle = "#dde2e9";
    for (let i = 0; i <= days.length; i++) {
      const x = Math.round(10 + timeW + colW * i) + 0.5;
      g.beginPath();
      g.moveTo(x, top0);
      g.lineTo(x, H - 10);
      g.stroke();
    }
    g.beginPath();
    g.moveTo(10, bodyTop + 0.5);
    g.lineTo(W - 10, bodyTop + 0.5);
    g.stroke();

    g.textAlign = "left";
    days.forEach((d, i) => {
      for (const { s, lane, lanes } of layoutDay(blocksOf(sessions.filter((x) => x.day === d)))) {
        const color = colorOf(s.opt.courseId);
        const course = state.data.courses.get(s.opt.courseId);
        const w = colW / lanes;
        const x = 10 + timeW + colW * i + w * lane + 3;
        const y = bodyTop + (s.start - lo) * ppm + 1;
        const h = (s.end - s.start) * ppm - 2;
        const bw = w - 6;
        g.save();
        g.beginPath();
        g.roundRect(x, y, bw, h, 6);
        g.fillStyle = color + "26";
        g.fill();
        g.clip();
        g.fillStyle = color;
        g.fillRect(x, y, 4, h);
        let ty = y + 16;
        const line = (text, size, weight, colr) => {
          font(size, weight);
          g.fillStyle = colr;
          for (const part of wrap(g, text, bw - 14)) {
            if (ty > y + h - 4) return;
            g.fillText(part, x + 10, ty);
            ty += size + 3;
          }
        };
        line(C.hhmm(s.start) + "–" + C.hhmm(s.end) + " · " + s.room, 12, 700, "#1c2330");
        line(s.opt.courseId + " · " + course.name, 12, 600, "#1c2330");
        for (const t of s.lines) line(t, 11, 400, "#5d6777");
        g.restore();
      }
    });
    const a = el("a", { href: cv.toDataURL("image/png"), download: "tkb-" + (state.data.term || "hust") + ".png" });
    document.body.append(a);
    a.click();
    a.remove();
  }

  function wrap(g, text, width) {
    const words = String(text).split(" ");
    const lines = [];
    let cur = "";
    for (const w of words) {
      const next = cur ? cur + " " + w : w;
      if (g.measureText(next).width > width && cur) {
        lines.push(cur);
        cur = w;
      } else cur = next;
    }
    if (cur) lines.push(cur);
    return lines;
  }

  function exportICS() {
    if (!state.shown) return;
    $("icsWeek").value = state.prefs.icsWeek;
    $("icsDate").value = state.prefs.icsDate;
    $("icsDialog").showModal();
  }
  function doICS() {
    const week = +$("icsWeek").value;
    const date = $("icsDate").value;
    if (!week || !date) {
      toast("Cần nhập cả số tuần và ngày.");
      return;
    }
    state.prefs.icsWeek = week;
    state.prefs.icsDate = date;
    savePrefs();
    const sessions = [];
    for (const o of state.shown) for (const s of o.sessions) sessions.push({ ...s, opt: o });
    const text = C.toICS(sessions, { week, monday: date });
    download("tkb-" + (state.data.term || "hust") + ".ics", new Blob([text], { type: "text/calendar" }));
  }

  /* ---------- saved plans ---------- */
  function savePlan() {
    if (!state.shown) return;
    const name = prompt("Tên phương án:", "Phương án " + (loadJSON(KEY_PLANS, []).length + 1));
    if (!name) return;
    const plans = loadJSON(KEY_PLANS, []);
    plans.unshift({
      name,
      term: state.data.term,
      at: new Date().toISOString(),
      picks: state.shown.map((o) => ({ courseId: o.courseId, kind: o.kind, id: o.id })),
    });
    saveJSON(KEY_PLANS, plans);
    renderSaved();
    toast("Đã lưu phương án.");
  }

  function renderSaved() {
    const plans = loadJSON(KEY_PLANS, []).filter((p) => !state.data || p.term === state.data.term);
    $("savedView").hidden = !plans.length;
    const list = $("savedList");
    list.innerHTML = "";
    for (const p of plans) {
      list.append(
        el(
          "div",
          { class: "saved-item" },
          el(
            "div",
            null,
            el("b", null, p.name),
            el("div", { class: "hint" }, p.picks.map((x) => x.id).join(", ") + " · " + new Date(p.at).toLocaleString("vi"))
          ),
          el(
            "div",
            { class: "actions" },
            el("button", { class: "btn small", type: "button", onclick: () => openPlan(p) }, "Xem"),
            el(
              "button",
              {
                class: "btn small",
                type: "button",
                onclick: () => {
                  saveJSON(KEY_PLANS, loadJSON(KEY_PLANS, []).filter((x) => x.at !== p.at));
                  renderSaved();
                },
              },
              "Xoá"
            )
          )
        )
      );
    }
  }

  function openPlan(p) {
    const options = [];
    for (const pick of p.picks) {
      if (!state.data.courses.has(pick.courseId)) continue;
      if (!state.selected.includes(pick.courseId)) state.selected.push(pick.courseId);
      const g = groupsOf(pick.courseId).find((x) => x.kind === pick.kind);
      const o = g && g.options.find((x) => x.id === pick.id);
      if (o) options.push(o);
    }
    renderCourses();
    showEmpty(false);
    $("resultCount").textContent = p.name;
    $("resultSub").textContent = "Phương án đã lưu";
    $("alerts").innerHTML = "";
    $("prevBtn").parentElement.hidden = true;
    state.manual = false;
    renderPlan(options);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  /* ---------- theme ---------- */
  function applyTheme() {
    const t = state.prefs.theme || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    document.documentElement.dataset.theme = t;
  }

  /* ---------- wiring ---------- */
  function init() {
    Object.assign(state.prefs, loadJSON(KEY_PREFS, {}));
    applyTheme();
    renderOffGrid();

    const halfHours = [];
    for (let t = 6 * 60; t <= 21 * 60; t += 30) halfHours.push(t);
    fillTimeSelect($("fromSel"), halfHours.filter((t) => t <= 14 * 60), state.prefs.from);
    fillTimeSelect($("toSel"), halfHours.filter((t) => t >= 11 * 60), state.prefs.to);
    $("fromSel").onchange = (e) => {
      state.prefs.from = e.target.value;
      savePrefs();
    };
    $("toSel").onchange = (e) => {
      state.prefs.to = e.target.value;
      savePrefs();
    };
    for (const id of ["hideClosed", "hideUnopened", "hideFull"]) {
      $(id).checked = state.prefs[id];
      $(id).onchange = (e) => {
        state.prefs[id] = e.target.checked;
        savePrefs();
      };
    }
    $("sortSel").value = state.prefs.sort;
    $("sortSel").onchange = (e) => {
      state.prefs.sort = e.target.value;
      savePrefs();
      resort();
    };

    $("themeBtn").onclick = () => {
      const cur = document.documentElement.dataset.theme;
      state.prefs.theme = cur === "dark" ? "light" : "dark";
      savePrefs();
      applyTheme();
    };

    $("fileInput").onchange = (e) => e.target.files[0] && openFile(e.target.files[0]);
    const drop = $("dropZone");
    drop.addEventListener("dragover", (e) => {
      e.preventDefault();
      drop.classList.add("over");
    });
    drop.addEventListener("dragleave", () => drop.classList.remove("over"));
    drop.addEventListener("drop", (e) => {
      e.preventDefault();
      drop.classList.remove("over");
      if (e.dataTransfer.files[0]) openFile(e.dataTransfer.files[0]);
    });

    const search = $("courseSearch");
    search.addEventListener("input", renderSuggest);
    // Pasting several codes into the search box adds them all at once.
    search.addEventListener("paste", (e) => {
      const text = (e.clipboardData || window.clipboardData).getData("text");
      if (C.extractCodes(text).length < 2) return;
      e.preventDefault();
      addFromText(text, false);
      search.value = "";
      $("suggest").hidden = true;
    });
    $("bulkBtn").onclick = () => {
      $("bulkText").value = "";
      $("bulkPreview").textContent = "";
      $("bulkDialog").showModal();
      $("bulkText").focus();
    };
    $("bulkText").addEventListener("input", previewBulk);
    $("bulkGo").onclick = () => addFromText($("bulkText").value, $("bulkReplace").checked);
    search.addEventListener("focus", renderSuggest);
    search.addEventListener("blur", () => setTimeout(() => ($("suggest").hidden = true), 120));
    search.addEventListener("keydown", (e) => {
      const items = $("suggest").querySelectorAll(".suggest-item");
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        if (!suggestItems.length) return;
        suggestIndex = (suggestIndex + (e.key === "ArrowDown" ? 1 : -1) + suggestItems.length) % suggestItems.length;
        items.forEach((n, i) => n.classList.toggle("active", i === suggestIndex));
        items[suggestIndex].scrollIntoView({ block: "nearest" });
      } else if (e.key === "Enter") {
        e.preventDefault();
        if (suggestItems[suggestIndex]) addCourse(suggestItems[suggestIndex].id);
      } else if (e.key === "Escape") {
        $("suggest").hidden = true;
      }
    });

    $("solveBtn").onclick = runSolve;
    $("prevBtn").onclick = () => step(-1);
    $("nextBtn").onclick = () => step(1);
    document.addEventListener("keydown", (e) => {
      if (e.target.closest && e.target.closest("input, select, textarea, dialog")) return;
      if (e.key === "ArrowLeft") step(-1);
      if (e.key === "ArrowRight") step(1);
    });
    $("copyBtn").onclick = async () => {
      if (!state.shown) return;
      // One class per line: code, tab, course code and name (pastes as two columns in a sheet).
      const lines = state.shown
        .slice()
        .sort((a, b) => state.selected.indexOf(a.courseId) - state.selected.indexOf(b.courseId) || (a.kind === "lab") - (b.kind === "lab"))
        .map((o) => {
          const course = state.data.courses.get(o.courseId);
          return o.regId + "\t" + o.courseId + " " + course.name + (o.kind === "lab" ? " (TN/TH)" : "");
        });
      await copyText(lines.join("\n"));
      toast("Đã copy " + state.shown.length + " mã lớp.");
    };
    $("saveBtn").onclick = savePlan;
    $("pngBtn").onclick = exportPNG;
    $("icsBtn").onclick = exportICS;
    $("icsGo").onclick = doICS;

    readStoredFile().then((f) => {
      if (f && !state.data) {
        const rows = f.rows || (f.bytes && rowsFrom(f.name, new Uint8Array(f.bytes)));
        if (!rows || !loadRows(f.name, rows)) return;
        $("fileStatus").prepend(el("div", { class: "hint" }, "Mở lại file lần trước. Chọn file khác để thay."));
      } else if (!f && !state.data) {
        $("fileStatus").textContent = "Chưa có file.";
      }
    });
  }

  function step(delta) {
    const r = state.result;
    if (!r || !r.res.count || $("prevBtn").parentElement.hidden) return;
    state.page = (state.page + delta + r.res.count) % r.res.count;
    showPage();
  }

  init();
})();
