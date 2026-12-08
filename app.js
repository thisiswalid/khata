/* Khata — a ledger for what you spend
   Plain script (no ES modules) so index.html also opens from file:// */

(function () {
  "use strict";

  /* ------------------------------------------------------------------ */
  /* Constants                                                           */
  /* ------------------------------------------------------------------ */

  var STORAGE_KEY = "khata.expenses.v1";
  var BACKUP_KEY = "khata.expenses.corrupt";
  var CATEGORY_KEY = "khata.categories.v1";

  /* Categories are user data now, so this is only the seed list. "Other" is
     the repair target: it can never be deleted, and any expense pointing at a
     category that no longer exists is reassigned to it rather than dropped. */
  var DEFAULT_CATEGORIES = ["Food", "Home", "Transport", "Bills", "Health", "Shopping", "Fun", "Other"];
  var FALLBACK_CATEGORY = "Other";
  var MAX_CATEGORY_NAME = 24;
  var MAX_CATEGORIES = 24;

  var categories = DEFAULT_CATEGORIES.slice();

  var MONTHS_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  var MONTHS_LONG = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
  ];
  var DAYS_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  var MAX_CENTS = 9999999999;

  /* ------------------------------------------------------------------ */
  /* Small helpers                                                       */
  /* ------------------------------------------------------------------ */

  function $(sel) {
    return document.querySelector(sel);
  }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  function pad2(n) {
    return (n < 10 ? "0" : "") + n;
  }

  function uid() {
    if (window.crypto && typeof window.crypto.randomUUID === "function") {
      return window.crypto.randomUUID();
    }
    return "e" + Date.now().toString(36) + Math.random().toString(36).slice(2, 9);
  }

  /* Focusing an input normally scrolls it into view. After saving, that yanks
     the page back to the form from wherever the reader had scrolled to, which
     reads as the whole layout jumping. Pin the scroll position across it. */
  function focusWithoutScroll(node) {
    var x = window.pageXOffset;
    var y = window.pageYOffset;
    node.focus({ preventScroll: true });
    window.scrollTo(x, y);
  }

  /* ---- categories ---- */

  /* Trims, collapses runs of inner whitespace and caps the length. Returns null
     when nothing usable is left, so callers get one obvious failure value. */
  function normalizeCategoryName(raw) {
    if (typeof raw !== "string") return null;

    var name = raw
      .replace(/[\u0000-\u001f\u007f]/g, "")
      .replace(/\s+/g, " ")
      .trim();

    if (name === "") return null;
    return name.slice(0, MAX_CATEGORY_NAME);
  }

  /* Case-insensitive so "food" cannot slip in beside "Food". */
  function findCategoryIndex(name) {
    var target = String(name).toLowerCase();
    for (var i = 0; i < categories.length; i++) {
      if (categories[i].toLowerCase() === target) return i;
    }
    return -1;
  }

  function ensureFallbackCategory(list) {
    var hasFallback = false;
    for (var i = 0; i < list.length; i++) {
      if (list[i].toLowerCase() === FALLBACK_CATEGORY.toLowerCase()) hasFallback = true;
    }
    if (!hasFallback) list.push(FALLBACK_CATEGORY);
    return list;
  }

  function normalizeCategoryList(raw) {
    if (!Array.isArray(raw)) return DEFAULT_CATEGORIES.slice();

    var seen = Object.create(null);
    var out = [];

    for (var i = 0; i < raw.length && out.length < MAX_CATEGORIES; i++) {
      var name = normalizeCategoryName(raw[i]);
      if (!name) continue;

      var key = name.toLowerCase();
      if (seen[key]) continue;

      seen[key] = true;
      out.push(name);
    }

    if (out.length === 0) return DEFAULT_CATEGORIES.slice();
    return ensureFallbackCategory(out);
  }

  /* Dates stay as YYYY-MM-DD strings so no timezone shift can move a day. */

  function todayISO() {
    var d = new Date();
    return d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate());
  }

  function isISODate(value) {
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    var parts = value.split("-");
    var y = +parts[0];
    var m = +parts[1];
    var d = +parts[2];
    if (m < 1 || m > 12 || d < 1 || d > 31) return false;
    var probe = new Date(y, m - 1, d);
    return probe.getFullYear() === y && probe.getMonth() === m - 1 && probe.getDate() === d;
  }

  function parseISO(value) {
    var parts = value.split("-");
    return new Date(+parts[0], +parts[1] - 1, +parts[2]);
  }

  function toISO(dateObj) {
    return dateObj.getFullYear() + "-" + pad2(dateObj.getMonth() + 1) + "-" + pad2(dateObj.getDate());
  }

  function addDays(dateObj, n) {
    var copy = new Date(dateObj.getFullYear(), dateObj.getMonth(), dateObj.getDate());
    copy.setDate(copy.getDate() + n);
    return copy;
  }

  function monthKeyOf(iso) {
    return iso.slice(0, 7);
  }

  function monthBounds(key) {
    var parts = key.split("-");
    var y = +parts[0];
    var m = +parts[1] - 1;
    return {
      from: y + "-" + pad2(m + 1) + "-01",
      to: toISO(new Date(y, m + 1, 0)),
    };
  }

  function currentMonthKey() {
    return todayISO().slice(0, 7);
  }

  function shiftMonthKey(key, delta) {
    var parts = key.split("-");
    var d = new Date(+parts[0], +parts[1] - 1 + delta, 1);
    return d.getFullYear() + "-" + pad2(d.getMonth() + 1);
  }

  function monthName(key) {
    var parts = key.split("-");
    return MONTHS_LONG[+parts[1] - 1] + " " + parts[0];
  }

  /* Money is integer minor units end to end. */

  function formatMoney(cents) {
    return (Math.abs(cents) / 100).toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  }

  /* Drops ".00" so list rows and bars stay calm; keeps real paisa. */
  function formatCompact(cents) {
    var value = Math.abs(cents) / 100;
    return value.toLocaleString("en-US", {
      minimumFractionDigits: cents % 100 === 0 ? 0 : 2,
      maximumFractionDigits: 2,
    });
  }

  /* Same, but without thousands separators — for editable fields, where a
     comma would be one more thing to delete before typing. */
  function formatAmountInput(cents) {
    var whole = Math.floor(cents / 100);
    var rest = cents % 100;
    return rest === 0 ? String(whole) : whole + "." + pad2(rest);
  }

  /* Parsed with string arithmetic, not parseFloat * 100: in IEEE 754
     1.005 * 100 is 100.49999..., which would silently lose a paisa. */
  function parseAmount(raw) {
    if (typeof raw !== "string") return null;

    var cleaned = raw.replace(/[,\s৳]/g, "");
    if (cleaned === "" || !/^\d*\.?\d*$/.test(cleaned)) return null;
    if (cleaned === ".") return null;

    var pieces = cleaned.split(".");
    if (pieces.length > 2) return null;

    var wholePart = pieces[0] === "" ? "0" : pieces[0];
    var fracPart = pieces.length === 2 ? pieces[1] : "";

    if (wholePart.length > 8) return null;
    if (fracPart.length > 2) return null;

    var whole = parseInt(wholePart, 10);
    if (!isFinite(whole)) return null;

    var frac = fracPart === "" ? 0 : parseInt((fracPart + "00").slice(0, 2), 10);
    var cents = whole * 100 + frac;

    if (cents <= 0 || cents > MAX_CENTS) return null;
    return cents;
  }

  /* ------------------------------------------------------------------ */
  /* Storage                                                             */
  /* ------------------------------------------------------------------ */

  var storage = (function () {
    var memory = [];
    var memoryCategories = [];
    var usable = true;

    (function probe() {
      try {
        var k = "__khata_probe__";
        window.localStorage.setItem(k, "1");
        window.localStorage.removeItem(k);
      } catch (err) {
        usable = false;
      }
    })();

    /* Repairs unknown categories to the fallback. Returns whether any repair
       happened, so the caller can write the corrected list back once. */
    function normalize(raw, knownCategories) {
      if (!raw || !Array.isArray(raw.expenses)) return { list: [], repaired: false };
      var seen = Object.create(null);
      var out = [];
      var repaired = false;

      for (var i = 0; i < raw.expenses.length; i++) {
        var item = raw.expenses[i];
        if (!item || typeof item !== "object") continue;
        if (typeof item.id !== "string" || seen[item.id]) continue;
        if (!isISODate(item.date)) continue;
        if (typeof item.amountCents !== "number" || !isFinite(item.amountCents)) continue;
        if (item.amountCents <= 0 || item.amountCents > MAX_CENTS) continue;

        /* A category that no longer exists is repaired, never a reason to drop
           the entry — otherwise deleting a category would erase spending. */
        var category = typeof item.category === "string" ? item.category : "";
        if (knownCategories.indexOf(category) === -1) {
          category = FALLBACK_CATEGORY;
          repaired = true;
        }

        seen[item.id] = true;
        out.push({
          id: item.id,
          date: item.date,
          category: category,
          amountCents: Math.round(item.amountCents),
          description: typeof item.description === "string" ? item.description.slice(0, 90) : "",
          createdAt: typeof item.createdAt === "string" ? item.createdAt : new Date().toISOString(),
          updatedAt: typeof item.updatedAt === "string" ? item.updatedAt : new Date().toISOString(),
        });
      }
      return { list: out, repaired: repaired };
    }

    return {
      isUsable: function () {
        return usable;
      },

      load: function (knownCategories) {
        if (!usable) return { list: memory.slice(), problem: null };
        var raw;
        try {
          raw = window.localStorage.getItem(STORAGE_KEY);
        } catch (err) {
          usable = false;
          return { list: memory.slice(), problem: null };
        }
        if (raw === null) return { list: [], problem: null };
        try {
          var parsed = normalize(JSON.parse(raw), knownCategories);

          /* If entries were pointing at categories that no longer exist, store
             the corrected version so storage never holds dangling names. */
          if (parsed.repaired) {
            try {
              window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: 1, expenses: parsed.list }));
            } catch (ignore) {}
          }

          return { list: parsed.list, problem: null };
        } catch (err) {
          try {
            window.localStorage.setItem(BACKUP_KEY, raw);
            window.localStorage.removeItem(STORAGE_KEY);
          } catch (ignore) {}
          return { list: [], problem: "corrupt" };
        }
      },

      save: function (list) {
        memory = list.slice();
        if (!usable) return false;
        try {
          window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: 1, expenses: list }));
          return true;
        } catch (err) {
          usable = false;
          return false;
        }
      },

      loadCategories: function () {
        if (!usable) return memoryCategories.slice();
        var raw;
        try {
          raw = window.localStorage.getItem(CATEGORY_KEY);
        } catch (err) {
          return memoryCategories.slice();
        }
        if (raw === null) return DEFAULT_CATEGORIES.slice();
        try {
          return normalizeCategoryList(JSON.parse(raw));
        } catch (err) {
          return DEFAULT_CATEGORIES.slice();
        }
      },

      saveCategories: function (list) {
        memoryCategories = list.slice();
        if (!usable) return false;
        try {
          window.localStorage.setItem(CATEGORY_KEY, JSON.stringify(list));
          return true;
        } catch (err) {
          return false;
        }
      },
    };
  })();

  /* ------------------------------------------------------------------ */
  /* State                                                               */
  /* ------------------------------------------------------------------ */

  var expenses = [];
  var filters = { category: "all", from: "", to: "", minCents: null, maxCents: null };
  var ui = { editingId: null, pendingDeleteId: null, period: "month", pendingCategoryDelete: null };

  /* The summary bars grow from zero once, on first paint. Every later render
     (tab click, filter change, save) sets them directly — otherwise the whole
     summary column flashes back to empty on each interaction. */
  var animateBars = true;

  var dom = {};

  var PERIOD_LABELS = {
    month: "this month",
    last: "last month",
    "90": "in the last 90 days",
    all: "all time",
    custom: "in this range",
  };

  function cacheDom() {
    dom.total = $("#totalValue");
    dom.totalMeta = $("#totalMeta");
    dom.whereCount = $("#whereCount");
    dom.breakdownList = $("#breakdownList");
    dom.trendBars = $("#trendBars");

    dom.form = $("#entryForm");
    dom.formTitle = $("#formTitle");
    dom.formHint = $("#formHint");
    dom.editHint = $("#editHint");
    dom.expDate = $("#expDate");
    dom.expAmount = $("#expAmount");
    dom.expCategory = $("#expCategory");
    dom.expDescription = $("#expDescription");
    dom.submitBtn = $("#submitBtn");
    dom.cancelEdit = $("#cancelEdit");
    dom.deleteLine = $("#deleteLine");
    dom.deleteConfirm = $("#deleteConfirm");

    dom.lines = $("#lines");
    dom.emptyState = $("#emptyState");
    dom.emptyTitle = $("#emptyTitle");
    dom.emptyCopy = $("#emptyCopy");
    dom.emptyAction = $("#emptyAction");

    dom.segmented = Array.prototype.slice.call(document.querySelectorAll(".segmented button"));
    dom.filterToggle = $("#filterToggle");
    dom.filterPanel = $("#filterPanel");
    dom.filterSummary = $("#filterSummary");
    dom.filterCategory = $("#filterCategory");
    dom.filterFrom = $("#filterFrom");
    dom.filterTo = $("#filterTo");
    dom.filterMin = $("#filterMin");
    dom.filterMax = $("#filterMax");
    dom.clearFilters = $("#clearFilters");

    dom.live = $("#live");
    dom.banner = $("#banner");
    dom.bannerText = $("#bannerText");

    dom.manageCategories = $("#manageCategories");
    dom.categoryDialog = $("#categoryDialog");
    dom.categoryDialogTitle = $("#categoryDialogTitle");
    dom.categoryDialogClose = $("#categoryDialogClose");
    dom.showAddCategory = $("#showAddCategory");
    dom.categoryList = $("#categoryList");
    dom.categoryForm = $("#categoryForm");
    dom.newCategory = $("#newCategory");
    dom.newCategoryError = $("#newCategoryError");

    dom.deleteCategoryDialog = $("#deleteCategoryDialog");
    dom.deleteCategoryText = $("#deleteCategoryText");
    dom.deleteCategoryCancel = $("#deleteCategoryCancel");
    dom.deleteCategoryConfirm = $("#deleteCategoryConfirm");

    dom.moveEntriesDialog = $("#moveEntriesDialog");
    dom.moveEntriesText = $("#moveEntriesText");
    dom.moveEntriesTarget = $("#moveEntriesTarget");
    dom.moveEntriesCancel = $("#moveEntriesCancel");
    dom.moveEntriesConfirm = $("#moveEntriesConfirm");
  }

  /* ------------------------------------------------------------------ */
  /* Period + filtering                                                  */
  /* ------------------------------------------------------------------ */

  function periodDates(period) {
    if (period === "month") return monthBounds(currentMonthKey());
    if (period === "last") return monthBounds(shiftMonthKey(currentMonthKey(), -1));
    if (period === "90") {
      var today = parseISO(todayISO());
      return { from: toISO(addDays(today, -89)), to: todayISO() };
    }
    return { from: "", to: "" };
  }

  /* The segmented control owns the date range; the date inputs under Filters
     write back into the same two fields, so there is one period. "custom" is
     a label for hand-typed dates and deliberately leaves them untouched. */
  function applyPeriod(period) {
    if (period === "custom") {
      ui.period = "custom";
      return;
    }
    ui.period = period;
    var range = periodDates(period);
    filters.from = range.from;
    filters.to = range.to;
  }

  function getFiltered() {
    var list = expenses.filter(function (item) {
      if (filters.category !== "all" && item.category !== filters.category) return false;
      if (filters.from && item.date < filters.from) return false;
      if (filters.to && item.date > filters.to) return false;
      if (filters.minCents !== null && item.amountCents < filters.minCents) return false;
      if (filters.maxCents !== null && item.amountCents > filters.maxCents) return false;
      return true;
    });

    list.sort(function (a, b) {
      if (a.date !== b.date) return a.date < b.date ? 1 : -1;
      return a.createdAt < b.createdAt ? 1 : -1;
    });

    return list;
  }

  function summarize(list) {
    var totalCents = 0;
    var byCategory = Object.create(null);

    list.forEach(function (item) {
      totalCents += item.amountCents;
      if (!byCategory[item.category]) {
        byCategory[item.category] = { category: item.category, count: 0, totalCents: 0 };
      }
      byCategory[item.category].count += 1;
      byCategory[item.category].totalCents += item.amountCents;
    });

    var rows = Object.keys(byCategory)
      .map(function (key) {
        var row = byCategory[key];
        row.avgCents = Math.round(row.totalCents / row.count);
        return row;
      })
      .sort(function (a, b) {
        return b.totalCents - a.totalCents;
      });

    return {
      totalCents: totalCents,
      count: list.length,
      byCategory: rows,
      avgPerEntry: list.length ? Math.round(totalCents / list.length) : 0,
    };
  }

  function hasActiveFilters() {
    return filters.category !== "all" || filters.minCents !== null || filters.maxCents !== null;
  }

  /* ------------------------------------------------------------------ */
  /* Rendering — summary rail                                            */
  /* ------------------------------------------------------------------ */

  function renderSummary(summary) {
    dom.total.textContent = formatCompact(summary.totalCents);

    if (summary.count === 0) {
      dom.totalMeta.textContent = "Nothing on the books " + PERIOD_LABELS[ui.period] + ".";
    } else {
      dom.totalMeta.textContent =
        summary.count +
        (summary.count === 1 ? " entry" : " entries") +
        " " +
        PERIOD_LABELS[ui.period] +
        " · avg ৳" +
        formatCompact(summary.avgPerEntry) +
        ".";
    }

    dom.whereCount.textContent = summary.count + (summary.count === 1 ? " entry" : " entries");
  }

  function renderSegmented() {
    dom.segmented.forEach(function (btn) {
      btn.setAttribute("aria-pressed", btn.dataset.period === ui.period ? "true" : "false");
    });
  }

  function renderBreakdown(summary) {
    dom.breakdownList.textContent = "";

    if (summary.byCategory.length === 0) {
      dom.breakdownList.appendChild(
        el("li", "bd-empty", expenses.length === 0 ? "Nothing recorded yet." : "Nothing in this range.")
      );
      return;
    }

    var max = summary.byCategory[0].totalCents;
    var total = summary.totalCents;
    var frag = document.createDocumentFragment();

    summary.byCategory.forEach(function (row) {
      var li = el("li", "bd-row");

      var top = el("div", "bd-top");
      var name = el("div", "bd-name");
      var dot = el("span", "dot");
      dot.dataset.cat = row.category;
      name.appendChild(dot);
      name.appendChild(el("span", null, row.category));
      top.appendChild(name);

      var amount = el("span", "bd-total");
      amount.appendChild(el("span", "taka", "৳"));
      amount.appendChild(document.createTextNode(formatCompact(row.totalCents)));
      top.appendChild(amount);

      var share = total > 0 ? Math.round((row.totalCents / total) * 100) : 0;

      var meta = el("div", "bd-meta");
      meta.textContent =
        row.count +
        (row.count === 1 ? " entry" : " entries") +
        " · " +
        share +
        "% · avg ৳" +
        formatCompact(row.avgCents);

      var track = el("div", "bd-track");
      var bar = el("div", "bd-bar");
      bar.dataset.width = String(Math.max(max > 0 ? (row.totalCents / max) * 100 : 0, 2));
      track.appendChild(bar);

      li.appendChild(top);
      li.appendChild(meta);
      li.appendChild(track);
      frag.appendChild(li);
    });

    dom.breakdownList.appendChild(frag);

    var bars = dom.breakdownList.querySelectorAll(".bd-bar");

    if (animateBars) {
      /* Lay out the 0-width state first, otherwise the browser coalesces both
         styles into the first paint and the bars never appear to grow. */
      void dom.breakdownList.offsetWidth;
      requestAnimationFrame(function () {
        Array.prototype.forEach.call(bars, function (bar, i) {
          bar.style.transitionDelay = Math.min(i * 45, 270) + "ms";
          bar.style.width = bar.dataset.width + "%";
        });
      });
      return;
    }

    Array.prototype.forEach.call(bars, function (bar) {
      bar.style.transition = "none";
      bar.style.width = bar.dataset.width + "%";
    });
  }

  function renderTrend(scopeList) {
    dom.trendBars.textContent = "";

    var anchor = filters.from ? monthKeyOf(filters.from) : currentMonthKey();
    var months = [];
    for (var i = 5; i >= 0; i--) {
      months.push(shiftMonthKey(anchor, -i));
    }

    var totals = months.map(function (key) {
      var sum = 0;
      scopeList.forEach(function (item) {
        if (monthKeyOf(item.date) === key) sum += item.amountCents;
      });
      return sum;
    });

    var max = Math.max.apply(null, totals.concat([1]));

    months.forEach(function (key, index) {
      var col = el("button", "trend-col");
      col.type = "button";
      col.dataset.month = key;
      col.setAttribute("aria-current", key === anchor ? "true" : "false");
      col.setAttribute("aria-label", monthName(key) + ", ৳" + formatMoney(totals[index]));
      col.title = monthName(key) + " — ৳" + formatMoney(totals[index]);

      var bar = el("span", "trend-bar");
      bar.dataset.height = String(totals[index] === 0 ? 0 : Math.max((totals[index] / max) * 100, 4));

      var track = el("span", "trend-track");
      track.appendChild(bar);
      col.appendChild(track);
      col.appendChild(el("span", "trend-label", MONTHS_SHORT[+key.split("-")[1] - 1]));

      dom.trendBars.appendChild(col);
    });

    var bars = dom.trendBars.querySelectorAll(".trend-bar");

    if (animateBars) {
      void dom.trendBars.offsetWidth;
      requestAnimationFrame(function () {
        Array.prototype.forEach.call(bars, function (bar, i) {
          bar.style.transitionDelay = i * 35 + "ms";
          bar.style.height = bar.dataset.height + "%";
        });
      });
      return;
    }

    Array.prototype.forEach.call(bars, function (bar) {
      bar.style.transition = "none";
      bar.style.height = bar.dataset.height + "%";
    });
  }

  /* ------------------------------------------------------------------ */
  /* Rendering — the lines, grouped by day                               */
  /* ------------------------------------------------------------------ */

  function dayLabel(iso) {
    var d = parseISO(iso);
    return DAYS_SHORT[d.getDay()] + ", " + d.getDate() + " " + MONTHS_SHORT[d.getMonth()];
  }

  function renderLines(list) {
    dom.lines.textContent = "";

    var hasData = expenses.length > 0;
    var isEmpty = list.length === 0;

    dom.emptyState.hidden = !isEmpty;

    if (isEmpty) {
      if (!hasData) {
        dom.emptyTitle.textContent = "No lines yet.";
        dom.emptyCopy.textContent =
          "Add your first expense above, or load a demo ledger to look around — you can clear it any time.";
        dom.emptyAction.textContent = "Load demo data";
        dom.emptyAction.dataset.action = "sample";
      } else if (hasActiveFilters()) {
        dom.emptyTitle.textContent = "Nothing matches those filters.";
        dom.emptyCopy.textContent = "Loosen the category or amount range to see more.";
        dom.emptyAction.textContent = "Clear filters";
        dom.emptyAction.dataset.action = "clear";
      } else {
        dom.emptyTitle.textContent = "Nothing " + PERIOD_LABELS[ui.period] + ".";
        dom.emptyCopy.textContent = "Try a wider period, or add a line above.";
        dom.emptyAction.textContent = "Show all time";
        dom.emptyAction.dataset.action = "all";
      }
      return;
    }

    var frag = document.createDocumentFragment();
    var currentDay = null;
    var dayTotal = 0;
    var dayRows = [];

    function flushDay() {
      if (!dayRows.length) return;

      var head = el("li", "day-head");
      head.appendChild(el("span", "day-label", dayLabel(currentDay)));
      head.appendChild(el("span", "day-rule"));
      head.appendChild(el("span", "day-sum", "৳" + formatCompact(dayTotal)));
      frag.appendChild(head);

      dayRows.forEach(function (node) {
        frag.appendChild(node);
      });
    }

    list.forEach(function (item) {
      if (item.date !== currentDay) {
        flushDay();
        currentDay = item.date;
        dayTotal = 0;
        dayRows = [];
      }
      dayTotal += item.amountCents;
      dayRows.push(buildLine(item));
    });

    flushDay();
    dom.lines.appendChild(frag);
  }

  var ICONS = {
    pencil: "M11.2 2.3 13.7 4.8 5.4 13.1 2.3 13.7 2.9 10.6z",
    trash: "M2.5 4.3h11M6.4 4.3V2.6h3.2v1.7M4.3 4.3l.6 9h6.2l.6-9",
  };

  function makeIconBtn(action, label, icon) {
    var btn = el("button", "row-btn " + action);
    btn.type = "button";
    btn.dataset.action = action;
    btn.setAttribute("aria-label", label);
    btn.title = label;

    var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 16 16");
    svg.setAttribute("width", "13");
    svg.setAttribute("height", "13");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "1.3");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.setAttribute("aria-hidden", "true");

    var path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", ICONS[icon]);
    svg.appendChild(path);
    btn.appendChild(svg);
    return btn;
  }

  function buildLine(item) {
    var label = item.description || item.category;
    var li = el("li", "line");
    li.dataset.id = item.id;

    var main = el("div", "line-main");

    var note = el("button", "line-note");
    note.type = "button";
    note.dataset.action = "edit";
    note.textContent = label;
    note.setAttribute(
      "aria-label",
      "Edit " + label + ", ৳" + formatMoney(item.amountCents) + ", " + dayLabel(item.date)
    );
    main.appendChild(note);

    var sub = el("div", "line-sub");
    var dot = el("span", "dot");
    dot.dataset.cat = item.category;
    sub.appendChild(dot);
    sub.appendChild(el("span", null, item.category));
    main.appendChild(sub);

    var amount = el("span", "line-amount");
    amount.appendChild(el("span", "taka", "৳"));
    amount.appendChild(document.createTextNode(formatCompact(item.amountCents)));

    var actions = el("div", "line-actions");

    if (ui.pendingDeleteId === item.id) {
      li.classList.add("is-confirming");

      var del = el("button", "mini danger", "Delete");
      del.type = "button";
      del.dataset.action = "confirm-delete";
      del.setAttribute("aria-label", "Confirm deleting " + label);

      var keep = el("button", "mini", "Keep");
      keep.type = "button";
      keep.dataset.action = "cancel-delete";

      actions.appendChild(del);
      actions.appendChild(keep);
    } else {
      actions.appendChild(makeIconBtn("edit", "Edit " + label, "pencil"));
      actions.appendChild(makeIconBtn("delete", "Delete " + label, "trash"));
    }

    li.appendChild(main);
    li.appendChild(amount);
    li.appendChild(actions);
    return li;
  }

  function renderFilterSummary() {
    var bits = [filters.category === "all" ? "All categories" : filters.category];

    if (filters.from && filters.to) {
      bits.push(filters.from === filters.to ? dayLabel(filters.from) : dayLabel(filters.from) + " – " + dayLabel(filters.to));
    } else if (filters.from) {
      bits.push("from " + dayLabel(filters.from));
    } else if (filters.to) {
      bits.push("to " + dayLabel(filters.to));
    } else {
      bits.push("any date");
    }

    if (filters.minCents !== null && filters.maxCents !== null) {
      bits.push("৳" + formatCompact(filters.minCents) + "–" + formatCompact(filters.maxCents));
    } else if (filters.minCents !== null) {
      bits.push("over ৳" + formatCompact(filters.minCents));
    } else if (filters.maxCents !== null) {
      bits.push("under ৳" + formatCompact(filters.maxCents));
    } else {
      bits.push("any amount");
    }

    dom.filterSummary.textContent = bits.join(" · ");
    dom.clearFilters.hidden = !hasActiveFilters();
  }

  function renderFilterInputs() {
    dom.filterCategory.value = filters.category;

    if (document.activeElement !== dom.filterMin) {
      dom.filterMin.value = filters.minCents === null ? "" : formatAmountInput(filters.minCents);
    }
    if (document.activeElement !== dom.filterMax) {
      dom.filterMax.value = filters.maxCents === null ? "" : formatAmountInput(filters.maxCents);
    }
    if (document.activeElement !== dom.filterFrom) dom.filterFrom.value = filters.from;
    if (document.activeElement !== dom.filterTo) dom.filterTo.value = filters.to;
  }

  function render() {
    var list = getFiltered();
    var summary = summarize(list);

    renderSegmented();
    renderSummary(summary);
    renderFilterSummary();
    renderFilterInputs();
    renderLines(list);
    renderBreakdown(summary);

    /* The trend is scoped by category and amount only. The segmented control
       is how you look around in time, so it must not blank out history. */
    var trendScope = expenses.filter(function (item) {
      if (filters.category !== "all" && item.category !== filters.category) return false;
      if (filters.minCents !== null && item.amountCents < filters.minCents) return false;
      if (filters.maxCents !== null && item.amountCents > filters.maxCents) return false;
      return true;
    });
    renderTrend(trendScope);

    /* Both bar sets read the flag above, so it is cleared once here rather
       than inside either renderer — otherwise only the first would animate. */
    animateBars = false;
  }

  function announce(message) {
    dom.live.textContent = "";
    window.setTimeout(function () {
      dom.live.textContent = message;
    }, 60);
  }

  function persist() {
    if (!storage.save(expenses)) {
      showBanner("Changes can't be saved in this browser — they'll last for this session only.");
    }
  }

  function showBanner(message) {
    dom.bannerText.textContent = message;
    dom.banner.hidden = false;
  }

  /* ------------------------------------------------------------------ */
  /* The form                                                            */
  /* ------------------------------------------------------------------ */

  function setFieldError(input, errorNode, message) {
    errorNode.textContent = message || "";
    var field = input.closest(".field");

    if (message) {
      field.classList.add("invalid");
      input.setAttribute("aria-invalid", "true");
    } else {
      field.classList.remove("invalid");
      input.removeAttribute("aria-invalid");
    }
  }

  function clearErrors() {
    setFieldError(dom.expDate, $("#dateError"), "");
    setFieldError(dom.expAmount, $("#amountError"), "");
  }

  function resetForm() {
    ui.editingId = null;
    ui.pendingDeleteId = null;

    dom.expAmount.value = "";
    dom.expDate.value = todayISO();
    dom.expCategory.value = categories[0];
    dom.expDescription.value = "";

    dom.formTitle.textContent = "New line";
    dom.formHint.hidden = false;
    dom.editHint.hidden = true;
    dom.submitBtn.textContent = "Add expense";
    dom.cancelEdit.hidden = true;
    dom.deleteLine.hidden = true;
    dom.deleteConfirm.hidden = true;

    clearErrors();
  }

  function loadIntoForm(item) {
    ui.editingId = item.id;
    ui.pendingDeleteId = null;

    dom.expDate.value = item.date;
    dom.expAmount.value = formatAmountInput(item.amountCents);
    dom.expCategory.value = item.category;
    dom.expDescription.value = item.description;

    dom.formTitle.textContent = "Editing line";
    dom.formHint.hidden = true;
    dom.editHint.hidden = false;
    dom.submitBtn.textContent = "Save changes";
    dom.cancelEdit.hidden = false;
    dom.deleteLine.hidden = false;
    dom.deleteConfirm.hidden = true;

    clearErrors();

    /* scrollIntoView owns the movement here; let it do it alone so focus does
       not snap the page instantly first and fight the smooth scroll. */
    dom.form.scrollIntoView({ block: "nearest", behavior: "smooth" });
    dom.expAmount.focus({ preventScroll: true });
    dom.expAmount.select();
  }

  function submitForm(event) {
    event.preventDefault();
    clearErrors();

    var cents = parseAmount(dom.expAmount.value);
    var ok = true;

    if (dom.expAmount.value.trim() === "") {
      setFieldError(dom.expAmount, $("#amountError"), "Enter an amount.");
      ok = false;
    } else if (cents === null) {
      setFieldError(dom.expAmount, $("#amountError"), "Use a positive number with up to 2 decimals.");
      ok = false;
    }

    if (!isISODate(dom.expDate.value)) {
      setFieldError(dom.expDate, $("#dateError"), "Pick a valid date.");
      ok = false;
    }

    if (!ok) {
      var firstBad = dom.form.querySelector(".field.invalid input, .field.invalid select");
      if (firstBad) firstBad.focus();
      return;
    }

    var description = dom.expDescription.value.trim().slice(0, 90);
    var now = new Date().toISOString();

    if (ui.editingId) {
      var found = findExpense(ui.editingId);
      if (found) {
        found.date = dom.expDate.value;
        found.category = dom.expCategory.value;
        found.amountCents = cents;
        found.description = description;
        found.updatedAt = now;
      }
      announce("Line updated.");
    } else {
      expenses.push({
        id: uid(),
        date: dom.expDate.value,
        category: dom.expCategory.value,
        amountCents: cents,
        description: description,
        createdAt: now,
        updatedAt: now,
      });
      announce("Expense added.");
    }

    persist();
    resetForm();
    render();
    focusWithoutScroll(dom.expAmount);
  }

  function deleteExpense(id) {
    var before = expenses.length;
    expenses = expenses.filter(function (item) {
      return item.id !== id;
    });

    if (expenses.length !== before) {
      persist();
      announce("Line deleted.");
    }

    ui.pendingDeleteId = null;
    if (ui.editingId === id) resetForm();
  }

  function findExpense(id) {
    for (var i = 0; i < expenses.length; i++) {
      if (expenses[i].id === id) return expenses[i];
    }
    return null;
  }

  /* ------------------------------------------------------------------ */
  /* Categories                                                          */
  /* ------------------------------------------------------------------ */

  function persistCategories() {
    if (!storage.saveCategories(categories)) {
      showBanner("Changes can't be saved in this browser — they'll last for this session only.");
    }
  }

  function countInCategory(name) {
    var n = 0;
    for (var i = 0; i < expenses.length; i++) {
      if (expenses[i].category === name) n += 1;
    }
    return n;
  }

  function rebuildCategorySelects() {
    var formValue = dom.expCategory.value;
    var filterValue = dom.filterCategory.value;

    dom.expCategory.textContent = "";
    dom.filterCategory.textContent = "";

    var allOpt = el("option", null, "All categories");
    allOpt.value = "all";
    dom.filterCategory.appendChild(allOpt);

    categories.forEach(function (name) {
      var filterOpt = el("option", null, name);
      filterOpt.value = name;
      dom.filterCategory.appendChild(filterOpt);

      var formOpt = el("option", null, name);
      formOpt.value = name;
      dom.expCategory.appendChild(formOpt);
    });

    /* Restore what was selected only if it still exists; otherwise fall back
       rather than leaving a select pointed at a removed option. */
    dom.filterCategory.value = findCategoryIndex(filterValue) !== -1 ? filterValue : "all";

    var formTarget = findCategoryIndex(formValue) !== -1 ? formValue : FALLBACK_CATEGORY;
    if (findCategoryIndex(formTarget) === -1) formTarget = categories[0];
    dom.expCategory.value = formTarget;
  }

  function addCategory(rawName) {
    var name = normalizeCategoryName(rawName);

    if (!name) {
      dom.newCategoryError.textContent = "Enter a category name.";
      dom.newCategory.setAttribute("aria-invalid", "true");
      dom.newCategory.focus();
      return false;
    }

    if (findCategoryIndex(name) !== -1) {
      dom.newCategoryError.textContent = "That category already exists.";
      dom.newCategory.setAttribute("aria-invalid", "true");
      dom.newCategory.focus();
      return false;
    }

    if (categories.length >= MAX_CATEGORIES) {
      dom.newCategoryError.textContent = "That's the most categories you can have.";
      dom.newCategory.setAttribute("aria-invalid", "true");
      dom.newCategory.focus();
      return false;
    }

    categories.push(name);
    persistCategories();
    rebuildCategorySelects();

    dom.newCategory.value = "";
    dom.newCategory.removeAttribute("aria-invalid");
    dom.newCategoryError.textContent = "";

    dom.expCategory.value = name;
    renderCategoryList();
    announce("Category added: " + name + ".");
    setAddFormOpen(false);
    dom.showAddCategory.focus();
    return true;
  }

  /* Deleting always asks first, but the question depends on what is at stake.
     A category with entries needs a destination for them; an empty one only
     needs a plain confirmation, so it skips the move step entirely. */
  function askDeleteCategory(name) {
    var index = findCategoryIndex(name);
    if (index === -1 || name === FALLBACK_CATEGORY) return;

    ui.pendingCategoryDelete = categories[index];

    var count = countInCategory(ui.pendingCategoryDelete);

    if (count === 0) {
      dom.deleteCategoryText.textContent =
        "This category has no expenses. Are you sure you want to delete \u201C" +
        ui.pendingCategoryDelete + "\u201D?";
      dom.deleteCategoryConfirm.textContent = "Delete";
    } else {
      dom.deleteCategoryText.textContent =
        "Delete \u201C" + ui.pendingCategoryDelete + "\u201D? Its " + count +
        (count === 1 ? " entry" : " entries") + " will move to another category.";
      dom.deleteCategoryConfirm.textContent = "Continue";
    }

    dom.deleteCategoryDialog.showModal();
    dom.deleteCategoryConfirm.focus();
  }

  /* Only called for a category that actually has entries. */
  function askMoveTargets() {
    var name = ui.pendingCategoryDelete;
    if (!name) return;

    dom.deleteCategoryDialog.close();

    var count = countInCategory(name);

    /* Everything except the category being removed is a valid destination. */
    dom.moveEntriesTarget.textContent = "";
    categories.forEach(function (c) {
      if (c === name) return;
      var opt = el("option", null, c);
      opt.value = c;
      dom.moveEntriesTarget.appendChild(opt);
    });
    dom.moveEntriesTarget.value = FALLBACK_CATEGORY;

    dom.moveEntriesText.textContent =
      count + (count === 1 ? " entry" : " entries") + " from \u201C" + name +
      "\u201D will move to:";

    dom.moveEntriesDialog.showModal();
    dom.moveEntriesTarget.focus();
  }

  /* Reassigns entries (when there is a destination) and removes the category.
     `target` is null for an empty category, which leaves the expense list
     untouched. */
  function completeCategoryDelete(target) {
    var name = ui.pendingCategoryDelete;
    if (!name) return;

    var index = findCategoryIndex(name);
    if (index === -1) return;

    var canonical = categories[index];
    var moved = 0;

    if (target) {
      if (findCategoryIndex(target) === -1) target = FALLBACK_CATEGORY;

      expenses.forEach(function (item) {
        if (item.category === canonical) {
          item.category = target;
          item.updatedAt = new Date().toISOString();
          moved += 1;
        }
      });
    }

    categories.splice(index, 1);
    persistCategories();
    if (moved > 0) persist();

    /* The filter may be pointing at the category that just disappeared. */
    if (filters.category === canonical) filters.category = "all";

    ui.pendingCategoryDelete = null;
    dom.moveEntriesDialog.close();
    dom.deleteCategoryDialog.close();

    rebuildCategorySelects();
    renderCategoryList();
    render();

    announce(
      moved > 0
        ? canonical + " removed. " + moved + (moved === 1 ? " entry" : " entries") + " moved to " + target + "."
        : canonical + " removed."
    );
  }

  function renderCategoryList() {
    dom.categoryList.textContent = "";
    var frag = document.createDocumentFragment();

    categories.forEach(function (name) {
      var li = el("li", "cat-row");
      li.dataset.name = name;

      var label = el("span", "cat-name", name);
      li.appendChild(label);

      var count = countInCategory(name);
      var meta = el("span", "cat-count", count === 1 ? "1 entry" : count + " entries");
      li.appendChild(meta);

      var actions = el("div", "cat-actions");

      if (name === FALLBACK_CATEGORY) {
        actions.appendChild(el("span", "cat-locked", "Default"));
      } else {
        var remove = el("button", "row-btn delete");
        remove.type = "button";
        remove.dataset.action = "remove";
        remove.title = "Delete " + name;
        remove.setAttribute("aria-label", "Delete " + name);

        var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        svg.setAttribute("viewBox", "0 0 16 16");
        svg.setAttribute("width", "13");
        svg.setAttribute("height", "13");
        svg.setAttribute("fill", "none");
        svg.setAttribute("stroke", "currentColor");
        svg.setAttribute("stroke-width", "1.3");
        svg.setAttribute("stroke-linecap", "round");
        svg.setAttribute("stroke-linejoin", "round");
        svg.setAttribute("aria-hidden", "true");

        var path = document.createElementNS("http://www.w3.org/2000/svg", "path");
        path.setAttribute("d", "M2.5 4.3h11M6.4 4.3V2.6h3.2v1.7M4.3 4.3l.6 9h6.2l.6-9");
        svg.appendChild(path);
        remove.appendChild(svg);
        actions.appendChild(remove);
      }

      li.appendChild(actions);
      frag.appendChild(li);
    });

    dom.categoryList.appendChild(frag);
  }

  /* The add form sits behind a "+" so the list gets the full height by default.
     On a short window that is the difference between seeing categories and
     seeing nothing but the form. */
  function setAddFormOpen(open) {
    dom.categoryForm.hidden = !open;
    dom.showAddCategory.setAttribute("aria-expanded", open ? "true" : "false");

    if (open) {
      dom.newCategory.focus();
    }
  }

  function openCategoryDialog() {
    if (!dom.categoryDialog || typeof dom.categoryDialog.showModal !== "function") return;

    ui.pendingCategoryDelete = null;
    dom.newCategory.value = "";
    dom.newCategory.removeAttribute("aria-invalid");
    dom.newCategoryError.textContent = "";
    setAddFormOpen(false);
    renderCategoryList();

    dom.categoryDialog.showModal();

    /* Focus the list rather than the form, since the form now starts closed. */
    dom.categoryDialogClose.focus();
  }

  function closeCategoryDialog() {
    if (!dom.categoryDialog || dom.categoryDialog.open === false) return;
    dom.categoryDialog.close();
  }

  /* ------------------------------------------------------------------ */
  /* Filter handlers                                                     */
  /* ------------------------------------------------------------------ */

  function readAmountFilter(input) {
    var raw = input.value.trim();
    if (raw === "") return null;

    /* A minimum of 0 is meaningful, but parseAmount rejects non-positive
       values, so handle that one case before delegating. */
    var cleaned = raw.replace(/[,\s৳]/g, "");
    if (/^0*\.?0*$/.test(cleaned) && cleaned !== ".") return 0;

    return parseAmount(raw);
  }

  function applyAmountFilters() {
    filters.minCents = readAmountFilter(dom.filterMin);
    filters.maxCents = readAmountFilter(dom.filterMax);
    render();
  }

  function swapIfInverted() {
    if (filters.from && filters.to && filters.from > filters.to) {
      var temp = filters.from;
      filters.from = filters.to;
      filters.to = temp;
    }
  }

  function clearFilters() {
    filters.category = "all";
    filters.minCents = null;
    filters.maxCents = null;

    /* A hand-typed range has nothing to restore, so fall back to the period
       the segmented control can actually show as selected. */
    if (ui.period === "custom") {
      applyPeriod("month");
    } else {
      applyPeriod(ui.period);
    }

    render();
  }

  /* ------------------------------------------------------------------ */
  /* Demo data                                                           */
  /* ------------------------------------------------------------------ */

  var SEED_KEY = "khata.seeded.v1";
  var MONTHS_BACK = 6;

  /* Small deterministic hash so a given month always produces the same
     numbers — the demo looks stable across reloads rather than reshuffling. */
  function hashSeed(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = (h * 16777619) >>> 0;
    }
    return h >>> 0;
  }

  /* Rounds to the nearest 5 taka so figures read like real spending rather
     than machine noise. */
  function pickAmount(seed, minCents, maxCents) {
    if (maxCents <= minCents) return minCents;
    var raw = minCents + (seed % (maxCents - minCents + 1));
    return Math.max(minCents, Math.round(raw / 500) * 500);
  }

  var DEMO_MONTH = [
    { day: 1, category: "Bills", min: 45000, max: 45000, note: "Phone bill" },
    { day: 2, category: "Bills", min: 1200000, max: 1350000, note: "Rent" },
    { day: 5, category: "Bills", min: 90000, max: 90000, note: "Internet" },
    { day: 11, category: "Bills", min: 180000, max: 260000, note: "Electricity bill" },
    { day: 6, category: "Transport", min: 32000, max: 32000, note: "Monthly bus pass" },
    { day: 19, category: "Transport", min: 180000, max: 240000, note: "Fuel top-up" },
    { day: 3, category: "Food", min: 90000, max: 150000, note: "Weekly shop" },
    { day: 10, category: "Food", min: 70000, max: 120000, note: "Fruit and vegetables" },
    { day: 17, category: "Food", min: 85000, max: 140000, note: "Weekly shop" },
    { day: 24, category: "Food", min: 60000, max: 110000, note: "Groceries" },
    { day: 15, category: "Food", min: 40000, max: 80000, note: "Lunch out" },
  ];

  var DEMO_EXTRAS = [
    { category: "Home", note: "Cleaning supplies", min: 60000, max: 140000 },
    { category: "Health", note: "Pharmacy", min: 30000, max: 90000 },
    { category: "Shopping", note: "Clothes", min: 150000, max: 320000 },
    { category: "Fun", note: "Cinema", min: 40000, max: 90000 },
    { category: "Home", note: "Kitchen shelf", min: 80000, max: 180000 },
    { category: "Fun", note: "Books", min: 50000, max: 120000 },
  ];

  /* Demo rows name their own categories, but the reader may have deleted some
     of them. Anything missing falls back rather than seeding a phantom label. */
  function demoSafeCategory(name) {
    return findCategoryIndex(name) === -1 ? FALLBACK_CATEGORY : name;
  }

  function demoExpenses() {
    var today = new Date();
    var cutoff = toISO(today);
    var stamp = today.toISOString();
    var out = [];

    for (var back = MONTHS_BACK - 1; back >= 0; back--) {
      var monthStart = new Date(today.getFullYear(), today.getMonth() - back, 1);
      var monthKey = monthStart.getFullYear() + "-" + pad2(monthStart.getMonth() + 1);
      var seed = hashSeed(monthKey);
      var lastDay = new Date(monthStart.getFullYear(), monthStart.getMonth() + 1, 0).getDate();

      /* The current month is only partly over. Squeeze its entries into the
         days that have actually happened, so today's view looks like a month
         in progress instead of a handful of stray lines. */
      var isCurrentMonth = back === 0;
      var elapsed = isCurrentMonth ? today.getDate() : lastDay;
      var scale = isCurrentMonth ? elapsed / lastDay : 1;

      var rows = DEMO_MONTH.map(function (row) {
        return {
          day: row.day,
          category: demoSafeCategory(row.category),
          min: row.min,
          max: row.max,
          note: row.note,
        };
      });

      /* Two rotating extras keep the category mix from looking cloned. */
      var extraA = DEMO_EXTRAS[seed % DEMO_EXTRAS.length];
      var extraB = DEMO_EXTRAS[(seed >>> 5) % DEMO_EXTRAS.length];
      rows.push({ day: 8, category: demoSafeCategory(extraA.category), min: extraA.min, max: extraA.max, note: extraA.note });
      if (extraB !== extraA) {
        rows.push({ day: 22, category: demoSafeCategory(extraB.category), min: extraB.min, max: extraB.max, note: extraB.note });
      }

      rows.forEach(function (row, i) {
        var day = Math.min(row.day, lastDay);
        if (isCurrentMonth) {
          day = Math.max(1, Math.min(elapsed, Math.round(day * scale)));
        }

        var date = new Date(
          monthStart.getFullYear(),
          monthStart.getMonth(),
          day,
          12
        );

        /* Never invent future spending. */
        if (toISO(date) > cutoff) return;

        out.push({
          id: uid(),
          date: toISO(date),
          category: row.category,
          amountCents: pickAmount(seed + i * 977, row.min, row.max),
          description: row.note,
          createdAt: date.toISOString(),
          updatedAt: stamp,
        });
      });
    }

    return out;
  }

  function hasSeeded() {
    try {
      return window.localStorage.getItem(SEED_KEY) === "1";
    } catch (err) {
      return true;
    }
  }

  function markSeeded() {
    try {
      window.localStorage.setItem(SEED_KEY, "1");
    } catch (err) {}
  }

  /* Replaces the ledger with a fresh demo set. Only ever reachable when the
     ledger is empty, so there is nothing to lose. */
  function loadDemo() {
    expenses = demoExpenses();
    persist();
    markSeeded();
    announce("Demo data loaded.");
    render();
  }

  function startFresh() {
    expenses = [];
    persist();
    markSeeded();
    dom.banner.hidden = true;
    announce("Ledger cleared.");
    render();
  }

  /* Adds a "Start fresh" action next to Dismiss, once. It is the honest way
     out of the demo data, and it goes away with the banner. */
  function addClearDemoLink() {
    if ($("#clearDemoBtn")) return;

    var btn = el("button", "link-btn", "Start fresh");
    btn.type = "button";
    btn.id = "clearDemoBtn";
    btn.addEventListener("click", startFresh);

    var dismiss = $("#bannerClose");
    dismiss.parentNode.insertBefore(btn, dismiss);
  }

  /* ------------------------------------------------------------------ */
  /* Wiring                                                              */
  /* ------------------------------------------------------------------ */

  function openFilters(open) {
    dom.filterPanel.hidden = !open;
    dom.filterToggle.setAttribute("aria-expanded", open ? "true" : "false");
  }

  function beginEdit(item) {
    if (ui.pendingDeleteId) return;
    loadIntoForm(item);
  }

  function bindEvents() {
    /* ---- form ---- */
    dom.form.addEventListener("submit", submitForm);

    dom.cancelEdit.addEventListener("click", function () {
      resetForm();
      render();
      focusWithoutScroll(dom.expAmount);
    });

    dom.deleteLine.addEventListener("click", function () {
      dom.deleteLine.hidden = true;
      dom.deleteConfirm.hidden = false;
      $("#confirmDeleteBtn").focus();
    });

    $("#cancelDeleteBtn").addEventListener("click", function () {
      dom.deleteConfirm.hidden = true;
      dom.deleteLine.hidden = false;
      dom.deleteLine.focus();
    });

    $("#confirmDeleteBtn").addEventListener("click", function () {
      if (!ui.editingId) return;
      deleteExpense(ui.editingId);
      render();
      focusWithoutScroll(dom.expAmount);
    });

    dom.expAmount.addEventListener("input", function () {
      if (this.value.trim() !== "") setFieldError(this, $("#amountError"), "");
    });

    dom.expDate.addEventListener("change", function () {
      if (isISODate(this.value)) setFieldError(this, $("#dateError"), "");
    });

    /* ---- categories ---- */
    dom.manageCategories.addEventListener("click", openCategoryDialog);
    dom.categoryDialogClose.addEventListener("click", closeCategoryDialog);

    dom.showAddCategory.addEventListener("click", function () {
      setAddFormOpen(dom.categoryForm.hidden);
    });

    dom.categoryForm.addEventListener("submit", function (event) {
      event.preventDefault();
      addCategory(dom.newCategory.value);
    });

    dom.newCategory.addEventListener("input", function () {
      if (dom.newCategoryError.textContent !== "") {
        dom.newCategoryError.textContent = "";
        dom.newCategory.removeAttribute("aria-invalid");
      }
    });

    /* A click that lands on the dialog element itself is a backdrop click;
       clicks on its children are ordinary interaction. */
    dom.categoryDialog.addEventListener("click", function (event) {
      if (event.target === dom.categoryDialog) closeCategoryDialog();
    });

    dom.categoryList.addEventListener("click", function (event) {
      var row = event.target.closest(".cat-row");
      if (!row) return;

      var actionBtn = event.target.closest("[data-action]");
      if (!actionBtn) return;

      if (actionBtn.dataset.action === "remove") {
        askDeleteCategory(row.dataset.name);
      }
    });

    /* ---- delete approval ---- */
    dom.deleteCategoryCancel.addEventListener("click", function () {
      ui.pendingCategoryDelete = null;
      dom.deleteCategoryDialog.close();
    });

    /* Only a category that holds entries needs a destination. An empty one is
       deleted straight from the confirmation. */
    dom.deleteCategoryConfirm.addEventListener("click", function () {
      var name = ui.pendingCategoryDelete;
      if (!name) return;

      if (countInCategory(name) === 0) {
        completeCategoryDelete(null);
        return;
      }

      askMoveTargets();
    });

    /* Backdrop clicks dismiss, same as the category sheet. */
    dom.deleteCategoryDialog.addEventListener("click", function (event) {
      if (event.target === dom.deleteCategoryDialog) {
        ui.pendingCategoryDelete = null;
        dom.deleteCategoryDialog.close();
      }
    });

    /* ---- where to move ---- */
    dom.moveEntriesCancel.addEventListener("click", function () {
      ui.pendingCategoryDelete = null;
      dom.moveEntriesDialog.close();
      openCategoryDialog();
    });

    /* Read the destination here: used directly as a listener, this would be
       handed the click event as its argument. */
    dom.moveEntriesConfirm.addEventListener("click", function () {
      completeCategoryDelete(dom.moveEntriesTarget.value);
    });

    dom.moveEntriesDialog.addEventListener("click", function (event) {
      if (event.target === dom.moveEntriesDialog) {
        ui.pendingCategoryDelete = null;
        dom.moveEntriesDialog.close();
        openCategoryDialog();
      }
    });

    /* ---- period ---- */
    dom.segmented.forEach(function (btn) {
      btn.addEventListener("click", function () {
        applyPeriod(btn.dataset.period);
        render();
      });
    });

    /* ---- filters ---- */
    dom.filterToggle.addEventListener("click", function () {
      openFilters(dom.filterPanel.hidden);
    });

    dom.filterCategory.addEventListener("change", function () {
      filters.category = this.value;
      render();
    });

    dom.filterFrom.addEventListener("change", function () {
      filters.from = this.value || "";
      swapIfInverted();
      ui.period = "custom";
      render();
    });

    dom.filterTo.addEventListener("change", function () {
      filters.to = this.value || "";
      swapIfInverted();
      ui.period = "custom";
      render();
    });

    var amountTimer = null;
    function debouncedAmounts() {
      window.clearTimeout(amountTimer);
      amountTimer = window.setTimeout(applyAmountFilters, 170);
    }
    dom.filterMin.addEventListener("input", debouncedAmounts);
    dom.filterMax.addEventListener("input", debouncedAmounts);
    dom.filterMin.addEventListener("blur", applyAmountFilters);
    dom.filterMax.addEventListener("blur", applyAmountFilters);

    dom.clearFilters.addEventListener("click", clearFilters);

    /* ---- lines ---- */
    dom.lines.addEventListener("click", function (event) {
      var row = event.target.closest(".line");
      if (!row) return;

      var id = row.dataset.id;
      var actionBtn = event.target.closest("[data-action]");
      var action = actionBtn ? actionBtn.dataset.action : null;

      if (action === "delete") {
        ui.pendingDeleteId = id;
        render();
        var confirmBtn = dom.lines.querySelector(".line.is-confirming .mini.danger");
        if (confirmBtn) confirmBtn.focus();
        return;
      }

      if (action === "cancel-delete") {
        ui.pendingDeleteId = null;
        render();
        var editBtn = dom.lines.querySelector('.line[data-id="' + id + '"] [data-action="delete"]');
        if (editBtn) editBtn.focus();
        return;
      }

      if (action === "confirm-delete") {
        deleteExpense(id);
        render();
        return;
      }

      var item = findExpense(id);
      if (item) beginEdit(item);
    });

    dom.lines.addEventListener("keydown", function (event) {
      if (event.key !== "Escape" || !ui.pendingDeleteId) return;
      event.preventDefault();
      ui.pendingDeleteId = null;
      render();
      dom.filterToggle.focus();
    });

    /* ---- empty state ---- */
    dom.emptyAction.addEventListener("click", function () {
      var action = this.dataset.action;
      if (action === "sample") {
        loadDemo();
      } else if (action === "clear") {
        clearFilters();
      } else {
        applyPeriod("all");
        render();
      }
    });

    /* ---- banner ---- */
    $("#bannerClose").addEventListener("click", function () {
      dom.banner.hidden = true;
    });

    /* ---- trend ---- */
    dom.trendBars.addEventListener("click", function (event) {
      var col = event.target.closest(".trend-col");
      if (!col) return;
      var bounds = monthBounds(col.dataset.month);
      filters.from = bounds.from;
      filters.to = bounds.to;
      ui.period = "custom";
      render();
    });

    /* ---- shortcuts ---- */
    document.addEventListener("keydown", function (event) {
      if (event.metaKey || event.ctrlKey || event.altKey) return;

      /* Any open modal owns its keys; its Escape must not reset an expense
         edit sitting behind it. */
      var modalOpen =
        (dom.categoryDialog && dom.categoryDialog.open) ||
        (dom.deleteCategoryDialog && dom.deleteCategoryDialog.open) ||
        (dom.moveEntriesDialog && dom.moveEntriesDialog.open);
      if (modalOpen) return;

      var tag = (event.target.tagName || "").toLowerCase();
      var typing = tag === "input" || tag === "select" || tag === "textarea" || event.target.isContentEditable;

      if (event.key === "Escape" && ui.editingId && !typing) {
        event.preventDefault();
        resetForm();
        render();
        return;
      }

      if (typing) return;
      if (tag === "button" || tag === "a") return;
      if (dom.filterPanel.hidden === false && event.key === "Escape") {
        openFilters(false);
        dom.filterToggle.focus();
        return;
      }

      if (event.key === "/") {
        event.preventDefault();
        dom.expAmount.focus();
      }
    });
  }

  /* ------------------------------------------------------------------ */
  /* Boot                                                                */
  /* ------------------------------------------------------------------ */

  function boot() {
    cacheDom();

    /* Categories load first: the expense normalizer needs them to decide which
       stored category names are still valid. */
    categories = storage.loadCategories();
    rebuildCategorySelects();

    bindEvents();
    applyPeriod("month");

    var result = storage.load(categories);
    expenses = result.list;

    resetForm();

    /* First visit: open on a populated ledger so the page has something to
       show. The banner says so plainly and offers a one-click clear, and it
       is only ever offered once. */
    if (expenses.length === 0 && !hasSeeded() && result.problem === null) {
      expenses = demoExpenses();
      persist();
      markSeeded();
      showBanner(
        "This is demo data, so you can see how the ledger works. " +
          "Clear it whenever you're ready to start your own."
      );
      addClearDemoLink();
    }

    render();

    if (result.problem === "corrupt") {
      showBanner(
        "Saved data couldn't be read, so the ledger starts empty. The unreadable copy is kept under khata.expenses.corrupt."
      );
    } else if (!storage.isUsable()) {
      showBanner("This browser is blocking local storage — changes will last for this session only.");
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
