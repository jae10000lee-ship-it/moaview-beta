const paths={
 logo:'M4 9V4h5 M15 4h5v5 M20 15v5h-5 M9 20H4v-5 M7 15l4-5 3 3 2-2 2 4z M15 8h.1',
 side:'M3 4h18v16H3z M9 4v16 M5 8h2 M5 12h2 M5 16h2',
 split:'M5 3h14v6H5z M5 15h14v6H5z M2 12h3m3 0h3m3 0h3m3 0h2',
 merge:'M14 3H4v14h3 M9 7h11v14H9z M12 14h5m-2.5-2.5v5',
 del:'M4 6h16 M6 6l1 15h10l1-15 M9 6V3h6v3 M10 10v7m4 0v-7',
 cw:'M20 11a8 8 0 1 0-2 7 M20 4v7h-7',
 ccw:'M4 11a8 8 0 1 1 2 7 M4 4v7h7',
 dup:'M15 3H4v13h3 M9 8h11v13H9z',
 blank:'M5 3h10l4 4v14H5z M14 3v5h5 M9 14h6m-3-3v6',
 undo:'M4 10h10a6 6 0 0 1 0 12 M10 4l-6 6 6 6',
 redo:'M20 10H10a6 6 0 0 0 0 12 M14 4l6 6-6 6',
 move:'M12 2v20 M8 6l4-4 4 4 M8 18l4 4 4-4 M2 12h20 M6 8l-4 4 4 4 M18 8l4 4-4 4',
 images:'M3 4h18v16H3z M3 17l6-6 5 5 3-3 4 4 M16 8h.1',
 word:'M3 6l4 13 5-10 5 10 4-13',
 quality:'M12 2v3m0 14v3M2 12h3m14 0h3 M12 6a6 6 0 1 0 0 12a6 6 0 1 0 0-12 M12 9v6m-3-3h6',
 compress:'M3 3l6 6M9 4v5H4 M21 21l-6-6 M15 20v-5h5 M21 3l-6 6 M15 4v5h5 M3 21l6-6 M9 20v-5H4',
 layout:'M5 3h14v8H5z M5 14h14v7H5z',
 fit:'M4 5v14m16 0V5 M7 12h10 M10 9l-3 3 3 3 M14 9l3 3-3 3',
 reverse:'M7 3v18m-4-4 4 4 4-4 M17 21V3m-4 4 4-4 4 4'
}
const icon=k=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[k]+'"/></svg>'
export function mount(v,api){
 const root=document.querySelector('#viewer'),stage=root.querySelector('#stage'),mobile=matchMedia('(max-width:760px)')
 const bar=document.createElement('div'),body=document.createElement('div'),aside=document.createElement('aside')
 bar.id='pdfbar';body.id='pdfbody';aside.id='pdfside'
 root.querySelector('#toolbar').before(bar);stage.before(body);body.append(aside,stage)
 const groups=[{side:'쪽 목록',quality:'선명도',fit:'쪽 맞춤'},{merge:'PDF 병합',split:'쪽 분리',del:'쪽 삭제',ccw:'왼쪽 회전',cw:'오른쪽 회전'},{move:'쪽 이동',dup:'쪽 복제',blank:'빈 쪽 삽입',reverse:'역순 정렬'},{undo:'편집 취소',redo:'다시 실행'},{images:'이미지로',word:'워드로'}]
 bar.innerHTML=groups.map(g=>'<div>'+Object.entries(g).map(([k,t])=>'<button data-pdf="'+k+'" title="'+t+'">'+icon(k)+'<span>'+t+'</span></button>').join('')+'</div>').join('')
 bar.querySelector('[data-pdf=split]').insertAdjacentHTML('afterend','<button data-action="logo26">'+icon("logo")+'<span>로고 추출</span></button>')
 bar.insertAdjacentHTML('afterbegin','<button data-pdf="expand" aria-expanded="false">전체<br>도구</button>')
 aside.innerHTML='<div class="sidehead"><b>페이지</b><button data-pdf="side" aria-label="목록 닫기">×</button></div><div class="pickrow"><label><input type="checkbox" id="all25">전체</label><button data-pdf="range">범위 선택</button></div><div id="thumbs25"></div><div id="status25"></div>'
 const $=s=>root.querySelector(s),list=$('#thumbs25'),all=$('#all25'),status=$('#status25'),btn=k=>bar.querySelector('[data-pdf="'+k+'"]')
 const exp=btn('expand')
 function checkWidth(){
  const wide=bar.classList.contains('wide27'),left=bar.scrollLeft,top=bar.scrollTop
  bar.classList.remove('wide27');exp.hidden=true
  exp.hidden=bar.scrollWidth<=bar.clientWidth+1
  if(wide&&!exp.hidden)bar.classList.add('wide27')
  else{exp.setAttribute('aria-expanded','false');exp.innerHTML='전체<br>도구'}
  bar.scrollLeft=left;bar.scrollTop=top
 }
 let lastW=0
 const resize28=new ResizeObserver(()=>{if(lastW!==bar.clientWidth){lastW=bar.clientWidth;checkWidth()}})
 resize28.observe(bar)
 document.fonts.ready.then(()=>{if(bar.isConnected)checkWidth()})
 v.controller.signal.addEventListener('abort',()=>resize28.disconnect())
 const drawer=()=>mobile.matches||!!window.AndroidSave
 aside.setAttribute('aria-label','PDF 쪽 목록')
 aside.querySelector('b').innerHTML='쪽 목록<small></small>'
 aside.querySelector('.pickrow label').lastChild.textContent='전체 선택'
 const mask=document.createElement('div');mask.className='mask32';aside.after(mask)
 const tools=document.createElement('div');tools.className='tools32'
 tools.innerHTML=Object.entries({move:'순서',cw:'회전',del:'삭제',undo:'취소'}).map(([k,t])=>'<button data-pdf="'+k+'" aria-label="'+({move:'쪽 순서 변경',cw:'오른쪽 회전',del:'쪽 삭제',undo:'편집 취소'})[k]+'">'+icon(k)+'<span>'+t+'</span></button>').join('')
 aside.append(tools)
 const tool=k=>tools.querySelector('[data-pdf="'+k+'"]')
 btn('side').setAttribute('aria-controls','pdfside')
 status.setAttribute('aria-live','polite')
 let selected=new Set(),anchor=-1,items=[],observer,job=0,busy=false,active=-1,open=!drawer()
 let history=[],future=[],current=v.item.file
 function visible(){
  body.classList.toggle('drawer32',drawer());aside.hidden=!open
  btn('side').setAttribute('aria-pressed',open);btn('side').setAttribute('aria-expanded',open)
  if(!drawer())api.resize()
  if(open)requestAnimationFrame(()=>{if(open&&items[v.page])list.scrollTop=Math.max(0,items[v.page].offsetTop-12)})
 }
 mask.onclick=()=>{if(open)run('side')}
 const signal=v.controller.signal
 mobile.addEventListener('change',()=>{open=!drawer();visible();sync()},{signal})
 window.addEventListener('keydown',e=>{if(e.key==='Escape'&&open&&drawer()&&!document.querySelector('dialog[open]')){e.preventDefault();e.stopImmediatePropagation();run('side')}},{capture:true,signal})
 function sync(){
  const n=v.mod.pages,count=selected.size
  aside.querySelector('.sidehead small').textContent='총 '+n+'쪽'
  status.textContent=count?count+'개 선택 · '+(count===n?'전체 선택 해제 가능':'선택한 쪽 편집'):'현재 '+(v.page+1)+'쪽 · '+(drawer()?'≡ 끌어서 순서 변경':'드래그로 순서 변경')
  if(v.item.readonly34)status.textContent='읽기 전용 · 미리보기를 눌러 이동'
  tool('undo').disabled=!history.length
  tool('del').disabled=tool('move').disabled=n<=1||count===n
  btn('side').querySelector('span').textContent='쪽 목록'
  all.checked=count===n;all.indeterminate=count>0&&count<n
  if(active!==v.page&&items[v.page]){
   items[active]?.removeAttribute('aria-current');active=v.page
   const el=items[active];el.setAttribute('aria-current','page')
   if(open&&(el.offsetTop<list.scrollTop||el.offsetTop+el.offsetHeight>list.scrollTop+list.clientHeight))list.scrollTop=el.offsetTop-12
  }
  btn('undo').disabled=!history.length;btn('redo').disabled=!future.length
  btn('quality').querySelector('span').textContent=['기본 화질','선명하게','더 선명하게'][v.quality]
  btn('quality').setAttribute('aria-pressed',v.quality>0)
  btn('quality').title='화면 선명도 변경 · 저장되는 PDF에는 영향 없음'
 }
 function mark(){
  items.forEach((el,i)=>{el.classList.toggle('picked',selected.has(i));el.firstChild.checked=selected.has(i)})
  sync()
 }
 // map[new position] = old position, so moved pages keep their previews and can slide.
 function rebuild(map,slide){
  observer?.disconnect();const ticket=++job,mod=v.mod
  const before=items,tops=map&&before.map(el=>el.offsetTop),keep=list.scrollTop
  items=[];active=anchor=-1;selected.clear();list.replaceChildren()
  let queue=new Set(),working=false
  async function pump(){
   if(working)return
   working=true
   try{while(queue.size&&ticket===job){
    const el=queue.values().next().value;queue.delete(el)
    const box=el.querySelector('button')
    if(box.querySelector('canvas'))continue
    try{
     const page=await mod.pdfDoc.getPage(+el.dataset.n+1)
     if(ticket!==job||!el.near)continue
     const s=page.getViewport({scale:1}),vp=page.getViewport({scale:Math.min(240/s.width,300/s.height)})
     const c=document.createElement('canvas');c.width=Math.ceil(vp.width);c.height=Math.ceil(vp.height)
     const ctx=c.getContext('2d',{alpha:false})
     await page.render({canvas:c,canvasContext:ctx,viewport:vp}).promise
     if(ticket===job&&el.near){mod.drawNotes(ctx,+el.dataset.n);box.replaceChildren(c)}
    }catch{box.textContent='미리보기 오류'}
   }}finally{working=false}
  }
  observer=new IntersectionObserver(rows=>{
   for(const r of rows){const el=r.target;el.near=r.isIntersecting
    if(el.near)queue.add(el);else{queue.delete(el);el.querySelector('canvas')?.remove()}
   }pump()
  },{root:list,rootMargin:'360px 0px'})
  const fragment=document.createDocumentFragment()
  for(let i=0;i<mod.pages;i++){
   const el=document.createElement('div');el.className='thumb25';el.dataset.n=i;el.draggable=false
   el.innerHTML='<input type="checkbox" aria-label="'+(i+1)+'쪽 선택"><button aria-label="'+(i+1)+'쪽으로 이동"></button><span>'+(i+1)+'</span><i class="grip58" title="끌어서 순서 변경" aria-hidden="true"></i>'
   items.push(el);fragment.append(el)
  }
  list.append(fragment)
  if(map?.length===items.length){
   items.forEach((el,i)=>{const c=before[map[i]]?.querySelector('canvas');if(c)el.querySelector('button').replaceChildren(c)})
   list.scrollTop=keep
  }else map=null
  items.forEach(el=>observer.observe(el));sync()
  if(map&&slide&&!still58()){
   const limit=list.clientHeight+160,shift=list.scrollTop-keep
   items.map((el,i)=>[el,tops[map[i]]-el.offsetTop+shift]).forEach(([el,dy])=>{
    if(dy)el.animate([{transform:'translateY('+Math.max(-limit,Math.min(limit,dy))+'px)'},{transform:'none'}],{duration:420,easing:'cubic-bezier(.2,.8,.2,1)'})
   })
  }
 }
 const still58=()=>matchMedia('(prefers-reduced-motion:reduce)').matches
 const invert58=map=>{const back=[];map?.forEach((from,to)=>back[from]=to);return map&&back}
 function landed58(from,count){
  const moved=items.slice(from,from+count)
  moved.forEach(el=>el.classList.add('landed58'))
  const last=moved.at(-1)
  if(last&&last.offsetTop+last.offsetHeight>list.scrollTop+list.clientHeight)list.scrollTop=Math.min(moved[0].offsetTop-12,last.offsetTop+last.offsetHeight-list.clientHeight+12)
  setTimeout(()=>moved.forEach(el=>el.classList.remove('landed58')),1900)
 }
 const ids=()=>selected.size?[...selected].sort((a,b)=>a-b):[v.page]
 const asFile=data=>new File([data],v.item.name,{type:'application/pdf'})
 const snapshot=async()=>v.mod.hasUndo?.()?asFile(await v.mod.save()):current
 async function swap(file,page,map,slide){
  const {open}=await import('./visual-TDGK5VNU.js')
  const next=await open(file,'pdf')
  next.hint=()=> '편집한 PDF를 사본으로 저장합니다. 서명·입력 양식·책갈피가 유지되지 않을 수 있습니다.'
  if(v.controller.signal.aborted){next.dispose();return}
  const old=v.mod
  v.stream?.close();v.pdfTask?.cancel();v.resize?.disconnect();v.stream=null;v.mod=next
  current=file;v.page=Math.max(0,Math.min(page,next.pages-1));v.reading=false
  api.redraw();rebuild(map,slide);await api.show(v.page,true);old.dispose();api.dirty(file!==v.item.file)
 }
 function remember(stack,entry){
  stack.push(entry)
  while(stack.length>12||stack.length>1&&stack.reduce((s,x)=>s+x.file.size,0)>100*1024*1024)stack.shift()
 }
 async function run(k,dest){
  if(busy||v.lock||v.wait||document.querySelector('dialog[open]')||v.controller.signal.aborted)return
  if(v.item.readonly34&&!['side','quality','fit','expand'].includes(k)){api.toast('읽기 전용입니다. 파일을 다시 열고 편집 허용을 선택하세요.');return}
  if(k==='side'){
   if(!open&&drawer()&&bar.classList.contains('wide27')){bar.classList.remove('wide27');exp.setAttribute('aria-expanded','false');exp.innerHTML='전체<br>도구'}
   open=!open;visible();sync();return
  }
  if(k==='quality'){
   v.quality=(v.quality+1)%3
   try{localStorage.setItem('pdfQuality25',v.quality)}catch{}
   sync();api.resize();api.toast(btn(k).textContent+' · 화면에만 적용');return
  }
  if(k==='fit'){if(v.reading)return;api.fit();return}
  if(k==='expand'){const on=bar.classList.toggle('wide27');bar.scrollLeft=0;btn(k).setAttribute('aria-expanded',on);btn(k).innerHTML=on?'도구<br>접기':'전체<br>도구';return}
  if(k==='range'){
   const val=await api.dialog('쪽 선택','<label>선택 방법<select name="mode"><option value="range">쪽 번호 또는 범위</option><option value="odd">홀수 쪽</option><option value="even">짝수 쪽</option><option value="flip">선택 반전</option></select></label><label>쪽 번호<input name="spec" placeholder="예) 1, 3-5, 8"></label>','선택',box=>{box.querySelector('select').onchange=e=>box.querySelector('input').parentElement.hidden=e.target.value!=='range'})
   if(val)try{
    if(val.mode==='range')selected=new Set((await import('./process.js')).range(val.spec,v.mod.pages))
    else selected=new Set(items.map((_,i)=>i).filter(i=>val.mode==='flip'?!selected.has(i):val.mode==='odd'?i%2===0:i%2===1))
    mark()
   }catch(e){api.toast(e.message)}
   return
  }
  if(v.mod.inking||v.reading){api.toast('필기 또는 읽기 모드를 먼저 종료하세요.');return}
  const slide=dest==null
  busy=v.lock=true
  const chosen=ids(),n=v.mod.pages,first=chosen[0],last=chosen.at(-1),sel=new Set(chosen)
  try{
   if(['split','compress','images','word'].includes(k)){
    const file=await snapshot()
    ;(await import('./work.js')).workshop(k,file)
    const spec=document.querySelector('#dialog #spec')
    if(spec&&(selected.size||k==='split'))spec.value=chosen.map(i=>i+1).join(', ')
    return
   }
   if(k==='del'){
    if(chosen.length>=n){api.toast('한 쪽 이상 남겨 주세요.');return}
    if(!await api.dialog('쪽 삭제','<p>'+chosen.slice(0,25).map(i=>i+1).join(', ')+(chosen.length>25?' …':'')+'쪽을 삭제할까요?</p><p class="subtext">총 '+chosen.length+'쪽 · 원본은 유지됩니다.</p>','삭제'))return
   }
   let extra=[]
   if(k==='merge'){
    const res=await api.dialog('PDF 병합','<label>추가할 PDF 파일<input id="merge25" name="pdf" type="file" multiple accept=".pdf,application/pdf" required></label><label>삽입 위치<select name="at"><option value="end">문서 끝</option><option value="after">'+(last+1)+'쪽 뒤</option><option value="before">'+(first+1)+'쪽 앞</option><option value="start">문서 맨 앞</option></select></label><p class="subtext">선택한 파일 순서로 합칩니다. 서명·양식·책갈피는 유지되지 않을 수 있습니다.</p>','병합',box=>{box.querySelector('#merge25').onchange=async e=>{
     extra=[...e.target.files];box.querySelector('.merge55')?.remove()
     const list=document.createElement('div');list.className='merge55';e.target.closest('label').after(list)
     const files=extra
     ;(await import('./process.js')).checkMerge55(files,list)
    }})
    if(!res||!extra.length)return
    dest=({end:n,after:last+1,before:first,start:0})[res.at]
   }
   if(k==='move'&&dest==null){
    const res=await api.dialog('쪽 이동','<label>선택한 페이지 '+chosen.length+'개의 새 시작 번호<input required type="number" name="to" min="1" max="'+(n-chosen.length+1)+'" value="'+(first+1)+'"></label>','이동')
    if(!res)return
    dest=+res.to-1
   }
   api.wait('페이지를 정리하고 있습니다…')
   const file=await snapshot(),prev={file,page:v.page}
   if(k==='undo'||k==='redo'){
    const from=k==='undo'?history:future,to=k==='undo'?future:history
    if(!from.length)return
    const target=from.at(-1);prev.map=invert58(target.map)
    await swap(target.file,target.page,target.map,true);from.pop();remember(to,prev);return
   }
   if(extra.reduce((s,f)=>s+f.size,file.size)>180*1024*1024)throw Error('파일 합계가 180MB를 넘습니다.')
   const {loadPDF}=await import('./process.js'),{degrees}=await import('./es-PQGHBJET.js')
   const doc=await loadPDF(file),pages=doc.getPages()
   let focus=first,map=null
   if(k==='cw'||k==='ccw'){
    for(const i of chosen)pages[i].setRotation(degrees((pages[i].getRotation().angle+(k==='cw'?90:270))%360))
   }else if(k==='del'){for(const i of chosen.slice().reverse())doc.removePage(i)}
   else if(k==='merge'){
    focus=dest
    for(const f of extra){const src=await loadPDF(f);for(const p of await doc.copyPages(src,src.getPageIndices()))doc.insertPage(dest++,p)}
   }else if(k==='blank'){focus=last+1;const p=pages[last];doc.insertPage(focus,[p.getWidth(),p.getHeight()]).setRotation(p.getRotation())}
   else if(k==='dup'){focus=last+1;let at=focus;for(const p of await doc.copyPages(doc,chosen))doc.insertPage(at++,p)}
   else if(k==='move'||k==='reverse'){
    const all=pages.map((_,i)=>i)
    if(k==='reverse'){
     map=all.slice()
     if(selected.size>1)chosen.forEach((i,j)=>map[i]=chosen[chosen.length-1-j])
     else map.reverse()
     focus=selected.size>1?first:0
    }else{map=all.filter(i=>!sel.has(i));focus=Math.min(dest,map.length);map.splice(focus,0,...chosen)}
    for(let i=n-1;i>=0;i--)doc.removePage(i)
    for(const i of map)doc.addPage(pages[i])
   }else return
   const out=asFile(await doc.save())
   prev.map=invert58(map)
   await swap(out,focus,map,slide);remember(history,prev);future=[]
   if(k==='move'){
    landed58(focus,chosen.length)
    api.toast((chosen.length>1?chosen.length+'개 쪽을 '+(focus+1)+'번째부터':(first+1)+'쪽을 '+(focus+1)+'번째로')+' 옮겼습니다. 사본 저장으로 보관하세요.')
   }else api.toast('편집 적용 · 사본 저장으로 보관하세요.')
  }catch(e){console.warn(e);api.toast(/[가-힣]/.test(e.message)?e.message:'편집하지 못했습니다. 암호와 PDF 상태를 확인하세요.')}
  finally{busy=v.lock=false;api.wait('');sync()}
 }
 for(const el of [bar,aside])el.onclick=e=>{const b=e.target.closest('[data-pdf]');if(b)run(b.dataset.pdf)}
 all.onchange=()=>{selected=new Set(all.checked?items.map((_,i)=>i):[]);mark()}
 let hold=null,raf=0,blockUntil=0,landing=false
 // The lifted page follows the pointer while the others make room for it.
 const fly=document.createElement('div'),slot=document.createElement('div')
 fly.className='fly58';fly.hidden=true;fly.innerHTML='<div class="sheet58"></div><div class="move33"></div>'
 slot.className='slot58';slot.innerHTML='<b></b><span>여기로 이동</span>'
 aside.append(fly)
 const sheet=fly.firstChild,floating=fly.lastChild
 const orderOf=h=>[...h.rest.slice(0,h.dest),...h.set,...h.rest.slice(h.dest)]
 const same58=h=>orderOf(h).every((from,to)=>from===to)
 function lift58(h){
  h.set=selected.has(h.from)&&selected.size<items.length?[...selected].sort((a,b)=>a-b):[h.from]
  const moving=new Set(h.set)
  h.rest=items.map((_,i)=>i).filter(i=>!moving.has(i))
  const step=i=>(items[i+1]?.offsetTop??items[i].offsetTop+items[i].offsetHeight+4)-items[i].offsetTop
  h.base=items[0].offsetTop;h.gap=step(h.from);h.tops=[];h.old=items.map(el=>el.offsetTop)
  let y=h.base
  for(const i of h.rest){h.tops.push(y);y+=step(i)}
  h.tops.push(y)
  h.dest=h.home=h.rest.filter(i=>i<h.from).length
  h.live=true
  const button=h.el.querySelector('button'),r=button.getBoundingClientRect(),canvas=button.querySelector('canvas')
  h.dx=h.x-r.left;h.dy=h.y-r.top;h.box=r
  sheet.replaceChildren();sheet.style.width=r.width+'px';sheet.style.height=r.height+'px'
  if(canvas){const c=document.createElement('canvas');c.width=canvas.width;c.height=canvas.height;c.getContext('2d').drawImage(canvas,0,0);sheet.append(c)}
  else sheet.textContent=(h.from+1)+'쪽'
  fly.classList.toggle('many58',h.set.length>1);fly.dataset.count=h.set.length
  // Selected pages above the grabbed one close up, so keep the gap under the pointer.
  const shift=h.old[h.from]-h.tops[h.dest]
  list.append(slot);slot.style.height=(h.gap-8)+'px'
  list.classList.add('sorting33')
  for(const i of h.set)items[i].classList.add('carry33')
  if(shift)list.scrollTop-=shift
  fly.hidden=false
  if(!still58())sheet.animate([{transform:'scale(1)'},{transform:'scale(1.06) rotate(-1.5deg)'}],{duration:160,easing:'ease-out'})
  place33(true)
 }
 function clear58(){
  list.classList.remove('sorting33');slot.remove();fly.hidden=true;fly.classList.remove('away58');fly.getAnimations().forEach(a=>a.cancel())
  items.forEach(el=>{el.style.transform='';el.classList.remove('carry33')})
 }
 async function glide58(r){
  if(still58())return
  const x=r.left-parseFloat(fly.style.left),y=r.top-parseFloat(fly.style.top)
  floating.textContent=''
  await fly.animate([{transform:'none'},{transform:'translate('+x+'px,'+y+'px)'}],{duration:190,easing:'cubic-bezier(.2,.8,.2,1)',fill:'forwards'}).finished.catch(()=>{})
 }
 async function end33(commit=false){
  const h=hold
  if(!h)return
  hold=null;clearTimeout(h.timer);cancelAnimationFrame(raf)
  if(!h.live)return
  blockUntil=performance.now()+420
  if(h.ticket!==job||!open||signal.aborted){clear58();return}
  landing=true
  try{
   const go=commit&&!h.out&&!same58(h),box=list.getBoundingClientRect()
   if(!go){
    items.forEach(el=>el.style.transform='');slot.style.opacity=0
    const back=h.el.querySelector('button').getBoundingClientRect()
    await glide58({left:back.left,top:Math.max(box.top-150,Math.min(box.bottom,h.old[h.from]+box.top-list.scrollTop+(h.box.top-h.top0)))})
    return
   }
   await glide58({left:h.box.left,top:Math.max(box.top-150,Math.min(box.bottom,h.tops[h.dest]+box.top-list.scrollTop+(h.box.top-h.top0)))})
   if(h.ticket!==job||!open)return
   selected=new Set(h.set);mark()
   await run('move',h.dest)
  }finally{landing=false;slot.style.opacity='';clear58();if(!v.controller.signal.aborted)sync()}
 }
 function place33(first){
  const h=hold
  if(!h?.live)return
  const r=list.getBoundingClientRect(),y=Math.min(r.bottom-2,Math.max(r.top+2,h.y)),pos=y-r.top+list.scrollTop
  let lo=0
  if(h.moved)while(lo<h.rest.length&&pos>=(h.tops[lo]+h.tops[lo+1]+h.gap)/2)lo++
  else lo=h.home
  const side=aside.getBoundingClientRect(),out=!!h.mouse&&(h.x<side.left-90||h.x>side.right+90||h.y<side.top-60||h.y>side.bottom+60)
  if(first||h.dest!==lo||h.out!==out){
   h.dest=lo;h.out=out
   h.rest.forEach((i,at)=>{
    const dy=h.tops[at]+(at>=lo?h.gap:0)-h.old[i]
    items[i].style.transform=dy?'translateY('+dy+'px)':''
   })
   slot.style.top=h.tops[lo]+'px';slot.firstChild.textContent=(lo+1)+'번째'
   const stay=same58(h),what=h.set.length>1?h.set.length+'개 쪽':(h.from+1)+'쪽'
   slot.lastChild.textContent=stay?'지금 자리':'여기로 이동'
   fly.classList.toggle('away58',out)
   floating.textContent=out?'놓으면 취소':what+(stay?' · 제자리':'  →  '+(lo+1)+'번째')
   status.textContent=out?'목록 밖입니다 · 놓으면 취소':stay?'위아래로 끌어 이동하세요':(lo+1)+'번째로 이동 · 놓으면 적용'
  }
  fly.style.left=Math.max(4,Math.min(innerWidth-h.box.width-4,h.x-h.dx))+'px'
  fly.style.top=(h.y-h.dy)+'px'
 }
 function scroll33(){
  const h=hold
  if(!h?.live)return
  if(!open||busy||job!==h.ticket||document.hidden){end33();return}
  const r=list.getBoundingClientRect(),edge=Math.min(60,r.height*.22)
  const speed=h.out?0:h.y<r.top+edge?h.y-r.top-edge:h.y>r.bottom-edge?h.y-r.bottom+edge:0
  if(h.moved&&speed){
   list.scrollTop+=Math.sign(speed)*Math.min(17,Math.ceil(Math.abs(speed)*.24))
   place33()
  }
  raf=requestAnimationFrame(scroll33)
 }
 function begin58(h){
  h.top0=h.el.getBoundingClientRect().top
  lift58(h);scroll33()
 }
 // Mouse and pen: drag starts after a short move, so a click still opens the page.
 list.addEventListener('pointerdown',e=>{
  const el=e.target.closest('.thumb25')
  if(e.pointerType==='touch'||e.button||!e.isPrimary||hold||landing||v.item.readonly34||!el||e.target.closest('input')||busy||v.wait||v.lock||items.length<2)return
  hold={el,from:+el.dataset.n,id:e.pointerId,mouse:true,x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,ticket:job}
 })
 window.addEventListener('pointermove',e=>{
  const h=hold
  if(!h?.mouse||e.pointerId!==h.id)return
  if(!(e.buttons&1)){end33();return}
  if(!h.live){
   if(Math.hypot(e.clientX-h.x0,e.clientY-h.y0)<6)return
   if(busy||v.lock||job!==h.ticket||!open){end33();return}
   h.moved=true;begin58(h)
  }
  h.x=e.clientX;h.y=e.clientY;place33()
 },{signal})
 window.addEventListener('pointerup',e=>{if(hold?.mouse&&e.pointerId===hold.id)end33(true)},{signal})
 window.addEventListener('pointercancel',e=>{if(hold?.mouse&&e.pointerId===hold.id)end33()},{signal})
 window.addEventListener('keydown',e=>{if(e.key==='Escape'&&hold?.live){e.preventDefault();e.stopImmediatePropagation();end33()}},{capture:true,signal})
 // Delete removes the ticked pages, or the page last clicked in the list.
 window.addEventListener('keydown',async e=>{
  if(e.key!=='Delete'||e.repeat||e.ctrlKey||e.altKey||e.metaKey||e.shiftKey||!open||hold||landing||busy||document.querySelector('dialog[open]'))return
  const t=e.target,typing=t.isContentEditable||t.matches?.('textarea,select,input:not([type=checkbox])')
  if(typing||!selected.size&&!list.contains(document.activeElement))return
  e.preventDefault()
  const one=!selected.size,row=document.activeElement?.closest?.('.thumb25')
  if(one){if(!row)return;selected.add(+row.dataset.n);mark()}
  const ticket=job
  await run('del')
  if(signal.aborted)return
  if(ticket===job){if(one){selected.clear();mark()}}
  // Keep the keyboard in the list so Delete can be pressed again.
  else items[v.page]?.querySelector('button').focus({preventScroll:true})
 },{signal})
 // The lifted page is hidden, so a system long press lands on the list or whatever lies below it.
 window.addEventListener('contextmenu',e=>{if(hold||list.contains(e.target))e.preventDefault()},{capture:true,signal})
 window.addEventListener('selectstart',e=>{if(hold)e.preventDefault()},{capture:true,signal})
 list.addEventListener('touchstart',e=>{
  // A palm or second finger must not drop the page being carried.
  if(hold?.live&&!hold.mouse&&[...e.touches].some(t=>t.identifier===hold.id))return
  end33();blockUntil=0
  const el=e.target.closest('.thumb25')
  if(v.item.readonly34||!el||e.target.closest('input')||e.touches.length!==1||landing||busy||v.wait||v.lock||items.length<2)return
  const t=e.touches[0],grip=!!e.target.closest('.grip58')
  const h=hold={el,grip,from:+el.dataset.n,id:t.identifier,x:t.clientX,y:t.clientY,x0:t.clientX,y0:t.clientY,at:e.timeStamp,top:list.scrollTop,ticket:job}
  h.lift=()=>{
   clearTimeout(h.timer)
   if(hold!==h||busy||v.lock||job!==h.ticket||!open||Math.abs(list.scrollTop-h.top)>4){end33();return}
   begin58(h);navigator.vibrate?.(12)
  }
  if(grip)h.lift()
  else h.timer=setTimeout(h.lift,340)
 },{passive:true})
 list.addEventListener('touchmove',e=>{
  const h=hold
  if(!h||h.mouse)return
  const t=[...e.touches].find(t=>t.identifier===h.id)
  if(!t)return
  if(!h.live){
   if(e.touches.length>1||!e.cancelable){end33();return}
   // Off the grip, moving before the page is lifted always scrolls the list.
   if(Math.hypot(t.clientX-h.x0,t.clientY-h.y0)<=12){if(e.timeStamp-h.at>100)e.preventDefault();return}
   end33();return
  }
  if(e.cancelable)e.preventDefault()
  h.x=t.clientX;h.y=t.clientY
  if(Math.abs(h.y-h.y0)>7)h.moved=true
  place33()
 },{passive:false})
 list.addEventListener('touchend',e=>{
  const h=hold
  if(!h||h.mouse||[...e.touches].some(t=>t.identifier===h.id))return
  if(h.live&&e.cancelable)e.preventDefault()
  const tap=h.live&&!h.moved&&!h.grip&&e.timeStamp-h.at<600
  end33(true)
  // An unhurried tap still opens the page.
  if(tap){if(drawer()){open=false;visible()}api.jump(h.from);anchor=h.from}
 },{passive:false})
 list.addEventListener('touchcancel',()=>end33())
 window.addEventListener('blur',()=>{if(hold?.mouse)end33()},{signal})
 signal.addEventListener('abort',()=>end33())
 list.onclick=e=>{
  if(performance.now()<blockUntil||e.target.closest('.grip58')){e.preventDefault();return}
  const el=e.target.closest('[data-n]');if(!el||busy)return
  const i=+el.dataset.n
  if(e.shiftKey&&anchor>=0){for(let j=Math.min(i,anchor);j<=Math.max(i,anchor);j++)selected.add(j)}
  else if(e.target.matches('input')||e.ctrlKey||e.metaKey){if(selected.has(i))selected.delete(i);else selected.add(i);anchor=i}
  else{if(drawer()){open=false;visible()}api.jump(i);anchor=i;return}
  mark()
 }
 list.ondragstart=e=>e.preventDefault()
 v.controller.signal.addEventListener('abort',()=>{job++;observer?.disconnect();history=[];future=[]})
 v.desk={sync,run,current:()=>current,undo:()=>history.length>0}
 visible();rebuild()
}
