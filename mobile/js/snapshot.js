import {d as icon} from './chunk-R2YBCZZH.js'
const clamp=(v,a,b)=>Math.max(a,Math.min(v,b))
const rect=(p,q)=>[Math.min(p.x,q.x),Math.min(p.y,q.y),Math.abs(p.x-q.x),Math.abs(p.y-q.y)]
const symbols={mosaic:'Grid2x2',pen:'PenLine',highlight:'Highlighter',arrow:'CornerDownLeft',box:'Grid2x2',text:'Type'}
const names={mosaic:'가리기',pen:'펜',highlight:'형광펜',arrow:'화살표',box:'사각형',text:'글자'}
const colors=['#ec3347','#ff9224','#ffdf18','#00ad6b','#2464f3','#883be6','#101524','#ffffff']
async function screen(){
 const r=document.querySelector('#stage').getBoundingClientRect()
 const id=await new Promise((ok,no)=>{
  const timer=setTimeout(()=>{delete window.onSnapshot;no(Error('timeout'))},12000)
  window.onSnapshot=value=>{clearTimeout(timer);delete window.onSnapshot;ok(value)}
  AndroidSave.capture(r.left/innerWidth,r.top/innerHeight,r.right/innerWidth,r.bottom/innerHeight)
 })
 if(id==='busy')throw {user:'이전 캡처를 아직 처리하고 있습니다. 잠시 후 다시 눌러 주세요.'}
 if(!id)throw Error('capture')
 const res=await fetch('/snapshot/'+id,{cache:'no-store'})
 if(!res.ok)throw Error('capture')
 return createImageBitmap(await res.blob())
}
export async function snapshot(viewer){
 let img
 // The picture is taken from the document area, so progress may only appear on the button.
 const shot=document.querySelector('.captureBtn'),slow=setTimeout(()=>{shot?.classList.add('shoot61');shot?.setAttribute('aria-busy','true')},250)
 try{
  img=await new Promise((ok,no)=>{
   if(viewer)viewer.cancel61=()=>no({cancelled:true})
   screen().then(ok,no)
  })
 }catch(err){
  if(err?.cancelled||err?.user)throw err
  throw {user:'화면을 캡처하지 못했습니다. 문서가 표시된 후 다시 시도해 주세요.'}
 }finally{
  clearTimeout(slow);shot?.classList.remove('shoot61');shot?.removeAttribute('aria-busy')
  if(viewer)viewer.cancel61=null
 }
 const dlg=document.querySelector('#dialog'),$=q=>dlg.querySelector(q)
 let W=img.width,H=img.height,unit=Math.max(.5,W/document.querySelector('#stage').clientWidth)
 dlg.className='clip15'
 dlg.innerHTML='<header><button id="exit15" aria-label="닫기">'+icon('X')+'</button><b>영역 캡처</b><button id="undo15" aria-label="실행 취소">'+icon('Undo2')+'</button><button id="redo15" aria-label="다시 실행">'+icon('Redo2')+'</button><button id="reset15">전체 캡처</button></header>'+
 '<div id="options39"><button id="trim39">여백 제거</button><button id="block39">영역 추천</button><button id="hd39">쪽 전체 HD</button><button id="long39">긴 캡처</button><button id="zoom39">100%</button><button id="halt61" hidden>캡처 취소</button></div><div id="board15"><canvas></canvas></div><div id="hint15" role="status"></div>'+
 '<div id="tools15" hidden><div id="pens15">'+Object.keys(names).map(key=>'<button data-pen="'+key+'">'+(key==='arrow'?'<span>↗</span>':key==='box'?'<span>▭</span>':icon(symbols[key],18))+names[key]+'</button>').join('')+'</div>'+
 '<div id="colors15">'+colors.map((col,i)=>'<button data-col="'+col+'" style="--ink:'+col+'" aria-label="'+['빨강','주황','노랑','초록','파랑','보라','검정','흰색'][i]+'"></button>').join('')+'</div>'+
 '<div id="size15"><label for="line15">굵기</label><input type="range" id="line15" min="1" max="12" value="3"><output>3</output></div></div>'+
 '<footer><button id="edit39">편집</button><button id="back15">범위 변경</button><button id="copy15">복사</button><button id="save15">'+icon('Download',16)+'저장</button><button id="send15" class="primary">'+icon('Share2',16)+'공유</button></footer>'+
 '<div id="pop15" hidden><div><strong>글자 넣기</strong><textarea maxlength="500" rows="3" placeholder="표시할 내용을 입력하세요"></textarea><div><button id="no15">취소</button><button id="ok15" class="primary">넣기</button></div></div></div>'
 const cv=$('canvas'),ctx=cv.getContext('2d'),board=$('#board15'),pop=$('#pop15'),input=$('textarea'),range=$('#line15')
 let crop=[0,0,W,H],select=true,tool='pen',color=colors[0],width=3,font=22,items=[],redo=[],draft=null,drag=null,busy=false,confirmUntil=0
 $('#hd39').hidden=!viewer?.mod?.pdfDoc
 $('#long39').hidden=!viewer?.mod?.pdfDoc||viewer.page+1>=viewer.mod.pdfDoc.numPages
 const hint=t=>$('#hint15').textContent=t
 const sizing=()=>cv.width/Math.max(1,cv.getBoundingClientRect().width)
 function fit(){
  const w=select?W:crop[2],h=select?H:crop[3]
  const s=Math.min((board.clientWidth-16)/w,(board.clientHeight-16)/h)
  cv.style.width=Math.max(1,w*s)+'px';cv.style.height=Math.max(1,h*s)+'px';transform()
 }
 const corners=()=>{const [x,y,w,h]=crop;return [[x,y],[x+w,y],[x+w,y+h],[x,y+h],[x+w/2,y],[x+w/2,y+h],[x,y+h/2],[x+w,y+h/2]]}
 const surface=ctx
 function draw(a,ctx=surface,offsetX=select?0:crop[0],offsetY=select?0:crop[1]){
  ctx.save()
  ctx.strokeStyle=ctx.fillStyle=a.color
  ctx.lineCap=ctx.lineJoin='round';ctx.lineWidth=a.size
  const p=a.pts[0],q=a.pts.at(-1)
  if(a.type==='mosaic'){
   const [left,top,w,h]=rect(p,q)
   if(w&&h){
    const tile=document.createElement('canvas')
    tile.width=Math.max(1,Math.floor(w/(a.size*6)))
    tile.height=Math.max(1,Math.floor(h/(a.size*6)))
    tile.getContext('2d').drawImage(ctx.canvas,left-offsetX,top-offsetY,w,h,0,0,tile.width,tile.height)
    ctx.imageSmoothingEnabled=false;ctx.drawImage(tile,left,top,w,h)
   }
  }else if(a.type==='text'){
   ctx.font='bold '+a.size+'px Pretendard,sans-serif';ctx.textBaseline='top'
   ctx.shadowColor=a.color==='#ffffff'?'#0009':'#fff9';ctx.shadowBlur=a.size*.09
   a.text.split('\n').forEach((line,i)=>ctx.fillText(line,p.x,p.y+i*a.size*1.22))
  }else if(a.type==='box')ctx.strokeRect(...rect(p,q))
  else{
   if(a.type==='highlight'){ctx.globalAlpha=.38;ctx.lineWidth=a.size*5}
   ctx.beginPath();ctx.moveTo(p.x,p.y)
   if(a.type==='arrow'){
    const angle=Math.atan2(q.y-p.y,q.x-p.x),r=Math.min(Math.hypot(q.x-p.x,q.y-p.y)*.5,Math.max(a.size*4,11*unit))
    ctx.lineTo(q.x,q.y)
    for(const t of [angle-.52,angle+.52]){ctx.moveTo(q.x,q.y);ctx.lineTo(q.x-r*Math.cos(t),q.y-r*Math.sin(t))}
   }else for(const point of a.pts)ctx.lineTo(point.x,point.y)
   ctx.stroke()
  }
  ctx.restore()
 }
 function render(){
  const [x,y,w,h]=crop
  ctx.save()
  if(!select)ctx.translate(-x,-y)
  ctx.drawImage(img,0,0)
  items.forEach(item=>draw(item));if(draft&&draft.type!=='text'&&pop.hidden)draw(draft)
  ctx.restore()
  if(select){
   const s=sizing()
   ctx.fillStyle='#071228a0';ctx.beginPath();ctx.rect(0,0,W,H);ctx.rect(x,y,w,h);ctx.fill('evenodd')
   ctx.strokeStyle='#368aff';ctx.lineWidth=2*s;ctx.strokeRect(x,y,w,h)
   ctx.fillStyle='white'
   for(const [a,b] of corners()){ctx.beginPath();ctx.arc(a,b,6*s,0,Math.PI*2);ctx.fill();ctx.stroke()}
  }
  $('#undo15').disabled=!items.length;$('#redo15').disabled=!redo.length
 }
 function refresh(){
  cv.width=select?W:crop[2];cv.height=select?H:crop[3]
  for(const id of ['tools15','undo15','redo15','back15'])$('#'+id).hidden=select
  $('#edit39').hidden=$('#options39').hidden=$('#reset15').hidden=!select
  zoom=1;dx=dy=0;cv.style.cursor='crosshair'
  $('header b').textContent=select?'영역 캡처':'캡처 편집'
  hint(select?'드래그로 선택 · 테두리로 조절 · 두 손가락으로 확대':'원본 문서에는 표시가 남지 않습니다.')
  fit();render()
 }
 function setTool(t){
  tool=t
  if(tool==='highlight'&&color===colors[0])color=colors[2]
  const text=t==='text'
  $('#size15 label').textContent=text?'글자 크기':'굵기'
  range.min=text?10:1;range.max=text?56:12;range.value=text?font:width
  $('output').textContent=range.value
  for(const el of dlg.querySelectorAll('[data-pen],[data-col]'))el.setAttribute('aria-pressed',String(el.dataset.pen===tool||el.dataset.col===color))
  hint(text?'글자를 넣을 곳을 누르세요.':'화면을 드래그해 표시하세요.')
 }
 range.oninput=()=>{if(tool==='text')font=+range.value;else width=+range.value;$('output').textContent=range.value}
 function point(e){
  const r=cv.getBoundingClientRect()
  return {x:clamp(Math.round((e.clientX-r.left)*cv.width/r.width),0,cv.width)+(select?0:crop[0]),y:clamp(Math.round((e.clientY-r.top)*cv.height/r.height),0,cv.height)+(select?0:crop[1])}
 }
 function commit(){items.push(draft);draft=null;redo=[];render()}
 const touches=new Map()
 let zoom=1,dx=0,dy=0,pinch=null
 const lens=document.createElement('canvas')
 lens.width=lens.height=216
 lens.id='lens39';lens.hidden=true;board.append(lens)
 function transform(){
  const mx=Math.max(0,(cv.offsetWidth*zoom-board.clientWidth+16)/2)
  const my=Math.max(0,(cv.offsetHeight*zoom-board.clientHeight+16)/2)
  dx=clamp(dx,-mx,mx);dy=clamp(dy,-my,my)
  cv.style.transform='translate('+dx+'px,'+dy+'px) scale('+zoom+')'
  $('#zoom39').textContent=Math.round(zoom*100)+'%'
 }
 function magnify(e,p){
  const g=lens.getContext('2d'),span=42*sizing()
  g.fillStyle='#151b28';g.fillRect(0,0,216,216)
  g.drawImage(img,p.x-span/2,p.y-span/2,span,span,0,0,216,216)
  g.fillStyle='#1270ff';g.fillRect(107,0,2,216);g.fillRect(0,107,216,2)
  lens.style.left=e.clientX>innerWidth/2?'10px':'calc(100% - 120px)'
  lens.hidden=false
 }
 function pair(){
  const [a,b]=touches.values(),r=board.getBoundingClientRect()
  return {x:(a.x+b.x-r.left-r.right)/2,y:(a.y+b.y-r.top-r.bottom)/2,d:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))}
 }
 function zoomAt(z,x,y,base){
  zoom=clamp(z,1,8)
  dx=x-(base.x-base.dx)*zoom/base.zoom
  dy=y-(base.y-base.dy)*zoom/base.zoom
  transform();render()
 }
 board.onwheel=e=>{
  e.preventDefault()
  if(drag)return
  const r=board.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2
  zoomAt(zoom*(e.deltaY<0?1.2:1/1.2),x,y,{x,y,dx,dy,zoom})
 }
 function hit(p){
  const [x,y,w,h]=crop,margin=19*sizing()
  const a=p.x-x,b=p.y-y
  if(a < -margin || a>w+margin || b < -margin || b>h+margin)return 'new'
  const horizontal=Math.min(Math.abs(a),Math.abs(a-w))<margin?(a<w/2?'w':'e'):''
  const vertical=Math.min(Math.abs(b),Math.abs(b-h))<margin?(b<h/2?'n':'s'):''
  if(w<W&&h<H&&Math.abs(a-w/2)<Math.min(w/4,9*sizing())&&Math.abs(b-h/2)<Math.min(h/4,9*sizing()))return 'move'
  return vertical+horizontal||(w===W&&h===H?'new':'move')
 }
 function change(p){
  const [x,y,w,h]=drag.old,k=drag.kind,u=p.x-drag.start.x,v=p.y-drag.start.y
  if(k==='new')crop=rect(drag.start,p)
  else if(k==='move')crop=[clamp(x+u,0,W-w),clamp(y+v,0,H-h),w,h]
  else{
   const left=k.includes('w')?clamp(x+u,0,x+w-1):x
   const top=k.includes('n')?clamp(y+v,0,y+h-1):y
   const right=k.includes('e')?clamp(x+w+u,x+1,W):x+w
   const bottom=k.includes('s')?clamp(y+h+v,y+1,H):y+h
   crop=[left,top,right-left,bottom-top]
  }
  hint(crop[2]+' × '+crop[3]+' px')
 }
 cv.onpointerdown=e=>{
  if(busy||e.button!==0)return
  cv.setPointerCapture(e.pointerId)
  touches.set(e.pointerId,{x:e.clientX,y:e.clientY})
  if(touches.size>1){
   if(drag)crop=drag.old
   drag=draft=null;lens.hidden=true
   pinch={...pair(),zoom,dx,dy};render();return
  }
  const p=point(e)
  drag={id:e.pointerId,start:p,old:crop,kind:hit(p)}
  if(e.shiftKey&&zoom>1){
   drag.pan={x:e.clientX-dx,y:e.clientY-dy};return
  }
  if(!select)draft={type:tool,color,size:(tool==='text'?font:width)*sizing(),pts:[p]}
 }
 cv.onpointermove=e=>{
  if(!touches.has(e.pointerId)){
   if(select){const k=hit(point(e));cv.style.cursor=k==='new'?'crosshair':k==='move'?'move':k+'-resize'}
   return
  }
  touches.set(e.pointerId,{x:e.clientX,y:e.clientY})
  if(pinch&&touches.size>=2){
   const m=pair();zoomAt(pinch.zoom*m.d/pinch.d,m.x,m.y,pinch);return
  }
  if(drag?.id!==e.pointerId)return
  const p=point(e)
  if(drag.pan){dx=e.clientX-drag.pan.x;dy=e.clientY-drag.pan.y;transform();return}
  if(select){change(p);if(drag.kind!=='move')magnify(e,p)}
  else if(tool!=='text')draft.pts.push(p)
  render()
 }
 cv.onpointerup=e=>{
  touches.delete(e.pointerId);lens.hidden=true
  if(touches.size<2)pinch=null
  if(drag?.id!==e.pointerId)return
  if(drag.pan){drag=null;return}
  if(select){
   change(point(e))
   if(Math.min(crop[2],crop[3])<2){
    crop=drag.old;hint('테두리를 잡아 조절하거나 바깥에서 새로 그리세요.')
   }
  }else if(tool==='text'){pop.hidden=false;input.value='';input.focus()}
  else{draft.pts.push(point(e));commit()}
  drag=null;render()
 }
 cv.onpointercancel=e=>{
  touches.delete(e.pointerId);pinch=null;lens.hidden=true
  if(drag)crop=drag.old
  drag=draft=null;render()
 }
 function output(){
  if(!select)return cv
  const [x,y,w,h]=crop
  const out=document.createElement('canvas');out.width=w;out.height=h
  const dest=out.getContext('2d')
  dest.drawImage(img,x,y,w,h,0,0,w,h)
  dest.translate(-x,-y)
  for(const item of items)draw(item,dest,x,y)
  return out
 }
 function autoCrop(block){
  const [x,y,w,h]=crop
  const scan=document.createElement('canvas'),scale=Math.min(1,1500/Math.max(w,h))
  const a=scan.width=Math.max(1,Math.round(w*scale)),b=scan.height=Math.max(1,Math.round(h*scale))
  const g=scan.getContext('2d')
  g.drawImage(img,x,y,w,h,0,0,a,b)
  const data=g.getImageData(0,0,a,b).data
  const rows=new Uint32Array(b),cols=new Uint32Array(a)
  function ink(i,j){const k=4*(i+j*a);return Math.min(data[k],data[k+1],data[k+2])<215}
  for(let j=0;j<b;j++)for(let i=0;i<a;i++)if(ink(i,j))rows[j]++
  function bounds(counts,threshold,gap){
   let first=-1,last=-1,best=0,result=null
   for(let i=0;i<=counts.length;i++){
    if(counts[i]>threshold){if(first<0)first=i;last=i}
    if(first>=0&&(i===counts.length||i-last>gap)){
     if(last-first+1>best){best=last-first+1;result=[first,last+1]}
     first=-1
    }
   }
   return result
  }
  const vertical=bounds(rows,block?a*.07:0,block?Math.max(3,b*.009):b)
  if(!vertical){hint('뚜렷한 경계를 찾지 못했습니다. 직접 조절하세요.');return}
  const [top,bottom]=vertical
  for(let j=top;j<bottom;j++)for(let i=0;i<a;i++)if(ink(i,j))cols[i]++
  const [left,right]=bounds(cols,0,a)
  const pad=3
  crop=rect({x:x+Math.floor(Math.max(0,left-pad)*w/a),y:y+Math.floor(Math.max(0,top-pad)*h/b)},
            {x:x+Math.ceil(Math.min(a,right+pad)*w/a),y:y+Math.ceil(Math.min(b,bottom+pad)*h/b)})
  render();hint('추천 영역을 확인하고 테두리로 조절하세요.')
 }
 let halt=null
 async function pdfCapture(long){
  if(items.length){hint('표시를 저장한 뒤 캡처를 다시 시작하세요.');return}
  busy=true
  let task,at=viewer.page+1
  const stop=new Promise((_,no)=>{halt=()=>{hint('취소하는 중…');no({cancelled:true})}})
  stop.catch(()=>{})
  // One stuck page must not hold the capture screen forever.
  const step=job=>{
   let timer
   return Promise.race([job,stop,new Promise((_,no)=>{timer=setTimeout(()=>no({late:true}),window.pageWait61||30000)})]).finally(()=>clearTimeout(timer))
  }
  $('#halt61').hidden=false
  try{
   const pdf=viewer.mod.pdfDoc,start=viewer.page
   const end=long?Math.min(pdf.numPages,start+10):start+1
   const pages=[]
   let width=0,height=0
   for(let i=start;i<end;i++){
    at=i+1
    const page=await step(pdf.getPage(i+1)),vp=page.getViewport({scale:1})
    width=Math.max(width,vp.width);height+=vp.height
    pages.push({page,vp,i})
   }
   const scale=Math.min(3.5,12000/height,5000/width,Math.sqrt(11500000/(width*height)))
   const out=document.createElement('canvas')
   out.width=Math.ceil(width*scale);out.height=Math.ceil(height*scale)
   const g=out.getContext('2d');g.fillStyle='white';g.fillRect(0,0,out.width,out.height)
   let y=0
   for(const {page,i} of pages){
    at=i+1;hint((i+1)+'쪽 고해상도 캡처 중…'+(pages.length>1?' ('+(i-start+1)+'/'+pages.length+')':''))
    const canvas=document.createElement('canvas'),viewport=page.getViewport({scale})
    canvas.width=Math.ceil(viewport.width);canvas.height=Math.ceil(viewport.height)
    const context=canvas.getContext('2d')
    task=page.render({canvas,canvasContext:context,viewport})
    await step(task.promise);task=null
    viewer.mod.drawNotes?.(context,i)
    g.drawImage(canvas,Math.floor((out.width-canvas.width)/2),Math.round(y))
    y+=viewport.height;canvas.width=1
   }
   const next=await createImageBitmap(out)
   img.close();img=next;W=img.width;H=img.height;crop=[0,0,W,H];redo=[]
   refresh();hint((start+1)+(end>start+1?'~'+end:'')+'쪽 · '+W+' × '+H+' px')
  }catch(err){
   task?.cancel()
   hint(err?.cancelled?'캡처를 취소했습니다. 이전 화면을 유지합니다.':err?.late?at+'쪽을 그리는 데 너무 오래 걸려 중단했습니다. 화면 캡처를 이용하세요.':'페이지를 불러오지 못했습니다. 화면 캡처를 이용하세요.')
  }
  finally{busy=false;halt=null;$('#halt61').hidden=true}
 }
 function cancelText(){pop.hidden=true;draft=null;render()}
 async function exportClip(share,copy=false){
  busy=true;hint(share?'공유할 이미지 준비 중…':'이미지 준비 중…')
  try{
   const blob=await new Promise(resolve=>output().toBlob(resolve,'image/png'))
   const now=new Date(),name='모아뷰_캡처_'+[now.getFullYear(),now.getMonth()+1,now.getDate(),now.getHours(),now.getMinutes(),now.getSeconds()].map(v=>String(v).padStart(2,'0')).join('')+'.png'
   if(copy){
    if(window.AndroidSave){
     if(typeof window.AndroidSave.copyImage==='function'&&blob){
      const copied=await window.saveNative(blob,name,false,-1)
      if(copied){hint('캡처 이미지를 복사했습니다.');return}
     }
     try{await navigator.clipboard.write([new ClipboardItem({'image/png':blob})]);hint('이미지를 복사했습니다.')}
     catch{hint('이 기기에서는 이미지 복사를 지원하지 않습니다. 공유를 이용하세요.')}
     return
    }
    const copied=blob&&await window.sendWindows(blob,name,true)
    hint(copied?'복사했습니다. 대화창에서 Ctrl+V로 붙여넣으세요.':'복사하지 못했습니다. PNG 저장을 이용하세요.')
    return
   }
   const ok=blob&&await window.saveNative(blob,name,share)
   if(ok==='folder'){hint('탐색기에서 선택한 파일을 우클릭해 공유하세요.');return}
   hint(ok?(share?'공유창을 열었습니다.':'PNG로 저장했습니다.'):'취소했거나 작업을 완료하지 못했습니다.')
   if(ok&&!share)saved=items.slice()
  }catch{hint('처리할 수 없습니다. 다시 시도해 주세요.')}
  finally{busy=false}
 }
 const mobile=!!window.AndroidSave
 const targets=['기타 앱','ChatGPT','Claude','Gemini','Gmail','PowerPoint','한글']
 const routes=['share','gpt','claude','gemini','gmail','ppt','hwp']
 const panel=document.createElement('div')
 panel.id='share21';panel.hidden=true
 panel.innerHTML='<section><div><strong>바로 공유</strong><button id="dismiss21">닫기</button></div><p>'+(mobile?'AI 앱과 Gmail에 PNG 파일을 전달합니다. 첨부를 확인한 후 직접 전송하세요.':'AI 대화창에 캡처를 붙여넣거나 Gmail에 PNG 파일을 첨부합니다. 전송 전 결과를 확인하세요.')+'</p><main>'+[1,2,3,4,5,6].map((i)=>'<button data-route="'+i+'"><i style="background:'+['','#139477','#c56445','#4871e7','#cb4241','#d75224','#187dc5'][i]+'">'+['','G','C','✦','M','P','한'][i]+'</i><span>'+targets[i]+'<small>'+(i===5?'PPTX 열기':i===6?'HWPX 열기':i===4?'파일 첨부':mobile?'이미지 첨부':'자동 붙여넣기')+'</small></span></button>').join('')+'</main><button data-route="0">다른 앱으로 공유</button><p id="state21" role="status"></p></section>'
 dlg.append(panel)
 const state=$('#state21')
 async function sendClip(id){
  busy=true;state.textContent='캡처 준비 중…'
  const stamp=Date.now()
  let file,filename
  try{
   const image=output();const png=await new Promise(r=>image.toBlob(r,'image/png'))
   if(!png)throw Error()
   if(id>=5){
    file=await office(png,image.width,image.height,id===5)
    filename='모아뷰_'+stamp+(id===5?'.pptx':'.hwpx')
   }else{file=png;filename='모아뷰_'+stamp+'.png'}
   let ok
   if(!id)ok=await window.saveNative(file,filename,true)
   else if(mobile)ok=await window.saveNative(file,filename,true,id)
   else if(id>=4)ok=await window.sendWindows(file,filename,false,routes[id])
   else{
    if(!await window.sendWindows(file,filename,true))throw Error()
    state.textContent=targets[id]+' 대화창을 찾고 있습니다…'
    ok=await window.openService21(routes[id])
   }
   if(!ok)throw Error()
   state.textContent=ok==='folder'?'탐색기에서 선택된 파일을 공유하세요.':id===4?'Gmail에 PNG 첨부를 요청했습니다. 전송 전에 파일을 확인하세요.':!mobile&&id>0&&id<4?targets[id]+'에 자동 붙여넣기를 요청했습니다. 입력창을 확인하세요.':id>=5?'문서 열기를 요청했습니다. 수정 후에는 다른 이름으로 저장하세요.':'공유를 요청했습니다. 전송은 대상 앱에서 확인하세요.'
  }catch{
   state.textContent='직접 열 수 없습니다. 아래에서 다시 선택하거나 저장하세요.'
  }finally{
   busy=false
   if(file&&id>=5){
    state.replaceChildren(document.createTextNode(state.firstChild?.textContent||''))
    const btn=(label,action)=>{
     const b=document.createElement('button')
     b.textContent=label
     b.onclick=async()=>{
      if(busy)return
      busy=b.disabled=true
      try{state.firstChild.textContent=await action()?'요청했습니다. 대상 창을 확인하세요.':'취소했거나 열 수 없습니다. 문서 저장을 이용하세요.'}
      catch{state.firstChild.textContent='실행하지 못했습니다. 문서 저장을 이용하세요.'}
      finally{busy=b.disabled=false}
     }
     state.append(b)
    }
    if(mobile)btn('다른 문서 앱으로 열기',()=>window.saveNative(file,filename,true,7))
    else btn((id===6?'한글':'PowerPoint')+' 실행 파일 지정',()=>window.sendWindows(file,filename,false,routes[id]+'pick'))
    btn('문서 저장',()=>window.saveNative(file,filename,false))
   }
  }
 }
 let saved=[]
 const ro=new ResizeObserver(()=>{fit();render()})
 function exit(){
  if(!panel.hidden){if(!busy)panel.hidden=true;return}
  if(halt){halt();return}
  if(busy)return
  if(!pop.hidden){cancelText();return}
  if((saved.length!==items.length||items.some((a,i)=>a!==saved[i]))&&Date.now()>confirmUntil){
   hint('저장하지 않은 표시가 있습니다. 한 번 더 닫으면 종료합니다.');confirmUntil=Date.now()+4000;return
  }
  window.removeEventListener("keydown",keys,true);ro.disconnect();img.close();cv.width=cv.height=1
  dlg.onclick=dlg.oncancel=null;dlg.close();dlg.replaceChildren();dlg.className=''
 }
 dlg.oncancel=e=>{e.preventDefault();exit()}
 dlg.onclick=e=>{
  const b=e.target.closest('button')
  if(b&&halt&&['halt61','exit15'].includes(b.id)){halt();return}
  if(!b||busy||drag||touches.size)return
  if(b.dataset.route){sendClip(+b.dataset.route);return}
  if(!panel.hidden&&b.id!=='dismiss21')return
  if(b.dataset.pen){setTool(b.dataset.pen);return}
  if(b.dataset.col){color=b.dataset.col;for(const el of dlg.querySelectorAll('[data-col]'))el.setAttribute('aria-pressed',String(el.dataset.col===color));return}
  switch(b.id){
   case 'exit15':exit();return
   case 'zoom39':zoom=1;dx=dy=0;transform();render();return
   case 'trim39':autoCrop(false);return
   case 'block39':autoCrop(true);return
   case 'hd39':pdfCapture(false);return
   case 'long39':pdfCapture(true);return
   case 'reset15':crop=[0,0,W,H];refresh();return
   case 'edit39':select=false;refresh();setTool(tool);return
   case 'back15':select=true;refresh();return
   case 'undo15':if(items.length)redo.push(items.pop());break
   case 'redo15':if(redo.length)items.push(redo.pop());break
   case 'copy15':exportClip(false,true);return
   case 'save15':exportClip(false);return
   case 'send15':panel.hidden=false;state.textContent='';$('#dismiss21').focus();return
   case 'dismiss21':panel.hidden=true;$('#send15').focus();return
   case 'no15':cancelText();return
   case 'ok15':{
    if(!input.value.trim()){input.focus();return}
    const lines=input.value.split('\n'),p=draft.pts[0]
    let len=1
    ctx.save();ctx.font='bold '+draft.size+'px Pretendard,sans-serif'
    for(const line of lines)len=Math.max(len,ctx.measureText(line).width)
    ctx.restore()
    const factor=Math.min(1,crop[2]*.97/len,crop[3]*.97/(draft.size*lines.length*1.22))
    draft.size*=factor
    p.x=Math.min(p.x,crop[0]+crop[2]-len*factor)
    p.y=Math.min(p.y,crop[1]+crop[3]-draft.size*lines.length*1.22)
    draft.text=input.value;pop.hidden=true;commit();return
   }
  }
  render()
 }
 function keys(e){
  if(!pop.hidden||busy||!e.ctrlKey)return
  const id=({KeyC:'copy15',KeyS:'save15',KeyZ:'undo15',KeyY:'redo15'})[e.code]
  if(!id)return
  e.preventDefault();e.stopImmediatePropagation()
  $('#'+id).click()
 }
 window.addEventListener('keydown',keys,true)
 dlg.showModal();ro.observe(board);refresh()
}
import {zipSync,unzipSync} from './browser-FBFJYYGT.js'
async function office(png,w,h,ppt){
 const parts=unzipSync(Uint8Array.from(atob(ppt?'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':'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'),c=>c.charCodeAt(0)))
 const key=ppt?'ppt/slides/slide1.xml':'Contents/section0.xml'
 const scale=ppt?Math.min(11400000/w,6200000/h):Math.min(42000/w,59000/h)
 const x=Math.max(1,Math.round(w*scale)),y=Math.max(1,Math.round(h*scale))
 let xml=new TextDecoder().decode(parts[key]).replace(/40123|30123|20061|15061/g,v=>({40123:x,30123:y,20061:x>>1,15061:y>>1})[v])
 if(ppt)xml=xml.replace('<a:off x="0" y="0"/>','<a:off x="'+((12192000-x)>>1)+'" y="'+((6858000-y)>>1)+'"/>')
 parts[key]=new TextEncoder().encode(xml)
 const data=new Uint8Array(await png.arrayBuffer())
 parts[ppt?'ppt/media/image1.png':'BinData/BIN0001.png']=[data,{level:0}]
 if(!ppt){parts.mimetype=[parts.mimetype,{level:0}];parts['Preview/PrvImage.png']=[data,{level:0}];parts['Preview/PrvText.txt']=new Uint8Array()}
 return new Blob([zipSync(parts)],{type:ppt?'application/vnd.openxmlformats-officedocument.presentationml.presentation':'application/hwp+zip'})
}
