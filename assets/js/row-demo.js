(function () {
  "use strict";

  /* ---------- Demo data (illustrative only) ---------- */
  const backtests = [
    {
      id: "trend_follow",
      name: "trend_follow",
      sub: "trend_follow_btc_1h",
      kind: "rule",
      kindLabel: "规则",
      symbol: "BTCUSDT",
      venue: "BINANCE",
      interval: "1h",
      start: "2024-01-01",
      end: "2025-12-31",
      created: "12-23 20:28",
      status: "done",
      elapsed: "42s",
      kernel: "kernel",
      initialCapital: 100000,
      fee: 0.001,
      curveSeed: 11,
      metrics: {
        total_return: 80.72,
        sharpe_ratio: 7.91,
        max_drawdown: 16.12,
        total_trades: 1053,
        win_rate: 86.12,
        profit_factor: 2.18,
        duration_days: 730
      }
    },
    {
      id: "dual_ma",
      name: "dual_ma",
      sub: "dual_ma_btc_1h",
      kind: "rule",
      kindLabel: "规则",
      symbol: "BTCUSDT",
      venue: "BINANCE",
      interval: "1h",
      start: "2025-01-01",
      end: "2025-12-31",
      created: "12-22 14:09",
      status: "done",
      elapsed: "1.8s",
      kernel: "kernel",
      initialCapital: 100000,
      fee: 0.001,
      curveSeed: 29,
      metrics: {
        total_return: 12.84,
        sharpe_ratio: 1.64,
        max_drawdown: 4.36,
        total_trades: 128,
        win_rate: 57.81,
        profit_factor: 1.62,
        duration_days: 365
      }
    },
    {
      id: "ppo_eth_15m_v7",
      name: "ppo_eth_15m_v7",
      sub: "rl_model:ppo_eth_15m_v7",
      kind: "rl",
      kindLabel: "RL",
      symbol: "ETHUSDT",
      venue: "OKX",
      interval: "15m",
      start: "2025-09-01",
      end: "2025-12-01",
      created: "12-23 20:41",
      status: "running",
      elapsed: "00:42",
      kernel: "kernel",
      progress: { percent: 68, replayed: 12480, totalBars: 18240, trades: 61, stage: "backtest_run" }
    },
    {
      id: "momentum_rl",
      name: "momentum_rl",
      sub: "rl_model:momentum_rl_v3",
      kind: "rl",
      kindLabel: "RL",
      symbol: "BTCUSDT",
      venue: "BINANCE",
      interval: "4h",
      start: "2025-03-01",
      end: "2025-12-01",
      created: "12-21 09:30",
      status: "done",
      elapsed: "3.4s",
      kernel: "kernel",
      initialCapital: 100000,
      fee: 0.001,
      curveSeed: 43,
      metrics: {
        total_return: 38.61,
        sharpe_ratio: 2.12,
        max_drawdown: 9.27,
        total_trades: 216,
        win_rate: 61.11,
        profit_factor: 1.74,
        duration_days: 275
      }
    },
    {
      id: "llm_btc_swing_replay",
      name: "llm_btc_swing_replay",
      sub: "llm:llm_btc_swing_replay",
      kind: "llm",
      kindLabel: "LLM",
      symbol: "BTCUSDT",
      venue: "BINANCE",
      interval: "4h",
      start: "2025-08-01",
      end: "2025-11-10",
      created: "12-20 16:05",
      status: "failed",
      elapsed: "0.4s",
      kernel: "kernel",
      failure: {
        title: "ReplayMissError · 决策 #4182 未命中录制记录",
        desc: "BTC/USDT · 4h · 2025-09-14 08:00 UTC。按回放规范不降级为 Hold，本次回测终止，订单 0、NAV 未动。",
        stage: "replay_match",
        replayed: 2391,
        orders: 0
      }
    },
    {
      id: "mean_reversion",
      name: "mean_reversion",
      sub: "mean_reversion_eth_1h",
      kind: "rule",
      kindLabel: "规则",
      symbol: "ETHUSDT",
      venue: "BINANCE",
      interval: "1h",
      start: "2025-06-01",
      end: "2025-12-01",
      created: "12-19 11:18",
      status: "done",
      elapsed: "0.9s",
      kernel: "kernel",
      initialCapital: 100000,
      fee: 0.001,
      curveSeed: 61,
      metrics: {
        total_return: -2.18,
        sharpe_ratio: -0.31,
        max_drawdown: 5.47,
        total_trades: 46,
        win_rate: 43.48,
        profit_factor: 0.86,
        duration_days: 183
      }
    }
  ];

  const factors = [
    {
      id: "wr_14",
      name: "wr_14",
      label: "威廉WR(14)",
      category: "技术",
      source: "内置",
      status: "live",
      ic: 0.174,
      icir: 0.7918,
      coverage: 0.999,
      winRate: 0.78,
      turnover: 0.1167,
      nwT: 33.45,
      monotonicity: 0,
      stability: 0.662,
      snapshots: 1,
      lastSnapshot: "2026-12-23 12:29",
      barCount: 13955
    },
    {
      id: "amount",
      name: "amount",
      label: "成交额",
      category: "价格",
      source: "内置",
      status: "discovered",
      ic: 0.0014,
      icir: 0.0057,
      coverage: 1,
      winRate: 0.512,
      turnover: 0.084,
      nwT: 0.42,
      monotonicity: 0.12,
      stability: 0.38,
      snapshots: 1,
      lastSnapshot: "2026-12-22 15:40",
      barCount: 13955
    },
    {
      id: "bollinger",
      name: "bollinger",
      label: "布林%B(20,2)",
      category: "技术",
      source: "内置",
      status: "discovered",
      ic: -0.1713,
      icir: -0.8444,
      coverage: 0.981,
      winRate: 0.334,
      turnover: 0.153,
      nwT: -3.18,
      monotonicity: 0.36,
      stability: 0.57,
      snapshots: 3,
      lastSnapshot: "2026-12-22 10:18",
      barCount: 13955
    },
    {
      id: "close",
      name: "close",
      label: "收盘价",
      category: "价格",
      source: "内置",
      status: "discovered",
      ic: -0.3276,
      icir: -1.7384,
      coverage: 1,
      winRate: 0.218,
      turnover: 0.042,
      nwT: -5.62,
      monotonicity: 0.48,
      stability: 0.61,
      snapshots: 2,
      lastSnapshot: "2026-12-21 17:02",
      barCount: 13955
    },
    {
      id: "kdj",
      name: "kdj",
      label: "KDJ-K(9)",
      category: "技术",
      source: "内置",
      status: "discovered",
      ic: -0.1775,
      icir: -0.8447,
      coverage: 0.999,
      winRate: 0.341,
      turnover: 0.153,
      nwT: -2.84,
      monotonicity: 0.31,
      stability: 0.49,
      snapshots: 2,
      lastSnapshot: "2026-12-22 09:06",
      barCount: 13955
    },
    {
      id: "momentum_10d",
      name: "momentum_10d",
      label: "动量(10)",
      category: "动量",
      source: "内置",
      status: "discovered",
      ic: -0.1968,
      icir: -1.1228,
      coverage: 0.99,
      winRate: 0.327,
      turnover: 0.179,
      nwT: -2.91,
      monotonicity: 0.27,
      stability: 0.53,
      snapshots: 1,
      lastSnapshot: "2026-12-21 11:44",
      barCount: 13955
    }
  ];

  const state = {
    view: "backtest",
    bt: { status: "all", query: "", expanded: "trend_follow" },
    fa: { status: "all", query: "", expanded: "wr_14" }
  };

  const BT_STATUS = { done: "已完成", running: "运行中", failed: "失败" };
  const FA_STATUS = { live: "有效", discovered: "已发现" };
  const VIEW_META = {
    backtest: { crumb: "回测中心", title: "回测中心 · QuantCell 行展开 Demo" },
    factor: { crumb: "因子分析", title: "因子分析 · QuantCell 行展开 Demo" }
  };

  const CARET = `<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3.2 2.2 9 6l-5.8 3.8z" fill="currentColor"/></svg>`;
  const EYE = `<svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M1.8 8s2.2-4 6.2-4 6.2 4 6.2 4-2.2 4-6.2 4-6.2-4-6.2-4Z" stroke="currentColor" stroke-width="1.25"/><circle cx="8" cy="8" r="1.7" stroke="currentColor" stroke-width="1.25"/></svg>`;
  const TRASH = `<svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M3 4.3h10M6.2 4.3V2.8h3.6v1.5M4.2 4.3l.6 8.4h6.4l.6-8.4M6.7 6.6v3.8M9.3 6.6v3.8" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const SEARCH_ICON = `<svg viewBox="0 0 20 20" width="17" height="17" fill="none" aria-hidden="true"><circle cx="9" cy="9" r="5" stroke="currentColor" stroke-width="1.4"/><path d="m13 13 3.4 3.4" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>`;

  /* ---------- Formatting helpers ---------- */
  const numberFormats = {};
  function fmtNum(value, digits) {
    const d = digits == null ? 2 : digits;
    if (value == null || !isFinite(value)) return "—";
    if (!numberFormats[d]) {
      numberFormats[d] = new Intl.NumberFormat("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
    }
    return numberFormats[d].format(value);
  }
  function signedPct(value) {
    if (value == null || !isFinite(value)) return "—";
    return (value > 0 ? "+" : "") + Number(value).toFixed(2) + "%";
  }
  function byId(id) { return document.getElementById(id); }
  const APOSTROPHE = String.fromCharCode(39);
  function esc(value) {
    return String(value == null ? "" : value)
      .replace(/[&<>"]/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;" }[ch]))
      .split(APOSTROPHE).join("&#39;");
  }
  function statusChip(status, label) {
    return `<span class="status ${status}"><i></i>${esc(label)}</span>`;
  }

  /* ---------- Factor metric tone (mirrors product factorMeta) ---------- */
  function toneOf(metric, value) {
    if (value == null || !isFinite(value)) return "";
    const abs = Math.abs(value);
    switch (metric) {
      case "ic_mean": return abs >= 0.05 ? "good" : abs >= 0.03 ? "mid" : "bad";
      case "ic_ir":
      case "annualized_ir": return abs >= 2 ? "good" : abs >= 1 ? "mid" : "bad";
      case "nw_t_stat": return abs >= 2 ? "good" : abs >= 1 ? "mid" : "bad";
      case "monotonicity": return abs >= 0.8 ? "good" : abs >= 0.5 ? "mid" : "bad";
      case "stability": return abs >= 0.5 ? "good" : abs >= 0.2 ? "mid" : "bad";
      case "coverage": return abs >= 0.8 ? "good" : abs >= 0.5 ? "mid" : "bad";
      case "turnover": return abs <= 0.1 ? "good" : abs <= 0.3 ? "mid" : "bad";
      default: return "";
    }
  }
  function toneClass(tone) {
    return tone === "good" ? "val-good" : tone === "mid" ? "val-mid" : tone === "bad" ? "val-warn" : "";
  }
  function toneColor(tone) {
    return tone === "good" ? "#62e2a0" : tone === "mid" ? "#66d8f5" : tone === "bad" ? "#ff8b52" : "#a8b3c2";
  }
  function toneLabel(tone) {
    return tone === "good" ? "强" : tone === "mid" ? "可用" : tone === "bad" ? "偏弱" : "—";
  }

  /* ---------- Equity curve (deterministic, illustrative shape) ---------- */
  function curveRandom(seed) {
    let t = (seed || 1) >>> 0;
    return function () {
      t += 0x6D2B79F5;
      let r = Math.imul(t ^ (t >>> 15), t | 1);
      r ^= r + Math.imul(r ^ (r >>> 7), r | 61);
      return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
    };
  }
  function smoothPath(points) {
    let d = "M " + points[0].x.toFixed(2) + " " + points[0].y.toFixed(2);
    for (let i = 0; i < points.length - 1; i++) {
      const p0 = points[Math.max(0, i - 1)];
      const p1 = points[i];
      const p2 = points[i + 1];
      const p3 = points[Math.min(points.length - 1, i + 2)];
      const c1x = p1.x + (p2.x - p0.x) / 6;
      const c1y = p1.y + (p2.y - p0.y) / 6;
      const c2x = p2.x - (p3.x - p1.x) / 6;
      const c2y = p2.y - (p3.y - p1.y) / 6;
      d += " C " + c1x.toFixed(2) + " " + c1y.toFixed(2) + " " + c2x.toFixed(2) + " " + c2y.toFixed(2) + " " + p2.x.toFixed(2) + " " + p2.y.toFixed(2);
    }
    return d;
  }
  function midpointYM(start, end) {
    const a = Date.parse(start + "T00:00:00Z");
    const b = Date.parse(end + "T23:59:59Z");
    if (!isFinite(a) || !isFinite(b) || b < a) return "";
    return new Date(a + (b - a) / 2).toISOString().slice(0, 7);
  }
  function buildCurve(row) {
    const m = row.metrics;
    const start = row.initialCapital;
    const end = start * (1 + m.total_return / 100);
    const count = 38;
    const rnd = curveRandom((row.curveSeed || 7) * 2654435761);
    const drift = Math.log(end / start);
    const logs = [0];
    for (let i = 1; i < count; i++) {
      logs.push(logs[i - 1] + drift / (count - 1) + (rnd() - 0.5) * 0.022);
    }
    const correction = logs[count - 1] - drift;
    const values = logs.map((v, i) => start * Math.exp(v - correction * (i / (count - 1))));
    values[0] = start;
    values[count - 1] = end;
    let lo = Math.min.apply(null, values);
    let hi = Math.max.apply(null, values);
    if (!isFinite(lo) || !isFinite(hi)) { lo = start; hi = end; }
    if (hi - lo < 1e-6) hi = lo + Math.max(start * 0.01, 1);
    const pad = (hi - lo) * 0.14;
    const top = lo - pad;
    const bottom = hi + pad;
    const pts = values.map((v, i) => ({
      x: 4 + (i / (count - 1)) * 312,
      y: 94 - ((v - top) / (bottom - top)) * 86
    }));
    const line = smoothPath(pts);
    const first = pts[0];
    const last = pts[pts.length - 1];
    const area = line + " L " + last.x.toFixed(2) + " 96 L " + first.x.toFixed(2) + " 96 Z";
    return {
      pct: m.total_return,
      end: end,
      pts: pts,
      line: line,
      area: area,
      startYM: String(row.start).slice(0, 7),
      midYM: midpointYM(row.start, row.end),
      endYM: String(row.end).slice(0, 7)
    };
  }
  function curveMarkup(row) {
    const c = buildCurve(row);
    const color = c.pct > 0 ? "#62e2a0" : c.pct < 0 ? "#ff9099" : "#66d8f5";
    const gid = `curve-grad-${row.id}`;
    const last = c.pts[c.pts.length - 1];
    const grid = [26, 52, 78].map((y) => `<line x1="0" y1="${y}" x2="320" y2="${y}"/>`).join("");
    return `<div class="curve-card">
  <div class="curve-head">
    <div>
      <div class="curve-kicker">EQUITY CURVE · 净值曲线（示意）</div>
      <div class="curve-end">
        <span class="curve-nav">${fmtNum(c.end, 2)}</span>
        <span class="curve-pct" style="color:${color}">${signedPct(c.pct)}</span>
      </div>
    </div>
    <span class="curve-tag">END NAV</span>
  </div>
  <svg class="curve-svg" viewBox="0 0 320 100" preserveAspectRatio="none" role="img" aria-label="${esc(row.name)} 权益曲线示意，区间收益 ${signedPct(c.pct)}">
    <defs>
      <linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${color}" stop-opacity="0.24"/>
        <stop offset="100%" stop-color="${color}" stop-opacity="0"/>
      </linearGradient>
    </defs>
    <g stroke="rgba(255,255,255,0.055)" stroke-width="1">${grid}</g>
    <path d="${c.area}" fill="url(#${gid})"/>
    <path d="${c.line}" fill="none" stroke="${color}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>
    <line x1="${last.x.toFixed(2)}" y1="${last.y.toFixed(2)}" x2="${last.x.toFixed(2)}" y2="96" stroke="${color}" stroke-opacity="0.3" stroke-width="1" stroke-dasharray="2 3"/>
    <circle cx="${last.x.toFixed(2)}" cy="${last.y.toFixed(2)}" r="3.2" fill="${color}" opacity="0.22"/>
    <circle cx="${last.x.toFixed(2)}" cy="${last.y.toFixed(2)}" r="1.7" fill="${color}"/>
  </svg>
  <div class="curve-axis"><span>${c.startYM}</span><span>${c.midYM}</span><span>${c.endYM}</span></div>
</div>`;
  }

  /* ---------- Backtest row + detail ---------- */
  function detailShell(kind, row, open, label, inner) {
    const id = `${kind}-detail-${row.id}`;
    return `<div class="row-detail${open ? " is-open" : ""}" id="${id}" data-kind="${kind}" data-id="${esc(row.id)}" aria-hidden="${!open}"${open ? "" : " inert"}>
  <div class="detail-clip">
    <div class="detail-panel" role="region" aria-label="${esc(label)}">${inner}</div>
  </div>
</div>`;
  }

  function metricCell(label, value, cls) {
    return `<div class="metric-cell"><span class="metric-label">${label}</span><span class="metric-value${cls ? " " + cls : ""}">${value}</span></div>`;
  }

  function doneDetailHtml(row) {
    const m = row.metrics;
    const metrics = [
      metricCell("总收益率", signedPct(m.total_return), m.total_return > 0 ? "val-up" : m.total_return < 0 ? "val-down" : ""),
      metricCell("夏普比率", fmtNum(m.sharpe_ratio, 2), m.sharpe_ratio > 1 ? "val-up" : m.sharpe_ratio < 0 ? "val-down" : ""),
      metricCell("最大回撤", fmtNum(m.max_drawdown, 2) + "%", "val-risk"),
      metricCell("交易次数", fmtNum(m.total_trades, 0), ""),
      metricCell("胜率", fmtNum(m.win_rate, 2) + "%", m.win_rate >= 50 ? "val-up" : ""),
      metricCell("盈亏比", fmtNum(m.profit_factor, 2), m.profit_factor >= 1.5 ? "val-up" : m.profit_factor < 1 ? "val-down" : ""),
      metricCell("回测天数", fmtNum(m.duration_days, 0), "")
    ].join("");
    return `<div class="detail-head">
  <span class="detail-kicker">BACKTEST DETAIL</span>
  <span class="detail-name">${esc(row.sub)}</span>
  <span class="kind ${row.kind}">${esc(row.kindLabel)}</span>
  ${statusChip(row.status, BT_STATUS[row.status] || row.status)}
  <span class="detail-meta">创建 ${esc(row.created)} · 引擎 ${esc(row.kernel)} · 耗时 ${esc(row.elapsed)}</span>
</div>
<div class="bt-detail-body">
  <div class="metric-grid">${metrics}</div>
  ${curveMarkup(row)}
</div>
<div class="detail-foot">
  <span class="detail-config">初始资金 <b>${fmtNum(row.initialCapital, 0)} USDT</b> · 手续费 <b>${(row.fee * 100).toFixed(2)}%</b> · 引擎 <b>${esc(row.kernel)}</b> · 周期 <b>${esc(row.interval)}</b> · 标的 <b>${esc(row.symbol)} · ${esc(row.venue)}</b></span>
  <div class="detail-actions">
    <button class="btn btn-xs btn-ghost" type="button" data-demo-action="演示：打开策略档案 ${esc(row.name)}">策略档案</button>
    <button class="btn btn-xs btn-accent" type="button" data-demo-action="演示：打开完整回测 ${esc(row.name)}">查看完整回测</button>
  </div>
</div>`;
  }

  function runningDetailHtml(row) {
    const p = row.progress;
    return `<div class="detail-head">
  <span class="detail-kicker">BACKTEST RUNNING</span>
  <span class="detail-name">${esc(row.sub)}</span>
  <span class="kind ${row.kind}">${esc(row.kindLabel)}</span>
  ${statusChip("running", BT_STATUS.running)}
  <span class="detail-meta">创建 ${esc(row.created)} · 引擎 ${esc(row.kernel)} · 耗时 ${esc(row.elapsed)}</span>
</div>
<div class="run-body">
  <div class="run-top">
    <div class="run-label">总体进度<b>${p.percent}%</b></div>
    <div class="run-sub">已回放 ${fmtNum(p.replayed, 0)} / ${fmtNum(p.totalBars, 0)} bar · 阶段 ${esc(p.stage)}</div>
  </div>
  <div class="progress-track" role="progressbar" aria-label="回测总体进度" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${p.percent}"><i style="width:${p.percent}%"></i></div>
  <div class="run-stats">
    <div class="run-stat"><span>已回放 bar</span><b>${fmtNum(p.replayed, 0)}<small>/ ${fmtNum(p.totalBars, 0)}</small></b></div>
    <div class="run-stat"><span>中途成交</span><b>${fmtNum(p.trades, 0)}<small>笔</small></b></div>
    <div class="run-stat"><span>已运行</span><b>${esc(row.elapsed)}</b></div>
  </div>
  <p class="run-note">任务尚未完成。收益、最大回撤、胜率等指标要等撮合与结算结束后才有意义，因此这里不显示预估结论。</p>
</div>
<div class="detail-foot">
  <span class="detail-config">标的 <b>${esc(row.symbol)} · ${esc(row.venue)}</b> · 周期 <b>${esc(row.interval)}</b> · 引擎 <b>${esc(row.kernel)}</b> · 创建 <b>${esc(row.created)}</b></span>
  <div class="detail-actions">
    <button class="btn btn-xs btn-ghost" type="button" data-demo-action="演示：查看运行日志 ${esc(row.name)}">查看运行日志</button>
    <button class="btn btn-xs btn-accent" type="button" data-demo-action="演示：取消运行中的回测 ${esc(row.name)}">取消任务</button>
  </div>
</div>`;
  }

  function failedDetailHtml(row) {
    const f = row.failure;
    return `<div class="detail-head">
  <span class="detail-kicker">BACKTEST FAILED</span>
  <span class="detail-name">${esc(row.sub)}</span>
  <span class="kind ${row.kind}">${esc(row.kindLabel)}</span>
  ${statusChip("failed", BT_STATUS.failed)}
  <span class="detail-meta">创建 ${esc(row.created)} · 引擎 ${esc(row.kernel)} · 耗时 ${esc(row.elapsed)}</span>
</div>
<div class="fail-body">
  <div class="fail-alert">
    <span class="fail-icon" aria-hidden="true">!</span>
    <div>
      <div class="fail-title">${esc(f.title)}</div>
      <p class="fail-desc">${esc(f.desc)}</p>
    </div>
  </div>
  <div class="fail-note"><span>回放型 LLM 策略只从录制的 JSONL 读取决策；未命中时不降级为 Hold，本次任务直接终止。</span></div>
</div>
<div class="detail-foot">
  <span class="detail-config">失败阶段 <b>${esc(f.stage)}</b> · 已回放 <b>${fmtNum(f.replayed, 0)}</b> bar · 已产生订单 <b>${fmtNum(f.orders, 0)}</b> · 标的 <b>${esc(row.symbol)} · ${esc(row.venue)} · ${esc(row.interval)}</b></span>
  <div class="detail-actions">
    <button class="btn btn-xs btn-ghost" type="button" data-demo-action="演示：查看回放录制目录">查看录制目录</button>
    <button class="btn btn-xs btn-accent" type="button" data-demo-action="演示：重新发起回测 ${esc(row.name)}">重新发起回测</button>
  </div>
</div>`;
  }

  function backtestDetailHtml(row, open) {
    if (row.status === "running") return detailShell("bt", row, open, `回测 ${row.name} 运行进度`, runningDetailHtml(row));
    if (row.status === "failed") return detailShell("bt", row, open, `回测 ${row.name} 失败原因`, failedDetailHtml(row));
    return detailShell("bt", row, open, `回测 ${row.name} 详情`, doneDetailHtml(row));
  }

  function backtestRowHtml(row) {
    const open = state.bt.expanded === row.id;
    const m = row.metrics;
    const done = row.status === "done" && !!m;
    const ret = done ? m.total_return : null;
    const retCls = ret == null ? "val-muted" : ret > 0 ? "val-up" : ret < 0 ? "val-down" : "";
    const detailId = `bt-detail-${row.id}`;
    return `<div class="data-row${open ? " is-open" : ""}" role="row" data-kind="bt" data-id="${esc(row.id)}">
  <div class="cell cell-strategy col-strategy" role="cell">
    <button class="caret-btn" type="button" data-toggle-row aria-expanded="${open}" aria-controls="${detailId}" aria-label="展开或收起 ${esc(row.name)} 的详情">${CARET}</button>
    <div class="strategy-main">
      <div class="strategy-name"><span class="name-text">${esc(row.name)}</span><span class="kind ${row.kind}">${esc(row.kindLabel)}</span></div>
      <div class="strategy-sub meta-desktop">${esc(row.sub)}</div>
      <div class="strategy-sub meta-mobile">${esc(row.interval)} · ${esc(row.symbol)} · ${esc(row.created)}</div>
    </div>
  </div>
  <div class="cell cell-symbol col-symbol" role="cell"><span class="sym">${esc(row.symbol)}</span><span class="sym-sep">/</span><span class="interval">${esc(row.interval)}</span><span class="venue">${esc(row.venue)}</span></div>
  <div class="cell cell-range col-range" role="cell"><span>${esc(row.start)}</span><span class="range-arrow">→</span><span>${esc(row.end)}</span></div>
  <div class="cell col-status" role="cell">${statusChip(row.status, BT_STATUS[row.status] || row.status)}</div>
  <div class="cell cell-num col-return ${retCls}" role="cell">${ret == null ? "—" : signedPct(ret)}</div>
  <div class="cell cell-num col-drawdown ${done ? "val-risk" : "val-muted"}" role="cell">${done ? fmtNum(m.max_drawdown, 2) + "%" : "—"}</div>
  <div class="cell cell-num col-orders ${done ? "" : "val-muted"}" role="cell">${done ? fmtNum(m.total_trades, 0) : "—"}</div>
  <div class="cell cell-num col-elapsed" role="cell">${esc(row.elapsed || "—")}</div>
  <div class="cell cell-actions col-action" role="cell">
    <button class="icon-btn" type="button" title="查看详情" aria-label="查看 ${esc(row.name)} 详情" data-demo-action="演示：查看回测 ${esc(row.name)}">${EYE}</button>
    <button class="icon-btn danger" type="button" title="删除" aria-label="删除 ${esc(row.name)}" data-demo-action="演示：删除回测 ${esc(row.name)}">${TRASH}</button>
  </div>
</div>
${backtestDetailHtml(row, open)}`;
  }

  /* ---------- Factor row + detail ---------- */
  function factorDetailBody(row) {
    const icTone = toneOf("ic_mean", row.ic);
    const icirTone = toneOf("ic_ir", row.icir);
    const icColor = toneColor(icTone);
    const icirColor = toneColor(icirTone);
    const clamped = Math.max(-0.5, Math.min(0.5, row.ic));
    const offset = (clamped / 0.5) * 50;
    const barLeft = offset >= 0 ? 50 : 50 + offset;
    const barWidth = Math.abs(offset);
    const winPct = Math.max(0, Math.min(1, row.winRate)) * 100;
    const covPct = Math.max(0, Math.min(1, row.coverage)) * 100;
    return `<div class="detail-head">
  <span class="detail-kicker">FACTOR DETAIL</span>
  <span class="detail-name">${esc(row.name)}</span>
  <span class="kind info">${esc(row.category)}</span>
  ${statusChip(row.status, FA_STATUS[row.status] || row.status)}
  <span class="detail-meta">样本 ${fmtNum(row.barCount, 0)} bar · 最近快照 ${esc(row.lastSnapshot)}</span>
</div>
<div class="fa-detail-body">
  <div class="fa-hero-card">
    <div class="fa-card-kicker">IC MEAN <span>IC 均值</span></div>
    <div class="fa-hero-value" style="color:${icColor}">${row.ic.toFixed(4)}</div>
    <div class="fa-hero-foot">
      <span>ICIR</span><b style="color:${icirColor}">${row.icir.toFixed(4)}</b>
      <span class="tone-tag" style="color:${icirColor}">${toneLabel(icirTone)}</span>
      <span>样本 ${fmtNum(row.barCount, 0)} bar</span>
    </div>
    <div class="fa-diverging" role="img" aria-label="IC 均值在负 0.50 到正 0.50 区间中的位置">
      <i style="left:${barLeft.toFixed(1)}%;width:${barWidth.toFixed(1)}%;color:${icColor}"></i>
    </div>
    <div class="fa-axis"><span>−0.50</span><span>0</span><span>+0.50</span></div>
  </div>
  <div class="fa-side">
    <div class="fa-meters">
      <div class="fa-meter">
        <div class="fa-meter-head"><span>IC 胜率</span><b>${(row.winRate * 100).toFixed(1)}%</b></div>
        <div class="fa-track"><i style="width:${winPct.toFixed(1)}%;background:linear-gradient(90deg,#3b9cc2,#66d8f5)"></i></div>
      </div>
      <div class="fa-meter">
        <div class="fa-meter-head"><span>覆盖率</span><b>${(row.coverage * 100).toFixed(1)}%</b></div>
        <div class="fa-track"><i style="width:${covPct.toFixed(1)}%;background:linear-gradient(90deg,#2f9a6c,#62e2a0)"></i></div>
      </div>
    </div>
    <div class="fa-kv-grid">
      <div class="fa-kv"><span>换手率</span><b class="${toneClass(toneOf("turnover", row.turnover))}">${row.turnover.toFixed(4)}</b></div>
      <div class="fa-kv"><span>NW t-stat</span><b class="${toneClass(toneOf("nw_t_stat", row.nwT))}">${row.nwT.toFixed(2)}</b></div>
      <div class="fa-kv"><span>单调性</span><b class="${toneClass(toneOf("monotonicity", row.monotonicity))}">${row.monotonicity.toFixed(4)}</b></div>
      <div class="fa-kv"><span>稳定性</span><b class="${toneClass(toneOf("stability", row.stability))}">${row.stability.toFixed(4)}</b></div>
    </div>
  </div>
</div>
<div class="detail-foot">
  <span class="fa-snap">快照数 <b>${row.snapshots}</b><span class="fa-snap-sep"></span>最近快照 <b>${esc(row.lastSnapshot)}</b></span>
  <div class="detail-actions">
    <button class="btn btn-xs btn-ghost" type="button" data-demo-action="演示：查看 ${esc(row.label)} 快照历史">快照历史</button>
    <button class="btn btn-xs btn-accent" type="button" data-demo-action="演示：打开 ${esc(row.label)} 完整分析">查看完整分析</button>
  </div>
</div>`;
  }

  function factorRowHtml(row) {
    const open = state.fa.expanded === row.id;
    const detailId = `fa-detail-${row.id}`;
    const icTone = toneOf("ic_mean", row.ic);
    const icirTone = toneOf("ic_ir", row.icir);
    const covTone = toneOf("coverage", row.coverage);
    return `<div class="data-row factor-row${open ? " is-open" : ""}" role="row" data-kind="fa" data-id="${esc(row.id)}">
  <div class="cell cell-factor col-factor" role="cell">
    <button class="caret-btn" type="button" data-toggle-row aria-expanded="${open}" aria-controls="${detailId}" aria-label="展开或收起 ${esc(row.label)} 的详情">${CARET}</button>
    <div class="factor-main">
      <div class="factor-label-row">
        <span class="factor-label">${esc(row.label)}</span>
        <span class="factor-tags"><span class="kind info">${esc(row.category)}</span><span class="kind quiet">${esc(row.source)}</span></span>
      </div>
      <div class="factor-name">${esc(row.name)}</div>
    </div>
  </div>
  <div class="cell cell-ic col-ic ${toneClass(icTone)}" role="cell">${row.ic.toFixed(4)}</div>
  <div class="cell cell-icir col-icir ${toneClass(icirTone)}" role="cell">${row.icir.toFixed(4)}</div>
  <div class="cell cell-coverage col-coverage ${toneClass(covTone)}" role="cell">${(row.coverage * 100).toFixed(1)}%</div>
  <div class="cell col-status" role="cell">${statusChip(row.status, FA_STATUS[row.status] || row.status)}</div>
  <div class="cell cell-actions col-action" role="cell">
    <button class="icon-btn" type="button" title="查看完整分析" aria-label="查看 ${esc(row.label)} 完整分析" data-demo-action="演示：查看 ${esc(row.label)} 完整分析">${EYE}</button>
  </div>
</div>
${detailShell("fa", row, open, `因子 ${row.label} 轻摘要`, factorDetailBody(row))}`;
  }

  /* ---------- Empty state ---------- */
  function emptyState(kind, title, text) {
    return `<div class="empty-state">
  <span class="empty-icon" aria-hidden="true">${SEARCH_ICON}</span>
  <strong>${esc(title)}</strong>
  <p>${esc(text)}</p>
  <button class="btn btn-xs btn-ghost" type="button" data-clear="${kind}">清除筛选</button>
</div>`;
  }

  /* ---------- Filtering + rendering ---------- */
  function filteredBacktests() {
    const q = state.bt.query.trim().toLowerCase();
    return backtests.filter((row) => {
      if (state.bt.status !== "all" && row.status !== state.bt.status) return false;
      if (!q) return true;
      const hay = [row.name, row.sub, row.symbol, row.interval, row.venue, row.kindLabel].join(" ").toLowerCase();
      return hay.indexOf(q) !== -1;
    });
  }
  function filteredFactors() {
    const q = state.fa.query.trim().toLowerCase();
    return factors.filter((row) => {
      if (state.fa.status !== "all" && row.status !== state.fa.status) return false;
      if (!q) return true;
      const hay = [row.label, row.name, row.category].join(" ").toLowerCase();
      return hay.indexOf(q) !== -1;
    });
  }
  function renderBacktest() {
    const body = byId("btBody");
    if (!body) return;
    const rows = filteredBacktests();
    if (state.bt.expanded && !rows.some((row) => row.id === state.bt.expanded)) state.bt.expanded = null;
    body.innerHTML = rows.length
      ? rows.map((row) => backtestRowHtml(row)).join("")
      : emptyState("bt", "没有匹配的回测任务", "换个关键词，或清除当前筛选条件。");
    const total = backtests.length;
    const count = byId("btCount");
    if (count) count.textContent = rows.length ? (rows.length === 1 ? `显示 1 / 共 ${total}` : `显示 1–${rows.length} / 共 ${total}`) : `显示 0 / 共 ${total}`;
    const foot = byId("btFootCount");
    if (foot) foot.textContent = String(rows.length);
  }
  function renderFactor() {
    const body = byId("faBody");
    if (!body) return;
    const rows = filteredFactors();
    if (state.fa.expanded && !rows.some((row) => row.id === state.fa.expanded)) state.fa.expanded = null;
    body.innerHTML = rows.length
      ? rows.map((row) => factorRowHtml(row)).join("")
      : emptyState("fa", "没有匹配的因子", "换个关键词，或清除当前筛选条件。");
    const total = factors.length;
    const count = byId("faCount");
    if (count) count.textContent = rows.length ? (rows.length === 1 ? `显示 1 / 共 ${total}` : `显示 1–${rows.length} / 共 ${total}`) : `显示 0 / 共 ${total}`;
    const foot = byId("faFootCount");
    if (foot) foot.textContent = String(rows.length);
  }
  function syncChips(kind) {
    const group = kind === "bt" ? state.bt : state.fa;
    const selector = kind === "bt" ? "[data-bt-status]" : "[data-fa-status]";
    const attr = kind === "bt" ? "data-bt-status" : "data-fa-status";
    document.querySelectorAll(selector).forEach((chip) => {
      const on = chip.getAttribute(attr) === group.status;
      chip.classList.toggle("is-active", on);
      chip.setAttribute("aria-pressed", String(on));
    });
  }

  /* ---------- Expand / collapse (in-place, keeps CSS transition) ---------- */
  function syncExpanded(kind) {
    const body = byId(kind === "bt" ? "btBody" : "faBody");
    if (!body) return;
    const expanded = (kind === "bt" ? state.bt : state.fa).expanded;
    body.querySelectorAll(".data-row").forEach((row) => {
      const open = row.getAttribute("data-id") === expanded;
      row.classList.toggle("is-open", open);
      const btn = row.querySelector("[data-toggle-row]");
      if (btn) btn.setAttribute("aria-expanded", String(open));
    });
    body.querySelectorAll(".row-detail").forEach((detail) => {
      const open = detail.getAttribute("data-id") === expanded;
      detail.classList.toggle("is-open", open);
      detail.setAttribute("aria-hidden", String(!open));
      if (open) detail.removeAttribute("inert"); else detail.setAttribute("inert", "");
    });
  }
  function toggleRow(kind, id) {
    const group = kind === "bt" ? state.bt : state.fa;
    const body = byId(kind === "bt" ? "btBody" : "faBody");
    if (!body || !id) return;
    const detail = Array.from(body.querySelectorAll(".row-detail")).find((el) => el.getAttribute("data-id") === id);
    const hadFocus = !!detail && detail.contains(document.activeElement);
    const closing = group.expanded === id;
    group.expanded = closing ? null : id;
    syncExpanded(kind);
    if (closing && hadFocus) {
      const row = Array.from(body.querySelectorAll(".data-row")).find((el) => el.getAttribute("data-id") === id);
      const btn = row && row.querySelector("[data-toggle-row]");
      if (btn) btn.focus();
    }
  }
  function clearFilter(kind) {
    if (kind === "bt") {
      state.bt.query = "";
      state.bt.status = "all";
      if (byId("btSearch")) byId("btSearch").value = "";
      syncChips("bt");
      renderBacktest();
    } else {
      state.fa.query = "";
      state.fa.status = "all";
      if (byId("faSearch")) byId("faSearch").value = "";
      syncChips("fa");
      renderFactor();
    }
  }

  /* ---------- Toast ---------- */
  let toastTimer = null;
  function showToast(message) {
    const toast = byId("toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("is-show");
    if (toastTimer) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove("is-show"), 2400);
  }

  /* ---------- View switching ---------- */
  function setView(view, options) {
    const opts = options || {};
    if (!VIEW_META[view]) view = "backtest";
    state.view = view;
    document.querySelectorAll("[data-view-panel]").forEach((panel) => {
      const on = panel.getAttribute("data-view-panel") === view;
      panel.hidden = !on;
      panel.classList.toggle("is-active", on);
    });
    document.querySelectorAll(".side-nav [data-view]").forEach((btn) => {
      const on = btn.getAttribute("data-view") === view;
      btn.classList.toggle("is-active", on);
      if (on) btn.setAttribute("aria-current", "page"); else btn.removeAttribute("aria-current");
    });
    document.querySelectorAll(".view-switch [data-view]").forEach((tab) => {
      const on = tab.getAttribute("data-view") === view;
      tab.classList.toggle("is-active", on);
      tab.setAttribute("aria-selected", String(on));
      tab.tabIndex = on ? 0 : -1;
    });
    const meta = VIEW_META[view];
    const crumb = byId("crumbCurrent");
    if (crumb) crumb.textContent = meta.crumb;
    document.title = meta.title;
    if (!opts.fromHash) {
      try { window.history.replaceState(null, "", "#" + view); } catch (error) { /* ignore in restricted contexts */ }
    }
    if (!opts.noScroll) window.scrollTo(0, 0);
  }

  /* ---------- Wiring ---------- */
  function initCounts() {
    const set = (id, value) => { const el = byId(id); if (el) el.textContent = String(value); };
    set("sideBtCount", backtests.length);
    set("sideFaCount", factors.length);
    set("btSubCount", backtests.length);
    set("faSubCount", factors.length);
    set("faLiveCount", factors.filter((row) => row.status === "live").length);
    set("faDiscCount", factors.filter((row) => row.status === "discovered").length);
  }
  function bindEvents() {
    const btSearch = byId("btSearch");
    if (btSearch) btSearch.addEventListener("input", () => { state.bt.query = btSearch.value; renderBacktest(); });
    const faSearch = byId("faSearch");
    if (faSearch) faSearch.addEventListener("input", () => { state.fa.query = faSearch.value; renderFactor(); });

    ["bt", "fa"].forEach((kind) => {
      const body = byId(kind === "bt" ? "btBody" : "faBody");
      if (!body) return;
      body.addEventListener("click", (event) => {
        if (event.target.closest("[data-demo-action]") || event.target.closest("[data-clear]")) return;
        if (event.target.closest(".detail-panel")) return;
        const row = event.target.closest(".data-row");
        if (!row || !body.contains(row)) return;
        toggleRow(kind, row.getAttribute("data-id"));
      });
    });

    document.addEventListener("click", (event) => {
      const actionEl = event.target.closest("[data-demo-action]");
      if (actionEl) { showToast(actionEl.getAttribute("data-demo-action")); return; }
      const clearEl = event.target.closest("[data-clear]");
      if (clearEl) { clearFilter(clearEl.getAttribute("data-clear")); return; }
      const viewEl = event.target.closest("[data-view]");
      if (viewEl) { setView(viewEl.getAttribute("data-view")); return; }
      const btChip = event.target.closest("[data-bt-status]");
      if (btChip) { state.bt.status = btChip.getAttribute("data-bt-status"); syncChips("bt"); renderBacktest(); return; }
      const faChip = event.target.closest("[data-fa-status]");
      if (faChip) { state.fa.status = faChip.getAttribute("data-fa-status"); syncChips("fa"); renderFactor(); }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key !== "Escape") return;
      const kind = state.view === "backtest" ? "bt" : "fa";
      const group = kind === "bt" ? state.bt : state.fa;
      if (group.expanded) toggleRow(kind, group.expanded);
    });

    const tablist = document.querySelector(".view-switch");
    if (tablist) {
      tablist.addEventListener("keydown", (event) => {
        const tabs = Array.from(tablist.querySelectorAll("[data-view]"));
        const index = tabs.indexOf(document.activeElement);
        if (index === -1) return;
        let next = null;
        if (event.key === "ArrowRight") next = (index + 1) % tabs.length;
        else if (event.key === "ArrowLeft") next = (index - 1 + tabs.length) % tabs.length;
        else if (event.key === "Home") next = 0;
        else if (event.key === "End") next = tabs.length - 1;
        if (next === null) return;
        event.preventDefault();
        tabs[next].focus();
        setView(tabs[next].getAttribute("data-view"));
      });
    }

    window.addEventListener("hashchange", () => {
      const view = window.location.hash.replace("#", "").toLowerCase();
      if (VIEW_META[view] && view !== state.view) setView(view, { fromHash: true });
    });
  }

  function init() {
    initCounts();
    renderBacktest();
    renderFactor();
    syncChips("bt");
    syncChips("fa");
    bindEvents();
    const hash = window.location.hash.replace("#", "").toLowerCase();
    const initial = VIEW_META[hash] ? hash : "backtest";
    setView(initial, { fromHash: true, noScroll: true });
  }

  init();
})();
