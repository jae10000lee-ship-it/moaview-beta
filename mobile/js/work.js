import * as lock34 from './lock34.js'
import {c as esc,d as icon,k as size} from './chunk-R2YBCZZH.js'
const labels={merge:'PDF 병합',delete:'쪽 삭제',split:'쪽 분리',compress:'용량 줄이기',photos:'사진 → PDF',images:'PDF → 사진',word:'PDF → 워드',organize:'쪽 관리'}
const icons=['Files','Trash2','FileDown','Minimize','Image','Scan','FileText','Grid2x2']
const ext=f=>f?.name.split('.').pop().toLowerCase()
const tabBar=(mode)=>Object.keys(labels).map((m,i)=>'<button type="button" data-work="'+m+'" class="'+(m===mode?'selected':'')+'">'+icon(icons[i],19)+labels[m]+'</button>').join('')
export function workshop(mode='merge',file){
 const extra=()=>['photos','images','word','organize'].includes(mode)
 const many=()=>mode==='merge'||mode==='photos'
 const accepts=f=>(mode==='photos'?['jpg','jpeg','png','webp']:mode==='compress'?['jpg','jpeg','png','webp','hwp','hwpx','pdf']:['pdf']).includes(ext(f))
 let order=[],urls=[]
 function clean(){urls.forEach(u=>URL.revokeObjectURL(u));urls=[]}
 const box=document.querySelector('#dialog')
 if(box.open)return
 let files=file?[file]:[],result=null,busy=false,gen=0,counts=new WeakMap()
 const $=s=>box.querySelector(s)
 box.className='work'
 box.innerHTML='<div class="dialog-title"><h2>문서 도구</h2><button class="icon" data-do="close" aria-label="닫기">'+icon('X')+'</button></div><div class="modes"></div><section class="setup"></section><section id="workout" aria-live="polite"></section><div class="end"><button class="primary" id="run" data-do="run"></button></div>'
  let revision=0,timer,chain=Promise.resolve(),savedFile=null,typed='',lastSource=null,measurements={},group=null
 const levels={clear:'약하게',normal:'보통',small:'강하게',strong:'초강력',max:'최대'}
 const hints={clear:'화질 우선',normal:'균형',small:'권장',strong:'저용량',max:'최소 크기'}
 const fmt=n=>n>=1048576?(n/1048576).toFixed(2)+' MB':n>=1024?(n/1024).toFixed(1)+' KB':n+' B'
 const modePDF=()=>ext(files[0])==='pdf'?$('#method27').value:''
 function comparison(before,after){
  const done=typeof after==='number',percent=done?Math.max(0,100*(1-after/before)):0
  const label=percent>99.95?'>99.9':percent&&percent<.1?'<0.1':percent.toFixed(1)
  return '<div class="compare19"><div><small>원본 용량</small><b>'+fmt(before)+'</b></div><span>→</span><div><small>압축 후 용량</small><b>'+(done?fmt(after):'계산 중')+'</b></div></div>'+
  (done?'<div class="meter27"><i style="width:'+Math.max(.6,100-percent)+'%"></i></div><div class="gain27"><strong>'+(percent?label+'% 감소':'원본 유지')+'</strong><span>'+fmt(before-after)+' 절약</span></div>':'')
 }
 let active,clock
 const cache=new Map()
 function halt(){
  clearTimeout(timer);clearInterval(clock);active?.abort();active=null
 }
 function preview(){
  const id=++revision
  clearTimeout(timer)
  if(mode!=='compress'||!files.length)return
  const src=files[0],level=$('#level').value,method=modePDF()
  if(lastSource!==src){typed='';lastSource=src;measurements={};cache.clear()}
  if(group!==method){group=method;measurements={}}
  const high=['strong','max'].includes(level)
  const lossy=method==='raster'||method==='mono'||method==='auto'&&high&&src.size>131072
  $('#notice27').hidden=false
  $('#notice27').textContent=lossy?(method==='mono'?'색과 옅은 선이 사라질 수 있습니다. ':'')+(method==='auto'?'더 작은 결과를 선택합니다. ':'')+'이미지 PDF로 바뀌면 검색·복사·링크·입력 양식이 사라집니다.':method?'본문을 유지하고 그림을 압축합니다. 전자서명은 무효화될 수 있습니다.':['hwp','hwpx'].includes(ext(src))?'삽입 그림을 줄입니다. 원본 문서는 유지됩니다.':'크기와 화질을 낮춥니다. PNG는 JPG나 투명 WebP로 바뀔 수 있습니다.'
  $('#notice27').classList.toggle('warn27',!!lossy)
  for(const el of box.querySelectorAll('[data-level] small')){
   const measured=measurements[el.parentElement.dataset.level]
   if(measured)el.textContent=measured
  }
  const button=$('[data-level="'+level+'"] small')
  const key=method+'-'+level
  if(cache.has(key)){
   result=cache.get(key);measurements[level]=button.textContent=fmt(result.data.length)
   display(src.size);check();return
  }
  const controller=active=new AbortController(),started=performance.now()
  $('#workout').innerHTML=comparison(src.size)+'<div class="job29"><div><div class="progress27" role="status"></div><progress id="meter29"></progress><small id="time29">0초 경과</small></div><button data-do="stop29">계산 취소</button></div>'
  const update=(msg,done,count)=>{
   if(revision!==id||controller.signal.aborted)throw Error('cancel')
   $('.progress27').textContent=msg
   if(count){$('#meter29').max=count;$('#meter29').value=done}
  }
  clock=setInterval(()=>{
   if(revision!==id||!$('#time29'))return
   const secs=Math.floor((performance.now()-started)/1000)
   $('#time29').textContent=secs+'초 경과'+(secs>=8&&method==='auto'?' · 느리면 본문 유지를 선택하세요':'')
  },500)
  button.textContent='계산 중'
  update('파일 분석 중…')
  timer=setTimeout(()=>{
   chain=chain.then(async()=>{
    if(revision!==id)return
    try{
     if(src.size>180*1024*1024)throw Error('180MB 이하 파일을 선택하세요.')
     const api=await import('./process.js')
     if(revision!==id)return
     const data=await api.shrink(src,level,method,update,controller.signal)
     if(revision!==id)return
     if(data.data.length<=2097152)cache.set(key,data)
     result=data
     measurements[level]=button.textContent=fmt(data.data.length)
     display(src.size)
    }catch(err){
     if(revision!==id)return
     result=null
     const same=/보호된 PDF|작아지지|줄일 수 있는 삽입/.test(err.message)
     measurements[level]=button.textContent=same?'원본 크기':'확인 필요'
     $('#workout').innerHTML=(same?comparison(src.size,src.size):'')+'<div class="progress27">'+esc(/[가-힣]/.test(err.message)?err.message:'PDF를 처리할 수 없습니다. 원본이 정상적으로 열리는지 확인하세요.')+'</div>'
    }
    clearInterval(clock);active=null;check()
   })
  },100)
 }
 function close(){if(busy)return;revision++;halt();gen++;clean();box.close();box.replaceChildren();box.onclick=box.oncancel=box.onchange=box.oninput=null;box.className=''}
 box.oncancel=e=>{e.preventDefault();close()}
 const note=s=>{$('#workout').textContent=s}
 const setBusy=b=>{busy=b;box.querySelectorAll('button,select,input').forEach(el=>el.disabled=b);if(!b)check()}
 function check(){
  const b=$('#run');b.disabled=busy||(mode==='compress'&&!result)||(mode==="organize"&&!order.length)||files.length<(mode==='merge'?2:1)
  b.textContent=result?(mode==='compress'?fmt(result.data.length)+' 사본 저장':'사본 저장'):mode==='compress'?'미리보기 후 저장':({merge:'PDF 병합하기',delete:'선택한 쪽 삭제',split:'분리하기',compress:'용량 줄이기',photos:'PDF 만들기',images:'이미지로 변환',word:'워드 본문 추출',organize:'변경 적용'})[mode]
 }
 function reset(){
  revision++;halt();result=null;note('');check()
  if(mode==='compress'){
   for(const el of box.querySelectorAll('[data-level]')){
    el.setAttribute('aria-pressed',String(el.dataset.level===$('#level').value))
    el.querySelector('small').textContent=hints[el.dataset.level]
   }
   preview()
  }
 }
 function selected(){
  const genNow=++gen;clean();order=[]
  if(mode==='compress'){$('#level').value='small';$('#method27').value='auto'}
  reset()
  if($('#arrangeGrid'))$('#arrangeGrid').replaceChildren()
  $('#inputs').innerHTML=files.map((f,i)=>`<div class="workitem" data-i="${i}"><span>${i+1}</span><div><strong>${esc(f.name)}</strong><small>${size(f.size)}<span id="cnt${i}"></span></small></div>${many()?[(i?'<button class="vertical" data-do="up" aria-label="위로">'+icon('ChevronLeft')+'</button>':''),(i<files.length-1?'<button class="vertical" data-do="down" aria-label="아래로">'+icon('ChevronRight')+'</button>':'')].join(''):''}<button aria-label="목록에서 삭제" data-do="remove">${icon('X',17)}</button></div>`).join('')
  $('#add').textContent=files.length?mode==='merge'?'+ PDF 추가':'다른 파일 선택':mode==='merge'?'PDF 여러 개 선택':'파일 선택'
  if(mode==='photos'){
    $('#add').textContent=files.length?'+ 사진 추가':'사진 여러 장 선택'
    files.forEach((file,i)=>{
      const pic=new Image();pic.alt='';pic.src=URL.createObjectURL(file);urls.push(pic.src)
      $('#inputs').children[i].children[0].after(pic)
    })
  }
  if($('#levels19'))$('.setup>p').hidden=files.length>0
  if($('#flat')){
   $('#flat').hidden=ext(files[0])!=='pdf'
   $('.power27').hidden=$('#notice27').hidden=!files.length
  }
  if(files.length&&mode!=='compress'&&mode!=='photos'){
   ;(async()=>{const api=await import('./process.js')
    for(const [i,file] of files.entries()){
     if(genNow!==gen)return
     let count=counts.get(file)
     if(!count)try{count=(await api.loadPDF(file)).getPageCount();counts.set(file,count)}catch(err){count=err.protected55?'보호 PDF · 쪽수 확인 불가'+(mode==='merge'?' · 병합 불가':''):'쪽수 확인 불가';if(genNow===gen)$('#cnt'+i)?.classList.add('locked55')}
     if(genNow!==gen)return
     if(mode==='organize'){
      if(typeof count!=='number'){note('PDF를 열 수 없습니다.');return}
      order=Array.from({length:count},(_,i)=>({i,angle:0,off:false}))
      const root=$('#arrangeGrid')
      root.innerHTML=order.map(o=>'<div class="tile" data-p="'+o.i+'"><div data-thumb="'+(o.i+1)+'"></div><strong>원본 '+(o.i+1)+'쪽</strong><div>'+[['prev','ChevronLeft','앞으로'],['rotate','RotateCw','회전'],['omit','Trash2','제외'],['after','ChevronRight','뒤로']].map(([key,ic,title])=>'<button data-do="'+key+'" aria-label="'+title+'">'+icon(ic,16)+'</button>').join('')+'</div></div>').join('')
      check()
      if(count<=100)api.thumbs(file,root,()=>genNow===gen).catch(()=>{})
      else note('100쪽 초과 문서는 쪽 번호로 관리합니다.')
     }
     $('#cnt'+i).textContent=' · '+(typeof count==='number'?count+'쪽':count)
    }
   })()
  }
 }
 function draw(){
 $('.modes').innerHTML=tabBar(mode)
 const filter46=window.AndroidSave?(mode==='photos'?'image/jpeg,image/png,image/webp':mode==='compress'?'application/pdf,image/jpeg,image/png,image/webp,application/x-hwp,application/haansofthwp,application/hwp+zip,application/vnd.hancom.hwpx,application/zip,application/octet-stream':'application/pdf'):null
 const comp=mode==='compress',split=mode==='split';box.classList.toggle('compact27',comp);$('.dialog-title h2').textContent=comp?'용량 줄이기':'문서 도구'
 $('.setup').innerHTML=`<p>${({merge:'위에서 아래 순서로 합칩니다. 화살표로 순서를 바꿀 수 있습니다.',delete:'입력한 쪽을 제외하고 나머지를 새 PDF로 저장합니다.',split:'원하는 쪽만 모으거나 한 쪽씩 따로 저장할 수 있습니다.',photos:'사진 한 장을 한 쪽으로 만듭니다. 화살표로 순서를 바꾸세요.',images:'한 쪽은 이미지로, 여러 쪽은 ZIP으로 저장합니다.',word:'편집 가능한 글자만 DOCX로 추출합니다. 그림과 표 배치, 스캔본 문자 인식은 지원하지 않습니다.',organize:'화살표로 순서를 바꾸고 회전하거나 제외하세요. 휴지통을 다시 누르면 복원됩니다.',compress:'PDF · JPG · PNG · WebP · 한글(HWP/HWPX) 지원. 한글은 삽입 그림을 자동으로 찾습니다.'})[mode]}</p>
 <input hidden type="file" ${many()?'multiple':''} id="toolFile"  accept="${filter46??(mode==='photos'?'.jpg,.jpeg,.png,.webp':comp?'.jpg,.jpeg,.png,.webp,.hwp,.hwpx,.pdf':'.pdf,application/pdf')}">
 <div id="inputs"></div><button class="picktool" id="add" data-do="add"></button>
 ${mode==='organize'?'<div id="arrangeGrid"></div>':''}
 ${mode==='photos'?'<label>용지 크기<select id="option"><option value="auto">A4 · 가로와 세로 자동</option><option value="portrait">A4 · 세로 고정</option><option value="fit">사진 비율 · 여백 없음</option></select></label>':''}
 ${mode==='images'?'<label>이미지 형식<select id="option"><option value="jpg">JPG · 용량 우선</option><option value="png">PNG · 선명하게</option></select></label>':''}
 ${['images','word'].includes(mode)?'<label>변환할 쪽<input id="spec" placeholder="비우면 전체 · 예) 1, 3-5"></label>':''}
 ${split?'<label>분리 방법<select id="splitmethod"><option value="range">선택한 쪽을 한 파일로 추출</option><option value="each">한 쪽씩 분리해 ZIP으로 저장</option></select></label>':''}
 ${split||mode==='delete'?'<label id="rangeField">'+(split?'추출할 쪽':'삭제할 쪽')+'<input autocomplete="off" id="spec" placeholder="예) 1, 3-5, 8"></label>':''}
 ${comp?'<div class="power27"><b>압축 수준</b><input id="level" type="hidden" value="small"><div id="levels19">'+Object.entries(levels).map(([key,name],i)=>'<button data-level="'+key+'"><span>'+(i+1)+'</span><b>'+name+'</b><small></small></button>').join('')+'</div></div><label id="flat" hidden>PDF 처리 방식<select id="method27"><option value="auto">자동 · 문서에 맞게 압축</option><option value="text">본문 유지 · 검색과 복사 우선</option><option value="raster">컬러 스캔 · 전체를 이미지로 변환</option><option value="mono">흑백 스캔 · 글자 위주 문서용</option></select></label><div id="notice27"></div>':''}
 <small>${comp?'작아진 경우에만 저장합니다. 투명하지 않은 PNG는 JPG로 저장될 수 있습니다.':'전자서명, 책갈피, 입력 양식은 유지되지 않을 수 있습니다.'} 원본은 그대로 남습니다.</small>`
 selected()
 }
 async function run(){
 if(result){
  const name=$('#outname').value.trim().replace(/[\\/:*?"<>|]/g,'_')||'결과'
  const ext=result.ext
  const type=({docx:'application/vnd.openxmlformats-officedocument.wordprocessingml.document',jpg:'image/jpeg',png:'image/png',pdf:'application/pdf',zip:'application/zip',webp:'image/webp',hwpx:'application/hwp+zip',hwp:'application/x-hwp'})[ext]
  const options=lock34.values(box)
  if(!options)return
  let secured
  try{secured=await lock34.protect(new Blob([result.data],{type}),ext,options)}
  catch(err){$('#feedback').textContent=err.user||'암호화 실패 · 저장하지 않았습니다.';return}
  const copy=secured.blob
  const saved=await window.saveNative(copy,name+'.'+secured.ext)
  if(saved)savedFile=new File([copy],window.savedCopyName||name+'.'+secured.ext,{type:copy.type})
  $('#feedback').textContent=saved?'저장 완료':'저장을 취소했거나 저장할 수 없습니다.'
  return
 }
 note('파일 확인 중…')
 const total=files.reduce((n,f)=>n+f.size,0)
 if(total>180*1024*1024)throw Error('입력 파일의 합계가 180MB를 넘습니다. 나눠서 작업해 주세요.')
 const api=await import('./process.js')
 result=extra()?await api.convert(mode,files,$('#option')?.value,$('#spec')?.value,order,note):mode==='compress'?await api.shrink(files[0],$('#level').value,modePDF(),note):await api.pages(files,mode,$('#spec')?.value,$('#splitmethod')?.value,note)
 display(total)
 }
 function display(total){ if(mode==='compress')$('#notice27').hidden=true;
 const stem=files[0].name.replace(/\.[^.]+$/,'').slice(0,90)+'_'+({merge:'병합',delete:'삭제본',split:'분리',compress:'압축',organize:'정리',word:'본문',images:'이미지',photos:'사진모음'})[mode]
 $('#workout').innerHTML=`${mode==='compress'?comparison(total,result.data.length):''}<div class="workdone"><strong>${esc(result.summary)}</strong>${mode==='compress'?(result.flat?'<div class="warn27">이미지로 저장됩니다. 검색·복사·링크·양식 사용 불가</div>':''):'<p>'+size(result.data.length)+'</p>'}<div class="filename"><input aria-label="저장할 이름" id="outname" value="${esc(mode==="compress"&&typed?typed:stem)}"><b>.${result.ext}</b></div>${result.protected||result.ext==='zip'?'':lock34.fields(result.ext)}<div id="feedback"></div></div>`
 lock34.bind(box,result.ext)
 if(mode!=='compress')box.scrollTop=box.scrollHeight
 }
 box.onclick=async e=>{
 if(busy)return
 const btn=e.target.closest('button')
 if(!btn)return
 const m=btn.dataset.work,a=btn.dataset.do
 if(m&&mode!==m){mode=m;files=files.filter(accepts).slice(0,many()?files.length:1);draw();return}
 if(a==='stop29'){
  revision++;halt();result=null
  $('[data-level][aria-pressed=true] small').textContent='취소됨'
  note('계산을 취소했습니다. 압축 단계를 다시 선택하세요.');check();return
 }
 if(btn.dataset.level){
  if(active&&$('#level').value===btn.dataset.level)return
  $('#level').value=btn.dataset.level
  reset();return
 }
 if(a==='close')close()
 if(a==='add'){$('#toolFile').value='';window.AndroidSave?.picker46?.(2);$('#toolFile').click()}
 if(['remove','up','down'].includes(a)){
 const i=+btn.closest('.workitem').dataset.i
 if(a==='remove')files.splice(i,1)
 else{const j=i+(a==='up'?-1:1);[files[i],files[j]]=[files[j],files[i]]}
 selected()
 }
 if(['prev','after','rotate','omit'].includes(a)){
  const el=btn.closest('.tile'),idx=order.findIndex(o=>o.i===+el.dataset.p),item=order[idx]
  if(a==='rotate'){
   item.angle=(item.angle+90)%360;el.firstChild.style.transform='rotate('+item.angle+'deg)'
   el.querySelector('strong').textContent='원본 '+(item.i+1)+'쪽 · '+item.angle+'°'
  }else if(a==='omit'){
   item.off=!item.off;el.classList.toggle('off',item.off);btn.setAttribute('aria-label',item.off?'복원':'제외')
   btn.innerHTML=icon(item.off?'Undo2':'Trash2',16)
  }else{
   const j=idx+(a==='prev'?-1:1)
   if(!order[j])return
   ;[order[idx],order[j]]=[order[j],order[idx]]
   if(j<idx)el.previousElementSibling.before(el);else el.nextElementSibling.after(el)
   el.scrollIntoView({block:'nearest'})
  }
  reset()
 }
 if(a==='run'){setBusy(true);try{await run()}catch(err){result=null;note(/[가-힣]/.test(err.message)?err.message:'이 파일을 처리할 수 없습니다. 암호, 형식과 파일 상태를 확인하세요.')}finally{setBusy(false)}if(savedFile){close();await window.offerCopy(savedFile)}}
 }
 box.oninput=e=>{if(e.target.id==='outname')typed=e.target.value;if(e.target.id==='spec')reset()}
 box.onchange=e=>{
 if(e.target.closest('.lock34'))return
 const id=e.target.id
 if(id==='toolFile'){
 const added=Array.from(e.target.files)
 if(!added.length)return
 if(!many()&&added.length>1){files=[];selected();note('한 번에 파일 한 개를 선택해 주세요.');return}
 if(added.some(f=>!accepts(f))){files=[];selected();note('지원하는 파일 형식을 확인하세요.');return}
 files=many()?[...files,...added]:added;selected()
 }else if(id!=='outname'){reset();if(id==='splitmethod')$('#rangeField').hidden=e.target.value==='each'}
 }
 draw();box.showModal()
}
