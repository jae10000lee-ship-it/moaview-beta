const canvas=(w,h)=>Object.assign(document.createElement('canvas'),{width:Math.ceil(w),height:Math.ceil(h)})
const limit=(x,lo,hi)=>Math.min(hi,Math.max(lo,x))
function removeBackground(source,w,h,tol,seed,inside,enabled){
 const p=new Uint8ClampedArray(source.data),n=w*h
 if(!enabled)return new ImageData(p,w,h)
 const edge=fn=>{
  for(let x=0;x<w;x++){fn(x);fn((h-1)*w+x)}
  for(let y=1;y<h-1;y++){fn(y*w);fn(y*w+w-1)}
 }
 const bins=new Map()
 edge(i=>{
  let j=i*4,key=p[j+3]<16?-1:(p[j]>>4)*256+(p[j+1]>>4)*16+(p[j+2]>>4)
  let b=bins.get(key)
  if(!b){b=[0,0,0,0];bins.set(key,b)}
  b[0]++;for(let k=0;k<3;k++)b[k+1]+=p[j+k]
 })
 const [key,b]=[...bins].sort((a,b)=>b[1][0]-a[1][0])[0]
 if(seed==null&&key===-1)return new ImageData(p,w,h)
 const bg=seed==null?b.slice(1).map(x=>Math.round(x/b[0])):p.slice(seed*4,seed*4+3)
 const marks=new Uint8Array(n),queue=new Uint32Array(n)
 let tail=0
 function visit(i){
  if(marks[i])return
  marks[i]=1
  const j=i*4
  const dist=Math.max(Math.abs(p[j]-bg[0]),Math.abs(p[j+1]-bg[1]),Math.abs(p[j+2]-bg[2]))
  if(p[j+3]<8||dist<=tol){
   p[j+3]=0;queue[tail++]=i
  }else if(dist<tol+22){
   const a=(dist-tol)/22
   for(let k=0;k<3;k++)p[j+k]=bg[k]+(p[j+k]-bg[k])/a
   p[j+3]*=a
  }
 }
 if(inside){for(let i=0;i<n;i++)visit(i)}
 else{
  edge(visit)
  if(seed!=null)visit(seed)
  for(let j=0;j<tail;j++){
   const i=queue[j]
   if(i%w)visit(i-1)
   if(i%w<w-1)visit(i+1)
   if(i>=w)visit(i-w)
   if(i<n-w)visit(i+w)
  }
 }
 return new ImageData(p,w,h)
}
export async function extract(view){
 const pdf=view.mod.pdfDoc,dialog=document.querySelector('#dialog')
 const stage=document.querySelector('#stage'),paper=document.querySelector('#paper')
 const source=paper.querySelector('.pdf-panel[data-page="'+view.page+'"]')||paper.querySelector('img,canvas')||paper
 const sr=source.getBoundingClientRect(),vr=stage.getBoundingClientRect()
 const start=sr.width&&sr.height&&!view.reading?{width:sr.width,uv:[limit((vr.left+stage.clientWidth/2-sr.left)/sr.width,0,1),limit((vr.top+stage.clientHeight/2-sr.top)/sr.height,0,1)]}:null
 const page=pdf?await pdf.getPage(view.page+1):null
 const image=pdf?null:await createImageBitmap(view.item.file)
 const box=pdf?page.getViewport({scale:1}):image
 const W=box.width,H=box.height
 let zoom=1,drag=null,rect,raw,seed=null,working=false,preview=false,closed=false,task,timer,paintId=0
 const $=key=>dialog.querySelector(key)
 dialog.className='logo26'
 dialog.innerHTML='<div class="lh26"><strong>로고 추출</strong><small></small><button data-l="close" aria-label="닫기">×</button></div><div class="hint26" role="status"></div><div class="board26"><div class="mat26"><canvas></canvas><i></i></div></div><div class="select26"><button data-l="minus">−</button><button data-l="fit">맞춤</button><button data-l="plus">＋</button><button data-l="pan" aria-pressed="false">화면 이동</button><button data-l="all">전체 선택</button></div><div class="edit26" hidden><div><label><input type="checkbox" id="bg26" checked>배경 제거</label><label><input type="checkbox" id="inside26">안쪽도 제거</label><label><input type="checkbox" id="trim26" checked>여백 자르기</label></div><div><label for="tol26">색상 허용 범위</label><input id="tol26" type="range" min="0" max="150" value="34"><output>34</output><button data-l="auto">자동 색상</button></div><div><button data-l="back">다시 선택</button><button data-l="dark">어두운 배경</button><button class="primary" data-l="save">PNG 저장</button></div></div>'
 const board=$('.board26'),mat=$('.mat26'),c=$('canvas'),mark=$('i'),tol=$('#tol26'),bg=$('#bg26'),inside=$('#inside26'),trim=$('#trim26'),hint=t=>$('.hint26').textContent=t
 const pan=$('[data-l=pan]'),out=canvas(1,1)
 let moving=false
 $('small').textContent=pdf?(view.page+1)+' / '+view.mod.pages+'쪽':'원본 이미지'
 const selectionHint=()=>hint('로고 주변을 드래그하세요. 두 손가락으로 확대·이동하거나 마우스 휠로 확대할 수 있습니다.')
 const center=()=>{const r=board.getBoundingClientRect();return [r.left+board.clientLeft+board.clientWidth/2,r.top+board.clientTop+board.clientHeight/2]}
 function anchor([x,y]=center()){
  const r=mat.getBoundingClientRect()
  return [(x-r.left)/r.width,(y-r.top)/r.height]
 }
 function place([u,v],[x,y]=center()){
  const r=mat.getBoundingClientRect()
  board.scrollLeft+=r.left+u*r.width-x
  board.scrollTop+=r.top+v*r.height-y
 }
 let saved=null,initial=true
 function fit(){
  if(!dialog.open)return
  const base=Math.min((board.clientWidth-28)/c.width,(board.clientHeight-28)/c.height)
  if(base<=0)return
  if(!preview&&initial&&!working){
   if(start)zoom=Math.max(1,start.width/(base*c.width))
   initial=false
  }
  const scale=base*(preview?1:zoom)
  mat.style.width=Math.max(1,Math.round(c.width*scale))+'px';mat.style.height=Math.max(1,Math.round(c.height*scale))+'px'
  $('[data-l=fit]').textContent=zoom===1?'맞춤':Math.round(zoom*100)+'%'
 }
 function magnify(value,uv=anchor(),pos){
  zoom=limit(value,1,Math.max(24,zoom))
  fit();place(uv,pos)
 }
 const observer=new ResizeObserver(()=>{
  if(!working&&!preview&&!initial){const uv=anchor();fit();place(uv)}else fit()
 })
 board.addEventListener('wheel',e=>{
  if(working||preview||drag||!e.deltaY)return
  e.preventDefault()
  const pos=[e.clientX,e.clientY]
  magnify(zoom*Math.pow(1.18,-Math.sign(e.deltaY)),anchor(pos),pos)
 },{passive:false})
 const fingers=new Map()
 let pinch=null
 function pair(){
  const [[x,y],[a,b]]=[...fingers.values()]
  return {pos:[(x+a)/2,(y+b)/2],d:Math.max(1,Math.hypot(x-a,y-b))}
 }
 board.addEventListener('pointerdown',e=>{
  if(working||preview||e.pointerType!=='touch')return
  fingers.set(e.pointerId,[e.clientX,e.clientY])
  if(fingers.size<2)return
  drag=null;mark.hidden=true
  for(const id of fingers.keys())board.setPointerCapture(id)
  const {pos,d}=pair();pinch={uv:anchor(pos),d,z:zoom}
  e.stopPropagation()
 },true)
 board.addEventListener('pointermove',e=>{
  if(!fingers.has(e.pointerId))return
  fingers.set(e.pointerId,[e.clientX,e.clientY])
  if(!pinch||fingers.size!==2)return
  const {pos,d}=pair()
  magnify(pinch.z*d/pinch.d,pinch.uv,pos)
 },true)
 for(const t of ['pointerup','pointercancel','lostpointercapture'])board.addEventListener(t,e=>{
  if(t==='lostpointercapture'&&board.hasPointerCapture(e.pointerId))return
  fingers.delete(e.pointerId)
  if(fingers.size<2)pinch=null
 },true)
 function close(){
  if(working&&preview)return
  closed=true;clearTimeout(timer);task?.cancel();observer.disconnect();image?.close();c.width=out.width=1;raw=null
  dialog.oncancel=dialog.onclick=dialog.oninput=null;dialog.close();dialog.replaceChildren();dialog.className=''
 }
 dialog.oncancel=e=>{e.preventDefault();close()}
 dialog.showModal();observer.observe(board)
 async function paint(area){
  const [x,y,w,h]=area,cap=preview?4800000:3500000
  const scale=Math.min(pdf?(preview?8:2.3):1,Math.sqrt(cap/(w*h)),6000/w,6000/h)
  c.width=Math.max(1,Math.round(w*scale));c.height=Math.max(1,Math.round(h*scale))
  const ctx=c.getContext('2d',{willReadFrequently:true})
  if(pdf){
   task=page.render({canvas:c,canvasContext:ctx,viewport:page.getViewport({scale}),transform:[1,0,0,1,-x*scale,-y*scale]})
   await task.promise
  }else ctx.drawImage(image,x,y,w,h,0,0,c.width,c.height)
  fit()
 }
 function update(){
  if(!raw||closed)return
  clearTimeout(timer)
  const p=removeBackground(raw,c.width,c.height,+tol.value,seed,inside.checked,bg.checked)
  let left=c.width,right=-1,top=c.height,bottom=-1
  for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++)if(p.data[(y*c.width+x)*4+3]>10){
   left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=y
  }
  c.getContext('2d').putImageData(p,0,0)
  const empty=right<0
  $('[data-l=save]').disabled=empty
  if(empty){hint('남은 부분이 없습니다. 허용 범위를 낮추거나 배경 제거를 꺼 주세요.');return}
  if(!trim.checked){left=top=0;right=c.width-1;bottom=c.height-1}
  out.width=right-left+1;out.height=bottom-top+1;out.getContext('2d').drawImage(c,-left,-top)
  hint(out.width+' × '+out.height+' px · '+(bg.checked?'체크무늬는 투명 영역입니다. 지울 배경색을 직접 눌러 바꿀 수 있습니다.':'배경을 유지합니다. PNG 파일로 저장됩니다.'))
 }
 async function show(isEdit){
  if(isEdit)saved=anchor()
  working=true;preview=isEdit;mark.hidden=true;seed=null;raw=null;clearTimeout(timer)
  $('.select26').hidden=isEdit;$('.edit26').hidden=!isEdit
  mat.classList.toggle('check26',isEdit);mat.classList.remove('dark26')
  $('[data-l=dark]').textContent='어두운 배경'
  moving=false;pan.setAttribute('aria-pressed','false')
  hint('이미지를 준비하고 있습니다…')
  try{
   await paint(isEdit?rect:[0,0,W,H])
   if(closed)return
   if(isEdit){
    raw=c.getContext('2d').getImageData(0,0,c.width,c.height)
    bg.checked=true;inside.checked=false;update()
   }else {
    selectionHint();working=false;fit();place(saved||start?.uv||[.5,.5])
   }
  }catch{if(!closed)hint('이미지를 읽지 못했습니다. 범위를 다시 지정해 주세요.')}
  finally{working=false}
 }
 const point=e=>{let r=c.getBoundingClientRect();return [limit((e.clientX-r.left)/r.width,0,1),limit((e.clientY-r.top)/r.height,0,1)]}
 function bounds(e){
  const [x,y]=point(e),a=Math.min(x,drag.x),b=Math.min(y,drag.y),w=Math.abs(x-drag.x),h=Math.abs(y-drag.y)
  Object.assign(mark.style,{left:a*100+'%',top:b*100+'%',width:w*100+'%',height:h*100+'%'})
  mark.hidden=false
  return [a*W,b*H,w*W,h*H]
 }
 c.onpointerdown=e=>{
  if(pinch||working||!e.isPrimary||e.button!==0)return
  const [x,y]=point(e)
  if(preview){if(!raw)return;seed=Math.min(c.width-1,Math.floor(x*c.width))+Math.min(c.height-1,Math.floor(y*c.height))*c.width;bg.checked=true;update();return}
  c.setPointerCapture(e.pointerId)
  drag={id:e.pointerId,x,y,sx:board.scrollLeft+e.clientX,sy:board.scrollTop+e.clientY}
 }
 c.onpointermove=e=>{
  if(drag?.id!==e.pointerId)return
  if(moving){board.scrollLeft=drag.sx-e.clientX;board.scrollTop=drag.sy-e.clientY}else bounds(e)
 }
 c.onpointercancel=()=>{drag=null;mark.hidden=true}
 c.onpointerup=e=>{
  if(drag?.id!==e.pointerId)return
  if(moving){drag=null;return}
  rect=bounds(e);drag=null;mark.hidden=true
  if(rect[2]/W*c.clientWidth<5||rect[3]/H*c.clientHeight<5){hint('조금 더 넓게 드래그하세요.');return}
  show(true)
 }
 dialog.oninput=()=>{$('output').textContent=tol.value;clearTimeout(timer);timer=setTimeout(update,80)}
 dialog.onclick=async e=>{
  const b=e.target.closest('[data-l]');if(!b)return
  const k=b.dataset.l
  if(k==='close'){close();return}
  if(working||drag)return
  if(k==='back')return show(false)
  if(k==='all'){rect=[0,0,W,H];return show(true)}
  if(k==='pan'){moving=!moving;pan.setAttribute('aria-pressed',moving);if(moving)hint('드래그로 이동하고 화면 이동을 다시 눌러 선택하세요.');else selectionHint();return}
  if(k==='dark'){b.textContent=mat.classList.toggle('dark26')?'체크 배경':'어두운 배경';return}
  if(k==='auto'){seed=null;bg.checked=true;update();return}
  if(k==='save'){
   update();if(b.disabled||!raw)return
   working=true;b.disabled=true
   try{
    const blob=await new Promise(r=>out.toBlob(r,'image/png'))
    const name='로고_'+Date.now()+'.png'
    if(!blob||!await window.saveNative(blob,name,false)){hint('저장을 취소했거나 저장하지 못했습니다.');return}
    working=false;close()
    await window.offerCopy(new File([blob],window.savedCopyName||name,{type:'image/png'}))
   }catch{if(!closed)hint('저장하지 못했습니다. 다시 시도해 주세요.')}finally{working=false;b.disabled=false}
   return
  }
  if(k==='fit')magnify(1,[.5,.5])
  else magnify(zoom*(k==='plus'?1.5:1/1.5))
 }
 await show(false)
}
