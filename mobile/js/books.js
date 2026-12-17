import {inflateSync} from './browser-FBFJYYGT.js'

const utf=new TextDecoder()
function korean(bytes){
 if(bytes[0]===255&&bytes[1]===254)return new TextDecoder('utf-16le').decode(bytes)
 if(bytes[0]===254&&bytes[1]===255)return new TextDecoder('utf-16be').decode(bytes)
 try{return new TextDecoder('utf-8',{fatal:true}).decode(bytes)}
 catch{return new TextDecoder('euc-kr').decode(bytes)}
}
const fail=message=>{throw Error(message)}
async function archive(file){
 const read=async(start,length)=>{
  if(!Number.isSafeInteger(start)||start<0||length<0||start+length>file.size)fail('압축파일 범위 오류')
  return new DataView(await file.slice(start,start+length).arrayBuffer())
 }
 const large=(v,i)=>{
  const n=v.getUint32(i,true)+4294967296*v.getUint32(i+4,true)
  if(!Number.isSafeInteger(n))fail('파일 범위가 너무 큽니다.')
  return n
 }
 const base=Math.max(0,file.size-65557),tail=await read(base,file.size-base)
 let pos=tail.byteLength-22
 while(pos>=0&&(tail.getUint32(pos,true)!==0x06054b50||pos+22+tail.getUint16(pos+20,true)!==tail.byteLength))pos--
 if(pos<0)fail('ZIP 또는 CBZ 파일을 확인하세요.')
 let count=tail.getUint16(pos+10,true),size=tail.getUint32(pos+12,true),directory=tail.getUint32(pos+16,true)
 const locator=base+pos>=20?await read(base+pos-20,20):null
 if(locator?.getUint32(0,true)===0x07064b50){
  if(locator.getUint32(16,true)!==1)fail('여러 파일로 분할된 ZIP은 지원하지 않습니다.')
  const end=await read(large(locator,8),56)
  if(end.getUint32(0,true)!==0x06064b50||large(end,24)!==large(end,32))fail('ZIP64 목차 오류')
  count=large(end,32);size=large(end,40);directory=large(end,48)
 }
 if(size>16000000||count>25000)fail('압축파일의 항목 수가 너무 많습니다.')
 const index=await read(directory,size)
 const entries=new Map()
 let offset=0
 for(let i=0;i<count;i++){
  const get=n=>index.getUint16(offset+n,true),long=n=>index.getUint32(offset+n,true)
  if(long(0)!==0x02014b50)fail('손상된 압축파일입니다.')
  const name=korean(new Uint8Array(index.buffer,offset+46,get(28))).replaceAll('\\','/')
  const method=get(10),flags=get(8)
  let start=long(42),packed=long(20),length=long(24)
  if([start,packed,length].includes(0xffffffff)){
   let i=offset+46+get(28),end=i+get(30)
   while(i+4<=end){
    const type=index.getUint16(i,true),next=i+4+index.getUint16(i+2,true)
    if(next>end)fail('ZIP64 항목 오류')
    if(type===1){
     let k=i+4
     const take=()=>{if(k+8>next)fail('ZIP64 길이 오류');k+=8;return large(index,k-8)}
     if(length===0xffffffff)length=take()
     if(packed===0xffffffff)packed=take()
     if(start===0xffffffff)start=take()
     break
    }
    i=next
   }
  }
  entries.set(name,async()=>{
   if(flags&1)fail('암호로 보호된 압축파일입니다.')
   if(length>48000000||packed>48000000)fail('개별 파일이 너무 큽니다.')
   const head=await read(start,30)
   if(head.getUint32(0,true)!==0x04034b50)fail('파일 헤더 오류')
   const data=new Uint8Array((await read(start+30+head.getUint16(26,true)+head.getUint16(28,true),packed)).buffer)
   if(method===0)return data
   if(method!==8)fail('지원하지 않는 ZIP 압축 방식입니다.')
   const result=inflateSync(data,{out:new Uint8Array(length)})
   if(result.length!==length)fail('파일 길이 오류')
   return result
  })
  offset+=46+get(28)+get(30)+get(32)
 }
 return entries
}
async function epub(entries){
 const xml=async(path,chapter=false)=>{
  if(!entries.has(path))fail('EPUB 목차 파일을 찾지 못했습니다.')
  const data=utf.decode(await entries.get(path)())
  if(/<!ENTITY/i.test(data))fail('지원하지 않는 EPUB입니다.')
  const doc=new DOMParser().parseFromString(data,'application/xml')
  if(!doc.querySelector('parsererror')&&(!chapter||doc.querySelector('body')))return chapter?doc.querySelector('body'):doc
  if(!chapter)fail('EPUB 목차를 해석할 수 없습니다.')
  // Keep untrusted HTML inert. Only text and archive-local image paths are extracted.
  const template=document.createElement('template')
  template.innerHTML=data
  return template.content
 }
 const root=(await xml('META-INF/container.xml')).querySelector('rootfile')?.getAttribute('full-path')
 const opf=await xml(root),chapters=[],images=[]
 const resolve=(href,path)=>{
  try{
   const url=new URL(href,'https://reader.invalid/'+path)
   if(url.origin==='https://reader.invalid')return decodeURIComponent(url.pathname.slice(1))
  }catch{}
 }
 let total=0
 for(const ref of opf.querySelectorAll('spine itemref')){
  const href=opf.getElementById(ref.getAttribute('idref'))?.getAttribute('href')
  if(!href)continue
  const path=resolve(href,root)
  if(!entries.has(path))continue
  const doc=await xml(path,true)
  doc.querySelectorAll('script,style,head,title,iframe,object,embed,template').forEach(n=>n.remove())
  for(const img of doc.querySelectorAll('img,image')){
   const src=img.getAttribute('src')||img.getAttribute('href')||img.getAttribute('xlink:href')
   const local=src&&resolve(src,path)
   if(local&&entries.has(local)&&/\.(jpe?g|png|webp|gif|bmp|avif)$/i.test(local)&&images.length<3000){
    images.push(local);img.replaceWith('\n\uFFFC\n')
   }else img.replaceWith(img.getAttribute('alt')||'')
  }
  doc.querySelectorAll('p,br,div,li,h1,h2,h3').forEach(n=>n.after('\n'))
  const text=doc.textContent?.trim()
  if(!text)continue
  total+=text.length
  if(total>12000000)fail('본문이 너무 깁니다.')
  chapters.push(text)
 }
 if(!chapters.length)fail('읽을 수 있는 EPUB 본문이 없습니다. 보호되지 않은 EPUB을 선택하세요.')
 chapters.images=images
 return chapters
}
const favorites=()=>JSON.parse(localStorage.getItem('stars41')||'{}')
const refresh=()=>window.dispatchEvent(new Event('resume40'))
function panel(title){
 const el=document.createElement('dialog')
 el.className='panel41'
 el.innerHTML='<div class="heading41"><b></b><button aria-label="닫기">×</button></div>'
 el.querySelector('b').textContent=title
 el.querySelector('button').onclick=()=>el.close()
 // Android dispatches cancel directly, without the browser's default close action.
 el.oncancel=e=>{e.preventDefault();el.close()}
 el.onclose=()=>el.remove()
 document.body.append(el)
 el.showModal()
 return el
}
function resume(name,at){
 return new Promise(resolve=>{
  const el=panel('읽던 곳에서 계속할까요?')
  el.insertAdjacentHTML('beforeend','<p></p><div class="at41"></div><div class="options41"><button>처음부터</button><button class="blue41">이어 읽기</button></div>')
  el.querySelector('p').textContent=name
  el.querySelector('.at41').textContent='마지막 위치  ·  '+at
  el.querySelector('.options41 button').onclick=()=>el.close('start')
  el.querySelector('.blue41').onclick=()=>el.close('resume')
  el.onclose=()=>{resolve(el.returnValue);el.remove()}
  el.querySelector('.blue41').focus()
 })
}
export function shelfCount(){return Object.keys(favorites()).length}
async function pin(key,file){
 const list=favorites()
 if(list[key]){
  await lastBook('delete',null,key)
  delete list[key]
 }else{
  await lastBook('put',file,key)
  list[key]={name:file.name,time:Date.now()}
 }
 localStorage.setItem('stars41',JSON.stringify(list))
 refresh()
}
async function cover42(file){
 const entries=await archive(file)
 const images=[...entries.keys()].filter(n=>!/(^|\/)(__MACOSX|\.)/.test(n)&&/\.(jpe?g|png|webp|gif|bmp|avif)$/i.test(n)).sort(new Intl.Collator('ko',{numeric:true}).compare)
 let path=images[0]
 if(/\.epub$/i.test(file.name)){
  const xml=async p=>{
   if(!entries.has(p))return
   const str=utf.decode(await entries.get(p)())
   if(!/<!ENTITY/i.test(str))return new DOMParser().parseFromString(str,'application/xml')
  }
  const root=(await xml('META-INF/container.xml'))?.querySelector('rootfile')?.getAttribute('full-path')
  const meta=await xml(root)
  const id=meta?.querySelector('meta[name="cover"]')?.getAttribute('content')
  const href=(meta?.querySelector('item[properties~="cover-image"]')|| (id&&meta?.getElementById(id)))?.getAttribute('href')
  path=href?decodeURIComponent(new URL(href,'https://book.invalid/'+root).pathname.slice(1)):images.find(n=>/cover/i.test(n))
 }
 if(!path||!images.includes(path))return
 const data=await entries.get(path)()
 if(data.length>16000000)return
 const bitmap=await createImageBitmap(new Blob([data]),{resizeWidth:300,resizeHeight:430,resizeQuality:'medium'})
 const canvas=document.createElement('canvas')
 canvas.width=300;canvas.height=430
 canvas.getContext('2d').drawImage(bitmap,0,0);bitmap.close()
 return canvas.toDataURL('image/jpeg',.83)
}
export function shelf(remember){
 const el=panel('나의 책장')
 el.classList.add('library42')
 const $=s=>el.querySelector(s)
 $('.heading41 b').insertAdjacentHTML('afterend','<output></output><button class="add42">＋ 책 추가</button>')
 el.insertAdjacentHTML('beforeend',`
 <input type="file" hidden multiple>
 <div class="filters41"><input type="search" placeholder="책 제목 검색" aria-label="책 제목 검색"><select aria-label="정렬"><option>최근 읽은 순</option><option>제목순</option><option>진행률순</option></select></div>
 <div class="bar42"><button>전체</button><button>전자책</button><button>만화책</button><div></div><button title="책장 보기">책장</button><button title="목록 보기">목록</button></div>
 <div class="list41"></div><small class="hint42" role="status"></small>`)
 const list=$('.list41'),query=$('input[type=search]'),sort=$('select'),picker=$('input[type=file]'),hint=$('.hint42')
 const buttons=[...el.querySelectorAll('.bar42 button')]
 let kind=0,grid=localStorage.getItem('shelf42')!=='list',cols=0,busy=false
 const covers=new Map(),queue=new Set()
 async function pump(){
  if(busy)return
  busy=true
  while(queue.size&&el.open){
   const node=queue.values().next().value
   queue.delete(node)
   if(!node.isConnected)continue
   const key=node.dataset.key
   try{
    if(!covers.has(key))covers.set(key,await cover42(await lastBook('get',null,key)))
    if(covers.get(key)&&node.isConnected){
     const img=new Image()
     img.alt='';img.src=covers.get(key)
     node.prepend(img);node.classList.add('illustrated42')
    }
   }catch{covers.set(key,null)}
  }
  busy=false
 }
 const lazy=new IntersectionObserver(rows=>{
  for(const r of rows){
   if(r.isIntersecting){queue.add(r.target);lazy.unobserve(r.target)}
   else queue.delete(r.target)
  }
  pump()
 },{root:list,rootMargin:'100px'})
 function draw(){
  lazy.disconnect();queue.clear()
  list.replaceChildren()
  list.classList.toggle('wood42',grid)
  buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===kind||i===(grid?3:4))))
  const all=Object.entries(favorites())
  $('output').textContent=all.length+'권'
  const books=all.map(([key,v])=>{
   const p=remember?JSON.parse(localStorage.getItem(key)||'{}'):{}
   return {key,...v,comic:/\.(zip|cbz)$/i.test(v.name),date:p.time||v.time,percent:p.percent||0,at:p.at||''}
  }).filter(v=>(!kind||v.comic===(kind===2))&&v.name.toLowerCase().includes(query.value.toLowerCase().trim()))
  books.sort((a,b)=>sort.selectedIndex===1?a.name.localeCompare(b.name,'ko',{numeric:true}):sort.selectedIndex===2?b.percent-a.percent:b.date-a.date)
  hint.textContent='표지를 눌러 읽기  ·  ★를 해제해도 원본은 유지됩니다.'
  if(!books.length){
   list.innerHTML='<div class="empty42"><div aria-hidden="true"><i></i><i></i><i></i></div><b></b><button></button></div>'
   $('.empty42 b').textContent=all.length?'조건에 맞는 책이 없습니다':'첫 책을 책장에 꽂아 보세요'
   $('.empty42 button').textContent=all.length?'전체 보기':'＋ TXT · EPUB · ZIP · CBZ'
   $('.empty42 button').onclick=()=>{if(all.length){kind=0;query.value='';draw()}else picker.click()}
   hint.textContent='책을 읽을 때 ☆를 눌러도 책장에 저장됩니다.'
  }
  let shelf=list
  for(const [i,book] of books.entries()){
   if(grid&&i%cols===0){
    shelf=document.createElement('div');shelf.className='plank42'
    shelf.style.setProperty('--cols',cols);list.append(shelf)
   }
   const row=document.createElement('div')
   row.className='row41'
   row.innerHTML='<button class="open41"><span></span><div><b></b><small></small><progress max="100"></progress></div></button><button class="unpin41" title="즐겨찾기 해제">★</button>'
   const open=row.querySelector('.open41'),face=open.querySelector('span')
   const type=book.name.split('.').pop().toUpperCase()
   open.title=book.name;open.setAttribute('aria-label',book.name+' 열기')
   if(grid){
    face.innerHTML='<em></em><strong></strong><i></i>'
    face.querySelector('em').textContent=type
    face.querySelector('strong').textContent=book.name.replace(/\.[^.]+$/,'')
    let seed=7
    for(const c of book.name)seed=(seed*31+c.codePointAt(0))>>>0
    face.dataset.design=seed%4
    const palette=['#254678','#a04431','#146560','#564780','#8a5235','#286181','#833f57','#305744']
    face.style.setProperty('--cover',palette[(seed>>>5)%palette.length])
    if(type!=='TXT'){face.dataset.key=book.key;lazy.observe(face)}
   }else face.textContent=type
   open.querySelector('b').textContent=book.name.replace(/\.[^.]+$/,'')
   open.querySelector('small').textContent=book.at||'읽기 전'
   open.querySelector('progress').value=book.percent
   const unpin=row.querySelector('.unpin41')
   unpin.setAttribute('aria-label',book.name+' 즐겨찾기 해제')
   unpin.onclick=async()=>{
    if(!confirm('책장에서 이 책을 뺄까요? 원본 파일은 유지됩니다.'))return
    unpin.disabled=true
    try{await pin(book.key);draw()}catch{alert('서재에서 삭제할 수 없습니다.');unpin.disabled=false}
   }
   open.onclick=async()=>{
    open.disabled=true
    try{
     const file=await lastBook('get',null,book.key)
     if(!file)throw Error('저장한 사본을 찾지 못했습니다. 원본을 다시 열어 주세요.')
     await reader(file,remember)
     if(document.querySelector('#book40'))el.close()
    }catch(e){alert(e.message)}finally{open.disabled=false}
   }
   shelf.append(row)
  }
 }
 picker.accept=window.AndroidSave?'text/plain,application/epub+zip,application/zip,application/x-zip-compressed,application/vnd.comicbook+zip,application/x-cbz,application/octet-stream':'.txt,.epub,.zip,.cbz'
 $('.add42').onclick=()=>picker.click()
 picker.onchange=async()=>{
  const files=Array.from(picker.files);picker.value=''
  if(!files.length)return
  $('.add42').disabled=true
  let added=0,skipped=0
  for(const file of files){
   hint.textContent='책장에 추가 중  '+(added+skipped+1)+' / '+files.length
   try{
    if(!/\.(epub|txt|zip|cbz)$/i.test(file.name)||!file.size)throw Error()
    if(/\.(txt|epub)$/i.test(file.name)&&file.size>64000000)throw Error()
    if(!/\.txt$/i.test(file.name)){
     const entries=await archive(file)
     if(/\.epub$/i.test(file.name)?!entries.has('META-INF/container.xml'):![...entries.keys()].some(n=>/\.(jpe?g|png|webp|gif|bmp|avif)$/i.test(n)))throw Error()
    }
    const key='book41:'+file.name+':'+file.size+':'+await identify(file)
    if(favorites()[key]){skipped++;continue}
    await pin(key,file);added++
   }catch{skipped++}
  }
  $('.add42').disabled=false
  kind=0;query.value='';draw();list.scrollTop=0
  hint.textContent=added+'권 추가'+(skipped?' · '+skipped+'권 제외 (중복, 형식 또는 저장 공간 확인)':' · 이 기기에 사본을 저장했습니다.')
 }
 buttons.forEach((btn,i)=>btn.onclick=()=>{
  if(i<3)kind=i
  else{grid=i===3;localStorage.setItem('shelf42',grid?'grid':'list')}
  draw();list.scrollTop=0
 })
 query.oninput=sort.onchange=()=>{draw();list.scrollTop=0}
 function resize(){
  const width=el.clientWidth
  const n=width<345?2:width<515?3:Math.min(6,Math.floor(width/125))
  if(cols!==n){cols=n;draw()}
 }
 const observer=new ResizeObserver(resize)
 observer.observe(el)
 el.addEventListener('close',()=>{observer.disconnect();lazy.disconnect();queue.clear();covers.clear()})
 resize()
}
async function identify(file){
 const size=32768
 const parts=await Promise.all([0,Math.max(0,Math.floor((file.size-size)/2)),Math.max(0,file.size-size)].map(i=>file.slice(i,i+size).arrayBuffer()))
 let h=2166136261
 for(const buf of parts)for(const b of new Uint8Array(buf))h=Math.imul(h^b,16777619)
 return (h>>>0).toString(36)
}

function lastBook(action,file,id='last'){
 return new Promise((resolve,reject)=>{
  const request=indexedDB.open('moaview-books',1)
  request.onupgradeneeded=()=>request.result.createObjectStore('shelf')
  request.onerror=()=>reject(request.error)
  request.onsuccess=()=>{
   const db=request.result,tx=db.transaction('shelf',action==='get'?'readonly':'readwrite')
   const store=tx.objectStore('shelf')
   const op=action==='put'?store.put(file,id):store[action](id)
   tx.oncomplete=()=>{db.close();resolve(op.result)}
   tx.onabort=()=>{db.close();reject(tx.error)}
  }
 })
}
const list51=()=>JSON.parse(localStorage.getItem('resume51')||'[]')
const hide51=key=>'excluded51:'+key
const id51=async file=>'book41:'+file.name+':'+file.size+':'+await identify(file)
const path51=key=>'resume:'+key
let epoch51=0,expanded51=false,import51,busy51=false
function write51(list){
 localStorage.setItem('resume51',JSON.stringify(list))
 refresh()
}
function touch51(key,name,at){
 if(localStorage.getItem(hide51(key)))return
 const items=list51().filter(x=>x.key!==key)
 items.unshift({key,name,at})
 write51(items)
}
async function add51(file,explicit=false){
 const epoch=epoch51
 const key=await id51(file)
 if(!explicit&&localStorage.getItem(hide51(key)))return
 const known=list51().some(x=>x.key===key)
 if(!known||explicit)await lastBook('put',file,path51(key))
 if(epoch!==epoch51||!explicit&&localStorage.getItem(hide51(key))){
  await lastBook('delete',null,path51(key));return
 }
 if(explicit)localStorage.removeItem(hide51(key))
 touch51(key,file.name,JSON.parse(localStorage.getItem(key)||'{}').at||'시작 전')
}
async function migrate51(){
 if(!localStorage.getItem('lastBook40'))return
 if(!import51)import51=(async()=>{
  const file=await lastBook('get')
  if(file&&localStorage.getItem('lastBook40'))await add51(file)
  localStorage.removeItem('lastBook40')
  await lastBook('delete')
 })().finally(()=>import51=null)
 return import51
}
export function forgetLast(){
 epoch51++
 const items=list51()
 localStorage.removeItem('lastBook40')
 localStorage.removeItem('resume51')
 for(const item of items)lastBook('delete',null,path51(item.key)).catch(()=>{})
 lastBook('delete').catch(()=>{})
 refresh()
}
export function resumeList51(root,notice){
 if(!root.isConnected)return
 migrate51().catch(()=>notice('이전 책을 불러오지 못했습니다. 파일 추가로 다시 열어 주세요.'))
 if(!root.firstChild){
  root.innerHTML='<div class="head51"><b>이어 읽기 <em></em></b><button class="more51"></button><button class="add51">＋ 파일 추가</button></div><input type="file" hidden multiple><div class="items51"></div>'
  const input=root.querySelector('input')
  input.accept=window.AndroidSave?'text/plain,application/epub+zip,application/zip,application/x-zip-compressed,application/vnd.comicbook+zip,application/x-cbz,application/octet-stream':'.txt,.epub,.zip,.cbz'
  root.querySelector('.add51').onclick=()=>{input.value='';input.click()}
  root.querySelector('.more51').onclick=()=>{expanded51=!expanded51;refresh()}
  input.onchange=async()=>{
   const files=Array.from(input.files),epoch=epoch51
   if(!files.length)return
   const btn=root.querySelector('.add51')
   let rejected=0
   btn.disabled=true
   for(const [i,file] of files.entries()){
    if(epoch!==epoch51)break
    btn.textContent=(i+1)+' / '+files.length
    try{
     if(!file.size||!/[.](txt|epub|zip|cbz)$/i.test(file.name)||(/[.](txt|epub)$/i.test(file.name)&&file.size>64000000))throw Error()
     if(!/[.]txt$/i.test(file.name)){
      const entries=await archive(file)
      if(/[.]epub$/i.test(file.name)?!entries.has('META-INF/container.xml'):![...entries.keys()].some(n=>/[.](png|jpe?g|avif|gif|bmp|webp)$/i.test(n)))throw Error()
     }
     await add51(file,true)
    }catch{rejected++}
   }
   btn.disabled=false;btn.textContent='＋ 파일 추가';input.value=''
   if(rejected)notice(rejected+'개를 추가하지 못했습니다. 파일 형식과 저장 공간을 확인하세요.')
  }
 }
 const items=list51(),list=root.querySelector('.items51'),more=root.querySelector('.more51')
 root.querySelector('em').textContent=items.length+'권'
 more.hidden=items.length<=3
 more.textContent=expanded51?'접기':'전체 보기'
 list.replaceChildren()
 for(const item of items.slice(0,expanded51?items.length:3)){
  const row=document.createElement('div')
  row.innerHTML='<button data-book="last"><i></i><span><b></b><small></small></span></button><button class="remove51">제외</button>'
  const open=row.firstChild,remove=row.lastChild
  open.querySelector('b').textContent=item.name
  open.title=item.name
  open.querySelector('i').textContent=item.name.split('.').pop().toUpperCase()
  const saved=JSON.parse(localStorage.getItem(item.key)||'{}')
  open.querySelector('small').textContent=saved.at||item.at
  open.onclick=async e=>{
   e.stopPropagation()
   if(busy51)return
   busy51=true;open.disabled=true
   try{
    const file=await lastBook('get',null,path51(item.key))
    if(!file)fail('파일 추가로 다시 등록해 주세요.')
    await reader(file,true,null,item.key)
   }catch(err){notice(err.message||'책을 열 수 없습니다.')}
   finally{busy51=false;open.disabled=false}
  }
  remove.setAttribute('aria-label',item.name+' 이어 읽기에서 제외')
  remove.onclick=()=>{
   localStorage.setItem(hide51(item.key),'1')
   write51(list51().filter(x=>x.key!==item.key))
   lastBook('delete',null,path51(item.key)).catch(()=>{})
   notice('이어 읽기에서 제외했습니다. 파일 추가로 다시 넣을 수 있습니다.')
  }
  list.append(row)
 }
}
export async function reader(file,remember,onExit48,resumeKey51){
 if(document.querySelector('#book40'))return

 if(!file)fail('마지막 파일을 다시 선택하세요.')
 const comic=/\.(zip|cbz)$/i.test(file.name)
 const txt=/\.txt$/i.test(file.name)
 if(!comic&&file.size>64000000)fail('전자책은 64MB 이하를 선택하세요.')
 const entries=txt?null:await archive(file)
 const pages=comic?[...entries.keys()].filter(n=>!/(^|\/)(__MACOSX|\.)/.test(n)&&/\.(jpe?g|png|gif|webp|bmp|avif)$/i.test(n)).sort(new Intl.Collator('ko',{numeric:true}).compare):txt?[]:await epub(entries)
 if(comic&&!pages.length)fail('압축파일 안에 만화 이미지가 없습니다.')
 const text=comic?'':txt?korean(new Uint8Array(await file.arrayBuffer())):pages.join('\n\n')
 if(!comic&&!text.trim())fail('빈 문서입니다.')
 const oldKey='book40:'+file.name+':'+file.size
 const key='book41:'+file.name+':'+file.size+':'+await identify(file)
 const nativeLight=typeof window.AndroidSave?.readingLight==='function'
 const prefKey=comic?'comic44':'text44'
 const defaults={tone:comic?'night':'paper',light:nativeLight?0:100,size:22,font:'serif',line:1.85,margin:6,spacing:0,width:100,mode:'scroll',contrast:100,gray:false,taps:true}
 const prefs={...defaults,...JSON.parse(localStorage.getItem(prefKey)||localStorage.getItem('reader40')||'{}')}
 const themes={
  white:['흰색','#ffffff','#1a2330'],paper:['종이','#efe6d2','#352c21'],mint:['민트','#dceee5','#18382f'],sky:['하늘','#e0edfb','#20344e'],
  lilac:['라벤더','#eae4f6','#392c51'],sepia:['갈색','#523e34','#f8ead2'],night:['야간','#191f2c','#e2e6ef'],black:['블랙','#000000','#dbdbdb']
 }
 const range=(id,title,min,max,step=1)=>`<label class="range44"><span>${title}</span><input id="${id}40" aria-label="${title}" type="range" min="${min}" max="${max}" step="${step}"><b data-val="${id}"></b></label>`

 const state=remember?JSON.parse(localStorage.getItem(key)||localStorage.getItem(oldKey)||'{}'):{}
 let current=Math.min(state.page||0,Math.max(0,pages.length-1)),fraction=state.fraction||0
 if(comic&&state.mode&&!localStorage.getItem(prefKey))prefs.mode=state.mode
 let anchor=state.anchor
 if(current||fraction>0){
  const decision=await resume(file.name,comic?(current+1)+' / '+pages.length+'쪽':(fraction*100).toFixed(1)+'%')
  if(!decision){onExit48?.();return}
  if(decision==='start'){current=0;fraction=0;anchor=null}
 }
 if(document.querySelector('#book40'))return
 const box=document.createElement('dialog')
 box.id='book40'
 box.innerHTML=`<header><button id="leave40" aria-label="닫기">←</button><strong></strong><button id="star41"></button><button id="flag40" title="현재 위치에 책갈피 추가">책갈피</button>${comic?'<button id="grid41" title="쪽 미리보기">쪽 목록</button>':""}<button id="config40" aria-label="설정">설정</button></header>
 <section hidden aria-label="독서 설정">
 <div class="title44"><b>${comic?'만화책':'전자책'} 설정</b><button id="exit44" aria-label="설정 닫기">×</button></div>
 <div class="tabs44"><button>화면</button><button>${comic?'넘김·화질':'글자·여백'}</button><button>${comic?'책갈피':'검색·책갈피'}</button></div>
 <div class="pane44">
 <div class="sub44">배경색 <b id="toneName44"></b></div>
 <div class="colors44">${Object.entries(themes).map(([id,[name,bg,fg]])=>`<button data-tone44="${id}" style="background:${bg};color:${fg}" title="${name}">${name}</button>`).join('')}</div>
 <div class="sub44">화면 밝기 <b id="level44"></b><button id="auto44">${nativeLight?'기기 설정':'기본 밝기'}</button></div>
 <div class="light44"><button aria-label="어둡게" id="dim44">−</button><input aria-label="화면 밝기" type="range" min="${nativeLight?8:35}" max="${nativeLight?100:145}" id="light40"><button aria-label="밝게" id="bright44">＋</button></div>
 <label class="tap44">양옆을 눌러 넘기기<input type="checkbox" id="taps40"></label>
 <small>화면 가운데를 누르면 위아래 도구가 숨거나 나타납니다.</small>
 </div>
 <div class="pane44" hidden>
 ${comic?`<label>넘김 방향<select id="mode40"><option value="scroll">웹툰 · 세로</option><option value="page">한 쪽씩 · 왼쪽부터</option><option value="reverse">한 쪽씩 · 오른쪽부터</option></select></label>
 ${range('width','그림 너비',60,240,5)}${range('contrast','대비',60,160,5)}
 <label class="tap44">흑백으로 보기<input type="checkbox" id="gray40"></label>`:`
 <label>글꼴<select id="font40"><option value="serif">명조</option><option value="sans-serif">고딕</option><option value="system-ui">시스템 기본</option></select></label>
 ${range('size','글자 크기',14,44)}${range('line','줄 간격',1.2,2.6,.05)}${range('spacing','글자 간격',-1,4,.25)}${range('margin','좌우 여백',2,18)}`}
 </div>
 <div class="pane44" hidden id="tools44">
 ${comic?'':'<form><input type="search" placeholder="본문 검색"><button>찾기</button></form>'}
 <label>책갈피<select id="marks40"></select></label><button id="delete40">선택한 책갈피 삭제</button>
 </div>
 <div class="bottom44"><button id="reset44">↺ 설정 초기화</button><button id="done44">완료</button></div>
 <div id="confirm44" hidden><b>기본값으로 되돌릴까요?</b><small>읽던 위치와 책갈피는 유지됩니다.</small><div><button id="cancel44">취소</button><button id="yes44">초기화</button></div></div>
 </section>
 <main tabindex="0"><article></article></main>
 <footer><button id="prev40" aria-label="이전">‹</button><input type="range" aria-label="읽는 위치" min="0" max="1000"><output></output><button id="next40" aria-label="다음">›</button></footer>`
 const $=s=>box.querySelector(s),stage=$('main'),body=$('article'),settings=$('section'),slider=$('footer input')
 $('strong').textContent=file.name
 let timer,observer,serial=0
 const urls=new Map()
 const continuous=()=>comic&&prefs.mode==='scroll'
 const distance=()=>Math.max(0,stage.scrollHeight-stage.clientHeight)
 const status=()=>comic?(current+1)+' / '+pages.length:(fraction*100).toFixed(1)+'%'
 const spans=[],starts=new WeakMap()
 // Keep the original character coordinates for saved positions, images, search and bookmarks.
 const windowed=!comic&&text.length>36000
 let first50=0,last50=text.length,scale50=1,above50,below50,painting50=false
 const imageOffsets=[]
 if(windowed&&pages.images?.length){
  let pos=-1
  for(const src of pages.images){pos=text.indexOf('\uFFFC',pos+1);if(pos<0)break;imageOffsets.push(pos)}
 }
 function boundary50(i){
  if(i<=0||i>=text.length)return Math.max(0,Math.min(text.length,i))
  const n=text.slice(i,i+600).indexOf('\n')
  if(n>=0)return i+n+1
  if(/[\uDC00-\uDFFF]/.test(text[i]))i++
  return i
 }
 function fill50(offset,through=offset){
  if(!windowed)return
  painting50=true
  const a=boundary50(offset-6500),b=boundary50(through+8500)
  first50=a;last50=b
  clear();spans.length=0
  const spacer=()=>{const el=document.createElement('div');el.setAttribute('aria-hidden','true');el.style.pointerEvents='none';body.append(el);return el}
  above50=spacer()
  renderText43()
  below50=spacer()
  above50.style.height=Math.round(a*scale50)+'px'
  below50.style.height=Math.round((text.length-b)*scale50)+'px'
  painting50=false
 }
 function show50(offset,through=offset){
  if(windowed&&(offset<first50||through>=last50&&last50<text.length))fill50(offset,through)
 }
 function seek50(ratio,at){
  const offset=Math.min(text.length,Math.max(0,at?.offset??Math.round(text.length*ratio)))
  fill50(offset)
  if(!at&&ratio<=0)stage.scrollTop=0
  else if(!at&&ratio>=1)stage.scrollTop=distance()
  else restoreAnchor(at||{offset,dy:12})
 }
 function scroll50(){
  if(!windowed||painting50||!above50||!box.open)return
  const rect=stage.getBoundingClientRect()
  const a=above50.getBoundingClientRect().bottom-rect.top
  const b=below50.getBoundingClientRect().top-rect.top
  const margin=Math.max(750,stage.clientHeight)
  if(!(first50&&a>-margin||last50<text.length&&b<stage.clientHeight+margin))return
  if(a>16||b<16){
   const ratio=stage.scrollTop/Math.max(1,distance())
   seek50(ratio)
  }else{
   const at=textAnchor()
   if(at){fill50(at.offset);restoreAnchor(at)}
  }
 }
 function locate43(offset){
  for(const span of spans)if(offset<=span.start+span.node.length)return [span.node,Math.max(0,offset-span.start)]
  return [body,body.childNodes.length]
 }
 function renderText43(){
  let start=first50
  function append(end){
   const node=document.createTextNode(text.slice(start,end))
   starts.set(node,start);spans.push({node,start});body.append(node)
  }
  if(pages.images?.length){
   const active=new Set()
   async function show(img){
    const ticket=img.ticket=++serial
    try{
     const bytes=await entries.get(pages.images[+img.dataset.id])()
     if(!img.isConnected||ticket!==img.ticket)return
     const url=URL.createObjectURL(new Blob([bytes]))
     urls.set(img,url);img.src=url
     await img.decode()
     if(ticket!==img.ticket)return
     const before=img.getBoundingClientRect()
     img.style.aspectRatio=img.naturalWidth+'/'+img.naturalHeight
     if(before.bottom<stage.getBoundingClientRect().top)stage.scrollTop+=img.getBoundingClientRect().height-before.height
    }catch{if(ticket===img.ticket)img.alt='삽화를 표시할 수 없습니다.'}
   }
   observer=new IntersectionObserver(rows=>{
    for(const {target:img,isIntersecting} of rows){
     if(isIntersecting){if(!active.has(img)){active.add(img);show(img)}}
     else{
      active.delete(img);img.ticket=0;img.removeAttribute('src')
      if(urls.has(img))URL.revokeObjectURL(urls.get(img))
      urls.delete(img)
     }
    }
   },{root:stage,rootMargin:'80% 0px'})
   for(let i=0;i<pages.images.length;i++){
    const end=windowed?imageOffsets[i]:text.indexOf('\uFFFC',start)
    if(end==null||end>=last50)break
    if(end<start)continue
    if(end<0)break
    append(end);start=end+1
    const img=new Image()
    img.dataset.id=i;img.alt='삽화 '+(i+1)
    img.style.cssText='width:100%;max-width:620px;aspect-ratio:4/3;object-fit:contain'
    body.append(img);observer.observe(img)
   }
  }
  append(last50)
 }
 const star=$('#star41')
 function starState(){
  const active=!!favorites()[key]
  star.textContent=active?'★':'☆'
  star.setAttribute('aria-pressed',String(active))
  star.title=active?'즐겨찾기 해제':'즐겨찾기에 이 책의 사본 저장'
  star.setAttribute('aria-label',star.title)
 }
 starState()
 star.onclick=async()=>{
  star.disabled=true
  try{await pin(key,file);starState()}
  catch{alert('서재에 저장하지 못했습니다. 기기의 여유 공간을 확인하세요.')}
  finally{star.disabled=false}
 }
 function textAnchor(){
  if(comic||!stage.scrollTop||!document.caretRangeFromPoint)return
  const rect=stage.getBoundingClientRect()
  const x=body.getBoundingClientRect().left+parseFloat(getComputedStyle(body).paddingLeft)+2
  const range=document.caretRangeFromPoint(x,rect.top+16)
  if(range&&starts.has(range.startContainer))return {offset:starts.get(range.startContainer)+range.startOffset,dy:range.getBoundingClientRect().top-rect.top}
 }
 function restoreAnchor(anchor){
  if(!anchor||comic||anchor.offset>text.length)return
  const range=document.createRange()
  show50(anchor.offset)
  range.setStart(...locate43(anchor.offset));range.collapse(true)
  stage.scrollTop+=range.getBoundingClientRect().top-stage.getBoundingClientRect().top-anchor.dy
  progress()
 }
 if(comic)$('#grid41').onclick=()=>{
  const el=panel('쪽 미리보기')
  el.insertAdjacentHTML('beforeend','<div class="pages41"></div>')
  const grid=el.querySelector('.pages41')
  const thumbs=new Map()
  const obs=new IntersectionObserver(records=>{
   for(const r of records){
    const b=r.target
    if(!r.isIntersecting){
     if(thumbs.has(b))URL.revokeObjectURL(thumbs.get(b))
     thumbs.delete(b);b.querySelector('img').removeAttribute('src');b.token=null
    }else{
     const token=b.token=++serial
     entries.get(pages[+b.dataset.page])().then(data=>{
      if(!el.open||token!==b.token)return
      const url=URL.createObjectURL(new Blob([data]))
      thumbs.set(b,url);b.querySelector('img').src=url
     }).catch(()=>{b.querySelector('img').alt='미리보기 없음'})
    }
   }
  },{root:grid})
  for(let i=0;i<pages.length;i++){
   const b=document.createElement('button')
   b.dataset.page=i
   b.innerHTML='<img alt="">'+(i+1)
   if(i===current)b.className='selected41'
   b.onclick=()=>{el.close();jump(i)}
   grid.append(b);obs.observe(b)
  }
  grid.querySelector('.selected41').scrollIntoView({block:'center'})
  el.addEventListener('close',()=>{obs.disconnect();for(const url of thumbs.values())URL.revokeObjectURL(url)})
 }
 function save(){
  if(!remember)return
  try{
   localStorage.setItem(key,JSON.stringify({...state,page:current,fraction,anchor:textAnchor(),mode:comic?prefs.mode:undefined,time:Date.now(),at:status(),percent:comic?(current+1)*100/pages.length:fraction*100}))
   localStorage.removeItem(oldKey)

  }catch{}
 }
 function progress(){
  if(!box.open)return
  if(continuous()){
   const mid=stage.scrollTop+1
   let low=0,high=pages.length-1
   while(low<high){
    const m=Math.ceil((low+high)/2)
    if(body.children[m].offsetTop<=mid)low=m
    else high=m-1
   }
   current=low
   const el=body.children[current]
   fraction=Math.max(0,(stage.scrollTop-el.offsetTop)/Math.max(1,el.offsetHeight))
  }else if(windowed){
   const at=textAnchor()
   fraction=stage.scrollTop<=0?0:distance()-stage.scrollTop<2?1:at?at.offset/text.length:stage.scrollTop/Math.max(1,distance())
  }else fraction=distance()?stage.scrollTop/distance():0
  $('output').textContent=status()
  slider.value=comic?current:fraction*1000
  clearTimeout(timer);timer=setTimeout(save,240)
 }
 function jump(index,ratio=0){
  current=Math.max(0,Math.min(pages.length-1,index))
  if(continuous()){
   const el=body.children[current]
   stage.scrollTop=el.offsetTop+ratio*el.offsetHeight
  }else{
   if(comic)showPage()
   if(windowed)seek50(ratio)
   else stage.scrollTop=distance()*ratio
  }
  progress()
 }
 function release(el){
  const url=urls.get(el)
  if(url)URL.revokeObjectURL(url)
  urls.delete(el);el.replaceChildren();el.pending=false
 }
 async function paint(el){
  if(el.pending||urls.has(el))return
  const ticket=el.pending=++serial
  try{
   const bytes=await entries.get(pages[+el.dataset.index])()
   if(el.pending!==ticket||!el.isConnected)return
   const image=new Image(),url=URL.createObjectURL(new Blob([bytes]))
   urls.set(el,url);image.src=url;image.alt=pages[+el.dataset.index]
   await image.decode()
   if(el.pending!==ticket)return
   if(continuous()){
    const anchor=body.children[current],before=anchor.offsetTop,within=el===anchor?fraction:0
    el.style.aspectRatio=image.naturalWidth+'/'+image.naturalHeight
    el.replaceChildren(image)
    if(el===anchor)stage.scrollTop=anchor.offsetTop+within*anchor.offsetHeight;else stage.scrollTop+=anchor.offsetTop-before
   }else el.replaceChildren(image)
  }catch{if(el.pending===ticket)el.textContent='이미지를 읽을 수 없습니다.'}
 }
 function clear(){
  observer?.disconnect()
  for(const el of urls.keys())release(el)
  body.replaceChildren()
 }
 function showPage(){
  clear()
  const el=document.createElement('div')
  el.dataset.index=current;body.append(el);paint(el)
 }
 function layout(at50){
  box.dataset.tone=prefs.tone
  body.style.fontFamily=prefs.font
  body.style.fontSize=prefs.size+'px';body.style.lineHeight=prefs.line
  body.style.width=comic?prefs.width+'%':'100%'
  box.dataset.mode=comic?prefs.mode:'text'
  if(continuous()){
   clear()
   observer=new IntersectionObserver(records=>{
    for(const row of records)row.isIntersecting?paint(row.target):release(row.target)
   },{root:stage,rootMargin:'100% 0px'})
   for(let i=0;i<pages.length;i++){
    const el=document.createElement('div')
    el.dataset.index=i;body.append(el);observer.observe(el)
   }
  }
  if(windowed){
   const style=getComputedStyle(body)
   const columns=Math.max(3,(body.clientWidth-2*parseFloat(style.paddingLeft))/(prefs.size*.87+prefs.spacing))
   scale50=Math.min(19000000/text.length,prefs.size*prefs.line/columns*1.15)
   seek50(fraction,at50)
   progress()
  }else jump(current,fraction)
 }
 let tab44=0
 function tab(n){
  tab44=n
  settings.querySelectorAll('.tabs44 button').forEach((el,i)=>el.setAttribute('aria-pressed',String(i===n)))
  settings.querySelectorAll('.pane44').forEach((el,i)=>{el.hidden=n!==i})
 }
 settings.querySelectorAll('.tabs44 button').forEach((el,i)=>el.onclick=()=>tab(i))
 function open44(n){
  $('#confirm44').hidden=true;settings.hidden=false;tab(n);settings.scrollTop=0
 }
 function hide44(){settings.hidden=true;$('#confirm44').hidden=true;stage.focus({preventScroll:true})}
 function lighting(){
  if(nativeLight)AndroidSave.readingLight(document.hidden?0:Number(prefs.light))
  stage.style.filter='brightness('+(nativeLight?100:prefs.light)+'%)'+(comic?' contrast('+prefs.contrast+'%) grayscale('+(prefs.gray?1:0)+')':'')
 }
 function look44(){
  const [title,bg,fg]=themes[prefs.tone]||themes.paper
  box.style.backgroundColor=stage.style.backgroundColor=bg
  box.style.color=fg;box.dataset.tone=prefs.tone
  $('#toneName44').textContent=title
  settings.querySelectorAll('[data-tone44]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.tone44===prefs.tone)))
  $('#level44').textContent=prefs.light?prefs.light+'%':'자동'
  for(const k of Object.keys(defaults)){
   const el=$('#'+k+'40')
   if(!el)continue
   if(el.type==='checkbox')el.checked=prefs[k]
   else el.value=k==='light'&&!prefs.light?50:prefs[k]
   const val=$('[data-val="'+k+'"]')
   if(val)val.textContent=prefs[k]+({size:'px',margin:'%',width:'%',contrast:'%',spacing:'px'}[k]||'')
  }
  if(!comic){
   body.style.paddingInline=prefs.margin+'%'
   body.style.letterSpacing=prefs.spacing+'px'
  }
  lighting()
 }
 function change44(name,value){
  const a=textAnchor(),oldMode=prefs.mode
  if(name==='reset')Object.assign(prefs,defaults)
  else prefs[name]=value
  look44()
  if(!comic&&['font','line','margin','spacing','size','reset'].includes(name)){
   layout(a);if(!windowed)restoreAnchor(a)
  }else if(comic&&oldMode!==prefs.mode){
   layout()
  }else if(comic&&(name==='width'||name==='reset')){
   const x=(stage.scrollLeft+stage.clientWidth/2)/stage.scrollWidth
   body.style.width=prefs.width+'%'
   if(continuous())jump(current,fraction)
   stage.scrollLeft=x*stage.scrollWidth-stage.clientWidth/2
  }
  localStorage.setItem(prefKey,JSON.stringify(prefs))
 }
 for(const k of Object.keys(defaults)){
  const el=$('#'+k+'40')
  if(!el)continue
  el.oninput=()=>change44(k,el.type==='checkbox'?el.checked:el.type==='range'?Number(el.value):el.value)
 }
 settings.querySelectorAll('[data-tone44]').forEach(el=>el.onclick=()=>change44('tone',el.dataset.tone44))
 const level=$('#light40')
 const adjust=d=>change44('light',Math.max(+level.min,Math.min(+level.max,+level.value+d)))
 $('#dim44').onclick=()=>adjust(-5)
 $('#bright44').onclick=()=>adjust(5)
 $('#auto44').onclick=()=>change44('light',defaults.light)
 $('#reset44').onclick=()=>{$('#confirm44').hidden=false;$('#cancel44').focus()}
 $('#cancel44').onclick=()=>$('#confirm44').hidden=true
 $('#yes44').onclick=()=>{change44('reset');$('#confirm44').hidden=true;tab(0);save()}
 $('#exit44').onclick=$('#done44').onclick=hide44
 document.addEventListener('visibilitychange',lighting)
 function quiet44(){
  const top=stage.scrollTop,y=stage.getBoundingClientRect().top,atEnd=distance()>0&&distance()-top<2
  box.classList.toggle('quiet40')
  stage.scrollTop=atEnd?distance():top===0?0:top+stage.getBoundingClientRect().top-y
  progress()
  stage.focus({preventScroll:true})
 }
 state.marks??=[]
 function marks(){
  const select=$('#marks40')
  select.replaceChildren(new Option('이동 · '+state.marks.length+'개',''))
  state.marks.forEach((m,i)=>select.add(new Option(m.title,i)))
  select.onchange=()=>{const m=state.marks[select.value];if(m){jump(m.page,m.fraction);restoreAnchor(m.anchor);settings.hidden=true}}
 }
 marks()
 $('#flag40').onclick=()=>{
  state.marks.push({title:status(),page:current,fraction,anchor:textAnchor()})
  marks();save();open44(2);$('#marks40').value=state.marks.length-1
 }
 $('#delete40').onclick=()=>{const i=$('#marks40').value;if(i!==''){state.marks.splice(+i,1);marks();save()}}
 $('#config40').onclick=()=>settings.hidden?open44(0):hide44()
 let searchAt=0,previous=''
 if(!comic){
  if(!windowed)renderText43()
  if(!txt&&pages.length>1){
   const label=document.createElement('label'),toc=document.createElement('select')
   label.textContent='목차'
   const offsets=[]
   let start=0
   pages.forEach((chapter,index)=>{
    offsets.push(start)
    toc.add(new Option(chapter.slice(0,256).replaceAll('\uFFFC','').trim().split('\n')[0].slice(0,40)||('삽화 '+(index+1)),index))
    start+=chapter.length+2
   })
   toc.onchange=()=>{
    const range=document.createRange()
    show50(offsets[toc.selectedIndex])
    range.setStart(...locate43(offsets[toc.selectedIndex]));range.collapse(true)
    stage.scrollTop+=range.getBoundingClientRect().top-stage.getBoundingClientRect().top-18
    settings.hidden=true
   }
   label.append(toc);$('#tools44').prepend(label)
  }
  $('form').onsubmit=e=>{
   e.preventDefault()
   const word=$('form input').value.trim()
   if(!word)return
   let pos=text.indexOf(word,word===previous?searchAt:0)
   if(pos<0)pos=text.indexOf(word)
   if(pos<0){$('form button').textContent='결과 없음';return}
   $('form button').textContent='다음'
   previous=word;searchAt=pos+word.length
   const range=document.createRange()
   show50(pos,searchAt)
   range.setStart(...locate43(pos));range.setEnd(...locate43(searchAt))
   const selection=getSelection();selection.removeAllRanges();selection.addRange(range)
   stage.scrollTop+=range.getBoundingClientRect().top-stage.getBoundingClientRect().top-stage.clientHeight*.4
  }
 }else slider.max=pages.length-1
 slider.oninput=()=>comic?jump(+slider.value):jump(0,slider.value/1000)
 function step(direction){
  if(comic)jump(current+direction)
  else stage.scrollBy(0,direction*stage.clientHeight*.88)
 }
 $('#prev40').onclick=()=>step(-1)
 $('#next40').onclick=()=>step(1)
 let startTouch=null,swiped=false
 stage.ontouchstart=e=>{
  swiped=false
  startTouch=e.touches.length===1?e.touches[0]:null
 }
 stage.ontouchend=e=>{
  if(!startTouch||!comic||continuous()||stage.scrollWidth>stage.clientWidth)return
  const dx=e.changedTouches[0].clientX-startTouch.clientX
  const dy=e.changedTouches[0].clientY-startTouch.clientY
  if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*2){
   swiped=true
   step(Math.sign(dx)*(prefs.mode==='reverse'?1:-1))
  }
  startTouch=null
 }
 stage.onclick=e=>{
  if(swiped){swiped=false;return}
  if(!settings.hidden){hide44();return}
  if(!getSelection().isCollapsed)return
  const x=e.clientX/innerWidth
  if(!prefs.taps||(x>=.25&&x<=.75))quiet44()
  else step((x<.5?-1:1)*(comic&&prefs.mode==='reverse'?-1:1))
 }
 function close(){
  if(!settings.hidden&&!$('#confirm44').hidden){$('#confirm44').hidden=true;return}
  if(!settings.hidden){hide44();return}
  document.removeEventListener('visibilitychange',lighting)
  if(nativeLight)AndroidSave.readingLight(0)
  save();clearTimeout(timer);clear();box.close();box.remove()
  document.removeEventListener('visibilitychange',save);window.removeEventListener('pagehide',save)
  window.dispatchEvent(new Event('resume40'))
  onExit48?.()
 }
 $('#leave40').onclick=()=>{settings.hidden=true;close()}
 box.oncancel=e=>{e.preventDefault();close()}
 box.onkeydown=e=>{
  if(!settings.hidden||e.target.closest('section,input'))return
  if(e.code==='Space'&&!e.target.closest('button')){e.preventDefault();if(!e.repeat)quiet44();return}
  if(['ArrowLeft','ArrowRight','PageUp','PageDown'].includes(e.key)){
   e.preventDefault();step((['ArrowLeft','PageUp'].includes(e.key)?-1:1)*(comic&&prefs.mode==='reverse'&&e.key.startsWith('Arrow')?-1:1))
  }
 }
 stage.onscroll=()=>{scroll50();progress()}
 document.addEventListener('visibilitychange',save);window.addEventListener('pagehide',save)
 document.body.append(box);box.showModal();look44();layout(anchor);if(!windowed)restoreAnchor(anchor);stage.focus({preventScroll:true})
 if(remember){
  save()
  if(resumeKey51===key)touch51(key,file.name,status())
  else add51(file).catch(()=>{if(box.open)alert('이어 읽기 사본을 보관하지 못했습니다. 저장 공간을 확인하세요.')})
 }
}
