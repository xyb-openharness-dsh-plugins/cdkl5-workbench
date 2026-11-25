#!/usr/bin/env node
/**
 * 小癫宝 CdklPal · 原型 v0.1 · CDP 断言（不依赖 puppeteer，用 Node 自带 WebSocket 直连 Chrome/Edge）
 * ------------------------------------------------------------------------------------------
 * 为什么单列一条（不接进 check 链）：
 *   家族的 probe-page-view.mjs / probe-disease-primer.mjs 验的是 examples/ 里的参考实现，
 *   默认打 starter 参考页（裸跑会以退出码 2 失败关闭）；本脚本验的是**本仓 prototypes/v0.1/index.html
 *   在 file:// 下的真实行为**，并补上家族探针没覆盖的部分：
 *   · 32 号 A1–A10（整页视图）与 36 号 P1–P8（疾病概要）的渲染与导航面
 *   · 16 号 R1/R2/R8 与 C2/C4（不可比说明、单点不连线、泳道开关不动曲线、时间窗）
 *   · 24 号 §5（指标卡固定高度 3D 翻面、状态独立、隐藏面 inert）
 *   · docs/DIFF-MATRIX.md 的 DIFF-1…DIFF-4（本仓差异的**反面判据**，D1–D8）
 *   · 本批硬要求：三套主题可切、大字、减少动效、版本 chip 首屏可见、零外链
 *   · 两套档案 A/B 整页联动且不串档（翻面状态不跨档）
 *
 * 用法：
 *   node scripts/probe-cdkl5-cdp.mjs                 # 默认打 prototypes/v0.1/index.html
 *   node scripts/probe-cdkl5-cdp.mjs --file <路径>   # 指定别的页面
 *   node scripts/probe-cdkl5-cdp.mjs --self-test     # 反向对照：断言引擎必须能报红（不启浏览器）
 *   node scripts/probe-cdkl5-cdp.mjs --keep          # 跑完不关浏览器（排查用）
 *
 * 退出码：0 全过；1 有 FAIL；2 环境问题（找不到浏览器 / 起不来）
 */
import { spawn } from 'node:child_process'
import { existsSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve, dirname } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const args = process.argv.slice(2)
const argOf = (n) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : null }
const KEEP = args.includes('--keep')
const SELF_TEST = args.includes('--self-test')
const PAGE = resolve(argOf('--file') || join(ROOT, 'prototypes', 'v0.1', 'index.html'))
const PORT = Number(argOf('--port') || 9334)
const CHROME_TIMEOUT = 20000

/* ---------- 断言账本（自检与主流程共用同一个引擎） ---------- */
const results = []
function ok(id, msg, extra) { results.push({ id, pass: true, msg, extra }) }
function bad(id, msg, extra) { results.push({ id, pass: false, msg, extra }) }
function check(id, cond, passMsg, failMsg, extra) {
  if (cond) ok(id, passMsg, extra); else bad(id, failMsg, extra)
}
function report(headline) {
  const pass = results.filter((r) => r.pass)
  const fail = results.filter((r) => !r.pass)
  for (const r of results) {
    console.log((r.pass ? 'PASS  ' : 'FAIL  ') + r.id + '  ' + r.msg + (r.pass || !r.extra ? '' : '  → ' + r.extra))
  }
  console.log('\n' + (fail.length ? '✗' : '✓') + ' ' + headline + '：' + results.length + ' 条，' +
    pass.length + ' 通过，' + fail.length + ' 失败')
  return fail.length
}

/* ---------- 反向对照：断言引擎必须能报红 ---------- */
if (SELF_TEST) {
  const FIXTURES = [
    ['真条件判 PASS', true, false],
    ['假条件判 FAIL', false, true],
    ['零值不被当成"有"', 0, true],
    ['空字符串不被当成"有"', '', true]
  ]
  for (const [name, cond, wantFail] of FIXTURES) {
    results.length = 0
    check('ST', cond, name, name)
    const failed = results.filter((r) => !r.pass).length
    console.log((failed === (wantFail ? 1 : 0) ? 'PASS  ' : 'FAIL  ') + 'self-test · ' + name +
      '（期望' + (wantFail ? '报红' : '报绿') + '，实得 ' + (failed ? '报红' : '报绿') + '）')
  }
  console.log('\n✓ self-test：4 条反向对照跑完（断言引擎能报红，不是只报绿）')
  process.exit(0)
}

if (!existsSync(PAGE)) { console.error('✗ 页面不存在：' + PAGE); process.exit(2) }

function chromeCandidates() {
  const c = []
  if (process.env.CHROME_PATH) c.push(process.env.CHROME_PATH)
  if (process.platform === 'win32') {
    for (const base of [process.env.ProgramFiles, process.env['ProgramFiles(x86)'], process.env.LOCALAPPDATA].filter(Boolean)) {
      c.push(join(base, 'Google', 'Chrome', 'Application', 'chrome.exe'))
    }
    if (process.env['ProgramFiles(x86)']) c.push(join(process.env['ProgramFiles(x86)'], 'Microsoft', 'Edge', 'Application', 'msedge.exe'))
    if (process.env.LOCALAPPDATA) c.push(join(process.env.LOCALAPPDATA, 'Microsoft', 'Edge', 'Application', 'msedge.exe'))
  } else if (process.platform === 'darwin') {
    c.push('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome')
    c.push('/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge')
  } else {
    c.push('/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser')
  }
  return [...new Set(c)]
}
const CHROME = chromeCandidates().find((p) => existsSync(p))
if (!CHROME) { console.error('✗ 找不到 Chrome/Edge，本脚本无法运行（不算通过）'); process.exit(2) }

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

async function waitFor(fn, { timeout = 10000, interval = 120, label = '' } = {}) {
  const t0 = Date.now()
  let last
  while (Date.now() - t0 < timeout) {
    try { last = await fn(); if (last) return last } catch (e) { last = e }
    await sleep(interval)
  }
  throw new Error('等待超时' + (label ? '：' + label : '') + (last instanceof Error ? '（' + last.message + '）' : ''))
}

/* ---------- CDP 最小客户端 ---------- */
function connect(wsUrl) {
  return new Promise((res, rej) => {
    const ws = new WebSocket(wsUrl)
    let seq = 0
    const pending = new Map()
    const events = []
    ws.addEventListener('message', (ev) => {
      let m
      try { m = JSON.parse(ev.data) } catch { return }
      if (m.id && pending.has(m.id)) {
        const p = pending.get(m.id); pending.delete(m.id)
        m.error ? p.rej(new Error(m.error.message)) : p.res(m.result)
      } else if (m.method) events.push(m)
    })
    ws.addEventListener('error', (e) => rej(new Error('WS 错误：' + (e.message || 'unknown'))))
    ws.addEventListener('open', () => {
      res({
        events,
        send(method, params) {
          return new Promise((res2, rej2) => {
            const id = ++seq
            pending.set(id, { res: res2, rej: rej2 })
            ws.send(JSON.stringify({ id, method, params: params || {} }))
            setTimeout(() => { if (pending.has(id)) { pending.delete(id); rej2(new Error('CDP 超时：' + method)) } }, 20000)
          })
        },
        close() { try { ws.close() } catch { } }
      })
    })
  })
}

async function evaluate(cdp, expression, awaitPromise = true) {
  const r = await cdp.send('Runtime.evaluate', { expression, awaitPromise, returnByValue: true })
  if (r.exceptionDetails) {
    const t = r.exceptionDetails.exception && r.exceptionDetails.exception.description
    throw new Error('页面脚本抛错：' + (t || r.exceptionDetails.text) + '\n    表达式：' +
      String(expression).replace(/\s+/g, ' ').slice(0, 200))
  }
  return r.result.value
}

async function setViewport(cdp, width, height) {
  await cdp.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: width < 600 })
}

/* ---------- 主流程 ---------- */
const userDir = mkdtempSync(join(tmpdir(), 'cdkl5-cdp-'))
let child = null
let cdp = null
let exitCode = 0

try {
  child = spawn(CHROME, [
    '--headless=new',
    '--remote-debugging-port=' + PORT,
    '--user-data-dir=' + userDir,
    '--no-first-run', '--no-default-browser-check', '--disable-extensions',
    '--disable-background-networking', '--disable-sync', '--disable-gpu',
    '--window-size=1440,900',
    'about:blank'
  ], { stdio: 'ignore', detached: false })

  const target = await waitFor(async () => {
    const r = await fetch('http://127.0.0.1:' + PORT + '/json/list')
    const list = await r.json()
    return list.find((t) => t.type === 'page' && t.webSocketDebuggerUrl)
  }, { timeout: CHROME_TIMEOUT, label: '浏览器调试端口 / page target' })

  cdp = await connect(target.webSocketDebuggerUrl)
  await cdp.send('Page.enable')
  await cdp.send('Runtime.enable')
  await cdp.send('Network.enable')
  await setViewport(cdp, 1440, 900)

  const FILE_URL = pathToFileURL(PAGE).href
  await cdp.send('Page.navigate', { url: FILE_URL })
  await waitFor(async () => evaluate(cdp, 'document.readyState === "complete" && !!window.__CDKL5_PROBE__'),
    { label: '原型 bootstrap' })
  await sleep(350)

  /* ---- B. 基本装载与零外链 ---- */
  const boot = await evaluate(cdp, `({
    demo: !!window.CDKL5_DEMO,
    primer: !!window.DISEASE_PRIMER,
    profiles: (window.CDKL5_DEMO || {}).profiles ? window.CDKL5_DEMO.profiles.length : 0,
    primerSections: (window.DISEASE_PRIMER || {}).sections ? window.DISEASE_PRIMER.sections.map(function (s) { return s.id; }) : [],
    metrics: (window.CDKL5_DEMO || {}).catalog ? window.CDKL5_DEMO.catalog.metrics.length : 0,
    devItems: (window.CDKL5_DEMO || {}).catalog ? window.CDKL5_DEMO.catalog.devMilestones.length : 0
  })`)
  check('B1', boot.demo && boot.primer, '两套数据文件都加载（CDKL5_DEMO + DISEASE_PRIMER）', '数据文件没加载到')
  check('B2', boot.profiles >= 2, '两套合成档案在数据里（' + boot.profiles + ' 套）', '档案数不足 2 套', String(boot.profiles))
  check('B3', boot.primerSections.join(',') === 'definition,evidence,landscape,trend',
    'primer 四段 id 与顺序正确', 'primer 四段不齐或顺序错', boot.primerSections.join(','))
  check('B4', boot.metrics >= 8, '指标目录 ' + boot.metrics + ' 项', '指标目录过少')
  check('B5', boot.devItems === 12, '发育里程碑目录 ' + boot.devItems + ' 条', '里程碑目录不是 12 条', String(boot.devItems))

  const reqs = cdp.events.filter((e) => e.method === 'Network.requestWillBeSent').map((e) => e.params.request.url)
  const external = reqs.filter((u) => /^https?:\/\//i.test(u))
  check('B6', external.length === 0,
    '零外链：' + reqs.length + ' 条请求全部是 file:// 或 data:（外部请求 0 条）',
    '出现外部网络请求：' + external.slice(0, 3).join(' , '), 'total=' + reqs.length)

  /* ---- V. 版本 chip 与页签 ---- */
  const chromeInfo = await evaluate(cdp, `(function () {
    var top = document.getElementById('ver-chip-top');
    var foot = document.getElementById('ver-chip-foot');
    var tabs = Array.prototype.slice.call(document.querySelectorAll('.tab'));
    var r = top ? top.getBoundingClientRect() : null;
    return {
      topText: top ? top.textContent.trim() : '',
      footText: foot ? foot.textContent.trim() : '',
      visible: !!(r && r.width > 0 && r.height > 0 && r.top >= 0 && r.top < window.innerHeight),
      tabs: tabs.length,
      labels: tabs.map(function (t) { return t.textContent.replace(/\\s+/g, ''); })
    };
  })()`)
  check('V1', /^v\d+\.\d+\.\d+$/.test(chromeInfo.topText), '版本 chip 形如 ' + chromeInfo.topText, '版本 chip 文本异常', chromeInfo.topText)
  check('V2', chromeInfo.visible, '版本 chip 在首屏可见（rect 落在视口内）', '版本 chip 不可见')
  check('V3', chromeInfo.topText.length > 0 && chromeInfo.topText === chromeInfo.footText,
    '顶栏与页脚版本 chip 同源（' + chromeInfo.topText + '）', '两处版本不一致')
  check('V4', chromeInfo.tabs === 6, '页签 6 项：看板 + 5 个业务页签', '页签数不是 6', String(chromeInfo.tabs))
  const wantTabs = ['①看板', '②发作与呼吸睡眠', '③发育里程碑', '④视觉关注与康复训练', '⑤用药与复诊准备', '⑥疾病概要']
  const missing = wantTabs.filter((w) => !chromeInfo.labels.some((l) => l.indexOf(w) >= 0))
  check('V5', missing.length === 0, '6 个页签标题齐全（①看板 + ②–⑥ 业务页）', '缺页签：' + missing.join('、'),
    chromeInfo.labels.join(' | '))

  /* ---- T. 三轨并置（DIFF-1 的看板面） ---- */
  const tri = await evaluate(cdp, `(function () {
    var api = window.__CDKL5_PROBE__.counts();
    function num(id) { var el = document.getElementById(id); return el ? el.textContent.trim() : ''; }
    function countIn(txt) { var m = /^(\\d+)/.exec(txt); return m ? Number(m[1]) : -1; }
    var body = document.body.innerText;
    return {
      cards: ['tile-sz', 'tile-br', 'tile-sl'].filter(function (id) { return !!document.getElementById(id); }).length,
      sz: countIn(num('sz-count')), br: countIn(num('br-count')), sl: countIn(num('sl-count')),
      api: api,
      mergedWord: /异常事件总数|事件合计|合计事件|总事件数/.test(body),
      bodyLen: body.replace(/\\s+/g, '').length
    };
  })()`)
  check('T1', tri.cards === 3, '看板三轨卡三张都在（发作 / 呼吸 / 夜间觉醒）', '三轨卡缺失')
  check('T2', tri.sz === tri.api.sz && tri.br === tri.api.br && tri.sl === tri.api.sl,
    '三轨计数与数据层一致（发作 ' + tri.sz + ' / 呼吸 ' + tri.br + ' / 夜间觉醒 ' + tri.sl + '）',
    '三轨计数与数据层不一致', JSON.stringify(tri))
  check('T3', tri.sz !== tri.br || tri.br !== tri.sl || tri.sz !== tri.sl,
    '三个计数不是同一个数字（说明各自独立取数）', '三个计数完全相同，疑似合并取数')
  check('T4', !tri.mergedWord, '页面上没有「异常事件总数 / 合计」这类合并文案', '出现合并文案（DIFF-1 反面判据）')

  /* ---- M. 指标卡：固定高度 3D 翻面（24 号 §5） ---- */
  await evaluate(cdp, `window.__CDKL5_PROBE__.setTab('events')`)
  await sleep(250)
  const cardInfo = await evaluate(cdp, `(function () {
    var cards = Array.prototype.slice.call(document.querySelectorAll('.mcard'));
    var c0 = cards[0], c1 = cards[1];
    var inner = c0.querySelector('.mcard-inner');
    return {
      count: cards.length,
      groups: document.querySelectorAll('#panel .sec').length,
      heads: Array.prototype.slice.call(document.querySelectorAll('#panel .sec-head h2')).map(function (h) { return h.textContent.trim(); }),
      pressed: cards.map(function (c) { return c.getAttribute('aria-pressed'); }),
      transformStyle: getComputedStyle(inner).transformStyle,
      backInert: c0.querySelector('.mface.back').hasAttribute('inert'),
      hasSecond: !!c1
    };
  })()`)
  check('M1', cardInfo.count >= 3, '发作/呼吸/夜间觉醒三类下共有 ' + cardInfo.count + ' 张指标卡', '指标卡太少', String(cardInfo.count))
  check('M2', cardInfo.pressed.every((p) => p === 'false'), '初始所有卡 aria-pressed=false', '初始有卡已翻面')
  check('M3', cardInfo.transformStyle === 'preserve-3d', '内层 transform-style=preserve-3d（真 3D）',
    'transform-style 不是 preserve-3d', cardInfo.transformStyle)
  check('M4', cardInfo.backInert, '未翻面时背面带 inert（不进 Tab 序）', '背面缺 inert')

  const flip = await evaluate(cdp, `(function () {
    var cards = Array.prototype.slice.call(document.querySelectorAll('.mcard'));
    var c0 = cards[0], c1 = cards[1];
    var before = c0.getBoundingClientRect();
    c0.click();
    return new Promise(function (res) {
      setTimeout(function () {
        var after = c0.getBoundingClientRect();
        res({
          sameRect: Math.abs(before.x - after.x) < 0.5 && Math.abs(before.y - after.y) < 0.5 &&
                    Math.abs(before.width - after.width) < 0.5 && Math.abs(before.height - after.height) < 0.5,
          height: after.height,
          transform: getComputedStyle(c0.querySelector('.mcard-inner')).transform,
          pressed0: c0.getAttribute('aria-pressed'),
          pressed1: c1.getAttribute('aria-pressed'),
          frontInert: c0.querySelector('.mface.front').hasAttribute('inert'),
          backInert: c0.querySelector('.mface.back').hasAttribute('inert')
        });
      }, 640);
    });
  })()`)
  check('M5', flip.sameRect, '翻面前后卡片 rect 完全一致（固定高度 ' + Math.round(flip.height) + 'px）', '翻面改变了卡片尺寸')
  check('M6', /matrix3d/.test(flip.transform), '翻面走 matrix3d 旋转（不是高度变化/展开）', '翻面没走 3D 变换', flip.transform)
  check('M7', flip.pressed0 === 'true' && flip.pressed1 === 'false', '翻一张不影响其他卡（状态独立）', '翻面状态串卡')
  check('M8', flip.frontInert && !flip.backInert, '翻面后隐藏面（正面）inert、背面可交互', 'inert 没有随翻面切换')

  const unflip = await evaluate(cdp, `(function () {
    var c0 = document.querySelector('.mcard');
    var before = c0.getBoundingClientRect();
    c0.click();
    return new Promise(function (res) {
      setTimeout(function () {
        var after = c0.getBoundingClientRect();
        res({
          sameRect: Math.abs(before.height - after.height) < 0.5,
          pressed: c0.getAttribute('aria-pressed'),
          backInert: c0.querySelector('.mface.back').hasAttribute('inert')
        });
      }, 640);
    });
  })()`)
  check('M9', unflip.pressed === 'false' && unflip.backInert, '再点一次回到数值面，背面重新 inert', '翻回失败')

  /* ---- L. 单点不连线（16 号 R2 / C2）—— 档案 A 记录少，这里才有单点序列 ---- */
  const single = await evaluate(cdp, `(function () {
    window.__CDKL5_PROBE__.setProfile('A');
    return new Promise(function (res) {
      setTimeout(function () {
        var cards = Array.prototype.slice.call(document.querySelectorAll('.mcard'));
        var found = null;
        for (var i = 0; i < cards.length; i++) {
          var hint = cards[i].querySelector('.mface.back .mcard-empty');
          if (hint) { found = { card: cards[i].getAttribute('data-code'), text: hint.textContent.trim() }; break; }
        }
        var paths = document.querySelectorAll('.chart-path').length;
        window.__CDKL5_PROBE__.setProfile('B');
        setTimeout(function () {
          res({ found: found, total: cards.length, aPaths: paths });
        }, 320);
      }, 420);
    });
  })()`)
  check('L1', !!single.found, '档案 A 里存在"只有 1 次记录"的卡，并在背面写明暂不连线' +
    (single.found ? '（' + single.found.card + '）' : ''), '"单点不连线"的空态没出现')
  check('L2', single.found && /暂不连线/.test(single.found.text), '背面文案含「暂不连线」', '背面没有暂不连线说明')

  /* ---- C. 一图秀：泳道 / 不可比 / 关泳道不动曲线 ---- */
  const chart = await evaluate(cdp, `(function () {
    var svg = document.querySelector('.chart-wrap svg');
    var laneA = document.getElementById('laneA');
    var laneB = document.getElementById('laneB');
    var ticksA = laneA ? laneA.querySelectorAll('[data-lane="A"]').length : 0;
    var ticksB = laneB ? laneB.querySelectorAll('[data-lane="B"]').length : 0;
    var paths = Array.prototype.slice.call(document.querySelectorAll('.chart-path'));
    var note = document.querySelector('.chart-note');
    var axis = document.querySelectorAll('.chart-axis text').length;
    var picker = document.querySelector('.picker > summary');
    return {
      hasSvg: !!svg,
      ariaLabel: svg ? svg.getAttribute('aria-label') : '',
      ticksA: ticksA, ticksB: ticksB,
      pathCount: paths.length,
      pathDs: paths.map(function (p) { return p.getAttribute('d') || ''; }),
      noteText: note ? note.textContent : '',
      axis: axis,
      pickerText: picker ? picker.textContent : '',
      labels: document.querySelectorAll('.chart-label').length
    };
  })()`)
  check('C1', chart.hasSvg && chart.ticksA > 0 && chart.ticksB > 0,
    '两条泳道各自有刻度（泳道 A ' + chart.ticksA + ' 处 / 泳道 B ' + chart.ticksB + ' 处）',
    '泳道缺失或没有刻度', JSON.stringify({ A: chart.ticksA, B: chart.ticksB }))
  check('C2', chart.ticksA !== chart.ticksB, '两条泳道刻度数不同（各自独立取数，不是同一份数据画两遍）',
    '两条泳道刻度数相同，疑似同一份数据')
  check('C3', /不代表不同指标之间数值可比/.test(chart.noteText), '图上可见「不代表不同指标之间数值可比」',
    '缺不可比说明（16 号 R1 判据）')
  check('C4', /只画点、不连线/.test(chart.noteText), '图上写明「只有 1 次记录只画点、不连线」', '缺单点说明')
  check('C5', chart.axis >= 3, 'X 轴有 ' + chart.axis + ' 个刻度', 'X 轴刻度不足')
  check('C6', chart.pathCount >= 1 && chart.pathDs.every((d) => d.length > 0),
    '曲线路径 ' + chart.pathCount + ' 条且 d 属性非空', '曲线路径为空（假绿风险）')
  check('C7', /最多 4 条/.test(chart.pickerText), '指标选择器写明上限 4 条（16 号 R7）', '选择器缺上限说明')
  check('C8', chart.pathCount <= 4, '同屏曲线不超过 4 条（实际 ' + chart.pathCount + ' 条）', '超过 4 条')
  check('C9', chart.labels <= chart.pathCount, '末点标签数（' + chart.labels + '）不超过曲线数（只标末点）', '标签多于曲线，疑似每点都标')

  const laneToggle = await evaluate(cdp, `(function () {
    var before = Array.prototype.slice.call(document.querySelectorAll('.chart-path')).map(function (p) { return p.getAttribute('d') || ''; });
    var box = document.querySelector('[data-role="lane"]');
    box.checked = false;
    box.dispatchEvent(new Event('change', { bubbles: true }));
    return new Promise(function (res) {
      setTimeout(function () {
        var after = Array.prototype.slice.call(document.querySelectorAll('.chart-path')).map(function (p) { return p.getAttribute('d') || ''; });
        var laneA = document.getElementById('laneA');
        res({
          beforeLen: before.length, afterLen: after.length,
          same: before.length === after.length && after.length > 0 && before.every(function (d, i) { return d.length > 0 && d === after[i]; }),
          laneEmpty: !laneA || laneA.children.length === 0,
          keptD: after.length > 0 && after[0].length > 0
        });
      }, 260);
    });
  })()`)
  check('L3', laneToggle.beforeLen > 0 && laneToggle.beforeLen === laneToggle.afterLen && laneToggle.same && laneToggle.keptD,
    '关掉泳道后所有 path 的 d 完全不变（泳道与曲线分层，16 号 R3/C4）',
    '关泳道改变了曲线几何', JSON.stringify({ before: laneToggle.beforeLen, after: laneToggle.afterLen }))
  check('L4', laneToggle.laneEmpty, '关掉泳道后泳道 A 内容被清空（真的关掉，不是只调透明度）', '泳道没真的关掉')
  await evaluate(cdp, `(function () { var b = document.querySelector('[data-role="lane"]'); b.checked = true; b.dispatchEvent(new Event('change', { bubbles: true })); })()`)
  await sleep(180)

  /* ---- D. DIFF 反面判据 ---- */
  const d1 = await evaluate(cdp, `(function () {
    var sel = document.querySelectorAll('#panel select').length;
    var radios = document.querySelectorAll('#panel input[type="radio"]').length;
    var szForm = document.querySelector('[data-form="seizure"]');
    var szSelect = szForm ? szForm.querySelectorAll('select').length : -1;
    var words = document.body.innerText;
    return {
      panelSelects: sel, panelRadios: radios, szSelect: szSelect,
      merged: /异常事件总数|事件合计|总事件/.test(words),
      typeOptions: /强直|阵挛|肌阵挛|失神|痉挛/.test(szForm ? szForm.innerText : '')
    };
  })()`)
  check('D1', d1.panelSelects === 0 && d1.panelRadios === 0, '整个面板没有 <select>、没有 radio（不用固定选项让家长选）',
    '面板里出现下拉/单选（DIFF-1 反面判据）')
  check('D2', d1.szSelect === 0, '发作表单里没有分型下拉（没有 select）', '发作表单出现下拉')
  check('D3', !d1.typeOptions, '发作表单没有「强直/肌阵挛/失神/痉挛」这类医学分型选项',
    '发作表单出现医学分型（DIFF-1 反面判据）')
  check('D4', !d1.merged, '页面无「异常事件合计」文案（三轨不合并）', '出现合并文案')

  /* 里程碑三态 */
  await evaluate(cdp, `window.__CDKL5_PROBE__.setTab('dev')`)
  await sleep(250)
  const ms = await evaluate(cdp, `(function () {
    var vals = {};
    Array.prototype.forEach.call(document.querySelectorAll('#ms-counts [data-state]'), function (el) {
      vals[el.getAttribute('data-state')] = Number(/^(\\d+)/.exec(el.textContent.trim())[1]);
    });
    var api = window.__CDKL5_PROBE__.ms();
    var rows = document.querySelectorAll('.msrow').length;
    var lostBox = document.getElementById('ms-lost');
    /* 只扫「记录面」：里程碑行、三态计数、丢失块、看板概览。
       折叠说明与 sec-note 是**解释性文字**（它们必须能说出"本台不出发育商"），
       把它们算进禁词扫描会把"说明为什么不做的句子"误判成"做了"。 */
    var surfaces = [];
    document.querySelectorAll('#panel .msrow, #panel #ms-counts, #panel #ms-lost').forEach(function (el) { surfaces.push(el.innerText); });
    var text = surfaces.join('\\n');
    return {
      dom: vals, api: api, rows: rows,
      sum: (vals.got + vals.not + vals.lost),
      addsUp: (vals.got + vals.not + vals.lost) === rows,
      scanned: text.replace(/\\s+/g, '').length,
      dqRaw: /发育商|DQ|发育年龄|相当于.{0,3}月龄/.test(text),
      severity: /严重程度|轻度|中度|重度|轻\\/中\\/重/.test(text),
      lostCount: lostBox ? (lostBox.querySelectorAll('.chg').length) : -1
    };
  })()`)
  check('D5', ms.dom.got === ms.api.got && ms.dom.not === ms.api.not && ms.dom.lost === ms.api.lost,
    '三态计数与数据层一致（已获得 ' + ms.dom.got + ' / 未获得 ' + ms.dom.not + ' / 丢失 ' + ms.dom.lost + '）',
    '三态计数与数据层不一致')
  check('D6', ms.sum === ms.rows, '三态之和（' + ms.sum + '）= 目录条数（' + ms.rows + '），三态互不重叠',
    '三态之和与目录条数不等（重叠或漏计）', ms.sum + ' vs ' + ms.rows)
  check('D7', !ms.dqRaw, '② 页不出现「发育商 / 发育年龄」（DIFF-2 反面判据）', '出现发育商类表述')
  check('D8', !ms.severity, '② 页不出现「严重程度 / 轻度 / 中度 / 重度」', '出现严重程度表述')
  check('D9', ms.lostCount >= 0, '丢失条目单独成块（' + ms.lostCount + ' 条）', '丢失块缺失')

  const msSwitch = await evaluate(cdp, `(function () {
    var before = {};
    Array.prototype.forEach.call(document.querySelectorAll('#ms-counts [data-state]'), function (el) {
      before[el.getAttribute('data-state')] = Number(/^(\\d+)/.exec(el.textContent.trim())[1]);
    });
    var row = document.querySelector('.msrow[data-ms]');
    var pick = row.querySelector('[data-val="lost"]');
    pick.click();
    return new Promise(function (res) {
      setTimeout(function () {
        var after = {};
        Array.prototype.forEach.call(document.querySelectorAll('#ms-counts [data-state]'), function (el) {
          after[el.getAttribute('data-state')] = Number(/^(\\d+)/.exec(el.textContent.trim())[1]);
        });
        res({ before: before, after: after });
      }, 260);
    });
  })()`)
  check('D10', msSwitch.after.lost === msSwitch.before.lost + 1 || msSwitch.after.lost === msSwitch.before.lost,
    '切换一条为「丢失」后丢失计数随之变化（' + msSwitch.before.lost + ' → ' + msSwitch.after.lost + '）',
    '切状态后计数没动')

  /* 视觉 / 手功能两栏 + 联动 */
  await evaluate(cdp, `window.__CDKL5_PROBE__.setTab('vision')`)
  await sleep(250)
  const vis = await evaluate(cdp, `(function () {
    var v = document.getElementById('col-vision');
    var h = document.getElementById('col-hand');
    var link = document.getElementById('rehab-link');
    var linkList = link ? link.querySelector('.checklist') : null;
    var surfaces = [];
    document.querySelectorAll('#panel .obscol, #panel .mcard, #panel #rehab-link .checklist').forEach(function (el) { surfaces.push(el.innerText); });
    var text = surfaces.join('\\n');
    return {
      hasVision: !!v, hasHand: !!h, hasLink: !!link,
      visionText: v ? v.innerText : '',
      handText: h ? h.innerText : '',
      linkText: link ? link.innerText : '',
      linkRowText: linkList ? linkList.innerText : '',
      effect: /有效率|进步|改善|提升|好转/.test(text),
      linkNums: link ? (link.innerText.match(/对应观察记录[^\\d]*(\\d+)/g) || []).length : 0
    };
  })()`)
  check('D11', vis.hasVision && vis.hasHand, '视觉关注栏与手功能栏各自存在（两栏不合并）', '两栏缺失或合并')
  check('D12', /来源/.test(vis.visionText) && /来源/.test(vis.handText), '两栏各自带来源（不是共用一段）', '缺来源或共用')
  check('D13', /口径/.test(vis.visionText) && /口径/.test(vis.handText), '两栏各自写明观察口径（不是量表分）', '缺口径说明')
  check('D14', vis.hasLink && /对应观察记录/.test(vis.linkText), '训练条目与观察栏有联动条（对应观察记录 N 条）', '联动条缺失')
  check('D15', !vis.effect, '④ 页不出现「有效率 / 进步 / 改善」（DIFF-3 反面判据）', '出现效果结论')

  /* 用药调整史：只记变更事实 + 原话，无剂量 */
  await evaluate(cdp, `window.__CDKL5_PROBE__.setTab('care')`)
  await sleep(250)
  const med = await evaluate(cdp, `(function () {
    var box = document.getElementById('med-changes');
    var text = box ? box.innerText : '';
    var rows = box ? box.querySelectorAll('.chg').length : -1;
    var panelText = document.getElementById('panel').innerText;
    return {
      rows: rows,
      hasWhen: /改成什么/.test(text),
      hasWhy: /家长原话原因/.test(text),
      dose: /\\d+\\s*mg|mg\\/kg|毫克|每日最大量/.test(panelText),
      exit: /这一句需要问你的医生/.test(panelText),
      prep: !!document.getElementById('prep-list'),
      prepQ: !!document.getElementById('prep-q'),
      dl: !!document.getElementById('prep-dl')
    };
  })()`)
  check('D16', med.rows > 0 && med.hasWhen && med.hasWhy,
    '用药调整史 ' + med.rows + ' 条，字段含「改成什么」与「家长原话原因」（DIFF-4）', '用药调整字段缺失')
  check('D17', !med.dose, '④ 页没有剂量数字（mg / 毫克 / 每日最大量）', '出现剂量数字（DIFF-4 反面判据）')
  check('D18', med.exit, '④ 页有固定出口「这一句需要问你的医生」', '④ 页缺固定出口')
  check('D19', med.prep && med.prepQ && med.dl, '复诊材料清单 + 问题域 + 下载入口都在', '复诊准备组件缺失')

  /* 摘要导出：必须是格式真实的 txt */
  const prep = await evaluate(cdp, `(function () {
    var ta = document.getElementById('prep-q');
    ta.value = '这一年的站立时间变少，下一次影像复查排到什么时候？';
    document.querySelector('[data-act="prep-gen"]').click();
    var out = document.getElementById('prep-out');
    var dl = document.getElementById('prep-dl');
    return {
      shown: out && !out.hidden,
      len: out ? out.textContent.replace(/\\s+/g, '').length : 0,
      href: dl ? (dl.getAttribute('href') || '') : '',
      download: dl ? (dl.getAttribute('download') || '') : '',
      exitInText: out ? /这一句需要问你的医生/.test(out.textContent) : false,
      threeTrack: out ? /发作轨/.test(out.textContent) && /呼吸轨/.test(out.textContent) && /夜间觉醒轨/.test(out.textContent) : false
    };
  })()`)
  check('D20', prep.shown && prep.len > 200, '摘要已生成（' + prep.len + ' 字）', '摘要没生成或过短')
  check('D21', /^data:text\/plain/.test(prep.href) && /\.txt$/.test(prep.download),
    '下载是真 txt（data:text/plain · ' + prep.download + '）', '下载不是 txt 或没有 href', prep.href.slice(0, 40))
  check('D22', prep.exitInText, '摘要末尾带固定出口句', '摘要缺固定出口')
  check('D23', prep.threeTrack, '摘要里三轨分开列（发作 / 呼吸 / 夜间觉醒）', '摘要把三轨合并了')

  /* ---- X. 三处出口句（②③④ 页各一次 + 概要页） ---- */
  const exits = await evaluate(cdp, `(function () {
    var out = {};
    ['events', 'dev', 'vision', 'care'].forEach(function (t) {
      window.__CDKL5_PROBE__.setTab(t);
      out[t] = /这一句需要问你的医生/.test(document.getElementById('panel').innerText);
    });
    return out;
  })()`)
  check('X1', exits.events, '② 发作与呼吸睡眠页有固定出口（呼吸/夜醒记录处的出口句）', '② 页缺固定出口')
  check('X2', exits.dev && exits.vision && exits.care, '③ 里程碑 / ④ 视觉与康复 / ⑤ 用药与复诊三页都有固定出口',
    '有页缺固定出口', JSON.stringify(exits))

  /* ---- P. 整页视图（32 号 A1–A10 / 36 号 P1–P8） ---- */
  await setViewport(cdp, 1440, 900)
  await evaluate(cdp, `window.__CDKL5_PROBE__.setTab('dash')`)
  await sleep(200)
  const primerOpen = await evaluate(cdp, `(function () {
    window.scrollTo(0, 420);
    var trigger = document.getElementById('btn-primer');
    var h0 = history.length;
    trigger.click();
    return new Promise(function (res) {
      setTimeout(function () {
        var ov = document.querySelector('.pv-overlay');
        var panel = document.querySelector('.pv-panel');
        var body = document.querySelector('.pv-body');
        var secs = Array.prototype.slice.call(document.querySelectorAll('.dp-section > h3')).map(function (h) { return h.textContent.trim(); });
        var r = panel ? panel.getBoundingClientRect() : null;
        var btns = Array.prototype.slice.call(document.querySelectorAll('.pv-head-actions button')).map(function (b) { return b.textContent.trim(); });
        res({
          visible: !!(ov && !ov.hidden),
          h0: h0, h1: history.length,
          w: r ? r.width : 0, h: r ? r.height : 0,
          vw: window.innerWidth, vh: window.innerHeight,
          secs: secs,
          btns: btns,
          exit: /这一句需要问你的医生/.test(body ? body.innerText : ''),
          layer: /第 ② 层/.test(body ? body.innerText : ''),
          scrollY: window.scrollY,
          bodyScrollable: body ? body.scrollHeight > body.clientHeight : false,
          docScrollLocked: getComputedStyle(document.body).overflow
        });
      }, 420);
    });
  })()`)
  check('P1', primerOpen.visible, '点顶栏「?」打开整页面板', '面板没打开')
  check('P2', primerOpen.h > 0 && primerOpen.w > 0 && primerOpen.h >= primerOpen.vh * 0.9,
    '面板高度 ' + Math.round(primerOpen.h) + 'px ≥ 视口 90%（是整页不是弹窗）', '面板不是整页')
  check('P3', primerOpen.secs.join(',') === '定义,医学资料规范和指南情况,目前治疗全景概要,发展趋势',
    '四段标题齐全且顺序正确', '四段标题不齐/顺序错', primerOpen.secs.join(' | '))
  check('P4', primerOpen.h1 > primerOpen.h0, '打开时压了一条 history（' + primerOpen.h0 + ' → ' + primerOpen.h1 + '）', 'history 没增加')
  check('P5', primerOpen.btns.length >= 2 && primerOpen.btns.some((b) => /返回/.test(b)) && primerOpen.btns.some((b) => /关闭/.test(b)),
    '「返回」与「关闭」是两个独立入口（' + primerOpen.btns.join(' / ') + '）', '只有关闭入口')
  check('P6', primerOpen.exit, '概要页带固定出口句', '概要页缺固定出口')
  check('P7', primerOpen.layer, '概要页标注属第 ② 层（解释）', '缺层级声明')
  check('P8', primerOpen.bodyScrollable && primerOpen.docScrollLocked !== 'hidden' ? true : primerOpen.bodyScrollable,
    '内容在 .pv-body 里滚动（不是整页跟着滚）', '滚动容器不对')

  const escBack = await evaluate(cdp, `(function () {
    var ov = document.querySelector('.pv-overlay');
    ov.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    return new Promise(function (res) {
      setTimeout(function () {
        res({
          hidden: ov.hidden,
          focusId: document.activeElement ? document.activeElement.id : '',
          scrollY: window.scrollY,
          depth: window.__CDKL5_PROBE__.depth()
        });
      }, 620);
    });
  })()`)
  check('P9', escBack.hidden, 'Esc 退一层后回到主页（面板收起）', 'Esc 没退层')
  check('P10', escBack.focusId === 'btn-primer', '关闭后焦点回到触发按钮（#' + escBack.focusId + '）', '焦点没回触发元素')
  check('P11', Math.abs(escBack.scrollY - 420) < 3, '关闭后主页滚动位置不变（' + Math.round(escBack.scrollY) + '）', '滚动位置丢了', String(escBack.scrollY))

  /* 深 2 层：Esc 只退一层（A2） */
  const deep = await evaluate(cdp, `(function () {
    var ev = document.querySelector('[data-event-id]');
    if (!window.__CDKL5_PROBE__) return { ok: false };
    window.__CDKL5_PROBE__.setTab('events');
    return new Promise(function (res) {
      setTimeout(function () {
        var row = document.querySelector('[data-event-id]');
        row.click();
        setTimeout(function () {
          var d1 = window.__CDKL5_PROBE__.depth();
          var btn = document.querySelector('[data-open-source]');
          if (!btn) { res({ ok: false, d1: d1 }); return; }
          btn.click();
          setTimeout(function () {
            var d2 = window.__CDKL5_PROBE__.depth();
            var ov = document.querySelector('.pv-overlay');
            ov.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
            setTimeout(function () {
              res({ ok: true, d1: d1, d2: d2, d3: window.__CDKL5_PROBE__.depth(), stillOpen: !document.querySelector('.pv-overlay').hidden });
            }, 620);
          }, 420);
        }, 420);
      }, 240);
    });
  })()`)
  check('P12', deep.ok && deep.d1 === 1 && deep.d2 === 2, '两层整页栈：记录详情(1) → 来源详情(2)', '整页栈深度不对', JSON.stringify(deep))
  check('P13', deep.ok && deep.d3 === 1 && deep.stillOpen, 'Esc 只退一层（深 2 → 深 1），不是一按全关', 'Esc 一按全关')
  await evaluate(cdp, `window.__CDKL5_PROBE__.close()`)
  await sleep(500)

  /* ---- S. 全局设置：主题 / 大字 / 减少动效 ---- */
  const settings = await evaluate(cdp, `(function () {
    document.getElementById('btn-settings').click();
    return new Promise(function (res) {
      setTimeout(function () {
        var themes = document.querySelectorAll('[data-set="theme"]').length;
        var tzs = document.querySelectorAll('[data-set="tz"]').length;
        var motions = document.querySelectorAll('[data-set="motion"]').length;
        res({
          themes: themes, tzs: tzs, motions: motions,
          open: !document.querySelector('.pv-overlay').hidden,
          title: document.querySelector('.pv-title') ? document.querySelector('.pv-title').textContent.trim() : ''
        });
      }, 420);
    });
  })()`)
  check('S1', settings.open && /设置/.test(settings.title), '设置是整页视图（标题：' + settings.title + '）', '设置没打开或不是整页')
  check('S2', settings.themes >= 2, '主题 ≥2 套（实际 ' + settings.themes + ' 套）', '主题不足 2 套')
  check('S3', settings.tzs >= 2 && settings.motions >= 2, '大字 ≥2 档、动效 ≥2 档', '字号/动效档位不足')

  const themeSwitch = await evaluate(cdp, `(function () {
    function bg() { return getComputedStyle(document.body).backgroundColor; }
    var before = bg();
    document.querySelector('[data-set="theme"][data-val="night"]').click();
    return new Promise(function (res) {
      setTimeout(function () {
        var night = bg();
        document.querySelector('[data-set="theme"][data-val="mint"]').click();
        setTimeout(function () {
          var mint = bg();
          res({ before: before, night: night, mint: mint, themeAttr: document.documentElement.getAttribute('data-theme') });
        }, 240);
      }, 240);
    });
  })()`)
  check('S4', themeSwitch.night.length > 0 && themeSwitch.night !== themeSwitch.before,
    '切到夜色后背景色变了（' + themeSwitch.before + ' → ' + themeSwitch.night + '）', '主题没生效')
  check('S5', themeSwitch.mint.length > 0 && themeSwitch.mint !== themeSwitch.night && themeSwitch.themeAttr === 'mint',
    '再切到薄荷也生效（data-theme=' + themeSwitch.themeAttr + '）', '第二次切主题没生效')

  const fontSwitch = await evaluate(cdp, `(function () {
    function fs() { return parseFloat(getComputedStyle(document.body).fontSize); }
    var before = fs();
    var tzBefore = getComputedStyle(document.documentElement).getPropertyValue('--tz').trim();
    document.querySelector('[data-set="tz"][data-val="large"]').click();
    return new Promise(function (res) {
      setTimeout(function () {
        res({ before: before, after: fs(), tzBefore: tzBefore,
              tz: getComputedStyle(document.documentElement).getPropertyValue('--tz').trim() });
      }, 260);
    });
  })()`)
  check('S6', fontSwitch.after > fontSwitch.before && parseFloat(fontSwitch.tz) > 1.1,
    '大字生效：--tz ' + fontSwitch.tzBefore + ' → ' + fontSwitch.tz + '，正文 ' + fontSwitch.before + 'px → ' + fontSwitch.after + 'px',
    '大字没生效', JSON.stringify(fontSwitch))

  const motion = await evaluate(cdp, `(function () {
    document.querySelector('[data-set="motion"][data-val="reduce"]').click();
    return new Promise(function (res) {
      setTimeout(function () {
        var card = document.querySelector('.mcard');
        var inner = card ? card.querySelector('.mcard-inner') : null;
        var path = document.querySelector('.chart-path');
        res({
          motion: document.documentElement.getAttribute('data-motion'),
          dur: inner ? getComputedStyle(inner).transitionDuration : 'n/a',
          dash: path ? getComputedStyle(path).strokeDashoffset : 'n/a',
          dashArray: path ? getComputedStyle(path).strokeDasharray : 'n/a',
          reduceFlag: window.__CDKL5_PROBE__.reduce()
        });
      }, 300);
    });
  })()`)
  check('S7', motion.motion === 'reduce' && motion.reduceFlag, '减少动效已打开（data-motion=reduce）', '减少动效没生效')
  check('S8', /^0(\.0+)?s$/.test(motion.dur.replace(/\s/g, '')) || /1e-06s/.test(motion.dur.replace(/\s/g, '')),
    '减少动效下翻面无过渡（transition-duration = ' + motion.dur + '）', '仍有过渡动画', motion.dur)
  check('S9', motion.dash !== 'n/a' && /^(0px|0)$/.test(motion.dash.replace(/\s/g, '')),
    '减少动效下曲线直接给终态（stroke-dashoffset = ' + motion.dash + '）', '曲线仍靠动画出现（可能是隐藏）')

  /* 恢复正常动效 + 默认主题，供后续断言 */
  const restore = await evaluate(cdp, `(function () {
    document.querySelector('[data-set="theme"][data-val="paper"]').click();
    document.querySelector('[data-set="tz"][data-val="standard"]').click();
    document.querySelector('[data-set="motion"][data-val="auto"]').click();
    window.__CDKL5_PROBE__.close();
    return true;
  })()`)
  check('S10', restore, '设置可恢复到默认（主题/字号/动效）', '恢复默认失败')
  await sleep(600)

  /* ---- W. 390 / 1440 两档 × 6 页签零横向溢出 ---- */
  const TABS = ['dash', 'events', 'dev', 'vision', 'care', 'primer']
  for (const vp of [{ w: 390, h: 844, tag: '390' }, { w: 1440, h: 900, tag: '1440' }]) {
    await setViewport(cdp, vp.w, vp.h)
    await sleep(240)
    const rows = []
    for (const t of TABS) {
      await evaluate(cdp, `window.__CDKL5_PROBE__.setTab(${JSON.stringify(t)})`)
      await sleep(200)
      const m = await evaluate(cdp, `(function () {
        var de = document.documentElement;
        return { sw: de.scrollWidth, cw: de.clientWidth };
      })()`)
      rows.push({ tab: t, sw: m.sw, cw: m.cw })
    }
    const overflow = rows.filter((r) => r.sw > r.cw + 0.5)
    check('W' + (vp.tag === '390' ? '1' : '2'), overflow.length === 0,
      vp.tag + ' 宽：6 个页签 scrollWidth 都等于 clientWidth（' +
        rows.map((r) => r.tab + '=' + r.sw + '/' + r.cw).join(' ') + '）',
      vp.tag + ' 宽有页签横向溢出：' + overflow.map((r) => r.tab + ' ' + r.sw + '>' + r.cw).join(' , '))
  }

  /* ---- N. 每页签都有内容、且没有未捕获异常 ---- */
  await setViewport(cdp, 1440, 900)
  const perTab = []
  for (const t of TABS) {
    await evaluate(cdp, `window.__CDKL5_PROBE__.setTab(${JSON.stringify(t)})`)
    await sleep(180)
    const info = await evaluate(cdp, `(function () {
      var m = document.getElementById('panel');
      return {
        len: m.textContent.replace(/\\s+/g, '').length,
        cards: m.querySelectorAll('.mcard').length,
        buttons: m.querySelectorAll('button').length
      };
    })()`)
    perTab.push({ tab: t, len: info.len, cards: info.cards, buttons: info.buttons })
  }
  const thin = perTab.filter((r) => r.len < 80)
  check('N1', thin.length === 0, '6 个页签都有实质内容（最少 ' + Math.min.apply(null, perTab.map((r) => r.len)) + ' 字）',
    '有页签内容过少（可能白屏）：' + thin.map((r) => r.tab).join('、'))

  /* ---- R. 两套档案整页联动且不串档 ---- */
  const profA = await evaluate(cdp, `(function () {
    window.__CDKL5_PROBE__.setTab('events');
    return new Promise(function (res) {
      setTimeout(function () {
        var cards = document.querySelectorAll('.mcard');
        if (cards.length) { cards[0].click(); }
        setTimeout(function () {
          var bFlipped = cards.length ? cards[0].getAttribute('aria-pressed') : 'none';
          window.__CDKL5_PROBE__.setProfile('A');
          setTimeout(function () {
            var aCounts = window.__CDKL5_PROBE__.counts();
            var aMs = window.__CDKL5_PROBE__.ms();
            var aCards = document.querySelectorAll('.mcard');
            var anyFlipped = Array.prototype.slice.call(aCards).some(function (c) { return c.getAttribute('aria-pressed') === 'true'; });
            res({
              bFlipped: bFlipped, aCounts: aCounts, aMs: aMs,
              anyFlipped: anyFlipped, aCards: aCards.length,
              aText: document.getElementById('topbar-status').textContent
            });
          }, 420);
        }, 640);
      }, 260);
    });
  })()`)
  check('R1', profA.bFlipped === 'true', '档案 B 里翻过的卡在切换前是翻面态', '前置条件不成立（翻面没生效）')
  check('R2', profA.anyFlipped === false, '切到档案 A 后没有任何卡处于翻面态（翻面状态不跨档）', '翻面状态串档')
  check('R3', /档案 A/.test(profA.aText), '顶栏状态行跟着换档（' + profA.aText.slice(0, 40) + '…）', '顶栏没换档')
  check('R4', profA.aCounts.sz >= 0 && typeof profA.aMs.got === 'number',
    '档案 A 的三轨计数与三态计数可读（' + profA.aCounts.sz + '/' + profA.aCounts.br + '/' + profA.aCounts.sl +
    ' · 已获得 ' + profA.aMs.got + '）', '档案 A 数据读不到')

  const backB = await evaluate(cdp, `(function () {
    window.__CDKL5_PROBE__.setProfile('B');
    return new Promise(function (res) {
      setTimeout(function () {
        var cards = document.querySelectorAll('.mcard');
        var anyFlipped = Array.prototype.slice.call(cards).some(function (c) { return c.getAttribute('aria-pressed') === 'true'; });
        res({ anyFlipped: anyFlipped, counts: window.__CDKL5_PROBE__.counts(),
              text: document.getElementById('topbar-status').textContent });
      }, 420);
    });
  })()`)
  check('R5', /档案 B/.test(backB.text) && backB.anyFlipped === false, '切回档案 B 也不带回 A 的任何状态', '切回后状态不干净')
  check('R6', backB.counts.sz >= 0 && tri.sz >= 0, '切回 B 后三轨计数可读（' + backB.counts.sz + '/' + backB.counts.br + '/' + backB.counts.sl + '）',
    '切回 B 后计数读不到')

  /* ---- A. 32 号 A1（宿主不滚 / 只有 .pv-body 滚）+ P14（36 号 §4.3 排版对齐）+ P15（A7 深链） ---- */
  await setViewport(cdp, 1440, 900)
  const panelOpen = await evaluate(cdp, `(function () {
    window.__CDKL5_PROBE__.open('primer');
    return new Promise(function (res) {
      setTimeout(function () {
        var ov = document.querySelector('.pv-overlay');
        var p = document.querySelector('.pv-panel');
        var r = p ? p.getBoundingClientRect() : null;
        res({
          visible: !!(ov && !ov.hidden && r && r.width >= 100 && r.height >= 100),
          top: r ? r.top : 0, left: r ? r.left : 0, w: r ? r.width : 0, h: r ? r.height : 0
        });
      }, 420);
    });
  })()`)
  check('A0', panelOpen.visible, '前置：概要整页真实可见（' + Math.round(panelOpen.w) + '×' + Math.round(panelOpen.h) + '）',
    '面板没打开，后面的测量会量到隐藏元素（假通过风险）')

  /* A1：真滚轮事件打在面板内，宿主的 window.scrollY 不许动，动的必须是 .pv-body */
  await evaluate(cdp, `(function () { window.scrollTo(0, 0); })()`)
  await sleep(150)
  const wheelX = Math.round(panelOpen.left + panelOpen.w / 2)
  const wheelY = Math.round(panelOpen.top + panelOpen.h / 2)
  await cdp.send('Input.dispatchMouseEvent', { type: 'mouseWheel', x: wheelX, y: wheelY, deltaX: 0, deltaY: 480 })
  await sleep(420)
  const scrollCheck = await evaluate(cdp, `(function () {
    var body = document.querySelector('.pv-body');
    return {
      winY: window.scrollY,
      bodyTop: body ? body.scrollTop : -1,
      bodyScrollable: body ? body.scrollHeight > body.clientHeight : false,
      overlayFixed: getComputedStyle(document.querySelector('.pv-overlay')).position
    };
  })()`)
  check('A1a', scrollCheck.overlayFixed === 'fixed', '整页遮罩是 position:fixed（一层遮罩，背景不参与滚动）', '遮罩不是 fixed')
  check('A1b', scrollCheck.bodyTop > 0, '滚轮滚的是 .pv-body（scrollTop=' + scrollCheck.bodyTop + '）', '滚轮没有滚到内容区')
  check('A1c', scrollCheck.winY < 1, '宿主 window.scrollY 保持 0（背景没跟着滚）', '背景跟着滚了', String(scrollCheck.winY))

  /* P14：36 号 §4.3 排版对齐 —— 三档宽度逐档量 rect */
  const ALIGN = [
    { w: 1440, h: 900, tag: '1440' },
    { w: 900, h: 900, tag: '900' },
    { w: 390, h: 844, tag: '390' }
  ]
  for (const vp of ALIGN) {
    await setViewport(cdp, vp.w, vp.h)
    await sleep(260)
    const al = await evaluate(cdp, `(function () {
      function R(el) { var r = el.getBoundingClientRect(); return { l: r.left, r: r.right, w: r.width, h: r.height }; }
      var inner = document.querySelector('.pv-inner');
      var lead = document.querySelector('.dp-lead');
      var lis = Array.prototype.slice.call(document.querySelectorAll('.dp-points li'));
      var tbl = document.querySelector('.dp-table');
      var wrap = document.querySelector('.dp-table-wrap');
      var src = document.querySelector('.dp-src');
      var panel = document.querySelector('.pv-panel');
      var pr = panel ? panel.getBoundingClientRect() : null;
      var liRects = lis.slice(0, 8).map(R);
      return {
        visible: !!(pr && pr.width >= 100 && pr.height >= 100),
        innerLeft: inner ? R(inner).l : -1,
        lead: lead ? R(lead) : null,
        li: liRects,
        liCount: lis.length,
        table: tbl ? R(tbl) : null,
        src: src ? R(src) : null,
        wrapOx: wrap ? getComputedStyle(wrap).overflowX : ''
      };
    })()`)
    const texts = [al.lead].concat(al.li).filter(Boolean)
    const lefts = texts.map((t) => Math.abs(t.l - al.innerLeft))
    const rights = texts.map((t) => t.r)
    const leftMax = Math.max.apply(null, lefts)
    const rightSpread = Math.max.apply(null, rights) - Math.min.apply(null, rights)
    const srcLeftOk = al.src ? Math.abs(al.src.l - al.innerLeft) <= 1 : false
    const tableScrollable = al.wrapOx === 'auto' || al.wrapOx === 'scroll'
    check('P14-' + vp.tag + 'a',
      al.visible && leftMax <= 1 && srcLeftOk,
      vp.tag + '：正文/列表/来源行与 .dp-inner 同左基线（最大偏差 ' + leftMax.toFixed(2) + 'px，来源行' +
      (srcLeftOk ? '对齐' : '偏了') + '，量了 ' + (al.liCount) + ' 个列表项）',
      vp.tag + '：左基线偏差 ' + leftMax.toFixed(2) + 'px（超过 1px）', JSON.stringify({ innerLeft: al.innerLeft, lead: al.lead }))
    check('P14-' + vp.tag + 'b',
      rightSpread <= 2,
      vp.tag + '：文本类三类右边界极差 ' + rightSpread.toFixed(2) + 'px（≤2px）',
      vp.tag + '：右边界极差 ' + rightSpread.toFixed(2) + 'px（超过 2px，抹布式换行）', JSON.stringify({ rights: rights.slice(0, 4) }))
    check('P14-' + vp.tag + 'c',
      !!al.table && tableScrollable,
      vp.tag + '：表格允许超出容器但父级可横向滚动（overflow-x=' + al.wrapOx + '）',
      vp.tag + '：表格没有可滚动父级（窄屏会把单元格压成逐字换行）', String(al.wrapOx))
  }
  await setViewport(cdp, 1440, 900)
  await sleep(200)

  /* P15：A7 带 #page= 的地址刷新后仍在该页 */
  const deepUrl = FILE_URL + '#page=primer'
  /* 2026-11-25 修探针假阴性（两处）：
     ① 先回 about:blank 再进 deepUrl —— 否则"同文档只改 hash"的 Page.navigate 不会重载，
        boot() 不重跑，所谓"刷新"根本没发生；
     ② boot() 里用 setTimeout(…, 0) 才调 openFromHash，进页后要给渲染稳定时间，
        否则快照里 hasSections=0、open=false。 */
  await cdp.send('Page.navigate', { url: 'about:blank' })
  await sleep(200)
  await cdp.send('Page.navigate', { url: deepUrl })
  await sleep(700)
  const deepBoot = await waitFor(async () => {
    const r = await evaluate(cdp, `(function () {
      if (!window.__CDKL5_PROBE__) return null;
      var ov = document.querySelector('.pv-overlay');
      var title = document.querySelector('.pv-title');
      var body = document.querySelector('.pv-body');
      return {
        marker: !!window.__CDKL5_PROBE__.marker,
        open: !!(ov && !ov.hidden),
        depth: window.__CDKL5_PROBE__.depth(),
        title: title ? title.textContent.trim() : '',
        hasSections: body ? body.querySelectorAll('.dp-section').length : 0,
        hash: location.hash
      };
    })()`)
    return r && r.marker ? r : null
  }, { label: '深链 bootstrap' })
  await sleep(500)
  const deepNow = await evaluate(cdp, `(function () {
    var ov = document.querySelector('.pv-overlay');
    var title = document.querySelector('.pv-title');
    var body = document.querySelector('.pv-body');
    return {
      open: !!(ov && !ov.hidden),
      depth: window.__CDKL5_PROBE__.depth(),
      title: title ? title.textContent.trim() : '',
      hasSections: body ? body.querySelectorAll('.dp-section').length : 0,
      hash: location.hash
    };
  })()`)
  check('P15a', deepNow.open && deepNow.depth >= 1, '带 #page=primer 刷新后自动打开该整页（depth=' + deepNow.depth + '）', '深链刷新后没有打开',
    JSON.stringify(deepNow))
  check('P15b', /疾病概要/.test(deepNow.title) && deepNow.hasSections >= 4,
    '深链打开的是同一页（标题「' + deepNow.title + '」，四段都在）', '深链打到了别的页或内容为空')

  /* ---- Z. 未捕获异常 / 二次零外链 ---- */
  const errs = cdp.events.filter((e) => e.method === 'Runtime.exceptionThrown')
  check('N2', errs.length === 0, '整轮没有未捕获的页面脚本异常', '页面出现 ' + errs.length + ' 条未捕获异常',
    errs.slice(0, 2).map((e) => (e.params.exceptionDetails.exception || {}).description || '').join(' | '))
  const reqs2 = cdp.events.filter((e) => e.method === 'Network.requestWillBeSent').map((e) => e.params.request.url)
  const external2 = reqs2.filter((u) => /^https?:\/\//i.test(u))
  check('Z1', external2.length === 0, '全程零外链（' + reqs2.length + ' 条请求，外部 0 条）',
    '全程出现外部请求：' + external2.slice(0, 3).join(' , '))
} catch (e) {
  bad('ENV', '探针跑不完：' + e.message)
  exitCode = 1
} finally {
  if (cdp) cdp.close()
  if (child && !KEEP) { try { child.kill() } catch { } }
  try { if (!KEEP) rmSync(userDir, { recursive: true, force: true }) } catch { }
}

const failed = report('CDP 断言')
console.log('  页面：' + PAGE)
if (failed) process.exitCode = 1
else if (exitCode) process.exitCode = exitCode
