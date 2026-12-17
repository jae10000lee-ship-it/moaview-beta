import{a as v,c as M,d as L,e as U,g as z,h as P}from"./chunk-J4XCZRIW.js";import"./chunk-SLQIZBP5.js";import{D as R,l as b,y as S}from"./chunk-R2YBCZZH.js";import"./chunk-TRXHSSMI.js";function j(E,x,d){let C=0;for(let c of v(E,"p")){let r=v(c,"t").filter(e=>{let i=e.parentElement;for(;i&&i.localName!=="p";)i=i.parentElement;return i===c&&e.namespaceURI===c.namespaceURI});if(!r.length)continue;let w="",p=[];for(let e of r)p.push([e,w.length,w.length+e.textContent.length]),w+=e.textContent;let s=[];for(let e=w.indexOf(x);e!==-1;e=w.indexOf(x,e+x.length))s.push(e);for(let e=s.length-1;e>=0;e--){let i=s[e],h=i+x.length;for(let[m,g,A]of p){if(g>=h||A<=i)continue;let y=m.textContent;m.textContent=y.slice(0,Math.max(0,i-g))+(g<=i?d:"")+y.slice(Math.max(0,h-g)),/^\s|\s$/.test(m.textContent)&&m.setAttributeNS("http://www.w3.org/XML/1998/namespace","xml:space","preserve")}C++}}return C}async function N(E,x){let d=x==="docx",C=new Uint8Array(await E.arrayBuffer()),c=C,r=await U(c),w=d?["word/document.xml"]:await z(r,"ppt","presentation","sldId"),p=[],s,e,i,h,m,g,A,y=!!r.file(/_xmlsignatures\//i).length;if(d){if(A=await import("./docx-preview-LMSYAA6D.js"),r.file("word/settings.xml")){let o=M(await r.file("word/settings.xml").async("string"));y||=v(o,"documentProtection").some(n=>["true","1","on"].includes(n.getAttribute("w:enforcement")))}}else g=await import("./aiden0z-pptx-renderer.browser.es-GDD3Z4J7.js");async function k(o){if(d){let n=b("div","docbox"),t=n.attachShadow({mode:"open"}),a=b("div","",t),l=b("div","",t);t.addEventListener("click",f=>{f.target.closest("a")&&(f.preventDefault(),f.stopPropagation())},!0),await A.renderAsync(o,l,a,{inWrapper:!0,ignoreLastRenderedPageBreak:!1,renderAltChunks:!1,useBase64URL:!0,renderComments:!1,renderChanges:!1,breakPages:!0});let u=Array.from(l.querySelectorAll("section.docx"));if(!u.length)throw S("\uBCF8\uBB38\uC774 \uC5C6\uB294 \uBB38\uC11C\uC785\uB2C8\uB2E4.");t.querySelectorAll("a").forEach(f=>f.removeAttribute("href")),b("style","",t).textContent=".docx-wrapper{padding:0!important;background:white!important;align-items:flex-start!important}.docx-wrapper>section.docx{margin:0!important;box-shadow:none!important;flex-shrink:0}section.docx[data-off]{display:none!important}",i=n,h=u}else{let n=g,t=await n.parseZipLazyMedia(o,n.RECOMMENDED_ZIP_LIMITS),a=n.buildPresentation(t,{lazySlides:!0});if(!a.slides.length)throw Error("no slides");e?.dispose(),e=null,s?.destroy(),s=null,m=a}}return R(d?"\uC6CC\uB4DC \uBB38\uC11C\uB97C \uC5EC\uB294 \uC911\u2026":"\uC2AC\uB77C\uC774\uB4DC\uB97C \uC900\uBE44\uD558\uB294 \uC911\u2026"),await k(c),{get pages(){return d?h.length:m.slides.length},canEdit:!y,paragraphs:d&&!y?async function(edit){
 const key=w[0],raw=await r.file(key).async("string"),xml=M(raw),rows=[]
 for(const para of v(xml,"p")){
  if(!para.namespaceURI?.includes('wordprocessingml')||v(para,'fldChar').length||v(para,'instrText').length)continue
  let nodes=[]
  const flush=()=>{
   const text=nodes.map(n=>n.textContent).join('')
   if(text.trim())rows.push({nodes,text})
   nodes=[]
  }
  for(const el of para.getElementsByTagNameNS(para.namespaceURI,'*')){
   if(['tab','br','cr','drawing'].includes(el.localName)){flush();continue}
   if(el.localName!=='t')continue
   let parent=el.parentElement
   while(parent&&parent.localName!=='p')parent=parent.parentElement
   if(parent===para)nodes.push(el)
  }
  flush()
 }
 const edits=await edit(rows.map(row=>row.text))
 if(!edits?.size)return 0
 for(const [idx,value] of edits){
  const {nodes,text}=rows[idx]
  let start=0,end=text.length,stop=value.length
  while(start<end&&text[start]===value[start])start++
  while(end>start&&stop>start&&text[end-1]===value[stop-1]){end--;stop--}
  if(start>0&&/[\uD800-\uDBFF]/.test(text[start-1]))start--
  if(end<text.length&&/[\uDC00-\uDFFF]/.test(text[end])){end++;stop++}
  let pos=0,placed=false
  for(const el of nodes){
   const old=el.textContent,limit=pos+old.length
   if(limit>start&&pos<end||!placed&&start===end&&start>=pos&&start<=limit){
    el.textContent=old.slice(0,Math.max(0,start-pos))+(placed?'':value.slice(start,stop))+old.slice(Math.max(0,end-pos))
    el.setAttributeNS("http://www.w3.org/XML/1998/namespace","xml:space","preserve")
    placed=true
   }
   pos=limit
  }
 }
 const updated=L(xml);M(updated);r.file(key,updated)
 try{
  const next=await P(r);await k(next);c=next;p.push(new Map([[key,[raw,updated]]]));if(p.length>10)p.shift()
 }catch(err){r.file(key,raw);throw err}
 return edits.size
}:null,
contain:!d,unit:d?"\uCABD":"\uC7A5",async show(o,n){if(d)o.append(i),h.forEach((t,a)=>t.toggleAttribute("data-off",n!==a)),this.width=h[n].offsetWidth||794,o.style.width=this.width+"px";else{if(s||(s=new g.PptxViewer(b("div"),{fitMode:"none",externalMedia:"block",pdfjs:!1}),s.load(m)),e?.dispose(),this.width=s.slideWidth,this.height=s.slideHeight,o.style.width=this.width+"px",o.style.height=this.height+"px",o.style.overflow="hidden",o.addEventListener("click",t=>{t.preventDefault(),t.stopImmediatePropagation()},!0),e=s.renderSlideToContainer(n,o,1),!e)throw S("\uC2AC\uB77C\uC774\uB4DC\uAC00 \uBE44\uC5B4 \uC788\uC2B5\uB2C8\uB2E4.");await e.ready}},async text(o){if(d)return Array.from(h[o].querySelectorAll("p")).map(t=>t.textContent).join(`
`)||h[o].textContent;let n=M(await r.file(w[o]).async("string"));return v(n,"p").map(t=>v(t,"t").map(a=>a.textContent).join("")).join(`
`)},async replace(o,n){let t=new Map,a=0;for(let l of w){if(!r.file(l))continue;let u=await r.file(l).async("string"),f=M(u),I=j(f,o,n);I&&(t.set(l,[u,L(f)]),a+=I)}if(!a)return 0;for(let[l,[,u]]of t)r.file(l,u);try{let l=await P(r);await k(l),c=l,p.push(t),p.length>10&&p.shift()}catch(l){for(let[u,[f]]of t)r.file(u,f);throw l}return a},hasUndo:()=>!!p.length,rerenderUndo:!0,undo:y?null:async()=>{let o=p.at(-1);for(let[n,[t]]of o)r.file(n,t);try{let n=await P(r);await k(n),c=n,p.pop()}catch(n){for(let[t,[,a]]of o)r.file(t,a);throw n}},save:()=>c,dispose(){e?.dispose(),s?.destroy(),i?.remove()},hint:()=>c===C?"\uC6D0\uBCF8\uC744 \uADF8\uB300\uB85C \uBCF5\uC0AC\uD569\uB2C8\uB2E4.":"\uAE00\uC790 \uC218\uAC00 \uBC14\uB00C\uBA74 \uC904\uBC14\uAFC8\uACFC \uBC30\uCE58\uAC00 \uB2EC\uB77C\uC9C8 \uC218 \uC788\uC2B5\uB2C8\uB2E4."}}export{N as open,j as rewrite};
