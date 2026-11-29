import { JSDOM, VirtualConsole } from "jsdom";
import path from "node:path";
import { pathToFileURL } from "node:url";

const entry = pathToFileURL(path.resolve("site/index.html")).href;
let failures = 0;

function check(name, cond, extra) {
  if (cond) console.log("PASS", name);
  else { failures++; console.log("FAIL", name, extra ?? ""); }
}

async function load(hash = "") {
  const errors = [];
  const vc = new VirtualConsole();
  vc.on("jsdomError", (e) => errors.push(String(e.message || e)));
  vc.on("error", (...a) => errors.push(a.join(" ")));
  const dom = await JSDOM.fromURL(entry + hash, {
    runScripts: "dangerously",
    resources: "usable",
    pretendToBeVisual: true,
    virtualConsole: vc,
    beforeParse(window) {
      window.matchMedia = (q) => ({
        matches: false, media: q, onchange: null,
        addListener() {}, removeListener() {},
        addEventListener() {}, removeEventListener() {}, dispatchEvent() { return false; }
      });
      window.scrollTo = () => {};
    }
  });
  await new Promise((r) => setTimeout(r, 300));
  return { dom, win: dom.window, doc: dom.window.document, errors };
}

function cards(doc) { return [...doc.querySelectorAll("#projectGrid .card")]; }
function countText(doc) { return doc.querySelector("#counter").textContent; }
function pressed(doc) {
  return [...doc.querySelectorAll("#filters .filter")].filter((b) => b.getAttribute("aria-pressed") === "true").map((b) => b.textContent);
}
function filterBtn(doc, label) {
  return [...doc.querySelectorAll("#filters .filter")].find((b) => b.textContent === label);
}
function titles(doc) { return cards(doc).map((c) => c.querySelector(".card__title").textContent); }

// 1. 首次打开
{
  const { dom, win, doc, errors } = await load("");
  check("初始 4 个项目", cards(doc).length === 4, cards(doc).length);
  check("初始计数 4 / 4", countText(doc) === "4 / 4", countText(doc));
  check("初始「全部」选中", pressed(doc).join() === "全部", pressed(doc));
  check("初始无异常", errors.length === 0, errors);

  // 2. 点分类甲
  filterBtn(doc, "AI智能").click();
  await new Promise((r) => setTimeout(r, 50));
  check("选 AI智能 后 2 个项目", cards(doc).length === 2, cards(doc).length);
  check("选 AI智能 后计数 2 / 4", countText(doc) === "2 / 4", countText(doc));
  check("选 AI智能 后只有该分类", titles(doc).every((t) => ["脑电波写音游自制谱", "AI 辅助谱面草稿"].includes(t)) || cards(doc).every((c) => c.querySelector(".tag-chip").textContent === "AI智能"), titles(doc));
  check("地址写入 ?cat=", win.location.hash.includes("cat=") && decodeURIComponent(win.location.hash).includes("AI智能"), win.location.hash);
  check("按钮 aria-pressed 同步", pressed(doc).join() === "AI智能", pressed(doc));

  // 3. 恢复全部
  filterBtn(doc, "全部").click();
  await new Promise((r) => setTimeout(r, 50));
  check("点「全部」恢复 4 个", cards(doc).length === 4, cards(doc).length);
  check("点「全部」计数 4 / 4", countText(doc) === "4 / 4", countText(doc));
  check("点「全部」后地址无 cat", !win.location.hash.includes("cat="), win.location.hash);
  check("全程无异常", errors.length === 0, errors);
  dom.window.close();
}

// 4. 带参数直接打开
{
  const { dom, doc, win, errors } = await load("#/projects?cat=" + encodeURIComponent("音乐 / 创作"));
  check("深链直接筛选", cards(doc).length === 2, cards(doc).length);
  check("深链计数", countText(doc) === "2 / 4", countText(doc));
  check("深链进入项目页", !doc.getElementById("view-projects").hidden);
  check("深链按钮状态", pressed(doc).join() === "音乐 / 创作", pressed(doc));
  check("深链无异常", errors.length === 0, errors);
  dom.window.close();
}

// 5. 非法参数
{
  const { dom, doc, errors } = await load("#/projects?cat=nope");
  check("非法分类退回全部", cards(doc).length === 4, cards(doc).length);
  check("非法分类选中「全部」", pressed(doc).join() === "全部", pressed(doc));
  check("非法分类无异常", errors.length === 0, errors);
  dom.window.close();
}

console.log(failures === 0 ? "\nALL PASS" : `\n${failures} FAILED`);
process.exit(failures === 0 ? 0 : 1);
