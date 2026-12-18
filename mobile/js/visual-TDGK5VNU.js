import {
  A as J,
  B as H,
  D as K,
  E as F,
  a as I,
  e as O,
  l as _,
  m as W,
  n as q,
  v as X,
  y as Y,
} from "./chunk-R2YBCZZH.js";
import "./chunk-TRXHSSMI.js";
var R = (i, r) => {
    let e = _("canvas");
    return (
      (e.width = Math.max(1, Math.round(i))),
      (e.height = Math.max(1, Math.round(r))),
      e
    );
  },
  Q = (i) =>
    new Promise((r, e) =>
      i.toBlob((n) => (n ? r(n) : e(Error("invalid size"))), "image/png"),
    ),
  Z = ["#ed3f44", "#2364fa", "#121c2c", "#28af7e", "#ffd01f"];
async function nt(i) {
  let r = await import("./pdf.min-Q5E5WFVI.js");
  r.GlobalWorkerOptions.workerSrc = new URL(
    X("pdf.worker.min.mjs"),
    location.href,
  ).href;
  let e = window.__read
      ? {
          useWorkerFetch: !1,
          useSystemFonts: !0,
          BinaryDataFactory: class {
            async fetch({ kind: c, filename: f }) {
              return window.__read(
                {
                  cMapUrl: "cmaps/",
                  standardFontDataUrl: "standard_fonts/",
                  wasmUrl: "wasm/",
                }[c] + f,
              );
            }
          },
        }
      : {
          cMapUrl: new URL("cmaps/", location.href).href,
          cMapPacked: !0,
          standardFontDataUrl: new URL("standard_fonts/", location.href).href,
          wasmUrl: new URL("wasm/", location.href).href,
        },
    n = r.getDocument({
      data: i.slice(),
      isEvalSupported: !1,
      enableXfa: !1,
      stopAtErrors: !1,
      ...e,
    }),
    d = !1,
    o = !1;
  n.onPassword = async (c, f) => {
    d = !0;
    let y = await q(
      "PDF \uC554\uD638",
      `<label>${f === 2 ? "\uC554\uD638\uB97C \uB2E4\uC2DC \uC785\uB825\uD558\uC138\uC694." : "\uC5F4\uAE30 \uC554\uD638"}<input name="password" type="password" required autocomplete="off"></label>`,
      "\uC5F4\uAE30",
    );
    y ? c(y.password) : ((o = !0), c(new Error("cancel")));
  };
  try {
    let c = await n.promise,
      f = await c.getPermissions();
    return {
      doc: c,
      locked: d || !!f,
      canCopy: !f || f.includes(r.PermissionFlag.COPY),
    };
  } catch (c) {
    throw (await n.destroy().catch(() => {}), o ? { cancelled: !0 } : c);
  }
}
function k(i, r) {
  if (!r.points?.length) return;
  (i.save(),
    (i.strokeStyle = r.color),
    (i.fillStyle = r.color),
    (i.lineCap = "round"),
    (i.lineJoin = "round"));
  let e = i.canvas.width,
    n = i.canvas.height,
    d = r.points;
  if (r.mode === "txt")
    ((i.font = "600 " + Math.max(8, r.width * e) + "px Pretendard, sans-serif"),
      (i.textBaseline = "top"),
      i.fillText(
        r.text,
        Math.max(0, Math.min(d[0][0] * e, e - i.measureText(r.text).width)),
        Math.min(d[0][1] * n, n - 1.25 * r.width * e),
      ));
  else {
    ((i.globalAlpha = r.mode === "high" ? 0.36 : 1),
      (i.lineWidth = Math.max(1, e * r.width)),
      i.beginPath(),
      i.moveTo(d[0][0] * e, d[0][1] * n));
    for (let [o, c] of d) i.lineTo(o * e, c * n);
    (d.length === 1 && i.lineTo(d[0][0] * e + 0.01, d[0][1] * n), i.stroke());
  }
  i.restore();
}
function ot(i, r) {
  let e = i.naturalWidth,
    n = i.naturalHeight,
    d = Math.min(1, Math.sqrt(26e6 / (e * n)), 8500 / Math.max(e, n)),
    o = R(e * d, n * d);
  o.getContext("2d").drawImage(i, 0, 0, o.width, o.height);
  for (let c of r) {
    let f = o.getContext("2d");
    if (c.mode === "rotate") {
      let y = R(o.height, o.width),
        p = y.getContext("2d");
      (p.translate(y.width, 0),
        p.rotate(Math.PI / 2),
        p.drawImage(o, 0, 0),
        (o.width = 1),
        (o = y));
    } else if (c.mode === "crop") {
      let { x: y, y: p, width: P, height: h } = c.rect,
        x = R(P * o.width, h * o.height);
      (x
        .getContext("2d")
        .drawImage(
          o,
          y * o.width,
          p * o.height,
          P * o.width,
          h * o.height,
          0,
          0,
          x.width,
          x.height,
        ),
        (o.width = 1),
        (o = x));
    } else k(f, c);
  }
  return o;
}
async function gt(i, r) {
  let e = r === "pdf",
    n = [],
    d = new Map(),
    o,
    c,
    f = !1,
    y = !0,
    p,
    P,
    h = "view",
    x = 0,
    D = 0,
    g,
    w,
    U = !1,
    m = null,
    u,
    tt;
  if (e)
    (K("PDF\uB97C \uC5EC\uB294 \uC911\u2026"),
      (o = new Uint8Array(await i.arrayBuffer())),
      ({ doc: c, locked: f, canCopy: y } = await nt(o)));
  else {
    ((p = _("img")),
      (P = URL.createObjectURL(
        i.slice(
          0,
          i.size,
          {
            svg: "image/svg+xml",
            jpg: "image/jpeg",
            jpeg: "image/jpeg",
            ico: "image/x-icon",
          }[r] ||
            i.type ||
            "image/" + r,
        ),
      )),
      (p.src = P));
    try {
      if ((await p.decode(), !p.naturalWidth || !p.naturalHeight))
        throw Error("empty");
    } catch {
      throw (
        URL.revokeObjectURL(P),
        Y(
          "\uC774 \uC774\uBBF8\uC9C0 \uD615\uC2DD\uC740 \uD604\uC7AC \uBE0C\uB77C\uC6B0\uC800\uC5D0\uC11C \uC5F4 \uC218 \uC5C6\uC2B5\uB2C8\uB2E4.",
        )
      );
    }
  }
  function S() {
    if ((I("[data-action=toggle]")?.classList.toggle("selected", U), !U)) {
      ((h = "view"),
        g && (g.style.pointerEvents = "none"),
        H(
          f ? '<span class="banner">\uC77D\uAE30 \uC804\uC6A9 PDF</span>' : "",
        ));
      return;
    }
    let a = [
      ["view", "MousePointer2", "\uC774\uB3D9"],
      ["pen", "PenLine", "\uD39C"],
      ["high", "Highlighter", "\uD615\uAD11\uD39C"],
      ["txt", "Type", "\uAE00\uC790"],
    ];
    (e ||
      a.push(
        ["rotate", "RotateCw", "\uD68C\uC804"],
        ["crop", "Crop", "\uC790\uB974\uAE30"],
      ),
      H(
        `<div class="drawtools">${a.map(([l, s, C]) => O(l, s, C, "mini " + (l === h ? "selected" : ""))).join("")}${h === "crop" ? O("applyCrop", "Check", "\uC790\uB974\uAE30 \uC801\uC6A9", "primary mini") : ["pen", "high", "txt"].includes(h) ? '<div class="colors">' + Z.map((l, s) => `<button aria-label="${["\uBE68\uAC15", "\uD30C\uB791", "\uAC80\uC815", "\uCD08\uB85D", "\uB178\uB791"][s]}" data-action="color${s}" class="swatch ${s === x ? "chosen" : ""}" style="--co:${l}"></button>`).join("") + "</div>" : ""}</div>`,
      ),
      g && (g.style.pointerEvents = h === "view" ? "none" : "auto"));
  }
  function b() {
    if (!g) return;
    let t = g.getContext("2d"),
      a = g.width,
      l = g.height;
    if (
      (t.clearRect(0, 0, a, l),
      e &&
        n.forEach((s) => {
          s.page === D && k(t, s);
        }),
      h === "crop" && u)
    ) {
      ((t.fillStyle = "#111a3577"), t.fillRect(0, 0, a, l));
      let s = [u.x * a, u.y * l, u.width * a, u.height * l];
      (t.clearRect(...s),
        (t.strokeStyle = "#2977ff"),
        (t.lineWidth = a * 0.004),
        t.strokeRect(...s));
    } else m && k(t, m);
  }
  function E(t) {
    (n.push(t), J());
  }
  function z(t) {
    let a = g.getBoundingClientRect();
    return [
      Math.max(0, Math.min(1, (t.clientX - a.x) / a.width)),
      Math.max(0, Math.min(1, (t.clientY - a.y) / a.height)),
    ];
  }
  function et() {
    ((g.onpointerdown = async (t) => {
      if (h === "view" || !t.isPrimary || t.button !== 0) return;
      let a = {
        mode: h,
        color: Z[x],
        page: D,
        points: [z(t)],
        width: h === "high" ? 0.027 : h === "txt" ? 0.028 : 0.0043,
      };
      if (h === "txt") {
        let l = await q(
          "\uAE00\uC790 \uCD94\uAC00",
          '<label>\uC785\uB825\uD560 \uB0B4\uC6A9<input required name="value" maxlength="200" autocomplete="off"></label><label>\uAE00\uC790 \uD06C\uAE30<select name="font"><option value="0.019">\uC791\uAC8C</option><option selected value="0.028">\uBCF4\uD1B5</option><option value="0.045">\uD06C\uAC8C</option></select></label>',
          "\uCD94\uAC00",
          (s) => I("input", s).focus(),
        );
        if (!l) return;
        ((a.text = l.value),
          (a.width = +l.font),
          E(a),
          e || k(w.getContext("2d"), a),
          b());
        return;
      }
      ((m = a), g.setPointerCapture(t.pointerId), b());
    }),
      (g.onpointermove = (t) => {
        if (!m || !t.isPrimary) return;
        let a = z(t);
        if (h === "crop") {
          let [l, s] = m.points[0];
          u = {
            x: Math.min(l, a[0]),
            y: Math.min(s, a[1]),
            width: Math.abs(l - a[0]),
            height: Math.abs(s - a[1]),
          };
        } else m.points.push(a);
        b();
      }),
      (g.onpointerup = (t) => {
        !m ||
          !t.isPrimary ||
          (h !== "crop" && (E(m), e || k(w.getContext("2d"), m)),
          (m = null),
          b());
      }),
      (g.onpointercancel = () => {
        ((m = null), b());
      }));
  }
  async function at() {
    if (!n.length) return o;
    let { PDFDocument: t, degrees: a } = await import("./es-PQGHBJET.js"),
      l = await t.load(o, { updateMetadata: !1 }),
      s = l.getPages();
    for (let C of new Set(n.map((v) => v.page))) {
      let v = s[C],
        { x: L, y: T, width: M, height: j } = v.getCropBox(),
        $ = ((v.getRotation().angle % 360) + 360) % 360,
        [A, G] = $ % 180 ? [j, M] : [M, j],
        N = Math.min(3, Math.sqrt(95e5 / (M * j)), 7500 / Math.max(M, j)),
        B = R(A * N, G * N);
      n.forEach((V) => {
        V.page === C && k(B.getContext("2d"), V);
      });
      let it = await l.embedPng(await (await Q(B)).arrayBuffer());
      (v.drawImage(it, {
        x: L + ([90, 180].includes($) ? M : 0),
        y: T + ($ >= 180 ? j : 0),
        width: A,
        height: G,
        rotate: a($),
      }),
        (B.width = 1));
    }
    return l.save();
  }
  return (tt = {
    pdfDoc:e?c:null,get inking(){return U},drawNotes(ctx,i){for(const entry of n)if(entry.page===i)k(ctx,entry)},pages: c?.numPages || 1,
    contain: !e, get photo55(){return e?null:p},
    noUpscale: !e,
    get drawing() {
      return h !== "view";
    },
    label: e ? "\uD544\uAE30" : "\uD3B8\uC9D1",
    info: e
      ? c.numPages + "\uCABD \xB7 PDF"
      : p.naturalWidth + " \xD7 " + p.naturalHeight + " px",
    async show(t, a) {
      if (
        ((D = a),
        (m = null),
        (u = null),
        t.classList.add("media"),
        !e && !U && !n.length)
      )
        ((w = p),
          (g = null),
          t.append(p),
          (this.width = p.naturalWidth),
          (this.height = p.naturalHeight));
      else {
        if (e) {
          let s = await c.getPage(a + 1),
            C = s.getViewport({ scale: 1 }),
            v = C.width,
            L = C.height,
            T = Math.min(
              2.45,
              Math.sqrt(115e5 / (v * L)),
              7600 / Math.max(v, L),
            ),
            M = s.getViewport({ scale: T });
          ((w = R(M.width, M.height)),
            await s.render({
              canvasContext: w.getContext("2d"),
              viewport: M,
              canvas: w,
            }).promise,
            (this.width = v),
            (this.height = L),
            s.cleanup());
        } else
          ((w = ot(p, n)), (this.width = w.width), (this.height = w.height));
        t.append(w);
        let l = Math.min(1, 2100 / Math.max(w.width, w.height));
        ((g = R(w.width * l, w.height * l)),
          (g.className = "ink"),
          t.append(g),
          et(),
          b());
      }
      ((t.style.width = this.width + "px"),
        (t.style.height = this.height + "px"),
        S());
    },
    toggle: f
      ? null
      : async () => {
          ((U = !U), (h = U ? "pen" : "view"), e ? (b(), S()) : await F(D, !0));
        },
    act: async (t) => {
      if (t.startsWith("color")) x = +t.slice(5);
      else if (t === "rotate" && !e) {
        ((h = "view"), E({ mode: "rotate" }), await F(0));
        return;
      } else if (t === "applyCrop" && !e) {
        if (!u || u.width < 0.01 || u.height < 0.01)
          return W(
            "\uC790\uB97C \uBD80\uBD84\uC744 \uB4DC\uB798\uADF8\uD558\uC138\uC694.",
          );
        (E({ mode: "crop", rect: u }), (h = "view"), await F(0));
        return;
      } else
        ["pen", "high", "txt", "view", "crop"].includes(t) &&
          ((h = t),
          (u = null),
          h === "high" ? (x = 4) : x === 4 && (x = 0),
          h === "txt" &&
            W(
              "\uAE00\uC790\uB97C \uB123\uC744 \uC704\uCE58\uB97C \uB204\uB974\uC138\uC694.",
            ),
          h === "crop" &&
            ((u = { x: 0.1, y: 0.1, width: 0.8, height: 0.8 }),
            W(
              "\uB0A8\uAE38 \uC601\uC5ED\uC744 \uB4DC\uB798\uADF8\uD55C \uD6C4 \uC790\uB974\uAE30 \uC801\uC6A9\uC744 \uB204\uB974\uC138\uC694.",
            )));
      (b(), S());
    },
    hasUndo: () => n.length > 0,
    undo: f
      ? null
      : async () => {
          let t = n.pop();
          ((h = "view"), await F(t.page || 0));
        },
    text:
      e && y
        ? async (t) => {
            if (!d.has(t)) {
              let a = await c.getPage(t + 1),
                l = await a.getTextContent();
              d.set(
                t,
                l.items
                  .map(
                    (s) =>
                      (s.str || "") +
                      (s.hasEOL
                        ? `
`
                        : ""),
                  )
                  .join(""),
              );
            }
            return (
              d.get(t) +
              `
` +
              n
                .filter((a) => a.page === t && a.mode === "txt")
                .map((a) => a.text).join(`
`)
            );
          }
        : null,
    output: () => (e || !n.length ? r : "png"),
    save: () => (e ? at() : n.length ? Q(w) : i),
    hint: () =>
      n.length
        ? e
          ? "\uD544\uAE30\uB97C \uC6D0\uBCF8 \uC704\uC5D0 \uB367\uBD99\uC778 PDF\uB85C \uC800\uC7A5\uD569\uB2C8\uB2E4. \uBC11\uC5D0 \uC788\uB294 \uAE00\uC740 \uC9C0\uC6CC\uC9C0\uC9C0 \uC54A\uC2B5\uB2C8\uB2E4."
          : "\uD3B8\uC9D1 \uACB0\uACFC\uB97C \uC815\uC9C0 \uC774\uBBF8\uC9C0 PNG\uB85C \uC800\uC7A5\uD569\uB2C8\uB2E4. \uD070 \uC774\uBBF8\uC9C0\uB294 \uD574\uC0C1\uB3C4\uAC00 \uC870\uC815\uB420 \uC218 \uC788\uC2B5\uB2C8\uB2E4."
        : "\uC6D0\uBCF8\uC744 \uADF8\uB300\uB85C \uBCF5\uC0AC\uD569\uB2C8\uB2E4.",
    dispose() {
      (P && URL.revokeObjectURL(P), c?.destroy().catch(() => {}), d.clear());
    },
  });
}
export { gt as open };
