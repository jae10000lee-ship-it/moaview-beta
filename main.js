;(()=>{
function add(o,k,v){if(typeof o[k]!=='function')Object.defineProperty(o,k,{value:v,configurable:true,writable:true})}
add(Uint8Array.prototype,'toHex',function(){let s='';for(let i=0;i<this.length;i++)s+=this[i].toString(16).padStart(2,'0');return s})
add(Uint8Array,'fromHex',s=>{if(s.length%2||/[^0-9a-f]/i.test(s))throw SyntaxError();return Uint8Array.from(s.match(/../g)||[],x=>parseInt(x,16))})
add(Uint8Array,'fromBase64',s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)))
add(Uint8Array.prototype,'toBase64',function(){let s='';for(let i=0;i<this.length;i+=16384)s+=String.fromCharCode(...this.subarray(i,i+16384));return btoa(s)})
for(const c of [Map,WeakMap]){
 add(c.prototype,'getOrInsertComputed',function(k,fn){if(this.has(k))return this.get(k);const value=fn(k);this.set(k,value);return value})
 add(c.prototype,'getOrInsert',function(k,v){if(this.has(k))return this.get(k);this.set(k,v);return v})
}
})();
import {
  current52,action52,resize52,photoSwap55,fitPhoto56, F as Z,
  a as i,
  b as K,
  c as y,
  d as g,
  e as p,
  f as d,
  g as w,
  h as N,
  i as L,
  j as C,
  k as Q,
  m as x,
  n as J,
  o as q,
  p as M,
  q as U,
  r as D,
  s as k,
  t as _,
  u as X,
  v as T,
  w as R,
  x as F,
  z as Y,
} from "./js/chunk-R2YBCZZH.js";
import "./js/chunk-TRXHSSMI.js";
var j = [];
var te = i("#app"),
  z = i("#chooser"),
  r = new Map(),
  l = new Map(),
  W = [
    "\uD648",
    "\uCD5C\uADFC \uD30C\uC77C",
    "\uC990\uACA8\uCC3E\uAE30",
    "\uC608\uC81C \uD30C\uC77C",
  ],
  s = 0,
  v = D("view", "grid"),
  c = D("theme", "light"),
  h = "",
  u = -1,
  b = D("recent", !0),
  E = !1,
  H,
  I = () => {
    ((document.documentElement.dataset.theme = c),
      (i("meta[name=theme-color]").content =
        c === "dark" ? "#141827" : "#ffffff"));
  };
I();
var ie = (e, t = !1) =>
  `<div class="sectionHead"><h2>${e}</h2><div class="row">${t ? p("all", null, "\uBAA8\uB450 \uBCF4\uAE30", "quiet") : ""}<div class="seg">${d("grid", "Grid2x2", "\uCE74\uB4DC \uBCF4\uAE30", v === "grid" ? "active" : "")}${d("list", "List", "\uBAA9\uB85D \uBCF4\uAE30", v === "list" ? "active" : "")}</div></div></div>`;
function ne(e) {
  let { id: t, name: a, when: o } = e,
    m = L(a)<0?6:L(a),
    n = v === "list",
    S = e.thumb;
  return `<article class="file ${n ? "listrow" : ""}" data-key="${y(t)}">
 <button class="open-item" data-action="open-item" title="${y(a)}">
 ${n ? "" : `<div class="thumb" style="--c:${w[m][2]}">${S ? `<img src="${y(T("examples/" + S))}" alt="">` : C(m)}</div>`}
 <div class="file-meta">${C(m, !0)}<div><strong>${y(a)}</strong><small>${Q(e.size)}${o ? "  \xB7  " + _(o) : ""}</small></div></div></button>
 <div class="file-buttons">${d("star", "Star", l.has(t) ? "\uC990\uACA8\uCC3E\uAE30 \uD574\uC81C" : "\uC990\uACA8\uCC3E\uAE30 \uCD94\uAC00", l.has(t) ? "gold" : "")}${s == 1 ? d("forget", "X", "\uCD5C\uADFC \uAE30\uB85D \uC9C0\uC6B0\uAE30") : ""}</div></article>`;
}
function $() {
  showResume()
  let e = i("#records");
  if (!e) return;
  let t = !s && r.size,
    a =
      s === 2
        ? Array.from(l.values())
        : s === 1 || t
          ? [...r.values()].reverse()
          : j,
    o = s
      ? a.filter(
          (n) =>
            (u < 0 || L(n.name) === u) &&
            n.name.toLowerCase().includes(h.trim().toLowerCase()),
        )
      : a.slice(0, 4),
    m =
      u >= 0 || h
        ? "\uC77C\uCE58\uD558\uB294 \uD30C\uC77C\uC774 \uC5C6\uC2B5\uB2C8\uB2E4."
        : s === 1
          ? b
            ? "\uCD5C\uADFC\uC5D0 \uC5F0 \uD30C\uC77C\uC774 \uC5C6\uC2B5\uB2C8\uB2E4."
            : "\uCD5C\uADFC \uD30C\uC77C \uAE30\uB85D\uC774 \uAEBC\uC838 \uC788\uC2B5\uB2C8\uB2E4."
          : s===3||(!s&&!t)?"등록된 예제 파일이 없습니다.":"\uC990\uACA8\uCC3E\uAE30\uC5D0 \uCD94\uAC00\uD55C \uD30C\uC77C\uC774 \uC5C6\uC2B5\uB2C8\uB2E4.";
  ((e.innerHTML =
    (s
      ? ""
      : ie(t ? "\uCD5C\uADFC \uD30C\uC77C" : "\uC608\uC81C \uD30C\uC77C", !0)) +
    (o.length
      ? `<div class="filebox ${v}">${o.map(ne).join("")}</div>`
      : `<div class="empty">${g(u >= 0 || h ? "FileSearch" : s === 1 ? "Clock3" : "Star", 40)}<h3>${m}</h3>${u >= 0 || h ? p("reset", null, "\uAC80\uC0C9 \uCD08\uAE30\uD654", "line") : p("choose", "FolderOpen", "\uD30C\uC77C \uC5F4\uAE30", "primary")}</div>`)),
    K(".seg > button").forEach((n) =>
      n.classList.toggle("active", n.dataset.action === v),
    ));
}
function f() {
  queueMicrotask(showResume);
  ((document.title = "\uBAA8\uC544\uBDF0 \xB7 \uBB38\uC11C \uBDF0\uC5B4"),
    (te.innerHTML = `<header class="home-header"><div class="wrap topbar">
 <button class="brand" data-action="go0"><img src="${T("mark.svg")}" alt="">\uBAA8\uC544\uBDF0<small class="ver51">5.7</small></button>
 <nav aria-label="\uC8FC \uBA54\uB274">${["House", "Clock3", "Star"].map((e, t) => p("go" + t, e, W[t], s === t ? "here" : "")).join("")}</nav>
 <div class="util row"><button data-help26 aria-label="기능 도움말"><b>?</b><span>도움말</span></button>${d("theme", c === "dark" ? "Sun" : "Moon", c === "dark" ? "\uB77C\uC774\uD2B8 \uBAA8\uB4DC" : "\uB2E4\uD06C \uBAA8\uB4DC")}${d("settings", "Settings", "\uC124\uC815 \uBC0F \uB3C4\uC6C0\uB9D0")}</div></div></header>
 <main class="wrap home">${
   s
     ? `<section class="sub"><div class="subhead"><h1>${W[s]}</h1>${p("choose", "FolderOpen", "\uD30C\uC77C \uC5F4\uAE30", "primary")}</div>
 ${s===2?'<button class="shelfLink41" data-book="shelf">나의 책장  ·  즐겨찾기</button>':""}<div class="filterbar"><label class="input-icon">${g("Search")}<input type="search" id="query" aria-label="\uD30C\uC77C \uC774\uB984 \uAC80\uC0C9" placeholder="\uD30C\uC77C \uC774\uB984 \uAC80\uC0C9"></label>
 <label class="selector"><select id="filter" aria-label="\uD30C\uC77C \uD615\uC2DD"><option value="-1">\uC804\uCCB4 \uD615\uC2DD</option>${w.map(([e], t) => '<option value="' + t + '">' + e + "</option>").join("")}</select>${g("ChevronDown", 16)}</label>
 <div class="row">${s !== 3 && ((s === 2 && l.size) || (s === 1 && r.size)) ? d("clear", "Trash2", "\uC804\uCCB4 \uC9C0\uC6B0\uAE30") : ""}<div class="seg">${d("grid", "Grid2x2", "\uCE74\uB4DC \uBCF4\uAE30")}${d("list", "List", "\uBAA9\uB85D \uBCF4\uAE30")}</div></div></div>
 ${s === 1 || s === 2 ? `<p class="muted">${s === 1 ? "\uCD5C\uADFC \uAE30\uB85D\uC740 \uC774 \uCC3D\uC744 \uB2EB\uC73C\uBA74 \uC9C0\uC6CC\uC9D1\uB2C8\uB2E4." : "\uC774 \uBE0C\uB77C\uC6B0\uC800\uC5D0 \uBCF4\uAD00\uD55C \uD30C\uC77C \uC0AC\uBCF8\uC785\uB2C8\uB2E4."}</p>` : ""}</section>`
     : `<section class="hero">
 <div class="copy"><h1>\uC5B4\uB5A4 \uD30C\uC77C\uC744 \uC5F4\uAE4C\uC694?</h1><p><span class="desktop">\uC5EC\uAE30\uC5D0 \uD30C\uC77C\uC744 \uB04C\uC5B4\uB2E4 \uB193\uAC70\uB098 \uC9C1\uC811 \uC120\uD0DD\uD558\uC138\uC694.</span><span class="mobile">기본 앱을 바꾸지 않고 파일을 엽니다.</span></p>
 <div class="actions">${p("choose", "FolderOpen", "한 번 열기", "primary")}${p("memo", "SquarePen", "\uC0C8 \uBA54\uBAA8", "light")}</div></div>
 <img class="folder" src="${T("folder.svg")}" alt="" draggable="false"></section>
 <div class="formats" aria-label="\uD615\uC2DD\uBCC4 \uD30C\uC77C \uC5F4\uAE30">${w.map(([e, t], a) => `<button data-action="type${a}" title="${e} \uD30C\uC77C \uC5F4\uAE30 \xB7 ${t.toUpperCase()}">${C(a)}<strong>${e}</strong></button>`).join("")}</div><div class="shelf40">
 <button data-book="comic">${g('Image',24)}<span>만화책<small>ZIP · CBZ</small></span></button>
 <button data-book="text">${g('BookOpen',24)}<span>전자책<small>TXT · EPUB</small></span></button>
 <button data-book="shelf">나의 책장</button><button data-action="go2" class="docs48">문서 즐겨찾기</button><div class="resume51" hidden></div></div>`
 }
 ${!s?'<div class="quicktools">'+[['merge','Files','PDF 병합'],['delete','Trash2','쪽 삭제'],['split','FileDown','쪽 분리'],['compress','Minimize','용량 줄이기'],['photos','Image','사진 → PDF'],['images','Scan','PDF → 사진'],['word','FileText','PDF → 워드'],['organize','Grid2x2','쪽 관리']].map(([id,ic,t])=>'<button data-work="'+id+'">'+g(ic,19)+t+'</button>').join('')+'</div><button class="studio57home" data-action="batch57"><span>사진 일괄 편집</span><small>크기 조절 · 필터 · 워터마크</small><b>›</b></button>':''}
 <section id="records"></section>
 ${!s && r.size ? `<div class="more-examples">${p("go3", "Files", "\uC608\uC81C \uD30C\uC77C \uBCF4\uAE30", "quiet")}</div>` : ""}
 <footer>${g("ShieldCheck", 17)} \uD30C\uC77C\uC740 \uC678\uBD80\uB85C \uC804\uC1A1\uB418\uC9C0 \uC54A\uACE0 \uC774 \uAE30\uAE30\uC5D0\uC11C\uB9CC \uC5F4\uB9BD\uB2C8\uB2E4.</footer></main>`),
    $(),
    s &&
      ((i("#query").value = h),
      (i("#query").oninput = (e) => {
        ((h = e.target.value), $());
      }),
      (i("#filter").value = u),
      (i("#filter").onchange = (e) => {
        ((u = +e.target.value), $());
      })));
}
function B(e) {
  ((s = e), (u = -1), (h = ""), f(), window.scrollTo(0, 0));
}
function re() {
  return (
    H ||
    (H = new Promise((e, t) => {
      let a = indexedDB.open("moa-v1", 1);
      ((a.onupgradeneeded = () =>
        a.result.createObjectStore("files", { keyPath: "id" })),
        (a.onsuccess = () => e(a.result)),
        (a.onerror = () => t(a.error)));
    }))
  );
}
async function O(e, t) {
  let a = await re();
  return new Promise((o, m) => {
    let n = a.transaction("files", e === "getAll" ? "readonly" : "readwrite"),
      S = n.objectStore("files")[e](...(t === void 0 ? [] : [t]));
    ((n.oncomplete = () => o(S.result)),
      (n.onabort = n.onerror = () => m(n.error)));
  });
}
var ee = (e) => r.get(e) || l.get(e) || j.find((t) => t.id === e);
async function ae(e) {
  if (e)
    try {
      if (l.has(e.id))
        (await favorites55(e,true),
          l.delete(e.id),
          x(
            "\uC990\uACA8\uCC3E\uAE30\uC5D0\uC11C \uD574\uC81C\uD588\uC2B5\uB2C8\uB2E4.",
          ));
      else {
        if (
          !e.demo &&
          !(await M(
            "\uC990\uACA8\uCC3E\uAE30\uC5D0 \uCD94\uAC00\uD560\uAE4C\uC694?",
            "\uD30C\uC77C \uC0AC\uBCF8\uC744 \uC774 \uAE30\uAE30\uC758 \uBE0C\uB77C\uC6B0\uC800\uC5D0 \uBCF4\uAD00\uD569\uB2C8\uB2E4. \uACF5\uC6A9 \uAE30\uAE30\uC5D0\uC11C\uB294 \uBBFC\uAC10\uD55C \uBB38\uC11C\uB97C \uCD94\uAC00\uD558\uC9C0 \uB9C8\uC138\uC694.",
            "\uCD94\uAC00",
          ))
        )
          return;
        (await favorites55({... (e.key53||e.handle53?photo52(e.file):e),when:Date.now()}),
          x(
            "\uC990\uACA8\uCC3E\uAE30\uC5D0 \uCD94\uAC00\uD588\uC2B5\uB2C8\uB2E4.",
          ));
      }
      showResume(); F() || $();
    } catch {
      x(
        "\uBE0C\uB77C\uC6B0\uC800\uC758 \uD30C\uC77C \uBCF4\uAD00 \uAD8C\uD55C\uACFC \uC5EC\uC720 \uACF5\uAC04\uC744 \uD655\uC778\uD574 \uC8FC\uC138\uC694.",
      );
    }
}
async function le() {
  let e = await J(
    "\uC124\uC815 \uBC0F \uB3C4\uC6C0\uB9D0",
    `<div class="pref"><span>\uB2E4\uD06C \uBAA8\uB4DC</span><input name="dark" aria-label="\uB2E4\uD06C \uBAA8\uB4DC" type="checkbox" ${c === "dark" ? "checked" : ""}></div>
 <label class="pref"><span>한글 문서 보기</span><select name="hwp49" aria-label="한글 문서 보기"><option value="scroll">세로 연속 보기</option><option value="page" ${D('hwp49','scroll')==='page'?'selected':''}>한 쪽씩 보기</option></select></label>
 <div class="pref"><span>화면 계속 켜기</span><input name="awake" aria-label="화면 계속 켜기" type="checkbox" ${D('awake',false)?'checked':''}></div>
 <div class="once20"><b>기본 앱과 한 번 열기</b><p>탐색기에서 파일을 우클릭하고 ‘모아뷰로 한 번 열기’를 선택하세요. 보이지 않으면 ‘더 많은 옵션 표시’ 또는 ‘보내기’를 확인하세요.</p><p>기존 연결 복구는 Windows 설정 → 앱 → 기본 앱에서 .pdf 등 확장자를 검색해 원래 프로그램을 선택하세요.</p></div>
 <div class="pref"><span>\uCD5C\uADFC \uD30C\uC77C \uAE30\uB85D</span><input name="remember" aria-label="\uCD5C\uADFC \uD30C\uC77C \uAE30\uB85D" type="checkbox" ${b ? "checked" : ""}></div>
 <p class="subtext">\uCD5C\uADFC \uD30C\uC77C\uC740 \uD604\uC7AC \uCC3D\uC5D0\uB9CC \uCD5C\uB300 20\uAC1C\uAE4C\uC9C0 \uB0A8\uC2B5\uB2C8\uB2E4. \uAE30\uB85D\uC744 \uB044\uBA74 \uBAA9\uB85D\uC774 \uC9C0\uC6CC\uC9D1\uB2C8\uB2E4. \uC990\uACA8\uCC3E\uAE30\uB294 \uBCC4\uB3C4\uB85C \uC774 \uBE0C\uB77C\uC6B0\uC800\uC5D0 \uC0AC\uBCF8\uC744 \uBCF4\uAD00\uD569\uB2C8\uB2E4.</p>
 <details open><summary>\uD30C\uC77C\uBCC4 \uD3B8\uC9D1 \uAE30\uB2A5</summary><ul class="features">
 <li>\uCC45 \uBAA8\uC591\uC758 \uC77D\uAE30 \uBC84\uD2BC\uC73C\uB85C \uBCF8\uBB38\uC744 \uD070 \uAE00\uC528\uB85C \uBD05\uB2C8\uB2E4. \uD55C \uBC88 \uB354 \uB204\uB974\uBA74 \uC6D0\uB798 \uBC30\uCE58\uB85C \uB3CC\uC544\uC635\uB2C8\uB2E4.</li><li>\uD55C\uAE00 HWP\xB7HWPX, \uC6CC\uB4DC DOCX, PPTX\uC758 \uBCF8\uBB38 \uBB38\uAD6C\uB97C \uCC3E\uC544 \uBC14\uAFC0 \uC218 \uC788\uC2B5\uB2C8\uB2E4.</li><li>XLSX\xB7CSV\xB7TSV\uB294 \uC77C\uBC18 \uC140 \uAC12\uC744, TXT\uB294 \uAE00\uC744 \uC9C1\uC811 \uC218\uC815\uD558\uC138\uC694. \uC5D1\uC140 \uC218\uC2DD\uC740 \uC800\uC7A5 \uD6C4 \uC5D1\uC140\uC5D0\uC11C \uB2E4\uC2DC \uACC4\uC0B0\uB429\uB2C8\uB2E4.</li>
 <li>PDF\uB294 \uD39C\uACFC \uD615\uAD11\uD39C, \uAE00\uC790 \uCD94\uAC00\uB97C \uC9C0\uC6D0\uD569\uB2C8\uB2E4. \uC774\uBBF8\uC9C0\uB294 \uD68C\uC804, \uC790\uB974\uAE30, \uD544\uAE30 \uD6C4 PNG\uB85C \uC800\uC7A5\uB429\uB2C8\uB2E4.</li>
 <li>\uAD6C\uD615 DOC\xB7PPT\uB294 \uBCF8\uBB38\uC744 \uCD94\uCD9C\uD558\uBA70 XLS\uB294 \uD45C\uB97C \uC77D\uC2B5\uB2C8\uB2E4. \uBCF5\uC7A1\uD55C \uC11C\uC2DD\uACFC \uAE00\uAF34\uC740 \uC6D0\uBCF8\uACFC \uB2E4\uB97C \uC218 \uC788\uC2B5\uB2C8\uB2E4.</li></ul></details>
 <details><summary>\uC800\uC7A5\uACFC \uB2E8\uCD95\uD0A4</summary><p>\uC0AC\uBCF8 \uC800\uC7A5\uC744 \uB204\uB974\uBA74 \uBE0C\uB77C\uC6B0\uC800\uC5D0\uC11C \uD30C\uC77C\uC744 \uB2E4\uC6B4\uB85C\uB4DC\uD569\uB2C8\uB2E4. \uC6D0\uBCF8\uACFC \uC990\uACA8\uCC3E\uAE30 \uC0AC\uBCF8\uC740 \uC790\uB3D9 \uBCC0\uACBD\uB418\uC9C0 \uC54A\uC2B5\uB2C8\uB2E4.</p><p>Ctrl+O \uC5F4\uAE30 \xB7 Ctrl+S \uC0AC\uBCF8 \uC800\uC7A5 \xB7 Ctrl+F \uCC3E\uAE30 \xB7 Esc \uB2EB\uAE30</p></details>
 <button type="button" class="quiet" id="licenses">${g("Info", 17)}\uC624\uD508\uC18C\uC2A4 \uB77C\uC774\uC120\uC2A4</button>`,
    "\uC801\uC6A9",
    (t) => {
      i("#licenses", t).onclick = async () =>
        U(
          new Blob([await X("licenses.zip")]),
          "\uBAA8\uC544\uBDF0_\uB77C\uC774\uC120\uC2A4.zip",
        );
    },
  );
  e &&
    ((c = e.dark ? "dark" : "light"),
    (b = !!e.remember),
    b || (r.clear(),import('./js/books.js').then(m=>m.forgetLast())),
    k("theme", c),
    k("hwp49",e.hwp49),k("awake",!!e.awake),refreshAwake(),k("recent", b),
    I(),
    f());
}
function showResume(){
 const shelf=document.querySelector('[data-book=shelf]')
 if(shelf)shelf.textContent='나의 책장 · '+Object.keys(JSON.parse(localStorage.getItem('stars41')||'{}')).length+'권'
 const docs=document.querySelector('.docs48')
 if(docs)docs.textContent='문서 즐겨찾기 · '+l.size+'개'
 const root=document.querySelector('.resume51')
 if(!root)return
 root.hidden=!b
 if(b)import('./js/books.js').then(m=>m.resumeList51(root,x))

}
window.addEventListener('resume40',showResume)
function finish48(){
 if(window.AndroidSave?.finishExternal48){AndroidSave.finishExternal48();return}
 if(window.chrome?.webview){window.chrome.webview.postMessage('finish()');return}
 f()
}
async function openBook(file,external=false){
 try{await (await import('./js/books.js')).reader(file,b,external?finish48:null)}
 catch(error){await q('책 열기',/[가-힣]/.test(error.message)?error.message:'파일을 읽지 못했습니다. 형식과 압축 상태를 확인하세요.')}
}
let selected35=-1
function accept35(file,kind,external=false){
 if(!file)return
 if(kind===-2||kind===-3){
  const valid=kind===-2?/\.(zip|cbz)$/i:/\.(txt|epub)$/i
  if(!valid.test(file.name))return x(kind===-2?'ZIP 또는 CBZ 파일을 선택하세요.':'TXT 또는 EPUB 파일을 선택하세요.')
  return openBook(file)
 }
 if(kind>=0&&L(file.name)!==kind){
  const [title,extensions]=w[kind]
  x(title+' 파일만 선택하세요. ('+extensions.toUpperCase().split(' ').join(', ')+')')
  return
 }
 return V(file,external)
}
function choose47(kind){
 document.querySelector('input[data-picker47]')?.remove()
 const input=z.cloneNode(false)
 input.dataset.picker47=''
 input.removeAttribute('id')
 input.multiple=false
 input.onchange=()=>accept35(input.files[0],kind)
 input.oncancel=()=>input.remove()
 input.addEventListener('change',()=>input.remove(),{once:true})
 document.body.append(input)
 window.AndroidSave?.picker46?.(kind!==-1&&D('filter47',true)?1:0)
 input.click()
}
async function A(e=-1){
 selected35=e
 if(e===5)return window.chrome?.webview&&!bridge57?pickImage57():browse53()
 const extensions=(e<0?w:[w[e]]).flatMap(t=>t[1].split(' '))
 const suffix=extensions.map(a=>'.'+a)
 if(e<0)suffix.push('.moa','.cbz','.zip','.epub')
 z.value=''
 if(window.AndroidSave){
  z.accept=e<0?'*/*':e===1?'application/pdf':Object.entries(formats).filter(([,ext])=>extensions.includes(ext)).map(([type])=>type).join(',')
 }else{
  z.accept=suffix.join(',')
  if(e>=0&&typeof window.showOpenFilePicker==='function'){
   const key=['application/x-hwp','application/pdf','application/vnd.ms-excel','application/msword','application/vnd.ms-powerpoint','image/png','text/plain'][e]
   try{
    const [handle]=await window.showOpenFilePicker({id:"moaview"+e,multiple:false,excludeAcceptAllOption:true,types:[{description:w[e][0]+' 파일',accept:{[key]:suffix}}]})
    if(handle)accept35(await handle.getFile(),e)
    return
   }catch(err){
    if(err.name==='AbortError')return
   }
  }
 }
 choose47(e)
}
async function G(e,external=false,session=null) {
  if(e?.file&&L(e.name)===5&&!session){
    if(window.MoaPhotos)return browse53(e.file,external,'pick')
    if(e.key53&&window.chrome?.webview&&bridge57)return browse53(e.file,external,'again:'+e.key53)
    e=photo52(e.file);session={rows:[e]}
  }
  if (!(E || !e) && !(F() && !(await Y(!1, !1, !0)))) {
    E = !0;
    try {
      let opened=e
      if(e.file&&/\.(pdf|moa)$/i.test(e.name)){
       try{
        if(e.file.size>180*1024*1024)throw {user:'180MB 이하 문서만 지원합니다.'}
        const result=await (await import('./js/lock34.js')).unlock(e.file,J)
        if(!result){f();return}
        if(result.file!==e.file){
         const plain=new File([result.file],result.file.name,{type:R(N(result.file.name))})
         if(L(plain.name)<0)throw {user:'지원하지 않는 문서 형식입니다.'}
         opened={...e,file:plain,name:plain.name,size:plain.size,protected34:e.file,readonly34:result.readonly}
        }
       }catch(err){f();await q('보호 문서 열기',err.user||'암호를 확인할 수 없거나 손상된 파일입니다.');return}
      }
      (e.demo &&
        !e.file &&
        (e = {
          ...e,
          file: new File([await X("examples/" + e.demo)], e.name, {
            type: R(N(e.name)),
          }),
        }),
        (await Z(
          opened.protected34?opened:e,
          () => {
            if(session?.switching)return
            if(external){finish48();return}
            (f(), window.scrollTo(0, 0));
          },
          () => ae(e),
          () => l.has(e.id),
        )) &&
          (!session||(mount52(session,e,external),true)) &&
          b &&
          !e.fresh &&
          (r.delete(e.id),
          r.set(e.id, { ...e, when: Date.now() }),
          r.size > 20 && r.delete(r.keys().next().value)));
    } catch (t) {
      (console.error(t),
        f(),
        await q(
          "\uD30C\uC77C\uC744 \uC5F4 \uC218 \uC5C6\uC2B5\uB2C8\uB2E4.",
          "\uC9C0\uC6D0 \uD615\uC2DD\uACFC \uD30C\uC77C \uC0C1\uD0DC\uB97C \uD655\uC778\uD55C \uD6C4 \uB2E4\uC2DC \uC5F4\uC5B4 \uC8FC\uC138\uC694.",
        ));
    } finally {
      E = !1;
    }
  }
}
function V(e,external=false) {
  if (!e) return;
  if(/\.(zip|cbz|epub)$/i.test(e.name))return openBook(e,external)
  if (L(e.name) < 0 && !/\.moa$/i.test(e.name)) {
    q(
      "\uC9C0\uC6D0\uD558\uC9C0 \uC54A\uB294 \uD615\uC2DD\uC785\uB2C8\uB2E4.",
      "\uD55C\uAE00, PDF, \uC5D1\uC140, \uC6CC\uB4DC, PPT, \uC774\uBBF8\uC9C0 \uB610\uB294 \uD14D\uC2A4\uD2B8 \uD30C\uC77C\uC744 \uC120\uD0DD\uD558\uC138\uC694.",
    );
    return;
  }
  let t = JSON.stringify([e.name, e.lastModified, e.size]);
  return G({ file: e, id: t, name: e.name, size: e.size },external);
}

te.addEventListener("click", async (e) => {
  if (F() || E) return;
  const action=e.target.closest('[data-book]')?.dataset.book
  if(action){
   if(action==='shelf')return (await import('./js/books.js')).shelf(b)
   if(action==='last')return
   const comic=action==='comic'
   selected35=comic?-2:-3
   z.value=''
   z.accept=window.AndroidSave?(comic?'application/zip,application/x-zip-compressed,application/vnd.comicbook+zip,application/x-cbz,application/octet-stream':'text/plain,application/epub+zip'):(comic?'.zip,.cbz':'.txt,.epub')
   choose47(selected35)
   return
  }
  const mode=e.target.closest('[data-work]')?.dataset.work
  if(mode){(await import('./js/work.js')).workshop(mode);return}
  let t = e.target.closest("[data-action]")?.dataset.action;
  if (!t) return;
  let a = e.target.closest("[data-key]")?.dataset.key;
  if (t.startsWith("go")) B(+t.slice(2));
  else if (t === "all") B(r.size ? 1 : 3);
  else if (t === "batch57") launch57();
  else if (t === "choose") A();
  else if (t.startsWith("type")) A(+t.slice(4));
  else if (t === "theme")
    ((c = c === "light" ? "dark" : "light"), k("theme", c), I(), f());
  else if (t === "settings") le();
  else if (t === "memo") {
    let o = "\uC0C8 \uBA54\uBAA8.txt";
    G({
      name: o,
      id: Date.now() + "",
      file: new File([], o),
      size: 0,
      fresh: !0,
    });
  } else if (t === "open-item") G(ee(a));
  else if (t === "star") ae(ee(a));
  else if (t === "forget") (r.delete(a), f());
  else if (
    t === "clear" &&
    (await M(
      W[s] + " \uC804\uCCB4 \uC9C0\uC6B0\uAE30",
      "\uBAA9\uB85D\uC758 \uAE30\uB85D\uACFC \uBCF4\uAD00\uD55C \uC0AC\uBCF8\uB9CC \uC9C0\uC6C1\uB2C8\uB2E4. \uAE30\uAE30\uC5D0 \uC788\uB294 \uC6D0\uBCF8\uC740 \uC720\uC9C0\uB429\uB2C8\uB2E4.",
      "\uC9C0\uC6B0\uAE30",
    ))
  ) {
    if (s === 2)
      try {
        (await O("clear"), l.clear());
      } catch {
        x(
          "\uBCF4\uAD00\uD568\uC744 \uC9C0\uC6B0\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4.",
        );
      }
    else {r.clear();import('./js/books.js').then(m=>{m.forgetLast();showResume()})}
    f();
  } else
    t === "reset"
      ? B(s)
      : (t === "grid" || t === "list") && ((v = t), k("view", v), $());
});
var P = 0;
window.addEventListener("dragenter", (e) => {
  e.dataTransfer.types.includes("Files") &&
    !i("dialog").open &&
    (e.preventDefault(), P++, (i("#drop").hidden = !1));
});
window.addEventListener("dragleave", () => {
  ((P = Math.max(P - 1, 0)), P || (i("#drop").hidden = !0));
});
window.addEventListener("dragover", (e) => e.preventDefault());
window.addEventListener("drop", (e) => {
  (e.preventDefault(),
    (P = 0),
    (i("#drop").hidden = !0),
    i("dialog").open || (L(e.dataTransfer.files[0]?.name||"")===5?start52(photos52(e.dataTransfer.files)):V(e.dataTransfer.files[0])));
});
window.addEventListener('keydown',e=>{
 if((e.ctrlKey||e.metaKey)&&e.shiftKey&&(e.code==='KeyS'||e.key?.toLowerCase()==='s')&&i('#viewer')&&!i('dialog[open]')){
  e.preventDefault();e.stopImmediatePropagation()
  if(!e.repeat)action52('snapshot')
 }
},true)
window.addEventListener("keydown" , (e) => {
  (e.ctrlKey || e.metaKey) &&
    e.key.toLowerCase() === "o" &&
    !i("dialog").open &&
    (e.preventDefault(), A());
});
f();
async function reload48(){
 try{
  await favorites55()
  $()
 }catch{}
}
reload48()
window.addEventListener('focus',reload48)
window.addEventListener('storage',e=>{if(e.key==='stars41'||e.key==='resume51')showResume()})
"launchQueue" in window &&
  window.launchQueue.setConsumer(async (e) => {
    e.files.length && V(await e.files[0].getFile());
  });
const formats = {
  "application/epub+zip":"epub","application/x-epub+zip":"epub","application/epub":"epub",
  "application/zip":"zip","application/x-zip-compressed":"zip","application/x-zip":"zip",
  "application/vnd.comicbook+zip":"cbz","application/x-cbz":"cbz","application/cbz":"cbz","application/x-cbr+zip":"cbz","application/vnd.comicbook.zip":"cbz","application/x-comicbook+zip":"cbz",
  "application/vnd.hancom.hwp+zip":"hwpx",
  "application/x-hwp+zip":"hwpx",
  "application/vnd.ms-word":"doc",
  "application/x-msword":"doc",
  "application/x-mspowerpoint":"ppt",
  "application/excel":"xls",
  "text/comma-separated-values":"csv",
  "image/x-ms-bmp":"bmp",
  "image/vnd.microsoft.icon":"ico",
  "image/pjpeg":"jpg",
  "text/html":"html","text/css":"css","text/javascript":"js","application/javascript":"js",
  "text/x-log":"log","application/x-subrip":"srt","text/srt":"srt","text/x-ini":"ini",
  "application/yaml":"yaml","application/x-yaml":"yaml","text/yaml":"yaml","text/x-yaml":"yml",
  "text/x-markdown":"md",
  "application/x-hwp": "hwp",
  "application/hwp": "hwp",
  "application/haansofthwp": "hwp",
  "application/vnd.hancom.hwp": "hwp",
  "application/vnd.haansoft.hwp": "hwp",
  "application/x-hangul": "hwp",
  "application/hangul": "hwp",
  "application/vnd.hwp": "hwp",
  "application/hwp+zip": "hwpx",
  "application/vnd.hancom.hwpx": "hwpx",
  "application/haansofthwpx": "hwpx",
  "application/vnd.haansoft.hwpx": "hwpx",
  "application/x-hwpx": "hwpx",
  "application/hwpx": "hwpx",
  "application/vnd.hancom.hwpx+zip": "hwpx",
  "application/pdf": "pdf",
  "application/x-pdf": "pdf",
  "application/vnd.ms-excel": "xls",
  "application/x-msexcel": "xls",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": "xlsx",
  "application/msword": "doc",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
    "docx",
  "application/vnd.ms-powerpoint": "ppt",
  "application/mspowerpoint": "ppt",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation":
    "pptx",
  "text/plain": "txt",
  "text/csv": "csv",
  "application/csv": "csv",
  "text/tab-separated-values": "tsv",
  "text/markdown": "md",
  "application/json": "json",
  "text/xml": "xml",
  "application/xml": "xml",
  "image/jpeg": "jpg",
  "image/jpg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/bmp": "bmp",
  "image/avif": "avif",
  "image/svg+xml": "svg",
  "image/x-icon": "ico",
};
let finished;
window.saveNative = async (blob, name, share=false) => {
  if(share)return window.sendWindows(blob,name,false)
  window.downloadOnly=false;window.savedCopyName=name
  if(!window.AndroidSave){
   try{
    if(window.showSaveFilePicker&&navigator.userActivation?.isActive){
     const handle=await showSaveFilePicker({suggestedName:name})
     const writer=await handle.createWritable()
     await writer.write(blob);await writer.close();window.savedCopyName=handle.name;return true
    }
   }catch(err){if(err.name==='AbortError')return false}
   window.downloadOnly=true;const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),90000);return true
  }
  if (finished) return false;
  try {
    if (!AndroidSave.start(name, blob.type || "application/octet-stream"))
      return false;
    for (let n = 0; n < blob.size; n += 196608) {
      const chunk = await new Promise((res, rej) => {
        const reader = new FileReader();
        reader.onload = () => res(reader.result.split(",")[1]);
        reader.onerror = rej;
        reader.readAsDataURL(blob.slice(n, n + 196608));
      });
      if (!AndroidSave.append(chunk)) return false;
    }
    return await new Promise((resolve) => {
      finished = resolve;
      if(share)AndroidSave.share();else AndroidSave.commit();
    });
  } catch (e) {
    return false;
  } finally {
    finished = null;
  }
};
window.savedResult = (ok) => finished?.(ok);
{
 let open=null
 const decode=s=>Uint8Array.fromBase64(s)
 const cancel=()=>{open?.dialog.remove();open=null}
 window.moaFile={
  cancel,
  begin(b64,size){
   if(E||F()||!size||size>180*1024*1024)return false
   const name=new TextDecoder().decode(decode(b64))
   if(L(name)<0&&!/\.(epub|zip|cbz)$/i.test(name))return false
   cancel()
   const dialog=document.createElement('dialog')
   dialog.style.padding='24px'
   dialog.style.overflowWrap='anywhere'
   dialog.oncancel=e=>e.preventDefault()
   dialog.textContent=name+' 여는 중…'
   document.body.append(dialog)
   dialog.showModal()
   open={name,size,dialog,parts:[],count:0}
   return true
  },
  append(b64){
   if(!open)return false
   const chunk=decode(b64)
   open.count+=chunk.length
   if(open.count>open.size)return false
   open.parts.push(chunk)
   open.dialog.textContent=open.name+' · '+Math.round(100*open.count/open.size)+'%'
   return true
  },
  finish(){
   if(!open||open.count!==open.size||E||F())return false
   const file=new File(open.parts,open.name,{type:R(N(open.name))})
   if(file.size!==open.size)return false
   cancel()
   if(L(file.name)===5&&bridge57)browse53(file,true);else V(file,true)
   return true
  }
 }
}
let held=null
async function refreshAwake(){
 const on=D('awake',false)&&!document.hidden
 if(window.AndroidSave?.stayOn){AndroidSave.stayOn(on);return}
 try{
  if(!on){await held?.release();held=null}
  else if(!held||held.released)held=await navigator.wakeLock.request('screen')
 }catch{if(on)x('이 기기에서는 화면 켜기를 유지할 수 없습니다.')}
}
document.addEventListener('visibilitychange',refreshAwake)
refreshAwake()

let seq15=0
const requests=new Map()
window.chrome?.webview?.addEventListener('message',e=>{
 const i=e.data.indexOf(' '),key=e.data.slice(0,i),val=e.data.slice(i+1)
 requests.get(key)?.(val)
})
function sendWin(action,data=''){
 const key=String(++seq15)
 return new Promise((resolve,reject)=>{
  const timer=setTimeout(()=>{requests.delete(key);reject(Error('timeout'))},30000)
  requests.set(key,val=>{clearTimeout(timer);requests.delete(key);val==='error'?reject(Error(action)):resolve(val)})
  window.chrome.webview.postMessage(key+' '+action+' '+data)
 })
}
const encoded=blob=>new Promise((resolve,reject)=>{
 const reader=new FileReader()
 reader.onload=()=>resolve(reader.result.split(',')[1])
 reader.onerror=reject;reader.readAsDataURL(blob)
})
window.captureWindows=async()=>{
 const r=document.querySelector('#stage').getBoundingClientRect(),w=innerWidth,h=innerHeight
 const data=await sendWin('capture')
 const original=await createImageBitmap(new Blob([Uint8Array.from(atob(data),c=>c.charCodeAt(0))],{type:'image/png'}))
 try{
  if(w!==innerWidth||h!==innerHeight)throw Error('resize')
  const sx=original.width/w,sy=original.height/h
  const x=Math.ceil(r.left*sx),y=Math.ceil(r.top*sy)
  return await createImageBitmap(original,x,y,Math.floor(r.right*sx)-x,Math.floor(r.bottom*sy)-y)
 }finally{original.close()}
}
let sending=false
window.openService21=k=>sendWin(k)
window.sendWindows=async(blob,name,copy,action="share")=>{
 if(sending)return false
 sending=true
 try{
  if(copy)return await sendWin('copy',await encoded(blob))
  await sendWin('begin',name.replace(/[\\/:*?"<>|]/g,'_'))
  for(let i=0;i<blob.size;i+=524288)await sendWin('append',await encoded(blob.slice(i,i+524288)))
  return await sendWin(action)
 }catch{return false}finally{sending=false}
}


window.offerCopy=async file=>{
 const isZip=/\.zip$/i.test(file.name)
 const title=window.downloadOnly?'다운로드 요청 완료':'사본 저장 완료'
 const action=await J(title,'<p class="saved19">'+y(file.name)+'</p><p class="subtext">'+Q(file.size)+(isZip?' · 압축을 푼 뒤 파일을 열어 주세요.':' · 방금 저장한 내용으로 사본을 열까요?')+'</p>',isZip?'확인':'사본 열기',null,'savedDialog',isZip?'':'닫기')
 if(action&&!isZip)V(file)
}

;(()=>{
const guide={
 '파일과 공유':{
 choose:['한 번 열기','기본 연결 앱을 바꾸지 않고 문서를 엽니다.'],memo:['새 메모','텍스트를 작성해 TXT로 저장합니다.'],go0:['홈','파일 열기와 자주 쓰는 도구로 돌아갑니다.'],go1:['최근 파일','최근에 연 문서를 찾아 다시 엽니다.'],go2:['즐겨찾기','별표로 표시한 문서를 모아 봅니다.'],starred:['별표','현재 파일을 즐겨찾기에 추가하거나 해제합니다.'],settings:['설정','PDF 넘김 방식과 화면 유지 등 사용 환경을 조정합니다.'],theme:['화면 테마','밝은 화면과 어두운 화면을 전환합니다.'],save:['사본 저장','암호 설정에서 열기 암호와 편집 암호를 따로 선택합니다. PDF는 PDF로, 다른 형식은 암호를 설정하면 모아뷰 전용 .moa로 저장됩니다.'],shareFile:['공유','Gmail에 문서를 첨부하거나 다른 앱으로 보냅니다. 수신자와 첨부를 확인하세요.'],snapshot:['캡처','화면에서 범위를 드래그하고 손을 떼면 바로 표시하거나 공유할 수 있습니다.'],logo26:['로고 추출','현재 보던 위치에서 휠이나 두 손가락으로 확대하고 로고를 드래그하세요. 배경을 제거해 PNG로 저장합니다.'],help26:['기능 도움말','메뉴 이름이나 설명을 검색합니다. 모바일에서는 버튼을 길게 눌러도 됩니다.']},
 '문서 보기':{
 side:['쪽 목록','짧게 누르면 해당 쪽으로 이동합니다. 한 쪽을 길게 누르고 위아래로 끌면 순서가 바뀝니다. PC에서는 마우스로 끌어 놓으세요. 체크한 쪽은 아래에서 순서를 바꾸거나 회전·삭제할 수 있습니다. 체크하지 않으면 현재 쪽이 대상입니다.'],quality:['선명도','기본·선명하게·더 선명하게 순으로 변경합니다. 원본 화질은 그대로입니다.'],fitPage:['쪽 맞춤','현재 페이지 전체가 한 화면에 들어오도록 조정합니다.'],fit:['너비 맞춤','확대 배율을 초기화해 문서를 화면 폭에 맞춥니다.'],expand:['전체 도구','가려진 PDF 편집 도구를 여러 줄로 펼치거나 접습니다.'],layout24:['한글 보정','한글 문서의 글자 겹침과 위쪽 테두리를 보정해 표시합니다.'],more:['확대','문서만 확대합니다. 두 손가락이나 Ctrl과 마우스 휠도 사용할 수 있습니다.'],less:['축소','본문의 표시 배율을 낮춥니다.'],prev:['이전 쪽','바로 앞 페이지로 이동합니다.'],next:['다음 쪽','바로 뒤 페이지로 이동합니다.'],read:['읽기','문서에서 추출한 본문과 원래 화면 사이를 전환합니다.'],find:['검색','텍스트가 있는 문서에서 원하는 단어를 찾습니다.'],etc:['더 보기','파일 정보와 추가 작업을 확인합니다.'],close:['닫기','현재 화면을 닫습니다. 저장하지 않은 편집 내용을 확인하세요.']},
 'PDF 편집':{
 range:['범위 선택','1, 3-5처럼 입력하거나 홀수·짝수 쪽, 선택 반전을 사용합니다.'],merge:['PDF 병합','PDF 여러 개를 합칩니다. 문서에서는 선택한 쪽 앞이나 뒤에 삽입할 수 있습니다.'],split:['쪽 분리','원하는 쪽을 한 PDF로 추출하거나 한 쪽씩 나눠 ZIP으로 저장합니다.'],del:['쪽 삭제','선택한 쪽을 삭제합니다. 선택이 없으면 현재 쪽에 적용하며 한 쪽 이상 남겨야 합니다.'],ccw:['왼쪽 회전','선택한 쪽 또는 현재 쪽을 반시계 방향으로 90도 돌립니다.'],cw:['오른쪽 회전','선택한 쪽 또는 현재 쪽을 시계 방향으로 90도 돌립니다.'],move:['쪽 이동','선택한 쪽을 원하는 번호로 옮깁니다. PC에서는 축소판을 끌어도 됩니다.'],dup:['쪽 복제','선택한 페이지의 복사본을 마지막 선택 쪽 뒤에 넣습니다.'],blank:['빈 쪽 삽입','현재 쪽 또는 마지막 선택 쪽과 같은 크기의 빈 쪽을 추가합니다.'],reverse:['역순 정렬','여러 쪽을 선택하면 그 쪽끼리 순서를 뒤집습니다. 1쪽 이하 선택 시 전체가 뒤집힙니다.'],undoPage:['편집 취소','마지막 페이지 편집을 되돌립니다. 편집 이력은 문서를 닫을 때 사라집니다.'],redo:['다시 실행','취소했던 페이지 편집을 다시 적용합니다.'],organize:['쪽 관리','축소판을 보며 순서를 바꾸고 회전하거나 제외할 쪽을 지정합니다.']},
 '변환과 편집':{
 compress:['용량 줄이기','기본값은 3단계 강하게입니다. 지원되는 보호 PDF는 본문과 보안 설정을 유지하고 삽입된 그림만 압축합니다. PDF 자동 4·5단계는 작은 파일의 본문을 유지하고 큰 파일은 이미지 변환과 비교합니다. 계산 취소로 중단할 수 있습니다. 검색이 필요하면 본문 유지를 선택하세요.'],images:['PDF → 이미지','페이지를 JPG나 PNG로 변환합니다. 여러 쪽은 ZIP으로 저장합니다.'],word:['PDF → 워드','추출 가능한 본문을 DOCX로 저장합니다. 표와 그림 배치, 스캔 글자 인식은 지원하지 않습니다.'],photos:['사진 → PDF','이미지를 여러 장 선택하고 순서와 용지 크기를 정해 PDF로 묶습니다.'],toggle:['필기 및 편집','필기 도구를 열거나 닫습니다. 이미지는 회전과 자르기도 가능합니다.'],wordEdit:['워드 편집','편집 가능한 DOCX의 문단 내용을 수정하고 새 파일로 저장합니다.'],replace:['찾아 바꾸기','일치하는 문구를 찾아 새 문구로 바꿉니다. 저장 후 서식을 확인하세요.'],pen:['펜','원하는 색과 굵기로 선을 그립니다.'],high:['형광펜','글 위에 반투명한 색을 칠합니다.'],txt:['글자','문서에서 글자를 넣을 위치를 누른 뒤 내용을 입력합니다.'],rotate:['회전','이미지나 해당 쪽을 시계 방향으로 돌립니다.'],crop:['자르기','남길 이미지 영역을 드래그한 뒤 자르기 적용을 누릅니다.'],applyCrop:['자르기 적용','선택 영역만 남깁니다. 저장하기 전에 결과를 확인하세요.'],undo:['실행 취소','가장 최근의 편집 또는 표시를 되돌립니다.'],view:['이동','그리기를 멈추고 확대된 화면을 이동합니다.'],box:['사각형','드래그한 영역에 사각형 테두리를 그립니다.'],arrow:['화살표','시작점에서 강조할 방향으로 드래그합니다.']},
 '투명 로고 만들기':{
 bg26:['배경 제거','테두리와 이어진 비슷한 색을 지웁니다. 미리보기에서 지울 배경을 직접 눌러도 됩니다.'],inside26:['안쪽도 제거','글자 구멍처럼 둘러싸인 같은 색도 지웁니다. 로고의 흰 부분을 살리려면 끄세요.'],trim26:['여백 자르기','투명한 외곽 여백을 잘라 로고 크기에 맞춥니다.'],tol26:['색상 허용 범위','오른쪽으로 밀면 더 넓은 색 범위를 지웁니다. 로고가 사라지면 낮추세요.'],dark:['배경 확인','체크무늬와 어두운 배경을 전환합니다. 확인용 배경은 저장되지 않습니다.'],auto:['자동 색상','선택 영역 테두리에서 가장 많이 보이는 색으로 재설정합니다.'],pan:['화면 이동','확대 후 드래그로 위치를 바꿉니다. 다시 누르면 범위를 선택합니다.'],all:['전체 선택','보이는 원본 전체에서 배경을 제거합니다.'],back:['다시 선택','원래 페이지로 돌아가 로고 위치를 다시 지정합니다.'],saveLogo:['PNG 저장','투명도를 유지하는 PNG로 저장합니다. 한글이나 PPT에 그림으로 삽입하세요.']}}
guide['목록과 설정']={
 star:['즐겨찾기 변경','파일을 즐겨찾기에 넣거나 뺍니다.'],forget:['최근 기록 제거','기기에 저장된 원본을 유지하고 최근 목록에서만 지웁니다.'],reset:['검색 초기화','입력한 검색어와 파일 형식 필터를 지웁니다.'],grid:['카드 보기','파일을 미리보기 중심으로 표시합니다.'],list:['목록 보기','파일을 한 줄씩 모아 봅니다.'],clear:['목록 비우기','원본을 유지하고 목록의 기록만 정리합니다.'],screen:['화면 켜 두기','설정에서 문서를 읽는 동안 화면이 꺼지지 않도록 요청할 수 있습니다.'],appDetails20:['앱 정보 열기','휴대폰의 앱 정보에서 기본 앱 연결을 변경합니다.']}
guide['캡처와 공유']={
 copy15:['캡처 복사','편집한 캡처를 클립보드로 복사합니다.'],save15:['캡처 저장','표시한 영역을 PNG 이미지로 저장합니다.'],send15:['바로 공유','편집한 영역을 AI 앱이나 Gmail에 전달하거나, 이미지가 삽입된 한글·PPT 문서를 만듭니다.'],back15:['범위 변경','원래 화면에서 캡처할 부분을 다시 드래그합니다.'],reset15:['전체 캡처','화면에 보이는 문서 영역 전체를 선택해 편집합니다.'],gmail:['Gmail 첨부','문서 상단 공유에서는 문서 파일을, 캡처에서는 PNG를 첨부합니다. 전송 전 파일과 받는 사람을 확인하세요.']}
const db=Object.assign({},...Object.values(guide))
Object.assign(db,{delete:db.del,reduce19:db.compress,highlight:db.high,text:db.txt,plus:db.more,minus:db.less,save15:db.save,undo15:db.undo,back15:db.back,reset15:db.all,send15:['바로 공유','편집한 캡처를 AI 앱, Gmail, 한글, PowerPoint 등으로 전달합니다.'],copy15:['복사','표시한 이미지를 클립보드에 복사합니다.'],add:['파일 추가','변환할 파일을 선택 목록에 추가합니다.'],remove:['제외','목록에서만 제외하며 원본 파일은 지워지지 않습니다.'],omit:['쪽 제외','저장할 PDF에서 이 쪽을 제외합니다. 다시 누르면 복원됩니다.'],grid:['카드 보기','미리보기 중심으로 파일을 표시합니다.'],list:['목록 보기','파일을 한 줄씩 모아서 표시합니다.'],clear:['목록 비우기','표시된 기록을 정리합니다. 원본은 그대로입니다.']})
function info(b){
 const d=b.dataset
 if(d.pdf==='fit')return db.fitPage
 if(d.pdf==='undo')return db.undoPage
 if(d.l==='save')return db.saveLogo
 if(d.do==='up'||d.do==='prev')return ['앞으로 이동','목록에서 파일이나 페이지를 한 칸 앞으로 옮깁니다.']
 if(d.do==='down'||d.do==='after')return ['뒤로 이동','목록에서 파일이나 페이지를 한 칸 뒤로 옮깁니다.']
 if(b.id==='line15')return ['크기 조절','펜 굵기나 글자 크기를 조절합니다.']
 if(d.route)return ['바로 공유',d.route==='4'?'캡처한 PNG를 메일에 파일로 첨부합니다.':d.route==='5'||d.route==='6'?'캡처가 들어간 새 문서를 만듭니다. 다른 이름으로 저장하세요.':'대상 앱에 캡처를 전달합니다. 전송 전에 내용을 확인하세요.']
 if(d.level)return ['압축 수준','선택한 단계로 변환하고 저장 전 용량을 비교합니다.']
 if(b.closest('.thumb25'))return db.side
 if(d.action?.startsWith('type'))return ['형식별 열기','해당 형식만 선택할 수 있습니다. 파일이 보이지 않으면 한 번 열기를 이용하세요.']
 if(d.action?.startsWith('color')||d.col)return ['색상','다음에 그릴 표시의 색상을 정합니다.']
 if(d.do==='run')return ['작업 실행','현재 설정으로 처리합니다. 결과가 준비되면 사본으로 저장할 수 있습니다.']
 if(b.matches('[data-help26]'))return db.help26
 return db[d.pdf||d.work||d.do||d.l||d.pen||d.action||b.id]
}
let tip,tid,origin,blocked,until=0
const target=e=>e.target.closest?.('button,input[type=checkbox],input[type=range]')
function hide(){clearTimeout(tid);tip?.remove();tip=null}
function show(b){
 const a=info(b);if(!a||!b.isConnected)return
 hide();tip=document.createElement('div');tip.className='tip26';tip.setAttribute('role','tooltip')
 const name=document.createElement('strong');name.textContent=a[0];tip.append(name,document.createTextNode(a[1]))
 ;(b.closest('dialog')||document.body).append(tip)
 const r=b.getBoundingClientRect(),w=tip.offsetWidth,h=tip.offsetHeight
 tip.style.left=Math.max(8,Math.min(innerWidth-w-8,r.x+r.width/2-w/2))+'px'
 tip.style.top=Math.max(6,r.bottom+h+10<innerHeight?r.bottom+8:r.top-h-8)+'px'
 tid=setTimeout(hide,5100)
}
document.addEventListener('pointerover',e=>{const b=target(e);if(e.pointerType!=='mouse'||!b||b.contains(e.relatedTarget)||!info(b))return;hide();tid=setTimeout(()=>show(b),370)},true)
document.addEventListener('pointerout',e=>{const b=target(e);if(e.pointerType==='mouse'&&b&&!b.contains(e.relatedTarget))hide()},true)
document.addEventListener('focusin',e=>{const b=target(e);if(b?.matches(':focus-visible')&&info(b)){hide();tid=setTimeout(()=>show(b),430)}},true)
document.addEventListener('focusout',hide,true)
document.addEventListener('pointerdown',e=>{hide();blocked=null;origin=null;const b=target(e);if(e.pointerType==='mouse'||!b||b.closest('.thumb25')||!info(b)||!b.matches('button'))return
 origin=[e.clientX,e.clientY];tid=setTimeout(()=>{blocked=b;until=Date.now()+15000;show(b)},530)},true)
document.addEventListener('pointermove',e=>{if(origin&&Math.hypot(e.clientX-origin[0],e.clientY-origin[1])>11){origin=null;hide()}},true)
for(const event of ['pointercancel','pointerup'])document.addEventListener(event,()=>{if(origin&&!blocked)clearTimeout(tid);origin=null},true)
document.addEventListener('contextmenu',e=>{if(origin&&target(e))e.preventDefault()},true)
document.addEventListener('scroll',hide,true)
document.addEventListener('keydown',hide,true)
document.addEventListener('click',e=>{
 if(blocked&&blocked.contains(e.target)&&Date.now()<until){e.preventDefault();e.stopImmediatePropagation();blocked=null;return}
 hide()
 if(!e.target.closest('[data-help26]'))return
 e.stopImmediatePropagation()
 const d=document.createElement('dialog');d.className='manual26'
 d.innerHTML='<div class="lh26"><strong>기능 도움말</strong><button aria-label="닫기">×</button></div><input type="search" placeholder="기능 검색 · 회전, 로고, 압축…" aria-label="도움말 검색"><p>마우스를 올리거나 휴대폰에서 버튼을 길게 눌러 설명을 확인하세요.</p><section></section>'
 document.body.append(d);d.onclose=()=>d.remove();d.querySelector('button').onclick=()=>d.close()
 const list=d.querySelector('section'),input=d.querySelector('input')
 input.oninput=()=>{list.replaceChildren()
 const term=input.value.replace(/\s/g,'').toLowerCase()
 for(const [title,items] of Object.entries(guide)){
 const results=Object.values(items).filter(pair=>(title+pair.join('')).replace(/\s/g,'').toLowerCase().includes(term))
 if(results.length){const h=document.createElement('h3');h.textContent=title;list.append(h)
 for(const [name,desc] of results){const p=document.createElement('p'),b=document.createElement('b');b.textContent=name;p.append(b,document.createTextNode(desc));list.append(p)}}
 }
 if(!list.children.length)list.textContent='검색어를 바꿔 보세요.'
 list.scrollTop=0}
 input.oninput();d.showModal()
},true)
})()

showResume()

// Gallery sessions use opaque host IDs. Never send file paths or delete commands.
function photo52(file){
 return {file,id:JSON.stringify([file.name,file.lastModified,file.size]),name:file.name,size:file.size}
}
function photos52(files){
 return Array.from(files).filter(f=>f?.size&&L(f.name)===5).map(photo52)
}
function start52(rows){
 if(!rows.length)return x('지원되는 이미지 파일을 선택하세요.')
 return G(rows[0],false,{rows})
}
let bridge57=false
let seq53=0,opening53=false
const pending53=new Map(),thumbs53=new Map()
const decode53=data=>new TextDecoder().decode(Uint8Array.fromBase64(data))
window.reply53=(id,data)=>pending53.get(id)?.(decode53(data))
function ask53(cmd){
 return new Promise((resolve,reject)=>{
  const id=++seq53
  const timer=setTimeout(()=>{pending53.delete(id);reject(Error('timeout'))},cmd==='probe'?2000:/^(thumb|data)/.test(cmd)?25000:240000)
  pending53.set(id,data=>{clearTimeout(timer);pending53.delete(id);data==='error'?reject(Error(cmd)):resolve(data)})
  if(window.MoaPhotos)window.MoaPhotos.ask(id,cmd)
  else window.chrome.webview.postMessage('gallery53:'+id+':'+cmd)
 })
}
function pickImage57(){z.accept='image/*';choose47(5)}
if(window.chrome?.webview?.postMessage)ask53('probe').then(v=>bridge57=v==='ok').catch(()=>{})
function thumb53(row,img){
 if(row.file){const url=URL.createObjectURL(row.file);img.src=url;return url}
 if(row.handle53){
  row.handle53.getFile().then(file=>{
   if(!img.isConnected)return
   const url=URL.createObjectURL(file)
   img.onload=img.onerror=()=>URL.revokeObjectURL(url);img.src=url
  }).catch(()=>{})
  return
 }
 if(!row.key53)return
 if(thumbs53.has(row.key53)){img.src=thumbs53.get(row.key53);return}
 ask53('thumb:'+row.key53).then(data=>{
  if(!img.isConnected)return
  img.src='data:image/jpeg;base64,'+data
  thumbs53.set(row.key53,img.src)
  if(thumbs53.size>100)thumbs53.delete(thumbs53.keys().next().value)
 }).catch(()=>{img.alt=row.name})
}
async function load53(row){
 if(row.file)return
 if(row.handle53){row.file=await row.handle53.getFile();return}
 const parts=[]
 for(let off=0;off<row.size;){
  const bytes=Uint8Array.fromBase64(await ask53('data:'+row.key53+':'+off))
  if(!bytes.length||off+bytes.length>row.size)throw Error()
  parts.push(bytes);off+=bytes.length
 }
 row.file=new File(parts,row.name,{type:R(N(row.name)),lastModified:row.time53})
}
function release53(row){if(row?.key53||row?.handle53)delete row.file}
async function grid53(rows){
 if(!rows.length&&!window.MoaPhotos)return
 return J('사진','<select aria-label="앨범" id="album53"><option value="">최근 사진</option></select><div class="grid53"></div><button type="button" class="more53">더 보기</button>','',(box,done)=>{
  if(window.MoaPhotos){
   const panel=document.createElement('div'),c=new AbortController()
   panel.className='access54';box.querySelector('.dialog-content').prepend(panel)
   box.addEventListener('close',()=>c.abort(),{once:true})
   controls54(panel,()=>done({cmd54:'pick'}),()=>done({cmd54:'folder'}),c.signal)
   if(scope54()==='full'&&rows.length!==1)panel.querySelector('span').textContent='접근 가능한 사진 '+rows.length+'장'
  }
  const albums=box.querySelector('select'),grid=box.querySelector('.grid53'),more=box.querySelector('.more53')
  for(const [id,name] of new Map(rows.map(a=>[a.folder53,a.album53])))albums.add(new Option(name||'기타',id))
  const io=new IntersectionObserver(entries=>{
   for(const en of entries)if(en.isIntersecting){
    const b=en.target;io.unobserve(b)
    const row=rows[+b.dataset.i]
    if(row.key53)thumb53(row,b.firstChild)
    else row.handle53.getFile().then(file=>{
     if(!b.isConnected)return
     const url=URL.createObjectURL(file)
     b.firstChild.onload=b.firstChild.onerror=()=>URL.revokeObjectURL(url)
     b.firstChild.src=url
    }).catch(()=>{})
   }
  },{root:box.querySelector('.dialog-content')})
  box.addEventListener('close',()=>io.disconnect(),{once:true})
  let at
  function append(){
   let count=0
   while(at<rows.length&&count<72){
    const ix=at++,row=rows[ix]
    if(albums.value&&row.folder53!==albums.value)continue
    const b=document.createElement('button'),img=new Image()
    b.type='button';b.dataset.i=ix;b.title=img.alt=row.name;b.append(img)
    b.onclick=()=>{io.disconnect();row.recent54=!albums.value&&row.folder53!=='tree';done(row)}
    grid.append(b);io.observe(b);count++
   }
   more.hidden=at>=rows.length
  }
  more.onclick=append
  albums.onchange=()=>{io.disconnect();grid.replaceChildren();at=0;append()}
  albums.onchange()
 },'picker53')
}
function scope54(){return window.MoaPhotos?.scope54?.()||'full'}
function parse54(data){
 if(!data||['cancel','denied','missing','error'].includes(data))return []
 return data.trimEnd().split('\n').map(line=>{
  const [key53,n,size,time,album,selected,folder53]=line.split('\t')
  const name=decode53(n)
  return {key53,name,size:+size,time53:+time,album53:decode53(album),folder53,selected:selected==='1',id:JSON.stringify([name,+time,+size]),unconfirmed53:key53.startsWith('tree-')}
 }).filter(a=>L(a.name)===5)
}
function controls54(parent,refresh,folder,signal){
 const scope=scope54()
 parent.innerHTML='<span></span><button type="button" class="perm54">권한 설정</button><button type="button" class="folder54">폴더 열기</button><button type="button" class="refresh54">새로고침</button>'
 parent.querySelector('span').textContent=scope==='full'?'현재 목록에 사진이 한 장입니다.':scope==='partial'?'선택한 사진만 허용됨 · 모든 사진을 보려면 권한을 변경하세요.':'사진 접근이 꺼져 있습니다. 권한을 변경하거나 폴더를 선택하세요.'
 parent.querySelector('.perm54').hidden=scope==='full'
 parent.querySelector('.refresh54').onclick=refresh
 parent.querySelector('.folder54').onclick=folder
 let waiting=false
 parent.querySelector('.perm54').onclick=()=>{waiting=true;window.MoaPhotos.settings54()}
 const resume=()=>{if(waiting&&!document.hidden&&parent.isConnected){waiting=false;refresh()}}
 window.addEventListener('focus',resume,{signal})
 document.addEventListener('visibilitychange',resume,{signal})
}
async function match54(rows,file){
 const same=rows.filter(v=>v.size===file.size&&v.name===file.name)
 const candidates=same.length?same:rows.filter(v=>v.size===file.size)
 if(candidates.length>5)return
 for(const match of candidates){
  try{
   await load53(match)
   let equal=true
   for(let off=0;off<file.size;off+=524288){
    const [a,b]=await Promise.all([file,match.file].map(f=>f.slice(off,off+524288).arrayBuffer()))
    const bytes=new Uint8Array(b)
    if(!new Uint8Array(a).every((n,i)=>n===bytes[i])){equal=false;break}
   }
   if(equal){match.unconfirmed53=true;return match}
   release53(match)
  }catch{}
 }
}
function arrange54(rows,row,all=false){
 const family=rows.filter(v=>v.folder53===row.folder53)
 const useAll=all||family.length<2&&rows.length>1
 const list=useAll?rows.slice():family
 if(!list.includes(row))list.unshift(row)
 if(!window.MoaPhotos||row.folder53==='tree')list.sort((a,b)=>a.name.localeCompare(b.name,'ko',{numeric:true}))
 return {rows:list,all54:rows,recent54:useAll}
}
async function browse53(original=null,external=false,reopen=null){
 if(opening53)return
 opening53=true
 let row,rows=[],recent=false
 try{
  if(window.MoaPhotos||window.chrome?.webview?.postMessage&&bridge57){
   let cmd=reopen||(original?'external':'pick')
   for(;;){
    const data=await ask53(cmd).catch(err=>{if(window.MoaPhotos)return '';throw err})
    if(data==='cancel'&&!original)return
    rows=parse54(data)
    if(cmd==="folder")rows.sort((a,b)=>a.name.localeCompare(b.name,"ko",{numeric:true}))
    if(!window.MoaPhotos&&!rows.length)throw Error()
    row=rows.find(a=>a.selected)
    if(original){
     if(row&&(row.name!==original.name||row.size!==original.size))row=null
     if(!row&&window.MoaPhotos)row=await match54(rows,original)
     if(!row){row=photo52(original);recent=true}
     else row.file=original
     break
    }
    if(!window.MoaPhotos){if(!row)throw Error();break}
    const choice=await grid53(rows)
    if(!choice)return
    if(choice.cmd54){cmd=choice.cmd54;continue}
    row=choice;recent=!!row.recent54;break
   }
  }else if(window.showDirectoryPicker){
   const dir=await showDirectoryPicker({id:'moaphotos53',startIn:'pictures'})
   for await(const h of dir.values())if(h.kind==='file'&&L(h.name)===5)rows.push({handle53:h,name:h.name,folder53:'web',album53:dir.name})
   rows.sort((a,b)=>a.name.localeCompare(b.name,'ko',{numeric:true}))
   if(!rows.length)return x('이 폴더에 지원되는 사진이 없습니다.')
   row=await grid53(rows)
  }else{
   const el=document.createElement('input');el.type='file';el.multiple=true;el.accept='image/*'
   el.onchange=()=>start52(photos52(el.files));el.click();return
  }
  if(!row)return
  await load53(row)
  if(row.handle53)Object.assign(row,photo52(row.file))
  return G(row,external,arrange54(rows,row,recent))
 }catch(err){
  if(original){
   const item=photo52(original)
   return G(item,external,{rows:[item]})
  }
  if(window.chrome?.webview&&err.name!=='AbortError'){
   x('사진 선택기를 다시 엽니다.');pickImage57();return
  }
  if(err.name!=='AbortError')x(window.MoaPhotos?'사진 목록을 불러오지 못했습니다. 폴더를 직접 열어 주세요.':'사진 폴더를 열 수 없습니다.')
 }finally{opening53=false}
}
async function launch57(file){
 try{await (await import('./js/studio57.js')).studio(file)}
 catch(err){console.error(err);x('사진 편집 도구를 열 수 없습니다.')}
}
function mount52(session,item,external){
 const view=current52(),signal=view.controller.signal
 const root=i('#viewer'),stage=i('#stage')
 const bar=document.createElement('div')
 bar.className='gallery52'
 root.classList.add('photo52')
 root.append(bar)
 const icons={batch:'Image',prev:'ChevronLeft',next:'ChevronRight',add:'Plus',folder:'FolderOpen',star:'Star',edit:'SquarePen',share:'Share2',trash:'Trash2'}
 const btn=(id,name)=>'<button type="button" data-pic="'+id+'" title="'+name+'" aria-label="'+name+'">'+g(icons[id],20)+'<span>'+name+'</span></button>'
 bar.innerHTML='<div class="strip52">'+btn('prev','이전')+'<div class="roll52"></div>'+btn('next','다음')+'</div><div class="actions52"><b></b>'+btn('star','즐겨찾기')+btn('edit','편집')+btn('batch','일괄 편집')+btn('share','공유')+btn('trash','휴지통')+'</div>'
 const roll=bar.querySelector('.roll52'),rows=session.rows
 const button=id=>bar.querySelector('[data-pic="'+id+'"]')
 const index=()=>rows.indexOf(item)
 const star=()=>button('star').classList.toggle('lit52',l.has(item.id))
 let urls=[],busy=false,refresh55=()=>{}
 function clean(){urls.forEach(url=>URL.revokeObjectURL(url));urls=[]}
 signal.addEventListener('abort',clean)
 function paint(){
  refresh55()
  const reduce=root.querySelector('.reduce19')
  if(reduce)reduce.hidden=!['jpg','jpeg','png','webp'].includes(N(item.name))
  const previous=roll.firstElementChild?.dataset.num
  const keep=previous!=null&&+previous===Math.max(0,Math.min(index()-12,rows.length-25))&&roll.children.length===Math.min(rows.length,25)&&[...roll.children].every(t=>t.row55===rows[+t.dataset.num])
  if(!keep){clean();roll.replaceChildren()}
  const k=index()
  bar.querySelector('b').textContent=(k+1)+' / '+rows.length
  button('trash').hidden=!item.key53||item.unconfirmed53===true
  button('prev').disabled=k===0;button('next').disabled=k===rows.length-1
  star()
  const start=Math.max(0,Math.min(k-12,rows.length-25))
  if(keep){
   for(const t of roll.children){
    t.setAttribute('aria-current',String(t.row55===item))
    if(t.row55===item)roll.scrollTo({left:t.offsetLeft-(roll.clientWidth-t.offsetWidth)/2,behavior:reduced.matches?'instant':'smooth'})
   }
   return
  }
  rows.slice(start,start+25).forEach((row,n)=>{
   const tile=document.createElement('button'),img=new Image()
   img.loading='lazy';img.alt=row.name;tile.title=row.name
   const url=thumb53(row,img);if(url)urls.push(url)
   tile.row55=row;tile.dataset.num=start+n
   tile.setAttribute('aria-current',String(item===row))
   tile.append(img);roll.append(tile)
   if(item===row)requestAnimationFrame(()=>{roll.scrollLeft=tile.offsetLeft-(roll.clientWidth-tile.offsetWidth)/2})
  })
  requestAnimationFrame(()=>{if(!signal.aborted)resize52()})
 }
 if(window.MoaPhotos){
  const panel=document.createElement('div')
  panel.className='access54';bar.prepend(panel)
  async function reconnect(cmd){
   if(blocked())return
   if(view.dirty)return x('편집한 사진을 먼저 저장해 주세요.')
   busy=true;view.wait=true
   try{
    const data=await ask53(cmd)
    if(data==='cancel')return
    const list=parse54(data)
    if(!list.length)return x('열 수 있는 사진이 없습니다. 다른 폴더를 선택해 주세요.')
    let current=await match54(list,item.file)
    if(!current&&cmd==='folder'){
     list.sort((a,b)=>a.name.localeCompare(b.name,'ko',{numeric:true}))
     current=list[0];await load53(current)
    }
    if(!current)current=photo52(item.file)
    const target=arrange54(list,current,!current.key53)
    session.switching=true
    view.wait=false
    await Y(false,true,true)
    session.switching=false
    await G(current,external,target)
   }catch{x('사진을 읽지 못했습니다. 다른 폴더를 선택해 주세요.')}
   finally{busy=false;view.wait=false;session.switching=false}
  }
  if(rows.length===1||scope54()!=='full'&&item.folder53!=='tree'){
   controls54(panel,()=>reconnect('pick'),()=>reconnect('folder'),signal)
  }else{
   panel.classList.add('mini54')
   const family=()=>session.all54?.filter(v=>v.folder53===item.folder53)||[]
   panel.innerHTML='<span></span><button type="button" class="change54"></button><button type="button" class="folder54">폴더 열기</button>'
   panel.querySelector('span').textContent=session.recent54?'최근 사진':item.album53||'같은 폴더'
   const change=panel.querySelector('.change54')
   refresh55=()=>{change.hidden=family().length<2||family().length===session.all54?.length}
   refresh55()
   change.textContent=session.recent54?'같은 폴더':'최근 사진'
   change.onclick=()=>{
    if(blocked())return
    session.recent54=!session.recent54
    const target=session.recent54?session.all54:family()
    rows.splice(0,rows.length,...target)
    change.textContent=session.recent54?'같은 폴더':'최근 사진'
    panel.querySelector('span').textContent=session.recent54?'최근 사진':item.album53||'같은 폴더'
    paint()
   }
   panel.querySelector('.folder54').onclick=()=>reconnect('folder')
  }
 }
 const blocked=()=>busy||view.wait||view.lock||signal.aborted||document.querySelector('dialog[open]')
 let slide,tapUntil=0
 // Decode once. The sliding frame and the final viewer share the same image.
 async function prepare56(row){
  await load53(row)
  if(row.handle53)Object.assign(row,photo52(row.file))
  if(signal.aborted)throw Error('closed')
  return (await import('./js/visual-TDGK5VNU.js')).open(row.file,N(row.name),row)
 }
 function frame56(){
  const frame=document.createElement('div')
  frame.className='frame56'
  frame.style.padding=getComputedStyle(stage).padding
  return frame
 }
 function place56(target,mod){
  const img=mod.photo55,paper=document.createElement('div')
  paper.className='paper media'
  paper.style.width=img.naturalWidth+'px';paper.style.height=img.naturalHeight+'px'
  paper.style.zoom=fitPhoto56(stage,img.naturalWidth,img.naturalHeight)
  paper.append(img);target.b.append(paper)
  target.mod=mod
 }
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 function clearSlide(){
  if(slide&&!slide.transferred){
   slide.mod?.dispose()
   if(slide.row!==item)release53(slide.row)
  }
  slide?.box.remove();slide=null
 }
 signal.addEventListener('abort',clearSlide)
 function drag(row,offset){
  if(reduced.matches||view.zoom||view.mod.inking||view.dirty||!stage.querySelector('#paper img'))return
  if(!slide||slide.row!==row){
   clearSlide()
   const box=document.createElement('div'),a=frame56(),b=frame56()
   const rect=stage.getBoundingClientRect(),w=rect.width
   box.className='slide55';box.setAttribute('aria-hidden','true')
   box.style.cssText='position:fixed;left:'+rect.left+'px;top:'+rect.top+'px;width:'+w+'px;height:'+rect.height+'px'
   const old=stage.querySelector('#paper').cloneNode(true)
   old.removeAttribute('id');a.append(old)
   box.append(a,b);root.append(box)
   const target=slide={row,box,a,b,w,dir:Math.sign(rows.indexOf(row)-index())}
   if(!busy&&row.size<=180*1024*1024){
    target.ready=prepare56(row).then(mod=>{
     if(slide!==target){mod.dispose();if(slide?.row!==row&&row!==item)release53(row);return}
     place56(target,mod)
    }).catch(err=>{target.error=err})
   }
  }
  const {a,b,dir,w}=slide
  slide.x=Math.max(-w,Math.min(w,offset))
  a.style.transform='translate3d('+slide.x+'px,0,0)'
  b.style.transform='translate3d('+(slide.x+dir*w)+'px,0,0)'
 }
 async function settle(next){
  if(!slide)return
  const {a,b,x,w,dir}=slide,end=next?-dir*w:0
  const duration=Math.max(95,Math.min(225,225*Math.abs(end-x)/w))
  await Promise.all([a,b].map((img,n)=>img.animate([{transform:img.style.transform},{transform:'translate3d('+(end+n*dir*w)+'px,0,0)'}],{duration,easing:'cubic-bezier(.22,.7,.25,1)',fill:'forwards'}).finished.catch(()=>{})))
 }
 async function revert(){
  if(!slide||busy)return
  busy=true
  try{await settle(false)}finally{clearSlide();busy=false}
 }
 async function go(row){
  if(blocked()||!row||row===item)return revert()
  if(row.size>180*1024*1024){revert();return x('180MB 이하 사진만 열 수 있습니다.')}
  busy=true
  let mod
  try{
   if(view.dirty&&!await M('저장하지 않고 이동할까요?','마지막 저장 후 수정한 내용이 사라집니다.','이동'))return
   if(signal.aborted)return
   view.lock=true
   if(slide&&slide.row!==row)clearSlide()
   if(slide?.ready){
    const target=slide
    await target.ready
    if(signal.aborted||slide!==target)return
    if(target.error)throw target.error
    mod=target.mod
   }else{
    mod=await prepare56(row)
    if(signal.aborted)return
    drag(row,slide?.x||0)
    if(slide)place56(slide,mod)
   }
   if(slide){
    slide.transferred=true
    await settle(true)
   }
   if(signal.aborted)return
   await photoSwap55(view,row,mod,()=>ae(row),()=>l.has(row.id))
   mod=null
   release53(item);item=row
   if(b){r.delete(row.id);r.set(row.id,{...row,when:Date.now()});if(r.size>20)r.delete(r.keys().next().value)}
   paint()
  }catch(err){
   if(!signal.aborted){console.error(err);await settle(false);x('사진을 읽지 못했습니다. 다른 사진을 선택하세요.')}
  }finally{mod?.dispose();clearSlide();view.lock=false;busy=false}
 }
 async function remove(){
  if(view.dirty)return x('편집한 사진은 사본 저장 후 삭제하세요.')
  if(!item.key53||item.unconfirmed53)return x('이 사진의 휴지통에 접근할 수 없습니다. 설치판의 이미지 메뉴에서 열어 주세요.')
  busy=true;view.wait=true
  let next
  try{
   const result=await ask53('trash:'+item.key53)
   if(result==='cancel'||signal.aborted)return
   if(result!=='ok')throw Error()
   r.delete(item.id);thumbs53.delete(item.key53)
   const k=index()
   rows.splice(k,1);if(session.all54)session.all54=session.all54.filter(v=>v!==item)
   if(rows.length){
    next=rows[Math.min(k,rows.length-1)]
    try{await load53(next)}catch{next=null;x('다음 사진을 열지 못했습니다.')}
   }
  }catch{x('휴지통을 사용할 수 없어 원본을 그대로 두었습니다.');return}
  finally{view.wait=false;busy=false}
  if(!next)return Y()
  session.switching=true
  await Y(false,true,true)
  session.switching=false
  release53(item)
  await G(next,external,session)
 }
 bar.onclick=async ev=>{
  if(blocked())return
  const b=ev.target.closest('button')
  if(!b)return
  if(b.dataset.num!=null)return go(rows[+b.dataset.num])
  switch(b.dataset.pic){
   case 'prev':return go(rows[index()-1])
   case 'next':return go(rows[index()+1])
   case 'trash':return remove()
   case 'star':await action52('starred');star();return
   case 'edit':return action52('toggle')
   case 'batch':
    if(view.dirty)return x('먼저 편집한 사진을 사본으로 저장해 주세요.')
    return launch57(item.file)
   case 'share':
    if(root.querySelector('[data-action=shareFile]'))return action52('shareFile')
    if(navigator.canShare?.({files:[item.file]})){
     try{await navigator.share({files:[item.file]})}catch(err){if(err.name!=='AbortError')x('공유할 수 없습니다.')}
    }else x('이 브라우저에서는 파일 공유를 지원하지 않습니다.')
  }
 }
 window.addEventListener('keydown',ev=>{
  if(blocked()||ev.altKey||ev.metaKey||ev.ctrlKey||ev.target.closest?.('input,textarea,select,[contenteditable]'))return
  if(!session.focus&&ev.key==='Delete'&&!ev.repeat){ev.preventDefault();return remove()}
  if(['ArrowLeft','ArrowRight'].includes(ev.key)){ev.preventDefault();go(rows[index()+(ev.key==='ArrowLeft'?-1:1)])}
 },{signal})
 root.classList.toggle('focus52',!!session.focus)
 stage.addEventListener('click',ev=>{
  if(blocked()||performance.now()<tapUntil||view.mod.inking||view.reading||ev.defaultPrevented||(view.zoom&&!session.focus))return
  const rect=stage.getBoundingClientRect(),ratio=(ev.clientX-rect.left)/rect.width
  if(!view.zoom&&rows.length>1&&ev.detail>0){
   if(ratio<.26)return go(rows[index()-1])
   if(ratio>.74)return go(rows[index()+1])
  }
  session.focus=root.classList.toggle('focus52')
  resize52()
 },{signal})
 let point
 stage.addEventListener('touchstart',ev=>{
  if(busy)return
  point=ev.touches.length===1&&!blocked()&&!view.mod.inking&&!view.zoom?ev.touches[0]:null
  if(!point)clearSlide()
 },{passive:true,signal})
 stage.addEventListener('touchmove',ev=>{
  if(!point||busy||ev.touches.length!==1||view.zoom||view.mod.inking)return
  const t=ev.touches[0],dx=t.clientX-point.clientX,dy=t.clientY-point.clientY
  if(!slide&&(Math.abs(dx)<6||Math.abs(dx)<1.45*Math.abs(dy)))return
  if(ev.cancelable)ev.preventDefault()
  const target=rows[index()-Math.sign(dx)]
  if(target&&dx)drag(target,dx)
  else clearSlide()
 },{passive:false,signal})
 stage.addEventListener('touchcancel',()=>{point=null;revert()},{signal})
 stage.addEventListener('touchend',ev=>{
  const p=point;point=null
  if(!p||busy||view.zoom||view.mod.inking||ev.touches.length||!ev.changedTouches.length)return revert()
  const a=ev.changedTouches[0],dx=p.clientX-a.clientX
  if(slide||Math.abs(dx)>12)tapUntil=performance.now()+300
  if(Math.abs(dx)>44&&Math.abs(dx)>1.6*Math.abs(p.clientY-a.clientY)){
   if(ev.cancelable)ev.preventDefault()
   go(rows[index()+Math.sign(dx)])
  }else revert()
 },{passive:false,signal})
 paint()
}

// Keep the read, duplicate removal and replacement in one IndexedDB transaction.
function same55(a,b){
 return a.id===b.id||(!a.demo&&!b.demo&&a.name.normalize('NFC')===b.name.normalize('NFC')&&a.size===b.size)
}
async function favorites55(item,remove=false){
 const db=await re()
 return new Promise((ok,no)=>{
  const tx=db.transaction('files','readwrite'),store=tx.objectStore('files'),req=store.getAll()
  let list=[]
  req.onsuccess=()=>{
   for(const current of req.result){
    if(item&&same55(item,current)){store.delete(current.id);continue}
    const idx=list.findIndex(t=>same55(t,current))
    if(idx<0)list.push(current)
    else{
     const old=list[idx]
     if((current.when||current.file?.lastModified||0)>=(old.when||old.file?.lastModified||0)){
      store.delete(old.id);list[idx]=current
     }else store.delete(current.id)
    }
   }
   if(item&&!remove){store.put(item);list.push(item)}
  }
  tx.oncomplete=()=>{l.clear();for(const row of list)l.set(row.id,row);ok()}
  tx.onerror=tx.onabort=()=>no(tx.error)
 })
}
