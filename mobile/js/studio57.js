import {zipSync} from './browser-FBFJYYGT.js'
export function studio(initial){
 if(document.querySelector('dialog[open]'))return
 const d=document.createElement('dialog')
 d.className='studio57';d.setAttribute('aria-label','사진 일괄 편집')
 const sliders=[['light','밝기',100,20,180],['contrast','대비',100,20,180],['color','채도',100,0,200],['opacity','투명도',70,10,100]]
 const range=([id,label,value,min,max])=>'<label><span>'+label+' <small id="'+id+'Out"></small></span><input type="range" name="'+id+'" min="'+min+'" max="'+max+'" value="'+value+'"></label>'
 d.innerHTML=`<header><strong>사진 일괄 편집</strong><input id="pick57" type="file" accept="image/jpeg,image/png,image/webp,image/bmp" multiple hidden><button id="add57">＋ 사진 추가</button><button id="reset57">초기화</button><button id="exit57" aria-label="닫기">✕</button></header>
 <main><section><div class="proof57"><canvas hidden></canvas><span>사진을 선택해 주세요.</span></div>
 <nav><button id="prev57" aria-label="이전 사진">‹</button><select id="list57" aria-label="미리 볼 사진"></select><button id="next57" aria-label="다음 사진">›</button><button id="del57" title="원본은 유지합니다">목록 제외</button></nav>
 <small id="size57"></small></section>
 <aside><form id="config57" style="display:contents">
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
 <label>파일명 앞말<input name="prefix" value="편집_" maxlength="40"></label></form>
 <small>원본은 유지합니다. 전체 저장 시 ZIP 파일로 묶습니다. 사진의 위치 정보와 촬영 정보는 제외됩니다.</small></aside></main>
 <footer><output aria-live="polite"></output><button id="one57">현재 사진 저장</button><button class="primary" id="all57">전체 저장</button></footer>`
 document.body.append(d)
 const $=s=>d.querySelector(s),form=$('form'),fields=form.elements,list=$('select#list57'),info=$('output'),canvas=$('canvas')
 let files=[],index=0,rotation=0,flip=false,compare=false,source,serial=0,busy=false,cancel=false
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
  if(preview)$('#size57').textContent=(index+1)+' / '+files.length+'　'+iw+' × '+ih+' → '+W+' × '+H+' px'+(raw?' · 원본 비교':'')
 }
 let frame
 function refresh(){
  controls();cancelAnimationFrame(frame)
  frame=requestAnimationFrame(()=>{
   if(!source||busy)return
   try{draw(source,canvas,true);notify('')}catch(e){notify(e.message)}
  })
 }
 async function show(at){
  const token=++serial
  source?.close();source=null;index=Math.max(0,Math.min(files.length-1,at));list.selectedIndex=index
  canvas.hidden=true;$('.proof57 span').hidden=false;$('#size57').textContent=''
  $('.proof57 span').textContent=files.length?'미리보기 준비 중…':'사진을 선택해 주세요.'
  controls();notify('')
  if(!files.length)return
  try{
   const img=await createImageBitmap(files[index])
   if(token!==serial){img.close();return}
   source=img;canvas.hidden=false;$('.proof57 span').hidden=true;refresh()
  }catch{if(token===serial)$('.proof57 span').textContent='이 사진을 열 수 없습니다.'}
 }
 function update(at){
  list.replaceChildren(...files.map((f,k)=>new Option((k+1)+'. '+f.name,String(k))));show(at)
 }
 function add(items){
  const old=files.length
  for(const f of items)if(/\.(jpe?g|jfif|png|webp|bmp)$/i.test(f.name)&&!files.some(x=>x.name===f.name&&x.size===f.size&&x.lastModified===f.lastModified))files.push(f)
  if(old===files.length)notify('새 JPG, PNG, WebP, BMP 사진을 선택하세요.')
  else update(old)
 }
 function reset(){form.reset();rotation=0;compare=flip=false;$('#dim57 span').textContent='길이 (px)';fields.dim.max=10000;refresh()}
 form.oninput=refresh;form.onsubmit=e=>e.preventDefault()
 fields.mode.onchange=()=>{const pct=fields.mode.value==='pct';fields.dim.value=pct?80:1600;fields.dim.max=pct?400:10000;$('#dim57 span').textContent=pct?'비율 (%)':'길이 (px)';refresh()}
 $('#turn57').onclick=()=>{rotation=(rotation+90)%360;refresh()}
 $('#flip57').onclick=()=>{flip=!flip;refresh()}
 $('#compare57').onclick=()=>{compare=!compare;refresh()}
 $('#reset57').onclick=reset;$('#add57').onclick=()=>$('#pick57').click()
 $('#pick57').onchange=e=>{add(e.target.files);e.target.value=''}
 list.onchange=()=>show(list.selectedIndex)
 $('#prev57').onclick=()=>show(index-1);$('#next57').onclick=()=>show(index+1)
 $('#del57').onclick=()=>{files.splice(index,1);update(index)}
 async function save(all){
  if(busy||!files.length||!form.reportValidity())return
  busy=window.batchBusy57=true;cancel=false
  const jobs=all?files:[files[index]],entries=Object.create(null),ext=fields.format.value,type='image/'+(ext==='jpg'?'jpeg':ext)
  let bytes=0,failed=[],result,name
  $('main').inert=true;$('#add57').disabled=$('#reset57').disabled=true;$('#exit57').textContent='중지';controls()
  try{
   for(const [k,file] of jobs.entries()){
    if(cancel)break
    notify((k+1)+' / '+jobs.length+' · '+file.name)
    let img,c=document.createElement('canvas')
    try{
     img=await createImageBitmap(file);draw(img,c,false)
     const blob=await new Promise(resolve=>c.toBlob(resolve,type,+fields.quality.value/100))
     if(!blob||blob.type!==type)throw Error('지원하지 않는 형식')
     const safe=(fields.prefix.value+file.name.replace(/\.[^.]+$/,'')).replace(/[\\/:*?"<>|\x00-\x1f]/g,'_').slice(0,130)
     name=(all?String(k+1).padStart(3,'0')+'_':'')+safe+'.'+ext
     if(all){bytes+=blob.size;if(bytes<=100*1024*1024)entries[name]=new Uint8Array(await blob.arrayBuffer())}
     else result=blob
    }catch(e){failed.push(file.name+' · '+e.message)}
    finally{img?.close();c.width=c.height=1}
    if(bytes>100*1024*1024)throw Error('결과가 100MB를 넘습니다. 사진 수를 줄여 주세요.')
    await new Promise(r=>setTimeout(r,5))
   }
   if(cancel)return notify('작업을 중지했습니다.')
   if(failed.length===jobs.length)throw Error(failed[0])
   if(all){result=new Blob([zipSync(entries,{level:0})],{type:'application/zip'});name='모아뷰_사진_'+(jobs.length-failed.length)+'장.zip'}
   const ok=await window.saveNative(result,name)
   notify((ok?(window.downloadOnly?'다운로드 요청':'저장 완료')+' · '+(jobs.length-failed.length)+'장':'저장 취소')+(failed.length?' · 실패 '+failed.length+'장 '+failed[0]:''))
  }catch(err){notify(err.message||'저장할 수 없습니다.')}
  finally{busy=window.batchBusy57=false;$('main').inert=false;$('#add57').disabled=$('#reset57').disabled=false;$('#exit57').textContent='✕';controls()}
 }
 $('#one57').onclick=()=>save(false);$('#all57').onclick=()=>save(true)
 $('#exit57').onclick=()=>{if(busy)cancel=true;else d.close()}
 d.oncancel=e=>{if(busy){cancel=true;e.preventDefault()}}
 d.onclose=()=>{serial++;source?.close();cancelAnimationFrame(frame);d.remove()}
 d.showModal();if(initial)add([initial]);else show(0)
}
