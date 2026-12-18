import {unzlibSync,zlibSync,unzipSync,zipSync,inflateSync,deflateSync} from './browser-FBFJYYGT.js'
import {PDFDocument,PDFName,PDFRawStream,PDFNumber} from './es-PQGHBJET.js'
const ext=f=>f.name.split('.').pop().toLowerCase(),fail=m=>{throw new Error(m)},bytes=async f=>new Uint8Array(await f.arrayBuffer())
const next=()=>new Promise(r=>setTimeout(r,1))
const profiles={clear:[2400,.86,170],normal:[1680,.71,142],small:[1280,.56,108],strong:[960,.39,84],max:[680,.24,64]}
const encode=(c,type,q)=>new Promise((ok,no)=>c.toBlob(b=>b?ok(b):no(Error('이미지 변환 오류')),type,q))
const equal=(a,b)=>a.length===b.length&&a.every((x,i)=>x===b[i])
const mime=(b)=>b[0]===255&&b[1]===216?'image/jpeg':b[0]===137&&b[1]===80?'image/png':b[0]===82&&b[8]===87?'image/webp':null
async function photo(raw,level,inside=false,profile=profiles[level]){
 const type=mime(raw);if(!type)return null
 if(type==='image/png'&&new TextDecoder().decode(raw.slice(0,160)).includes('acTL'))return null
 if(type==='image/webp'&&String.fromCharCode(...raw.slice(12,16))==='VP8X'&&(raw[20]&2))return null
 const img=await createImageBitmap(new Blob([raw],{type}))
 const [edge,q]=profile,c=document.createElement('canvas')
 try{
 const scale=Math.min(1,edge/Math.max(img.width,img.height))
 c.width=Math.max(1,Math.round(img.width*scale));c.height=Math.max(1,Math.round(img.height*scale))
 const ctx=c.getContext('2d');ctx.imageSmoothingQuality='high';ctx.drawImage(img,0,0,c.width,c.height)
 let out=type
 if(type==='image/png'){
  const px=ctx.getImageData(0,0,c.width,c.height)
  let alpha=false
  const mask=level==='clear'?254:level==='normal'?248:level==='small'?240:level==='strong'?224:192
  for(let i=0;i<px.data.length;i+=4){
    if(px.data[i+3]!==255)alpha=true
    if(inside||level!=='clear')for(let j=0;j<3;j++)if(px.data[i+j]<mask)px.data[i+j]&=mask
  }
  if(!alpha&&!inside)out='image/jpeg'
  else ctx.putImageData(px,0,0)
 }
 let blob=await encode(c,out,q)
 if(!inside&&out==='image/png'&&['strong','max'].includes(level)){
  const alt=await encode(c,'image/webp',q)
  if(alt.type==='image/webp'&&alt.size<blob.size){out=alt.type;blob=alt}
 }
 if(blob.size>=raw.length)return null
 return {data:await bytes(blob),type:out,w:c.width,h:c.height}
 }finally{img.close();c.width=1}
}
async function hangul(file,level,progress){
 const hwpx=ext(file)==='hwpx',raw=await bytes(file)
 let count=0,changed=0,skipped=0,output
 async function reduce(buf,canDeflate){
  let unpacked=buf,compressed=false
  if(!mime(buf)&&canDeflate){try{unpacked=inflateSync(buf);compressed=true}catch{return buf}}
  if(!mime(unpacked)){skipped++;return buf}
  count++;progress('삽입 그림 '+count+'개 확인 중');await next()
  try{const r=await photo(unpacked,level,true);if(!r)return buf
  const result=compressed?deflateSync(r.data):r.data
  if(result.length>=buf.length)return buf
  changed++;return result}catch{skipped++;return buf}
 }
 if(hwpx){
  let total=0
  const parts=unzipSync(raw,{filter:i=>{if((total+=i.originalSize)>340e6)fail('압축을 푼 한글 문서가 너무 큽니다.');return true}})
  if(!Object.keys(parts).some(n=>/^Contents\/section\d+.xml$/i.test(n)))fail('HWPX 본문을 확인할 수 없습니다.')
  if(Object.keys(parts).some(n=>/signatures?/i.test(n)))fail('서명된 문서는 압축할 수 없습니다.')
  for(const path of Object.keys(parts))if(/^BinData\/[^/]+\.(jpe?g|png|webp)$/i.test(path))parts[path]=await reduce(parts[path],false)
  if(changed){
   const entries=Object.create(null)
   if(parts.mimetype)entries.mimetype=[parts.mimetype,{level:0}]
   for(const [path,b] of Object.entries(parts))if(path!=='mimetype')entries[path]=/^BinData\//i.test(path)?[b,{level:0}]:b
   output=zipSync(entries,{level:6})
   const test=unzipSync(output)
   for(const path of Object.keys(parts))if(!test[path]||!equal(parts[path],test[path]))fail('HWPX 사본 검증에 실패했습니다.')
  }
 }else{
  const {Container:C}=await import('./legacy-M35FEDID.js')
  const cf=C.read(raw,{type:'array'}),head=C.find(cf,'FileHeader')?.content
  if(!head||head.length<40||(head[36]&6))fail('보호된 문서 또는 지원하지 않는 HWP입니다.')
  const expected=new Map()
  for(let i=0;i<cf.FileIndex.length;i++){
   const item=cf.FileIndex[i],path=cf.FullPaths[i]
   if(item.type!==2||!item.content||item.name==='\u0001Sh33tJ5')continue
   if(/\/BinData\/[^/]+\.(?:jpg|jpeg|png|webp)$/i.test(path)){
    const smaller=await reduce(item.content,true)
    item.content=smaller;item.size=smaller.length
   }
   expected.set(path,item.content)
  }
  if(changed){
   output=new Uint8Array(C.write(cf,{type:'array',fileType:'cfb'}))
   const test=C.read(output,{type:'array'})
   for(const [path,b] of expected){const entry=test.FileIndex[test.FullPaths.indexOf(path)];if(!entry||!equal(b,entry.content))fail('문서 구조가 달라져 압축을 중단했습니다.')}
  }
 }
 if(!count)fail('줄일 수 있는 삽입 그림을 찾지 못했습니다. JPG·PNG·WebP 그림을 지원합니다.')
 return {data:output,summary:'그림 '+count+'개 중 '+changed+'개 압축'+(skipped?' · 제외 '+skipped+'개':'')}
}
const targets30={small:.50,strong:.30,max:.20}
const compactCache=new WeakMap()
async function compact30(doc,level,progress,file){
 const pages=doc.getPages(), streams=new Set(), N=PDFName.of
 for(const p of pages){
  const c=p.node.Contents()
  if(c instanceof PDFRawStream)streams.add(c)
  else if(c?.asArray)for(const v of c.asArray())streams.add(doc.context.lookup(v))
 }
 const precision=level==='max'?10:level==='strong'?100:1000
 const round=x=>Math.round(x*precision)/precision
 const cache=compactCache.get(file)||new Map()
 if(file.size<32000000)compactCache.set(file,cache)
 const dec=new TextDecoder(),enc=new TextEncoder()
 let count=0
 for(const [ref,obj] of doc.context.enumerateIndirectObjects()){
  if(!streams.has(obj)||!(obj instanceof PDFRawStream))continue
  if(!(count++%16)){progress('본문·표 정리 중 · '+count+' / '+streams.size,count-1,streams.size);await next()}
  if(String(obj.dict.get(N('Filter')))!=='/FlateDecode'||obj.dict.has(N('DecodeParms'))||obj.contents.length>250000)continue
  try{
   const key=precision+'-'+ref.objectNumber
   let data=cache.get(key)
   if(!data){
    const raw=unzlibSync(obj.contents,{out:new Uint8Array(Math.min(2048000,65536+obj.contents.length*32))})
    if(raw.length>=Math.min(2048000,65536+obj.contents.length*32))continue
    let s=dec.decode(raw)
    if(!s.includes('Tm\n[')||/[^\x09\x0a\x0d\x20-\x7e]|[(){}%]|\bBI\b|<</.test(s))continue
    s=s.replace(/(^|[\s>\[])(-?\d+\.\d+)(?=[\s<\]])/g,(_,p,n)=>p+String(+n))
    s=s.replace(/^q\n[-\d. ]+m [\d. l-]+h\nW\* n\nQ\n/gm,'')
    s=s.replace(/^(-?[\d.]+) (-?[\d.]+) m (-?[\d.]+) (-?[\d.]+) l (-?[\d.]+) (-?[\d.]+) l (-?[\d.]+) (-?[\d.]+) l h$/gm,(all,x,y,a,b,c,d,e,f)=>{
     if(y===b&&a===c&&d===f&&e===x)return x+' '+y+' '+(Math.round((a-x)*10000)/10000)+' '+(Math.round((d-y)*10000)/10000)+' re'
     return all
    })
    let end=-1,style=''
    s=s.replace(/^([0-9. ]+ (?:G|RG)\n[\d.]+ w\n\[\] 0 d\n0 J\n0 j\n10 M\n)([-.\d]+) ([-.\d]+) m ([-.\d]+) ([-.\d]+) l\nS\n/gm,(all,st,x,y,a,b,i)=>{
     const prefix=end===i&&st===style?'':st
     end=i+all.length;style=st
     return prefix+round(x)+' '+round(y)+' m '+round(a)+' '+round(b)+' l S\n'
    })
    let prev='',px,py
    end=-1
    s=s.replace(/^q\n(0\.12 0 0 -0\.12 0 [\d.]+ cm\n0 G\n0 g\nBT\n\/\w+ [\d.]+ Tf\n(?:[0-9. ]+ Tz\n)?(?:2 Tr [\d.]+ w\n)?)1 0 0 -1 (-?[\d.]+) (-?[\d.]+) Tm\n(\[[0-9a-fA-F<>.\- ]+\]TJ)\nET\nQ\n/gm,(all,st,x,y,t,i)=>{
     let head=end===i&&prev===st?(+x-px)+' '+(py-y)+' Td\n':'q\n'+st+'1 0 0 -1 '+x+' '+y+' Tm\n'
     if(head.includes('Td'))head='@join@'+head
     end=i+all.length;prev=st;px=+x;py=+y
     return head+t+'\nET\nQ\n'
    }).replace(/ET\nQ\n@join@/g,'')
    const buf=enc.encode(s)
    data=zlibSync(buf,{level:9})
    if(cache.size<3000)cache.set(key,data)
   }
   if(data.length>=obj.contents.length)continue
   const d=obj.dict.clone(doc.context);d.set(N('Length'),PDFNumber.of(data.length))
   doc.context.assign(ref,PDFRawStream.of(d,data))
  }catch{}
 }
}

async function optimize(raw,level,progress,file,secured,opened){
 const doc=secured?.doc ?? opened
 let n=0,changed=0
 const target=targets30[level]*raw.length
 if(!secured&&target&&doc.getProducer()?.includes('Hancom PDF'))await compact30(doc,level,progress,file)
 let images=0
 for(const [,o] of doc.context.enumerateIndirectObjects())if(o instanceof PDFRawStream&&String(o.dict.get(PDFName.of('Subtype')))==='/Image')images+=o.contents.length
 const ratio=target?Math.max(.03,(target-(raw.length-images)*.68)/Math.max(images,1)):1
 // For uncompressed RGB scans keep full detail at the middle level.
 const preserve = {clear:[3600,.99],normal:[2600,.97],small:[2000,.93],strong:[1350,.79],max:[950,.58]}
 const custom=secured ? preserve[level] : target&&images>0?[Math.round(Math.min(profiles[level][0],(level==='small'?950:level==='strong'?600:400)+ratio*540)),Math.min(profiles[level][1],(level==='small'?.43:level==='strong'?.27:.16)+ratio*.32)]:profiles[level]
 const N=PDFName.of
 for(const [ref,obj] of doc.context.enumerateIndirectObjects()){
  if(!(obj instanceof PDFRawStream))continue
  const d=obj.dict,get=k=>d.get(N(k)),name=k=>String(d.lookup(N(k)))
  const filter=name('Filter').replace(/[\s\[\]]/g,'')
  if(name('Subtype')!=='/Image'){
   if(secured)continue
   if(!get('Filter')&&!get('DecodeParms')&&!get('F')&&obj.contents.length>512&&obj.contents.length<12000000){
    const data=zlibSync(obj.contents,{level:9})
    if(data.length+36<obj.contents.length){
     const dict=d.clone(doc.context)
     dict.set(N('Filter'),N('FlateDecode'));dict.set(N('Length'),PDFNumber.of(data.length))
     doc.context.assign(ref,PDFRawStream.of(dict,data))
    }
   }
   continue
  }
  if(['Decode','SMask','Mask','ImageMask','SMaskInData','F'].some(get))continue
  if(get('DecodeParms')&&String(d.lookup(N('DecodeParms'))?.lookup?.(N('Predictor'))||1)!=='1')continue
  const color=d.lookup(N('ColorSpace')),gray=String(color)==='/DeviceGray'
  if(!gray&&String(color)!=='/DeviceRGB'){
   if(String(color?.get?.(0))!=='/ICCBased')continue
   const profile=doc.context.lookup(color.get(1))
   if(String(profile?.dict?.lookup(N('N')))!=='3')continue
  }
  const w=+name('Width'),h=+name('Height')
  if(!w||!h||w*h>22000000||w*h<1600||obj.contents.length<1024)continue
  progress('PDF 그림 '+(++n)+'개 확인 중');await next()
  try{
   let r
   if(filter && filter!=='/DCTDecode' && filter!=='/FlateDecode')continue
   const contents=secured ? secured.decode(ref,obj.contents,+name('Length')) : obj.contents
   if(filter==='/DCTDecode')r=await photo(contents,level,true,custom)
   else if((filter==='/FlateDecode'||!get('Filter'))&&+name('BitsPerComponent')===8){
    const len=w*h*(gray?1:3)
    if(len>48000000)continue
    const src=get('Filter')?unzlibSync(contents,{out:new Uint8Array(len+1)}):contents
    if(src.length!==len)continue
    const c=document.createElement('canvas');c.width=w;c.height=h
    const ctx=c.getContext('2d'),pixels=ctx.createImageData(w,h),a=pixels.data
    for(let i=0,j=0;i<a.length;i+=4){
     a[i]=src[j++];a[i+1]=gray?a[i]:src[j++];a[i+2]=gray?a[i]:src[j++];a[i+3]=255
    }
    ctx.putImageData(pixels,0,0)
    const [edge,q]=custom,s=Math.min(1,edge/Math.max(w,h))
    const out=document.createElement('canvas')
    out.width=Math.max(1,Math.round(w*s));out.height=Math.max(1,Math.round(h*s))
    const x=out.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(c,0,0,out.width,out.height);c.width=1
    r={data:await bytes(await encode(out,'image/jpeg',q)),w:out.width,h:out.height};out.width=1
   }
   if(!r||r.data.length>=obj.contents.length)continue
   if(secured)r.data=secured.encode(ref,r.data)
   const dict=d.clone(doc.context)
   for(const [k,v] of [['Width',r.w],['Height',r.h],['Length',r.data.length],['BitsPerComponent',8]])dict.set(N(k),PDFNumber.of(v))
   dict.set(N('Filter'),N('DCTDecode'));dict.delete(N('DecodeParms'));dict.set(N('ColorSpace'),N('DeviceRGB'))
   const stream=PDFRawStream.of(dict,r.data)
   if(secured)secured.replace(ref,stream)
   else doc.context.assign(ref,stream)
   changed++
  }catch{}
 }
 progress('본문 압축 결과 정리 중')
 return {pages:doc.getPageCount(),data:secured ? secured.finish() : await doc.save({useObjectStreams:true}),summary:'본문 유지 · 그림 '+changed+'개 압축'}
}
async function raster(raw,level,progress,mono=false,ceiling=Infinity,signal){
 const pdf=await import('./pdf.min-Q5E5WFVI.js')
 pdf.GlobalWorkerOptions.workerSrc=new URL('pdf.worker.min.mjs',location.href).href
 const task=pdf.getDocument({data:raw.slice(),isEvalSupported:false,cMapUrl:new URL('cmaps/',location.href).href,cMapPacked:true,standardFontDataUrl:new URL('standard_fonts/',location.href).href,wasmUrl:new URL('wasm/',location.href).href})
 task.onPassword=send=>send(Error('encrypted'))
 let render,stop,deadline,total=0,reason
 const interrupted=new Promise((_,reject)=>{stop=()=>{reason=Error(signal?.aborted?'cancel':'페이지 처리 시간이 초과됐습니다. 본문 유지를 선택하세요.');reject(reason);render?.cancel()}})
 const timed=async promise=>{
  clearTimeout(deadline)
  deadline=setTimeout(stop,ceiling===Infinity?45000:12000)
  try{return await Promise.race([promise,interrupted])}finally{clearTimeout(deadline)}
 }
 signal?.addEventListener('abort',stop,{once:true})
 try{
 if(signal?.aborted)throw Error('cancel')
 const doc=await timed(task.promise),out=await PDFDocument.create(),[edge,q,dpi]=profiles[level]
 for(let i=1;i<=doc.numPages;i++){
  progress(i+' / '+doc.numPages+'쪽 불러오는 중',i-1,doc.numPages)
  const page=await timed(doc.getPage(i)),{width:w,height:h}=page.getViewport({scale:1})
  const vp=page.getViewport({scale:Math.min((mono?(level==="strong"?96:level==="max"?78:dpi):dpi)/72,(mono?(level==="strong"?1140:level==="max"?920:edge):edge)/Math.max(w,h))}),c=document.createElement('canvas')
  c.width=Math.ceil(vp.width);c.height=Math.ceil(vp.height)
  progress(i+' / '+doc.numPages+'쪽 그리는 중',i-1,doc.numPages)
  render=page.render({canvas:c,canvasContext:c.getContext('2d'),viewport:vp,background:'white'})
  await timed(render.promise);render=null
  progress(i+' / '+doc.numPages+'쪽 압축 중',i-1,doc.numPages)
  if(mono){
   const w2=c.width,h2=c.height,ctx=c.getContext('2d'),stride=Math.ceil(w2/8)
   const pix=ctx.getImageData(0,0,w2,h2).data,bits=new Uint8Array(stride*h2)
   for(let y=0;y<h2;y++)for(let x=0;x<w2;x++){
    const pos=4*(y*w2+x)
    if((pix[pos]*3+pix[pos+1]*6+pix[pos+2])>=1780)bits[y*stride+(x>>3)]|=128>>(x&7)
   }
   const stream=out.context.stream(zlibSync(bits,{level:9}),{Type:'XObject',Subtype:'Image',Width:w2,Height:h2,ColorSpace:'DeviceGray',BitsPerComponent:1,Filter:'FlateDecode'})
   const p=out.addPage([w,h]),ref=out.context.register(stream),key=p.node.newXObject('Scan',ref)
   const cmd=out.context.flateStream('q '+w.toFixed(4)+' 0 0 '+h.toFixed(4)+' 0 0 cm '+key.toString()+' Do Q')
   p.node.addContentStream(out.context.register(cmd))
  }else{
   const blob=await timed(encode(c,'image/jpeg',q))
   total+=blob.size
   if(total>=ceiling){c.width=1;page.cleanup();return null}
   const jpg=await out.embedJpg(await bytes(blob))
   out.addPage([w,h]).drawImage(jpg,{x:0,y:0,width:w,height:h})
  }
  c.width=1;page.cleanup()
  progress(i+' / '+doc.numPages+'쪽 완료',i,doc.numPages);await next()
 }
 progress('압축본 정리 중',doc.numPages,doc.numPages)
 return {data:await timed(out.save()),flat:true,summary:doc.numPages+'쪽 · '+(mono?'흑백 스캔':'이미지 PDF')}
 }finally{
  clearTimeout(deadline);signal?.removeEventListener('abort',stop)
  task.destroy().catch(()=>{})
 }
}
async function compressProtected(file, raw, level, strategy, progress, doc) {
  progress('보안 설정과 삽입 그림 확인 중')
  if (strategy === 'mono' || strategy === 'raster') {
    fail('보호된 PDF입니다. 자동 또는 본문 유지 방식을 선택하세요.')
  }
  const {protectedImages} = await import('./protected.js')
  const secured = await protectedImages(raw, doc)
  const result = await optimize(raw, level, progress, file, secured)
  if (result.data.length >= raw.length) fail('원본보다 작아지지 않았습니다. 더 높은 압축 단계를 선택하세요.')
  return {...result, ext:'pdf', protected:true, summary:'보안 설정과 ' + result.summary}
}

export async function shrink(file,level,strategy,progress,signal){
 const e=ext(file)
 let r,out=e
 if(e==='pdf'){
  const raw=await bytes(file)
  const check=await PDFDocument.load(raw,{ignoreEncryption:true,updateMetadata:false})
  if(check.isEncrypted)return compressProtected(file,raw,level,strategy,progress,check)
  const auto=strategy==='auto'&&['strong','max'].includes(level)
  if(strategy==='mono'||strategy==='raster'||strategy===true)r=await raster(raw,level,progress,strategy==='mono',Infinity,signal)
  else{
   r=await optimize(raw,level,progress,file,null,check)
   if(auto){
    progress('본문 유지 결과와 비교 중')
    const ceiling=Math.min(file.size,r.data.length)
    if(ceiling<=file.size*targets30[level]||file.size<=128*1024||file.size<=24576*r.pages){
     r.summary+=' · 전체 이미지 변환 생략'
    }else{
     try{
      const flat=await raster(raw,level,progress,false,ceiling,signal)
      if(flat&&flat.data.length<ceiling)r=flat
      else r.summary='본문 유지 · 이미지 변환보다 작거나 같은 용량'
     }catch(err){
      if(signal?.aborted||err.message==='cancel')throw Error('cancel')
      r.summary='이미지 비교 미완료 · 본문 유지 결과 사용'
     }
    }
   }
  }
 }else if(['hwpx','hwp'].includes(e))r=await hangul(file,level,progress)
 else{
  const pic=await photo(await bytes(file),level)
  if(pic){out=pic.type.split('/')[1].replace('jpeg','jpg');r={...pic,summary:pic.w+' × '+pic.h+' px · '+out.toUpperCase()}}
 }
 if(!r?.data||r.data.length>=file.size)fail('원본보다 작아지지 않았습니다. '+(e==='pdf'?'이미 압축된 문서나 글자 중심 PDF는 효과가 작습니다. 흑백 문서라면 흑백 스캔을 시도해 보세요.':'더 줄이면 품질만 낮아질 수 있어 원본을 유지합니다.'))
 return {...r,ext:out}
}
export function range(text,n){
 if(!text.trim())fail('쪽 번호를 입력하세요.')
 const values=new Set()
 for(const part of text.split(/[,，]/)){
  const m=part.trim().match(/^(\d+)(?:\s*[-~–]\s*(\d+))?$/)
  const a=+m?.[1],b=+(m?.[2]||a)
  if(!m||a<1||a>b||b>n)fail('1~'+n+'쪽 안에서 입력하세요. 예시 1, 3-5')
  for(let i=a-1;i<b;i++)values.add(i)
 }
 return [...values]
}
export async function loadPDF(file){
 try{
  const pdf=await PDFDocument.load(await bytes(file),{updateMetadata:false,ignoreEncryption:true})
  if(pdf.isEncrypted||pdf.context.trailerInfo.Encrypt)throw Object.assign(Error(),{protected55:true})
  return pdf
 }catch(err){
  const message=err.protected55?'보호 PDF입니다. 보호가 해제된 사본으로 다시 시도하세요.':'PDF를 열지 못했습니다. 파일 형식이나 손상 여부를 확인하세요.'
  throw Object.assign(Error('「'+file.name+'」 '+message),{protected55:!!err.protected55})
 }
}
export async function checkMerge55(files,el){
 for(const f of files){
  if(!el.isConnected)return
  const line=document.createElement('div')
  el.append(line)
  line.textContent=f.name+' · 확인 중…'
  try{
   if(f.size>180*1024*1024)throw Error()
   const doc=await loadPDF(f)
   line.textContent=f.name+' · '+doc.getPageCount()+'쪽'
  }catch(err){
   line.className='locked55'
   line.textContent=f.name+(err.protected55?' · 보호 PDF · 쪽수 확인 불가 · 병합 불가':' · 쪽수 확인 불가 · 파일을 확인하세요.')
  }
 }
}
export async function pages(files,mode,spec,unit,progress){
 const doc=await PDFDocument.create()
 const copy=async(d,src,indices)=>{for(const p of await d.copyPages(src,indices))d.addPage(p)}
 if(mode==='merge'){
  for(const [i,f] of files.entries()){
   progress('PDF 병합 중 · '+(i+1)+' / '+files.length);await next()
   const src=await loadPDF(f);await copy(doc,src,src.getPageIndices())
  }
 }else{
  const src=await loadPDF(files[0]),count=src.getPageCount()
  if(unit==='each'&&mode==='split'){
   const parts=Object.create(null)
   let total=0
   for(let i=0;i<count;i++){
    progress('쪽별 분리 중 · '+(i+1)+' / '+count)
    if(i%4===0)await next()
    const sub=await PDFDocument.create();await copy(sub,src,[i])
    const bytes=await sub.save()
    if((total+=bytes.length)>220e6)fail('분리한 파일 용량이 너무 큽니다. 범위를 나눠 추출하세요.')
    parts['page-'+String(i+1).padStart(4,'0')+'.pdf']=bytes
   }
   return {data:zipSync(parts,{level:0}),ext:'zip',summary:count+'개 PDF 파일'}
  }
  let indices=range(spec,count)
  if(mode==='delete'){const removed=new Set(indices);indices=src.getPageIndices().filter(i=>!removed.has(i))}
  if(!indices.length)fail('최소 한 쪽은 남겨 주세요.')
  await copy(doc,src,indices)
 }
 return {data:await doc.save(),ext:'pdf',summary:'총 '+doc.getPageCount()+'쪽'}
}

async function openReader(file){
 const pdf=await import('./pdf.min-Q5E5WFVI.js')
 pdf.GlobalWorkerOptions.workerSrc=new URL('pdf.worker.min.mjs',location.href).href
 const task=pdf.getDocument({data:await bytes(file),isEvalSupported:false,cMapUrl:new URL('cmaps/',location.href).href,cMapPacked:true,standardFontDataUrl:new URL('standard_fonts/',location.href).href,wasmUrl:new URL('wasm/',location.href).href})
 task.onPassword=()=>task.destroy()
 return task.promise
}
async function renderPage(page,edge){
 const base=page.getViewport({scale:1})
 const vp=page.getViewport({scale:edge/Math.max(base.width,base.height)})
 const c=document.createElement('canvas')
 c.width=Math.ceil(vp.width);c.height=Math.ceil(vp.height)
 await page.render({canvas:c,canvasContext:c.getContext('2d'),viewport:vp,background:'white'}).promise
 page.cleanup();return c
}
export async function thumbs(file,root,alive){
 const doc=await openReader(file)
 try{
 for(const el of root.querySelectorAll('[data-thumb]')){
  if(!alive())break
  const c=await renderPage(await doc.getPage(+el.dataset.thumb),170)
  if(alive())el.replaceChildren(c)
 }
 }finally{await doc.destroy()}
}
async function photos(files,layout,progress){
 const doc=await PDFDocument.create()
 for(const [i,f] of files.entries()){
  progress('사진 배치 중 · '+(i+1)+' / '+files.length)
  const img=await createImageBitmap(f)
  const c=document.createElement('canvas')
  const s=Math.min(1,3000/Math.max(img.width,img.height))
  c.width=Math.max(1,Math.round(img.width*s));c.height=Math.max(1,Math.round(img.height*s))
  const ctx=c.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,c.width,c.height)
  ctx.drawImage(img,0,0,c.width,c.height);img.close()
  const pic=await doc.embedJpg(await bytes(await encode(c,'image/jpeg',.91)))
  const pad=layout==='fit'?0:20
  const [w,h]=!pad?[c.width*.75,c.height*.75]:layout==='auto'&&c.width>c.height?[842,595]:[595,842]
  const ratio=Math.min((w-pad*2)/c.width,(h-pad*2)/c.height),width=c.width*ratio,height=c.height*ratio
  doc.addPage([w,h]).drawImage(pic,{x:(w-width)/2,y:(h-height)/2,width,height});c.width=1
 }
 return {data:await doc.save(),ext:'pdf',summary:files.length+'쪽 사진 PDF'}
}
function wordDoc(body){
 const xml='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
 const enc=s=>new TextEncoder().encode(xml+s)
 return zipSync({
 '[Content_Types].xml':enc('<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>'),
 '_rels/.rels':enc('<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>'),
 'word/document.xml':enc('<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>'+body+'<w:sectPr><w:pgSz w:w="11906" w:h="16838"/></w:sectPr></w:body></w:document>')
 })
}
export async function convert(mode,files,option,spec,order,progress){
 if(mode==='photos')return photos(files,option,progress)
 if(mode==='organize'){
  const src=await loadPDF(files[0]),doc=await PDFDocument.create()
  const list=order.filter(o=>!o.off)
  if(!list.length)fail('한 쪽 이상 남겨 주세요.')
  const copied=await doc.copyPages(src,list.map(o=>o.i))
  copied.forEach((p,i)=>{
   p.node.set(PDFName.of('Rotate'),PDFNumber.of((p.getRotation().angle+list[i].angle)%360))
   doc.addPage(p)
  })
  return {data:await doc.save(),ext:'pdf',summary:list.length+'쪽 · 순서와 회전 적용'}
 }
 const doc=await openReader(files[0])
 try{
 const indices=spec.trim()?range(spec,doc.numPages):Array.from({length:doc.numPages},(_,i)=>i)
 let total=0,body='',empty=0
 const parts={}
 for(const [k,i] of indices.entries()){
  progress('변환 중 · '+(k+1)+' / '+indices.length);await next()
  const page=await doc.getPage(i+1)
  if(mode==='word'){
   const {items}=await page.getTextContent()
   let lines=[],line='',y=null,x=0
   for(const t of items){
    if(!t.str&&!t.hasEOL)continue
    const [a,b,c,d,left,top]=t.transform
    if(y!==null&&Math.abs(top-y)>Math.max(2,t.height*.45)){lines.push(line);line=''}
    if(line&&left-x>t.height*.25)line+=' '
    line+=t.str;y=top;x=left+t.width
    if(t.hasEOL){lines.push(line);line='';y=null}
   }
   if(line)lines.push(line)
   if(!lines.join('').trim()){empty++;lines=['[원본 '+(i+1)+'쪽 · 추출 가능한 글자 없음]']}
   if(k)body+='<w:p><w:r><w:br w:type="page"/></w:r></w:p>'
   for(const text of lines)body+='<w:p><w:r><w:t xml:space="preserve">'+text.replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g,'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')+'</w:t></w:r></w:p>'
   page.cleanup()
  }else{
   const c=await renderPage(page,option==='jpg'?2200:2800)
   const data=await bytes(await encode(c,option==='jpg'?'image/jpeg':'image/png',.91));c.width=1
   if(indices.length===1)return {data,ext:option,summary:(i+1)+'쪽 이미지'}
   if((total+=data.length)>210e6)fail('이미지 용량이 큽니다. 쪽 범위를 나눠 주세요.')
   parts[String(k+1).padStart(4,'0')+'_'+(i+1)+'쪽.'+option]=data
  }
 }
 if(mode==='word'){
  if(empty===indices.length)fail('추출 가능한 글자가 없습니다. 스캔 문서는 문자 인식이 필요합니다.')
  return {data:wordDoc(body),ext:'docx',summary:(indices.length-empty)+'쪽 본문 추출'+(empty?' · 글자 없는 '+empty+'쪽 제외':'')}
 }
 return {data:zipSync(parts,{level:0}),ext:'zip',summary:indices.length+'개 이미지'}
 }finally{await doc.destroy()}
}

