const crcs=Uint32Array.from({length:256},(_,n)=>{for(let k=0;k<8;k++)n=n&1?n>>>1^0xedb88320:n>>>1;return n})
// Stored ZIP made of Blob parts, so a large batch is never copied into one buffer.
function zip60(){
 const parts=[],index=[],now=new Date()
 const time=now.getHours()<<11|now.getMinutes()<<5|now.getSeconds()>>1,date=now.getFullYear()-1980<<9|now.getMonth()+1<<5|now.getDate()
 let at=0
 const head=(central,name,crc,size,from)=>{
  const h=new DataView(new ArrayBuffer(central?46:30));let p=0
  const u2=v=>{h.setUint16(p,v,true);p+=2},u4=v=>{h.setUint32(p,v,true);p+=4}
  u4(central?0x02014b50:0x04034b50);if(central)u2(20);u2(20);u2(0x800);u2(0);u2(time);u2(date);u4(crc);u4(size);u4(size);u2(name.length);u2(0)
  if(central){u2(0);u2(0);u2(0);u4(0);u4(from)}
  return h
 }
 return {
  async add(title,blob){
   const name=new TextEncoder().encode(title),bytes=new Uint8Array(await blob.arrayBuffer());let crc=-1
   for(let n=0;n<bytes.length;n++)crc=crcs[(crc^bytes[n])&255]^crc>>>8
   crc=~crc>>>0
   parts.push(head(false,name,crc,blob.size),name,blob);index.push(head(true,name,crc,blob.size,at),name);at+=30+name.length+blob.size
  },
  end(){
   const size=index.reduce((n,p)=>n+p.byteLength,0),count=index.length/2,h=new DataView(new ArrayBuffer(22))
   h.setUint32(0,0x06054b50,true);h.setUint16(8,count,true);h.setUint16(10,count,true);h.setUint32(12,size,true);h.setUint32(16,at,true)
   return new Blob([...parts,...index,h],{type:'application/zip'})
  }
 }
}
const human=n=>n<1048576?Math.max(1,Math.round(n/1024))+' KB':(n/1048576).toFixed(2)+' MB'
export function studio(initial){
 if(document.querySelector('dialog[open]'))return
 const d=document.createElement('dialog'),mobile=!!window.AndroidSave
 // Phones pass results through a bridge and have less memory.
 const most=mobile?100:200,room=mobile?100:500
 const empty=mobile?'사진을 추가해 주세요.':'사진을 여기에 끌어다 놓거나\n[사진 추가]를 눌러 주세요.'
 d.className='studio57';d.setAttribute('aria-label','사진 일괄 편집')
 const sliders=[['light','밝기',100,20,180],['contrast','대비',100,20,180],['color','채도',100,0,200],['opacity','투명도',70,10,100]]
 const range=([id,label,value,min,max])=>'<label><span>'+label+' <small id="'+id+'Out"></small></span><input type="range" name="'+id+'" min="'+min+'" max="'+max+'" value="'+value+'"></label>'
 d.innerHTML=`<header><strong>사진 일괄 편집</strong><input id="pick57" type="file" accept="image/jpeg,image/png,image/webp,image/bmp,image/gif,image/avif" multiple hidden><button id="add57">＋ 사진 추가</button><button id="reset57">초기화</button><button id="exit57" aria-label="닫기">✕</button></header>
 <main><section><div class="proof57"><canvas hidden></canvas><span></span></div>
 <div class="strip60" role="group" aria-label="추가한 사진 목록" hidden></div>
 <nav><button id="prev57" aria-label="이전 사진">‹</button><select id="list57" aria-label="미리 볼 사진"></select><button id="next57" aria-label="다음 사진">›</button><button id="del57" title="원본은 유지합니다">목록 제외</button></nav>
 <small id="size57"></small><small id="count60"></small></section>
 <aside><form id="config57" style="display:contents">
 <label>자주 쓰는 크기<select name="preset"><option value="">직접 설정</option><option value="550">네이버 블로그(소) · 긴 쪽 550px</option><option value="740">네이버 블로그(대) · 긴 쪽 740px</option><option value="546">다음 블로그 · 긴 쪽 546px</option></select></label>
 <label>크기 조절<select name="mode"><option value="keep">원본 크기</option><option value="long">긴 쪽 줄이기</option><option value="width">가로 맞춤</option><option value="height">세로 맞춤</option><option value="pct">비율 (%)</option></select></label>
 <label id="dim57" hidden><span>길이 (px)</span><input type="number" name="dim" min="1" max="10000" value="1600" required></label>
 <div class="options57"><button type="button" id="turn57">회전 0°</button><button type="button" id="flip57" aria-pressed="false">좌우 반전</button><button type="button" id="compare57" aria-pressed="false">원본 비교</button></div>
 <label>필터<select name="filter"><option value="none">기본</option><option value="grayscale(1)">흑백</option><option value="sepia(.8)">세피아</option><option value="saturate(1.3) contrast(1.08)">선명한 색감</option><option value="contrast(1.45) grayscale(1)">문서 강조</option></select></label>
 ${sliders.slice(0,3).map(range).join('')}
 <details><summary>여백 · 워터마크</summary>
 <label>여백 (px)<input type="number" name="pad" min="0" max="500" value="0" required></label>
 <label>여백 색<input type="color" name="bg" value="#ffffff"></label>
 <label>문구<input name="mark" maxlength="80" placeholder="예 · 촬영자 이름"></label>
 <label>위치<select name="position"><option value="right">오른쪽 아래</option><option value="center">가운데</option><option value="left">왼쪽 아래</option></select></label>
 ${range(sliders[3])}</details>
 <label>저장 형식<select name="format"><option value="jpg">JPG</option><option value="png">PNG</option><option value="webp">WebP</option></select></label>
 ${range(['quality','품질',90,20,100])}
 <div id="weight60" class="weight60"></div>
 <label>파일명 앞말<input name="prefix" value="편집_" maxlength="40"></label></form>
 <small>원본은 유지합니다. 전체 저장 시 ZIP 파일로 묶습니다. 사진의 위치 정보와 촬영 정보는 제외됩니다.</small></aside></main>
 <footer><output aria-live="polite"></output><button id="one57">현재 사진 저장</button><button class="primary" id="all57">전체 저장</button></footer>`
 document.body.append(d)
 const $=s=>d.querySelector(s),form=$('form'),fields=form.elements,list=$('select#list57'),info=$('footer output'),canvas=$('canvas'),strip=$('.strip60'),left=$('section')
 const work=document.createElement('canvas'),tiles=new Map(),queue=[]
 work.hidden=true;d.append(work)
 let files=[],index=0,rotation=0,flip=false,compare=false,source,serial=0,busy=false,cancel=false
 let dims='',result60=null,drawn='',weighing=false,again=false,later,painting=false,hold=0
 const notify=t=>info.textContent=t
 function controls(){
  $('#all57').disabled=$('#one57').disabled=!files.length||busy
  $('#del57').disabled=busy||!files.length
  $('#prev57').disabled=busy||index<=0;$('#next57').disabled=busy||index>=files.length-1
  $('#turn57').textContent='회전 '+rotation+'°'
  $('#flip57').setAttribute('aria-pressed',flip);$('#compare57').setAttribute('aria-pressed',compare)
  $('#dim57').hidden=fields.mode.value==='keep'
  fields.quality.closest('label').hidden=fields.format.value==='png'
  for(const [id] of [...sliders,['quality']])$('#'+id+'Out').textContent=fields[id].value+'%'
 }
 function draw(img,c,preview){
  const cfg=Object.fromEntries(new FormData(form)),raw=preview&&compare,angle=raw?0:rotation
  const iw=img.width,ih=img.height,w=angle%180?ih:iw,h=angle%180?iw:ih
  const dim=+cfg.dim,pad=raw?0:+cfg.pad
  const ratio=raw?1:({keep:1,long:Math.min(1,dim/Math.max(w,h)),width:dim/w,height:dim/h,pct:dim/100})[cfg.mode]
  const W=Math.max(1,Math.round(w*ratio))+pad*2,H=Math.max(1,Math.round(h*ratio))+pad*2
  if(!W||!H||W>16384||H>16384||W*H>40000000)throw Error('출력 크기를 4천만 화소 이내로 줄여 주세요.')
  const scale=preview?Math.min(1,1300/Math.max(W,H)):1
  c.width=Math.max(1,Math.round(W*scale));c.height=Math.max(1,Math.round(H*scale))
  const ctx=c.getContext('2d');ctx.scale(c.width/W,c.height/H)
  if(pad||(!raw&&cfg.format==='jpg')){ctx.fillStyle=cfg.bg;ctx.fillRect(0,0,W,H)}
  ctx.save();ctx.translate(W/2,H/2);if(flip&&!raw)ctx.scale(-1,1);ctx.rotate(angle*Math.PI/180)
  if(!raw)ctx.filter=(cfg.filter==='none'?'':cfg.filter+' ')+'brightness('+cfg.light+'%) contrast('+cfg.contrast+'%) saturate('+cfg.color+'%)'
  ctx.imageSmoothingQuality='high'
  const dw=angle%180?H-2*pad:W-2*pad,dh=angle%180?W-2*pad:H-2*pad
  ctx.drawImage(img,-dw/2,-dh/2,dw,dh);ctx.restore()
  if(!raw&&cfg.mark.trim()){
   const unit=Math.max(1,Math.min(W,H)*.046),center=cfg.position==='center'
   ctx.font='bold '+unit+'px sans-serif';ctx.textAlign=cfg.position;ctx.textBaseline='middle';ctx.fillStyle='#fff'
   ctx.globalAlpha=+cfg.opacity/100;ctx.shadowColor='#000';ctx.shadowBlur=Math.max(1,unit*scale*.16)
   ctx.fillText(cfg.mark,center?W/2:cfg.position==='left'?unit:W-unit,center?H/2:H-unit,W*.88)
  }
  if(preview){dims=(index+1)+' / '+files.length+'　'+iw+' × '+ih+' → '+W+' × '+H+' px'+(raw?' · 원본 비교':'');label()}
 }
 function label(){
  const box=$('#weight60'),file=files[index]
  if(!source||!file){$('#size57').textContent=box.textContent='';return}
  const mine=result60?.serial===serial?result60:null,to=mine?.size||0,rate=to?Math.round((1-to/file.size)*100):0
  const text=human(file.size)+' → '+(to?human(to):mine?.bad?'계산 불가':'계산 중…')
  $('#size57').textContent=dims+'　·　'+text
  box.innerHTML='<span>파일 크기</span><b></b><em></em>'
  box.querySelector('b').textContent=mine?.bad||text
  box.classList.toggle('bad61',!!mine?.bad)
  box.querySelector('em').textContent=to?rate>0?rate+'% 감소':rate<0?-rate+'% 증가':'변화 없음':''
 }
 // Encodes exactly what saving would write, so the number shown is the real file size.
 async function weigh(){
  if(weighing){again=true;return}
  weighing=true
  try{
   do{
    again=false
    if(!source||busy||form.querySelector(':invalid'))break
    const token=serial,{quality,prefix,preset,...cfg}=Object.fromEntries(new FormData(form)),key=JSON.stringify([token,rotation,flip,cfg])
    if(key!==drawn){drawn='';draw(source,work,false);drawn=key}
    const type='image/'+(cfg.format==='jpg'?'jpeg':cfg.format)
    const blob=await new Promise(ok=>work.toBlob(ok,type,+quality/100))
    if(token!==serial||!source)continue
    // Browsers without a WebP encoder silently answer with PNG, and saving refuses that.
    if(!blob)result60={serial:token,bad:'이 크기는 이 기기에서 만들 수 없습니다. 크기를 줄여 주세요.'}
    else if(blob.type!==type)result60={serial:token,bad:'이 기기는 '+cfg.format.toUpperCase()+' 저장을 지원하지 않습니다. JPG나 PNG를 선택하세요. (PNG로는 '+human(blob.size)+')'}
    else result60={serial:token,size:blob.size}
    label()
   }while(again)
  }catch(e){if(source){result60={serial,bad:e.message};label();notify(e.message)}}
  finally{weighing=false}
 }
 function forget(){clearTimeout(later);drawn='';if(!weighing)work.width=work.height=1}
 let frame
 function refresh(quick){
  clearTimeout(later);later=setTimeout(weigh,quick===true?0:220)
  controls();cancelAnimationFrame(frame)
  frame=requestAnimationFrame(()=>{
   if(!source||busy)return
   try{draw(source,canvas,true);if(Date.now()>hold)notify('')}catch(e){notify(e.message)}
  })
 }
 async function show(at){
  const token=++serial
  source?.close();source=null;result60=null;index=Math.max(0,Math.min(files.length-1,at));list.selectedIndex=index
  for(const [k,f] of files.entries()){const t=tiles.get(f);t.firstChild.setAttribute('aria-current',String(k===index));if(k===index)strip.scrollTo({left:t.offsetLeft-(strip.clientWidth-t.offsetWidth)/2,behavior:'smooth'})}
  canvas.hidden=true;$('.proof57 span').hidden=false;$('#size57').textContent=$('#weight60').textContent=''
  $('.proof57 span').textContent=files.length?'미리보기 준비 중…':empty
  controls();notify('')
  if(!files.length)return forget()
  try{
   const img=await createImageBitmap(files[index])
   if(token!==serial){img.close();return}
   source=img;canvas.hidden=false;$('.proof57 span').hidden=true;refresh()
  }catch{if(token===serial)$('.proof57 span').textContent='이 사진을 열 수 없습니다.'}
 }
 function update(at){
  names();show(at)
 }
 function names(){
  list.replaceChildren(...files.map((f,k)=>new Option((k+1)+'. '+f.name,String(k))));list.selectedIndex=index
  for(const f of files)if(!tiles.has(f)){const t=tile(f);tiles.set(f,t);strip.append(t);seen.observe(t)}
  strip.hidden=!files.length
  $('#count60').textContent=files.length+'장 추가됨 · 최대 '+most+'장'
 }
 const seen=new IntersectionObserver(all=>{
  for(const e of all)if(e.isIntersecting){seen.unobserve(e.target);queue.push(e.target)}
  paint()
 },{root:strip,rootMargin:'0px 300px'})
 // One small decode at a time keeps memory flat with many photos.
 async function paint(){
  if(painting)return
  painting=true
  for(let t;t=queue.shift();){
   if(!t.isConnected)continue
   try{
    const img=await createImageBitmap(t.file60,{resizeWidth:160,resizeQuality:'medium'}),c=t.querySelector('canvas')
    c.width=img.width;c.height=img.height;c.getContext('2d').drawImage(img,0,0);img.close()
   }catch{t.classList.add('bad60')}
  }
  painting=false
 }
 function tile(file){
  const t=document.createElement('div'),pic=document.createElement('button'),out=document.createElement('button')
  t.className='tile60';t.file60=file
  pic.type=out.type='button';pic.className='pic60';out.className='out60'
  pic.title=file.name+' · '+human(file.size);pic.setAttribute('aria-label',file.name+' 보기');pic.append(document.createElement('canvas'))
  out.textContent='✕';out.title='목록에서 제외 (원본은 유지합니다)';out.setAttribute('aria-label',file.name+' 목록에서 제외')
  pic.onclick=()=>show(files.indexOf(file));out.onclick=()=>remove(files.indexOf(file))
  pic.onkeydown=e=>{
   const k=files.indexOf(file),to={ArrowLeft:k-1,ArrowRight:k+1}[e.key]
   if(e.key==='Delete'){e.preventDefault();remove(k)}
   else if(files[to]){e.preventDefault();show(to);tiles.get(files[to]).firstChild.focus({preventScroll:true})}
  }
  t.append(pic,out);return t
 }
 function remove(k){
  if(busy||!files[k])return
  const t=tiles.get(files[k]),held=t.contains(document.activeElement)
  seen.unobserve(t);t.remove();tiles.delete(files[k]);files.splice(k,1)
  if(k===index)update(index)
  else{if(k<index)index--;names();controls();if(source)refresh()}
  if(held)tiles.get(files[Math.min(k,files.length-1)])?.firstChild.focus({preventScroll:true})
 }
 function add(items){
  if(busy)return
  const old=files.length;let other=0,over=0,twice=0
  for(const f of items){
   if(!/\.(jpe?g|jfif|png|webp|bmp|gif|avif)$/i.test(f.name))other++
   else if(files.some(x=>x.name===f.name&&x.size===f.size&&x.lastModified===f.lastModified))twice++
   else if(files.length>=most)over++
   else files.push(f)
  }
  const added=files.length-old
  if(added)update(old)
  const why=[over&&'최대 '+most+'장까지만 넣을 수 있어 '+over+'장 제외',twice&&'이미 있는 사진 '+twice+'장 제외',other&&'사진이 아닌 항목 '+other+'개 제외'].filter(Boolean).join(' · ')
  hold=Date.now()+6000
  if(!added&&!over&&!twice)notify('JPG, PNG, WebP, BMP, GIF, AVIF 사진 파일을 넣어 주세요.')
  else if(why)notify((added?added+'장 추가 · ':'')+why)
 }
 function reset(){form.reset();rotation=0;compare=flip=false;$('#dim57 span').textContent='길이 (px)';fields.dim.max=10000;refresh()}
 form.oninput=e=>{
  if(e.target.name==='mode'||e.target.name==='dim')fields.preset.value=''
  refresh(e.target.name==='quality')
 }
 fields.preset.onchange=()=>{
  const px=fields.preset.value;if(!px)return
  fields.mode.value='long';fields.mode.onchange();fields.dim.value=parseInt(px);refresh()
 }
 form.onsubmit=e=>e.preventDefault()
 fields.mode.onchange=()=>{const pct=fields.mode.value==='pct';fields.dim.value=pct?80:1600;fields.dim.max=pct?400:10000;$('#dim57 span').textContent=pct?'비율 (%)':'길이 (px)';refresh()}
 $('#turn57').onclick=()=>{rotation=(rotation+90)%360;refresh()}
 $('#flip57').onclick=()=>{flip=!flip;refresh()}
 $('#compare57').onclick=()=>{compare=!compare;refresh()}
 $('#reset57').onclick=reset;$('#add57').onclick=()=>$('#pick57').click()
 $('#pick57').onchange=e=>{add(e.target.files);e.target.value=''}
 list.onchange=()=>show(list.selectedIndex)
 $('#prev57').onclick=()=>show(index-1);$('#next57').onclick=()=>show(index+1)
 $('#del57').onclick=()=>remove(index)
 const carries=e=>!!e.dataTransfer?.types.includes('Files')
 d.ondragenter=d.ondragover=e=>{
  if(!carries(e))return
  e.preventDefault();e.dataTransfer.dropEffect=busy?'none':'copy';left.classList.toggle('drop60',!busy)
 }
 d.ondragleave=e=>{if(!d.contains(e.relatedTarget))left.classList.remove('drop60')}
 d.ondrop=e=>{
  if(!carries(e))return
  e.preventDefault();left.classList.remove('drop60');add(e.dataTransfer.files)
 }
 async function save(all){
  if(busy||!files.length)return
  const bad=form.querySelector(':invalid')
  if(bad){
   const more=bad.closest('details');if(more)more.open=true
   form.reportValidity();notify('표시된 값을 확인해 주세요. '+(bad.validationMessage||''));return
  }
  busy=window.batchBusy57=true;cancel=false;forget()
  const jobs=all?files:[files[index]],entries=zip60(),ext=fields.format.value,type='image/'+(ext==='jpg'?'jpeg':ext)
  let bytes=0,failed=[],result,name
  $('main').inert=true;$('#add57').disabled=$('#reset57').disabled=true;$('#exit57').textContent='중지';controls()
  try{
   for(const [k,file] of jobs.entries()){
    if(cancel)break
    notify((k+1)+' / '+jobs.length+' · '+file.name)
    let img,c=document.createElement('canvas')
    // Attached canvases share the preview font and language.
    c.hidden=true;d.append(c)
    try{
     img=await createImageBitmap(file);draw(img,c,false)
     const blob=await new Promise(resolve=>c.toBlob(resolve,type,+fields.quality.value/100))
     if(!blob||blob.type!==type)throw Error('이 기기는 '+ext.toUpperCase()+' 저장을 지원하지 않습니다. JPG나 PNG를 선택하세요.')
     const safe=(fields.prefix.value+file.name.replace(/\.[^.]+$/,'')).replace(/[\\/:*?"<>|\x00-\x1f]/g,'_').slice(0,130)
     name=(all?String(k+1).padStart(3,'0')+'_':'')+safe+'.'+ext
     if(all){bytes+=blob.size;if(bytes<=room*1048576)await entries.add(name,blob)}
     else result=blob
    }catch(e){failed.push(file.name+' · '+e.message)}
    finally{img?.close();c.width=c.height=1;c.remove()}
    if(bytes>room*1048576)throw Error((k+1)+'번째 사진에서 결과가 '+room+'MB를 넘었습니다. 크기나 품질을 낮추거나 사진 수를 줄여 주세요.')
    await new Promise(r=>setTimeout(r,5))
   }
   if(cancel)return notify('작업을 중지했습니다.')
   if(failed.length===jobs.length)throw Error(failed[0])
   if(all){result=entries.end();name='모아뷰_사진_'+(jobs.length-failed.length)+'장.zip'}
   const ok=await window.saveNative(result,name)
   notify((ok?(window.downloadOnly?'다운로드 요청':'저장 완료')+' · '+(jobs.length-failed.length)+'장':'저장 취소')+(failed.length?' · 실패 '+failed.length+'장 '+failed[0]:''))
  }catch(err){notify(err.message||'저장할 수 없습니다.')}
  finally{busy=window.batchBusy57=false;$('main').inert=false;$('#add57').disabled=$('#reset57').disabled=false;$('#exit57').textContent='✕';controls();later=setTimeout(weigh,50)}
 }
 $('#one57').onclick=()=>save(false);$('#all57').onclick=()=>save(true)
 $('#exit57').onclick=()=>{if(busy)cancel=true;else d.close()}
 // Android dispatches cancel directly, without the browser's default close action.
 d.oncancel=e=>{e.preventDefault();if(busy)cancel=true;else d.close()}
 d.onclose=()=>{serial++;source?.close();source=null;clearTimeout(later);seen.disconnect();queue.length=0;cancelAnimationFrame(frame);d.remove()}
 d.showModal();if(initial)add([initial]);else show(0)
}
