/*
 * cry-hust core: parse a HUST timetable sheet, build per-course class options,
 * search every conflict-free combination and score the results.
 * No DOM access here, so the same file runs in the browser and in Node tests.
 */
(function (root) {
  "use strict";

  // Canonical column names of the school's export (row 3 of the sheet).
  const COLS = {
    term: "Kỳ",
    school: "Trường_Viện_Khoa",
    classId: "Mã_lớp",
    linkId: "Mã_lớp_kèm",
    courseId: "Mã_HP",
    name: "Tên_HP",
    nameEn: "Tên_HP_Tiếng_Anh",
    load: "Khối_lượng",
    note: "Ghi_chú",
    session: "Buổi_số",
    day: "Thứ",
    time: "Thời_gian",
    shift: "Kíp",
    weeks: "Tuần",
    room: "Phòng",
    needLab: "Cần_TN",
    enrolled: "SLĐK",
    capacity: "SL_Max",
    status: "Trạng_thái",
    type: "Loại_lớp",
    wave: "Đợt_mở",
    program: "Mã_QL",
    teaching: "TeachingType",
    remark: "Chú ý",
  };
  const REQUIRED = ["classId", "courseId", "day", "time", "type"];
  const LAB_TYPES = new Set(["TN", "TH"]);
  const ALL_WEEKS = [0xffffffff, 0xffffffff];
  const MAX_RESULTS = 200000;
  const MAX_NODES = 30000000;
  const NOON = 12 * 60;
  const EVENING = 18 * 60;

  // Accent-free lower-case form; keeps "?" so lossy text can still be compared.
  function fold(value) {
    return String(value == null ? "" : value)
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[đĐÐ]/g, "d")
      .toLowerCase()
      .trim();
  }

  // Equal after folding, where "?" in the cell stands for one lost character
  // (an ANSI-saved CSV turns every Vietnamese letter outside cp1252 into "?").
  function looseEq(cell, canon) {
    const a = fold(cell);
    const b = fold(canon);
    if (a === b) return true;
    if (a.length !== b.length || !a.includes("?")) return false;
    for (let i = 0; i < a.length; i++) {
      if (a[i] !== "?" && a[i] !== b[i]) return false;
    }
    return true;
  }

  function isNull(value) {
    const s = String(value == null ? "" : value).trim();
    return s === "" || s === "\u00a0" || s.toUpperCase() === "NULL";
  }

  function clean(value) {
    return isNull(value) ? "" : String(value).trim();
  }

  function parseTime(text) {
    const m = /^(\d{1,2})(\d{2})\s*-\s*(\d{1,2})(\d{2})$/.exec(clean(text));
    if (!m) return null;
    const start = +m[1] * 60 + +m[2];
    const end = +m[3] * 60 + +m[4];
    return end > start ? { start, end } : null;
  }

  // "22,25-31,33-40" -> [22, 25, ..., 40]
  function parseWeekList(text) {
    const out = new Set();
    for (const part of clean(text).split(",")) {
      const m = /^\s*(\d+)\s*(?:-\s*(\d+))?\s*$/.exec(part);
      if (!m) continue;
      const a = +m[1];
      const b = m[2] ? +m[2] : a;
      for (let w = Math.min(a, b); w <= Math.max(a, b) && w < 64; w++) out.add(w);
    }
    return [...out].sort((x, y) => x - y);
  }

  function weekMask(list) {
    if (!list.length) return ALL_WEEKS;
    const mask = [0, 0];
    for (const w of list) mask[w >> 5] |= 1 << (w & 31);
    return mask;
  }

  function weeksMeet(a, b) {
    return (a[0] & b[0]) !== 0 || (a[1] & b[1]) !== 0;
  }

  function normType(text) {
    return clean(text).toUpperCase().replace(/[?ÐĐ]/g, "Đ").replace(/\s+/g, "");
  }

  function statusKind(text) {
    const f = fold(text);
    if (/^hu.? l.?p/.test(f)) return "cancelled";
    if (/^k.?t th/.test(f)) return "closed";
    if (/^.?ang x/.test(f)) return "pending";
    return "open";
  }

  function toInt(value) {
    const n = parseInt(clean(value), 10);
    return Number.isFinite(n) ? n : null;
  }

  // RFC 4180 CSV -> array of rows; about 10x faster than going through SheetJS.
  function parseCSV(text) {
    const rows = [];
    let row = [];
    let cell = "";
    let i = 0;
    const n = text.length;
    if (text.charCodeAt(0) === 0xfeff) i = 1;
    while (i < n) {
      const ch = text[i];
      if (ch === '"') {
        let j = i + 1;
        let buf = "";
        for (;;) {
          const q = text.indexOf('"', j);
          if (q < 0) {
            buf += text.slice(j);
            j = n;
            break;
          }
          buf += text.slice(j, q);
          if (text[q + 1] === '"') {
            buf += '"';
            j = q + 2;
          } else {
            j = q + 1;
            break;
          }
        }
        cell += buf;
        i = j;
      } else if (ch === ",") {
        row.push(cell);
        cell = "";
        i++;
      } else if (ch === "\n" || ch === "\r") {
        row.push(cell);
        rows.push(row);
        row = [];
        cell = "";
        i += ch === "\r" && text[i + 1] === "\n" ? 2 : 1;
      } else {
        let j = i;
        while (j < n) {
          const c = text[j];
          if (c === "," || c === "\n" || c === "\r" || c === '"') break;
          j++;
        }
        cell += text.slice(i, j);
        i = j;
      }
    }
    if (cell !== "" || row.length) {
      row.push(cell);
      rows.push(row);
    }
    return rows;
  }

  // Course codes in any pasted text (registration table, list, sentence): IT3180E, SSH1141, PE2101.
  function extractCodes(text) {
    const found = String(text || "").toUpperCase().match(/\b[A-Z]{2,4}\d{4}[A-Z]{0,2}\b/g) || [];
    return [...new Set(found)];
  }

  function findHeader(rows) {
    const keys = Object.keys(COLS);
    for (let r = 0; r < Math.min(rows.length, 40); r++) {
      const row = rows[r] || [];
      const index = {};
      row.forEach((cell, c) => {
        for (const k of keys) {
          if (index[k] === undefined && looseEq(cell, COLS[k])) {
            index[k] = c;
            break;
          }
        }
      });
      if (REQUIRED.every((k) => index[k] !== undefined)) return { row: r, index };
    }
    return null;
  }

  /*
   * rows: array of arrays of cell text (first sheet, header:1).
   * Returns { title, term, courses: Map, classCount, rowCount, lossy, warnings }.
   */
  function parseRows(rows) {
    const header = findHeader(rows);
    if (!header) {
      throw new Error(
        "Không tìm thấy dòng tiêu đề (cần các cột Mã_lớp, Mã_HP, Thứ, Thời_gian, Loại_lớp)."
      );
    }
    const ix = header.index;
    const get = (row, key) => (ix[key] === undefined ? "" : row[ix[key]]);
    const title = clean((rows[0] || []).find((c) => !isNull(c)) || "");
    const classes = new Map();
    let rowCount = 0;
    let qMarks = 0;
    let letters = 0;

    for (let r = header.row + 1; r < rows.length; r++) {
      const row = rows[r];
      if (!row) continue;
      const id = clean(get(row, "classId"));
      const courseId = clean(get(row, "courseId"));
      if (!id || !courseId) continue;
      rowCount++;
      const name = clean(get(row, "name"));
      qMarks += (name.match(/\?/g) || []).length;
      letters += name.length;

      let cls = classes.get(id);
      if (!cls) {
        const linkId = clean(get(row, "linkId"));
        cls = {
          id,
          linkId: linkId && linkId !== id ? linkId : "",
          courseId,
          name,
          nameEn: clean(get(row, "nameEn")),
          load: clean(get(row, "load")),
          note: clean(get(row, "note")),
          type: normType(get(row, "type")),
          status: statusKind(get(row, "status")),
          statusText: clean(get(row, "status")),
          program: clean(get(row, "program")),
          wave: clean(get(row, "wave")),
          teaching: clean(get(row, "teaching")),
          remark: clean(get(row, "remark")),
          needLab: normType(get(row, "needLab")) === "TN",
          enrolled: toInt(get(row, "enrolled")),
          capacity: toInt(get(row, "capacity")),
          term: clean(get(row, "term")),
          sessions: [],
        };
        classes.set(id, cls);
      }
      const day = toInt(get(row, "day"));
      const time = parseTime(get(row, "time"));
      if (day && time) {
        const list = parseWeekList(get(row, "weeks"));
        const key = day + "|" + time.start + "|" + time.end + "|" + list.join(",");
        if (!cls.sessions.some((s) => s.key === key)) {
          cls.sessions.push({
            key,
            day,
            start: time.start,
            end: time.end,
            weeks: weekMask(list),
            weekList: list,
            room: clean(get(row, "room")),
            shift: clean(get(row, "shift")),
          });
        }
      }
    }

    const courses = new Map();
    for (const cls of classes.values()) {
      cls.full = cls.capacity != null && cls.enrolled != null && cls.enrolled >= cls.capacity;
      cls.unopened = /m.? ..?ng k/.test(fold(cls.remark)) && /(ch.?a|kh.?ng)/.test(fold(cls.remark));
      let course = courses.get(cls.courseId);
      if (!course) {
        course = {
          id: cls.courseId,
          name: cls.name,
          nameEn: cls.nameEn,
          load: cls.load,
          credits: toInt((cls.load.match(/^\d+/) || [""])[0]),
          classes: [],
        };
        courses.set(cls.courseId, course);
      }
      course.classes.push(cls);
    }
    for (const course of courses.values()) {
      course.classes.sort((a, b) => a.id.localeCompare(b.id, "en", { numeric: true }));
      course.search = fold(course.id + " " + course.name + " " + course.nameEn);
    }

    const term = clean(([...classes.values()][0] || {}).term || "");
    return {
      title,
      term,
      courses,
      classCount: classes.size,
      rowCount,
      lossy: letters > 0 && qMarks / letters > 0.02,
    };
  }

  /*
   * Groups of mutually exclusive options for one course.
   * main: LT+BT, LT with its BT (registered with the BT code), lone LT/BT, DA (projects), TT...
   * lab:  TN/TH classes when the course also has main classes.
   */
  function buildGroups(course) {
    const live = course.classes.filter((c) => c.status !== "cancelled");
    const labs = live.filter((c) => LAB_TYPES.has(c.type));
    let mains = live.filter((c) => !LAB_TYPES.has(c.type));
    const hasLabGroup = mains.length > 0 && labs.length > 0;
    if (!mains.length) mains = labs;

    const byId = new Map(mains.map((c) => [c.id, c]));
    const children = new Map();
    for (const c of mains) {
      if (c.linkId && byId.has(c.linkId)) {
        if (!children.has(c.linkId)) children.set(c.linkId, []);
        children.get(c.linkId).push(c);
      }
    }
    const mainOptions = [];
    for (const c of mains) {
      if (c.linkId && byId.has(c.linkId)) continue; // added with its parent
      const kids = children.get(c.id);
      if (kids && kids.length) {
        for (const k of kids) mainOptions.push(makeOption(course, "main", [c, k], k.id));
      } else {
        mainOptions.push(makeOption(course, "main", [c], c.id));
      }
    }
    const groups = [{ courseId: course.id, kind: "main", options: mainOptions }];
    if (hasLabGroup) {
      groups.push({
        courseId: course.id,
        kind: "lab",
        options: labs.map((c) => makeOption(course, "lab", [c], c.id)),
      });
    }
    return groups;
  }

  function makeOption(course, kind, classes, regId) {
    const sessions = [];
    for (const c of classes) for (const s of c.sessions) sessions.push({ ...s, cls: c });
    return {
      id: classes.map((c) => c.id).join("+"),
      regId,
      courseId: course.id,
      kind,
      classes,
      sessions,
      closed: classes.some((c) => c.status === "closed"),
      unopened: classes.some((c) => c.unopened),
      full: classes.some((c) => c.full),
      programs: [...new Set(classes.map((c) => c.program).filter(Boolean))],
    };
  }

  function half(start) {
    if (start < NOON) return "S";
    if (start < EVENING) return "C";
    return "T";
  }

  /*
   * Why an option is left out, or "" when it stays.
   * prefs: { off:Set("2S"), from, to, hideClosed, hideUnopened, hideFull, programs:Set|null,
   *          excluded:Set(optionId) }
   */
  function rejectReason(opt, prefs) {
    const pin = prefs.pins && prefs.pins[opt.kind];
    if (pin && pin !== opt.id) return "không phải lớp đã ghim";
    if (pin) return ""; // a pinned class is kept whatever the filters say
    if (prefs.excluded && prefs.excluded.has(opt.id)) return "bỏ chọn";
    if (prefs.hideClosed && opt.closed) return "đã kết thúc đăng ký";
    if (prefs.hideUnopened && opt.unopened) return "chưa/không mở đăng ký";
    if (prefs.hideFull && opt.full) return "đã đầy";
    if (prefs.programs && opt.programs.length && !opt.programs.some((p) => prefs.programs.has(p))) {
      return "khác chương trình";
    }
    for (const s of opt.sessions) {
      if (prefs.off && prefs.off.has(s.day + half(s.start))) return "rơi vào buổi muốn nghỉ";
      if (prefs.from != null && s.start < prefs.from) return "bắt đầu quá sớm";
      if (prefs.to != null && s.end > prefs.to) return "kết thúc quá muộn";
    }
    return "";
  }

  function optionsClash(a, b) {
    for (const s of a.sessions) {
      for (const t of b.sessions) {
        if (s.day === t.day && s.start < t.end && t.start < s.end && weeksMeet(s.weeks, t.weeks)) {
          return true;
        }
      }
    }
    return false;
  }

  /*
   * vars: [{ courseId, kind, options:[...] }] already filtered.
   * Returns { solutions: Int32Array rows of option indexes per var, count, capped, space }.
   */
  function solve(vars) {
    const n = vars.length;
    const order = vars.map((v, i) => i).sort((a, b) => vars[a].options.length - vars[b].options.length);
    const flat = [];
    const base = [];
    for (let i = 0; i < n; i++) {
      base.push(flat.length);
      for (const o of vars[i].options) flat.push(o);
    }
    const m = flat.length;
    const clash = new Uint8Array(m * m);
    for (let a = 0; a < m; a++) {
      for (let b = a + 1; b < m; b++) {
        if (optionsClash(flat[a], flat[b])) clash[a * m + b] = clash[b * m + a] = 1;
      }
    }

    let space = 1;
    for (const v of vars) space *= v.options.length;
    const picked = new Int32Array(n);
    const pickedFlat = new Int32Array(n);
    let store = new Int32Array(Math.max(n, 1) * 1024);
    let count = 0;
    let nodes = 0;
    let capped = false;

    function rec(depth) {
      if (capped) return;
      if (depth === n) {
        if (count >= MAX_RESULTS) {
          capped = true;
          return;
        }
        if ((count + 1) * n > store.length) {
          const grown = new Int32Array(store.length * 2);
          grown.set(store);
          store = grown;
        }
        store.set(picked, count * n);
        count++;
        return;
      }
      const vi = order[depth];
      const opts = vars[vi].options;
      for (let k = 0; k < opts.length; k++) {
        if (++nodes > MAX_NODES) {
          capped = true;
          return;
        }
        const f = base[vi] + k;
        let ok = true;
        for (let d = 0; d < depth; d++) {
          if (clash[f * m + pickedFlat[d]]) {
            ok = false;
            break;
          }
        }
        if (!ok) continue;
        picked[vi] = k;
        pickedFlat[depth] = f;
        rec(depth + 1);
        if (capped) return;
      }
    }
    if (n > 0) rec(0);
    return { solutions: store.subarray(0, count * n), count, capped, space, n };
  }

  /*
   * Options with the same day/time/weeks are interchangeable for the search:
   * keep the first and list the rest in `alts` (backup class codes).
   */
  function mergeSameSchedule(options) {
    const bySig = new Map();
    for (const o of options) {
      const sig = o.sessions
        .map((s) => [s.day, s.start, s.end, s.weeks[0], s.weeks[1]].join(":"))
        .sort()
        .join("|");
      const head = bySig.get(sig);
      if (head) head.alts.push(o);
      else bySig.set(sig, { ...o, alts: [o] });
    }
    return [...bySig.values()];
  }

  // Pairs of non-empty vars where every option of one clashes with every option of the other.
  function explainNoResult(vars) {
    const pairs = [];
    for (let i = 0; i < vars.length; i++) {
      for (let j = i + 1; j < vars.length; j++) {
        if (!vars[i].options.length || !vars[j].options.length) continue;
        const all = vars[i].options.every((a) => vars[j].options.every((b) => optionsClash(a, b)));
        if (all) pairs.push([vars[i], vars[j]]);
      }
    }
    return pairs;
  }

  function metrics(sessions) {
    const perDay = new Map();
    let morning = 0;
    let afternoon = 0;
    const halves = new Set();
    for (const s of sessions) {
      if (!perDay.has(s.day)) perDay.set(s.day, []);
      perDay.get(s.day).push([s.start, s.end]);
      halves.add(s.day + half(s.start));
      const len = s.end - s.start;
      if (s.start < NOON) morning += len;
      else afternoon += len;
    }
    let gaps = 0;
    let endSum = 0;
    let startSum = 0;
    for (const spans of perDay.values()) {
      spans.sort((a, b) => a[0] - b[0]);
      let curEnd = spans[0][1];
      for (let i = 1; i < spans.length; i++) {
        if (spans[i][0] > curEnd) gaps += spans[i][0] - curEnd;
        curEnd = Math.max(curEnd, spans[i][1]);
      }
      endSum += curEnd;
      startSum += spans[0][0];
    }
    return { days: perDay.size, halves: halves.size, gaps, morning, afternoon, endSum, startSum };
  }

  /*
   * Metrics for every solution, with typed arrays only: each option's sessions are
   * flattened once to (day, start, end) triples, then each solution just merges them.
   */
  function allMetrics(vars, result) {
    const n = vars.length;
    const count = result.count;
    const sol = result.solutions;
    const trip = vars.map((v) =>
      v.options.map((o) => {
        const t = new Int32Array(o.sessions.length * 3);
        o.sessions.forEach((s, k) => {
          t[k * 3] = s.day;
          t[k * 3 + 1] = s.start;
          t[k * 3 + 2] = s.end;
        });
        return t;
      })
    );
    const out = {
      days: new Uint8Array(count),
      halves: new Uint8Array(count),
      gaps: new Float64Array(count),
      morning: new Float64Array(count),
      afternoon: new Float64Array(count),
      endAvg: new Float64Array(count),
      startAvg: new Float64Array(count),
    };
    const starts = Array.from({ length: 9 }, () => []);
    const ends = Array.from({ length: 9 }, () => []);
    for (let r = 0; r < count; r++) {
      for (let d = 0; d < 9; d++) {
        starts[d].length = 0;
        ends[d].length = 0;
      }
      let morning = 0;
      let afternoon = 0;
      let halfMask = 0;
      for (let i = 0; i < n; i++) {
        const t = trip[i][sol[r * n + i]];
        for (let k = 0; k < t.length; k += 3) {
          const d = t[k] > 8 || t[k] < 0 ? 0 : t[k];
          const s = t[k + 1];
          const e = t[k + 2];
          // insertion into the day's list, kept sorted by start
          const ss = starts[d];
          const ee = ends[d];
          let p = ss.length;
          ss.push(s);
          ee.push(e);
          while (p > 0 && ss[p - 1] > s) {
            ss[p] = ss[p - 1];
            ee[p] = ee[p - 1];
            p--;
          }
          ss[p] = s;
          ee[p] = e;
          if (s < NOON) morning += e - s;
          else afternoon += e - s;
          halfMask |= 1 << (d * 3 + (s < NOON ? 0 : s < EVENING ? 1 : 2));
        }
      }
      let days = 0;
      let gaps = 0;
      let endSum = 0;
      let startSum = 0;
      for (let d = 0; d < 9; d++) {
        const ss = starts[d];
        if (!ss.length) continue;
        const ee = ends[d];
        days++;
        let curEnd = ee[0];
        for (let k = 1; k < ss.length; k++) {
          if (ss[k] > curEnd) gaps += ss[k] - curEnd;
          if (ee[k] > curEnd) curEnd = ee[k];
        }
        endSum += curEnd;
        startSum += ss[0];
      }
      let halves = 0;
      for (let m = halfMask; m; m &= m - 1) halves++;
      out.days[r] = days;
      out.halves[r] = halves;
      out.gaps[r] = gaps;
      out.morning[r] = morning;
      out.afternoon[r] = afternoon;
      out.endAvg[r] = days ? endSum / days : 0;
      out.startAvg[r] = days ? startSum / days : 0;
    }
    return out;
  }

  // Primary and tie-break keys per sort; a leading "-" means larger is better.
  const SORT_KEYS = {
    days: ["days", "halves", "gaps"],
    halves: ["halves", "days", "gaps"],
    gaps: ["gaps", "days", "halves"],
    early: ["endAvg", "days", "gaps"],
    late: ["-startAvg", "days", "gaps"],
    morning: ["morning", "days", "gaps"],
    afternoon: ["afternoon", "days", "gaps"],
  };

  function rank(vars, result, sortKey) {
    const idx = new Uint32Array(result.count);
    for (let i = 0; i < idx.length; i++) idx[i] = i;
    const keys = SORT_KEYS[sortKey];
    if (!keys || !result.count) return idx;
    const m = allMetrics(vars, result);
    const [a, b, c] = keys.map((k) => (k[0] === "-" ? { v: m[k.slice(1)], s: -1 } : { v: m[k], s: 1 }));
    return idx.sort((x, y) => a.s * (a.v[x] - a.v[y]) || b.s * (b.v[x] - b.v[y]) || c.s * (c.v[x] - c.v[y]) || x - y);
  }

  function pad(n) {
    return String(n).padStart(2, "0");
  }

  function hhmm(min) {
    return pad(Math.floor(min / 60)) + ":" + pad(min % 60);
  }

  // Compact week text: [22,25,26,27] -> "22, 25-27"
  function weekText(list) {
    if (!list || !list.length) return "";
    const parts = [];
    let a = list[0];
    let b = a;
    for (let i = 1; i <= list.length; i++) {
      if (list[i] === b + 1) {
        b = list[i];
        continue;
      }
      parts.push(a === b ? String(a) : a + "-" + b);
      a = b = list[i];
    }
    return parts.join(", ");
  }

  /*
   * iCalendar text. anchor: { week, monday: "YYYY-MM-DD" } = date of Monday in that week.
   * One VEVENT per occurrence, since HUST weeks are irregular.
   */
  function toICS(sessions, anchor) {
    const [y, mo, d] = anchor.monday.split("-").map(Number);
    const mondayUTC = Date.UTC(y, mo - 1, d);
    const lines = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//cry-hust//timetable//VI",
      "CALSCALE:GREGORIAN",
    ];
    const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+Z$/, "Z");
    const esc = (t) => String(t).replace(/[\\;,]/g, (c) => "\\" + c).replace(/\n/g, "\\n");
    let uid = 0;
    for (const s of sessions) {
      const weeks = s.weekList && s.weekList.length ? s.weekList : [];
      const dayOffset = s.day >= 2 && s.day <= 7 ? s.day - 2 : 6;
      for (const w of weeks) {
        const date = new Date(mondayUTC + ((w - anchor.week) * 7 + dayOffset) * 86400000);
        const ymd = date.getUTCFullYear() + pad(date.getUTCMonth() + 1) + pad(date.getUTCDate());
        const t = (min) => pad(Math.floor(min / 60)) + pad(min % 60) + "00";
        lines.push(
          "BEGIN:VEVENT",
          "UID:cry-hust-" + stamp + "-" + uid++,
          "DTSTAMP:" + stamp,
          "DTSTART;TZID=Asia/Ho_Chi_Minh:" + ymd + "T" + t(s.start),
          "DTEND;TZID=Asia/Ho_Chi_Minh:" + ymd + "T" + t(s.end),
          "SUMMARY:" + esc(s.opt.courseId + " " + s.cls.name + " (" + s.cls.type + ")"),
          "LOCATION:" + esc(s.room),
          "DESCRIPTION:" + esc("Mã lớp " + s.cls.id + ", tuần " + w),
          "END:VEVENT"
        );
      }
    }
    lines.push("END:VCALENDAR");
    return lines.join("\r\n") + "\r\n";
  }

  const api = {
    MAX_RESULTS,
    fold,
    parseCSV,
    extractCodes,
    parseRows,
    buildGroups,
    rejectReason,
    optionsClash,
    mergeSameSchedule,
    solve,
    explainNoResult,
    metrics,
    rank,
    hhmm,
    weekText,
    toICS,
  };
  root.TKBCore = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
