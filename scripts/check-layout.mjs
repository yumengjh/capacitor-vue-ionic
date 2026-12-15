#!/usr/bin/env node
// Layout check: opens every page in a headless Chrome that is already installed (it never
// downloads one), at phone and desktop sizes and in Chinese and English, and measures the form
// fields and page widths. It catches the small offsets that are easy to miss by eye: a floating
// label that rests above or below the text, text that is not centred in its field, a field that
// moves after focus and blur, and content wider than the screen.
//
//   npm run check:layout                 # every page in ROUTES
//   npm run check:layout -- /components  # only the pages named
//
// Set CHROME_PATH to use a browser that is not found automatically. Needs Node 22 or newer.

import { spawn, execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createServer } from 'vite';

const ROUTES = ['/', '/components', '/settings'];
const VIEWPORTS = [
  { name: '手机', width: 390, height: 844, deviceScaleFactor: 3, mobile: true },
  { name: '桌面', width: 1280, height: 800, deviceScaleFactor: 1, mobile: false },
];
const LOCALES = ['zh-CN', 'en-US'];
// Pixels a position may differ before it counts as an offset.
const TOLERANCE = 1;

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

function findChrome() {
  const candidates = [
    process.env.CHROME_PATH,
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  ];
  for (const path of candidates) if (path && existsSync(path)) return path;
  for (const name of ['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser', 'microsoft-edge']) {
    try {
      return execFileSync('which', [name], { encoding: 'utf8' }).trim();
    } catch {}
  }
  return null;
}

async function launchChrome(executable) {
  const profile = mkdtempSync(join(tmpdir(), 'check-layout-'));
  const chrome = spawn(executable, [
    '--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`,
    '--no-first-run', '--no-default-browser-check', '--hide-scrollbars', '--mute-audio',
    'about:blank',
  ], { stdio: 'ignore' });
  const portFile = join(profile, 'DevToolsActivePort');
  for (let i = 0; i < 100 && !existsSync(portFile); i++) await sleep(100);
  if (!existsSync(portFile)) throw new Error('Chrome 没有启动调试端口');
  const port = readFileSync(portFile, 'utf8').split('\n')[0];
  const target = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' })).json();
  const socket = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    socket.addEventListener('open', resolve, { once: true });
    socket.addEventListener('error', reject, { once: true });
  });
  let nextId = 0;
  const pending = new Map();
  socket.addEventListener('message', ({ data }) => {
    const message = JSON.parse(data);
    const handler = pending.get(message.id);
    if (!handler) return;
    pending.delete(message.id);
    if (message.error) handler.reject(new Error(`${message.error.message}`));
    else handler.resolve(message.result);
  });
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    const id = ++nextId;
    pending.set(id, { resolve, reject });
    socket.send(JSON.stringify({ id, method, params }));
  });
  const close = async () => {
    socket.close();
    const exited = new Promise(resolve => chrome.once('exit', resolve));
    chrome.kill();
    await Promise.race([exited, sleep(3000)]);
    try {
      rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
    } catch {}
  };
  return { send, close };
}

// Runs in the page. Positions are in CSS pixels from the top of each field's box.
function measureFields() {
  const page = document.querySelector('.ion-page:not(.ion-page-hidden)') ?? document;
  const fields = [...page.querySelectorAll('ion-input, ion-textarea, ion-select')]
    .filter(field => field.getBoundingClientRect().height > 0);
  return fields.map((field, index) => {
    const kind = field.tagName.toLowerCase().slice(4);
    const root = field.shadowRoot ?? field;
    const box = root.querySelector(`.${kind}-wrapper`).getBoundingClientRect();
    const labelElement = root.querySelector('.label-text');
    const labelText = labelElement?.textContent.trim();
    const labelRect = labelText ? labelElement.getBoundingClientRect() : null;
    let text = null;
    if (kind === 'select') {
      const element = [...root.querySelectorAll('[part~="text"], [part~="placeholder"]')]
        .find(candidate => candidate.getBoundingClientRect().height > 0);
      if (element) {
        const rect = element.getBoundingClientRect();
        text = { firstLine: rect.top + rect.height / 2 - box.top };
      }
    } else {
      const element = root.querySelector(kind);
      const rect = element.getBoundingClientRect();
      const style = getComputedStyle(element);
      const top = rect.top + parseFloat(style.paddingTop) + parseFloat(style.borderTopWidth);
      const bottom = rect.bottom - parseFloat(style.paddingBottom) - parseFloat(style.borderBottomWidth);
      text = kind === 'textarea'
        ? { firstLine: top + parseFloat(style.lineHeight) / 2 - box.top, gapAbove: top - box.top, gapBelow: box.bottom - bottom }
        : { firstLine: (top + bottom) / 2 - box.top };
    }
    return {
      index,
      kind,
      name: field.getAttribute('label') || labelText || `#${index + 1}`,
      placement: [...field.classList].find(name => name.startsWith(`${kind}-label-placement-`))?.split('-').pop(),
      floated: field.classList.contains('label-floating'),
      editable: !field.disabled && !field.readonly,
      height: box.height,
      label: labelRect ? labelRect.top + labelRect.height / 2 - box.top : null,
      text,
    };
  });
}

function measurePage() {
  const overflowing = [];
  const viewport = document.documentElement.clientWidth;
  if (document.scrollingElement.scrollWidth > viewport + 1) overflowing.push('页面');
  for (const content of document.querySelectorAll('.ion-page:not(.ion-page-hidden) ion-content')) {
    const scroll = content.shadowRoot?.querySelector('.inner-scroll');
    if (scroll && scroll.scrollWidth > scroll.clientWidth + 1) overflowing.push('ion-content');
  }
  for (const element of document.querySelectorAll('.ion-page:not(.ion-page-hidden) *')) {
    const rect = element.getBoundingClientRect();
    if (rect.width > 0 && (rect.right > viewport + 1 || rect.left < -1) && getComputedStyle(element).position !== 'fixed') {
      const name = element.tagName.toLowerCase() + (element.className && typeof element.className === 'string'
        ? `.${element.className.trim().split(/\s+/).slice(0, 2).join('.')}` : '');
      overflowing.push(`${name} 超出屏幕 ${Math.round(Math.max(rect.right - viewport, -rect.left))}px`);
      if (overflowing.length > 5) break;
    }
  }
  return overflowing;
}

function focusField(index) {
  const page = document.querySelector('.ion-page:not(.ion-page-hidden)') ?? document;
  const fields = [...page.querySelectorAll('ion-input, ion-textarea, ion-select')]
    .filter(field => field.getBoundingClientRect().height > 0);
  return fields[index].setFocus();
}

function blurAll() {
  let active = document.activeElement;
  while (active?.shadowRoot?.activeElement) active = active.shadowRoot.activeElement;
  active?.blur();
}

const px = value => `${value.toFixed(1)}px`;

function checkField(rest, focused, afterBlur) {
  const problems = [];
  if (rest.placement !== 'floating' || !rest.text) return problems;
  const near = (a, b, tolerance = TOLERANCE) => Math.abs(a - b) <= tolerance;

  if (rest.kind === 'textarea') {
    if (!near(rest.text.gapAbove, rest.text.gapBelow)) {
      problems.push(`文字上方留白 ${px(rest.text.gapAbove)}，下方 ${px(rest.text.gapBelow)}，不一致`);
    }
  } else if (!near(rest.text.firstLine, rest.height / 2)) {
    problems.push(`文字中线在 ${px(rest.text.firstLine)}，没有在 ${px(rest.height)} 高的框内垂直居中`);
  }
  if (!rest.floated && rest.label !== null && !near(rest.label, rest.text.firstLine)) {
    problems.push(`标签停在框内时比文字${rest.label > rest.text.firstLine ? '低' : '高'} ${px(Math.abs(rest.label - rest.text.firstLine))}`);
  }
  for (const [state, measured] of [['静止', rest], ['获得焦点', focused]]) {
    if (measured?.floated && measured.label !== null && Math.abs(measured.label) > 2.5) {
      problems.push(`${state}时浮起的标签中线距边框 ${px(measured.label)}，没有落在边框上`);
    }
  }
  if (afterBlur) {
    const moved = [];
    if (rest.label !== null && !near(rest.label, afterBlur.label, 0.5)) moved.push(`标签移动 ${px(afterBlur.label - rest.label)}`);
    if (!near(rest.text.firstLine, afterBlur.text.firstLine, 0.5)) moved.push(`文字移动 ${px(afterBlur.text.firstLine - rest.text.firstLine)}`);
    if (!near(rest.height, afterBlur.height, 0.5)) moved.push(`框高变化 ${px(afterBlur.height - rest.height)}`);
    if (moved.length) problems.push(`获得焦点再失去焦点后：${moved.join('，')}`);
  }
  return problems;
}

async function main() {
  const routes = process.argv.slice(2).filter(arg => arg.startsWith('/'));
  const executable = findChrome();
  if (!executable) {
    console.error('未找到 Chrome、Edge 或 Chromium，无法检查布局。此脚本不会下载浏览器；可设置 CHROME_PATH 指定已安装的浏览器。');
    process.exit(1);
  }

  const server = await createServer({ logLevel: 'error', server: { host: '127.0.0.1', port: 5199 } });
  await server.listen();
  const origin = server.resolvedUrls.local[0].replace(/\/$/, '');
  const browser = await launchChrome(executable);
  const { send } = browser;
  const evaluate = async (fn, ...args) => {
    const { result, exceptionDetails } = await send('Runtime.evaluate', {
      expression: `(${fn})(...${JSON.stringify(args)})`, awaitPromise: true, returnByValue: true,
    });
    if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
    return result.value;
  };

  const failures = [];
  let fieldCount = 0;
  try {
    await send('Page.enable');
    await send('Emulation.setFocusEmulationEnabled', { enabled: true });
    for (const locale of LOCALES) {
      // The app picks its language from navigator.languages.
      const { identifier } = await send('Page.addScriptToEvaluateOnNewDocument', {
        source: `Object.defineProperty(navigator, 'languages', { get: () => ['${locale}'] });
                 Object.defineProperty(navigator, 'language', { get: () => '${locale}' });`,
      });
      await send('Emulation.setLocaleOverride', { locale });
      for (const viewport of VIEWPORTS) {
        const { name: viewportName, ...metrics } = viewport;
        await send('Emulation.setDeviceMetricsOverride', metrics);
        await send('Emulation.setTouchEmulationEnabled', { enabled: viewport.mobile, maxTouchPoints: 5 });
        for (const route of routes.length ? routes : ROUTES) {
          const where = `[${viewportName} · ${locale}] ${route}`;
          await send('Page.navigate', { url: origin + route });
          await sleep(300);
          await evaluate(async () => {
            for (let i = 0; i < 100; i++) {
              if (document.readyState === 'complete' && document.querySelector('.ion-page:not(.ion-page-hidden)')) break;
              await new Promise(resolve => setTimeout(resolve, 100));
            }
            await document.fonts.ready;
            await Promise.all(['ion-input', 'ion-textarea', 'ion-select'].map(tag => customElements.whenDefined(tag)));
          });
          await sleep(700);

          for (const problem of await evaluate(measurePage)) failures.push(`${where}：${problem}`);
          const fields = await evaluate(measureFields);
          for (const rest of fields) {
            fieldCount++;
            let focused = null;
            let afterBlur = null;
            if (rest.editable) {
              await evaluate(focusField, rest.index);
              await sleep(400);
              focused = (await evaluate(measureFields))[rest.index];
              await evaluate(blurAll);
              await sleep(400);
              afterBlur = (await evaluate(measureFields))[rest.index];
            }
            for (const problem of checkField(rest, focused, afterBlur)) {
              failures.push(`${where} ${rest.name}（ion-${rest.kind}）：${problem}`);
            }
          }
        }
      }
      await send('Page.removeScriptToEvaluateOnNewDocument', { identifier });
    }
  } finally {
    await browser.close();
    await server.close();
  }

  const combos = LOCALES.length * VIEWPORTS.length * (routes.length || ROUTES.length);
  if (failures.length) {
    console.error(`布局检查发现 ${failures.length} 处问题：\n`);
    for (const failure of failures) console.error(`  ✗ ${failure}`);
    process.exit(1);
  }
  console.log(`布局检查通过：${combos} 个页面组合，${fieldCount} 次字段测量，没有发现偏移或溢出。`);
}

main().catch(error => {
  console.error(error);
  process.exit(1);
});
