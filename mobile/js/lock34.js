const U=Uint8Array,enc=new TextEncoder(),utf=s=>enc.encode(s.normalize('NFC')),random=n=>crypto.getRandomValues(new U(n))
const join=(...xs)=>{let a=new U(xs.reduce((s,x)=>s+x.length,0)),i=0;for(const x of xs){a.set(x,i);i+=x.length}return a}
const hexTable=Array.from({length:256},(_,i)=>i.toString(16).padStart(2,'0'))
function hex43(bytes){
 if(typeof bytes.toHex==='function')return bytes.toHex()
 let out=''
 for(const byte of bytes)out+=hexTable[byte]
 return out
}
const eq=(a,b)=>a.length===b.length&&a.reduce((d,v,i)=>d|(v^b[i]),0)===0
function fail(user){throw Object.assign(new Error(user),{user})}
const cryptoOK=()=>{if(!crypto.subtle)fail('현재 환경에서 암호화를 지원하지 않습니다. 암호 없이 저장하지 않았습니다.')}
const aes=key=>crypto.subtle.importKey('raw',key,'AES-CBC',false,['encrypt','decrypt'])
const crypt=async(key,iv,data,dec=false)=>new U(await crypto.subtle[dec?'decrypt':'encrypt']({name:'AES-CBC',iv},key,data))
const hash=async(data,n=256)=>new U(await crypto.subtle.digest('SHA-'+n,data))
const zero=new U(16)
async function hash6(pass,salt,user){
 let k=await hash(join(pass,salt,user)),i=0,last=255
 while(i<64||last>i-32){
  const unit=join(pass,k,user),data=new U(unit.length*64)
  for(let j=0;j<64;j++)data.set(unit,unit.length*j)
  const e=(await crypt(await aes(k.slice(0,16)),k.slice(16,32),data)).subarray(0,data.length)
  k=await hash(e,[256,384,512][e.subarray(0,16).reduce((s,x)=>s+x,0)%3])
  i++;last=e.at(-1)
 }
 return k.slice(0,32)
}
async function credential(pass,user,key){
 const salt=random(16),entry=join(await hash6(pass,salt.slice(0,8),user),salt)
 const kek=await aes(await hash6(pass,salt.slice(8),user))
 return [entry,(await crypt(kek,zero,key)).slice(0,32)]
}
async function transform(doc,key,reverse,P,skip){
 const {PDFDict,PDFArray,PDFString,PDFHexString,PDFRawStream,PDFStream,PDFName,PDFNumber,PDFInvalidObject}=P
 const convert=async a=>{
  if(reverse)return crypt(key,a.slice(0,16),a.slice(16),true)
  const iv=random(16);return join(iv,await crypt(key,iv,a))
 }
 async function walk(o){
  if(o instanceof PDFString||o instanceof PDFHexString)return PDFHexString.of(hex43(await convert(o.asBytes())))
  if(o instanceof PDFArray){for(let i=0;i<o.size();i++)o.set(i,await walk(o.get(i)))}
  if(o instanceof PDFDict){for(const [k,v] of o.entries())o.set(k,await walk(v))}
  if(o instanceof PDFInvalidObject)fail('손상된 PDF 객체가 있어 암호 사본을 만들 수 없습니다.')
  if(o instanceof PDFStream){
   const d=o.dict
   if(['/ObjStm','/XRef'].includes(String(d.get(PDFName.of('Type')))))fail('이 PDF의 압축 구조를 지원하지 않습니다.')
   await walk(d)
   const data=await convert(o.getContents())
   d.set(PDFName.of('Length'),PDFNumber.of(data.length))
   return PDFRawStream.of(d,data)
  }
  return o
 }
 const objects=doc.context.enumerateIndirectObjects()
 for(let i=0;i<objects.length;i+=32)await Promise.all(objects.slice(i,i+32).map(async([ref,o])=>{
  if(ref!==skip)doc.context.assign(ref,await walk(o))
 }))
}
async function pdfLock(blob,read,edit){
 const P=await import('./es-PQGHBJET.js')
 let doc=await P.PDFDocument.load(await blob.arrayBuffer(),{updateMetadata:false,ignoreEncryption:true})
 if(doc.isEncrypted)fail('이미 보호된 PDF입니다. 기존 암호를 겹쳐 설정할 수 없습니다.')
 if(doc.context.enumerateIndirectObjects().some(([,v])=>v instanceof P.PDFDict&&v.has(P.PDFName.of('ByteRange'))))fail('전자서명이 포함된 PDF는 서명 전 원본에서 설정하세요.')
 // Only round-trip files whose structural streams survived parsing.
 const structural=([,o])=>o instanceof P.PDFStream&&['/ObjStm','/XRef'].includes(String(o.dict.get(P.PDFName.of('Type'))))
 if(doc.context.enumerateIndirectObjects().some(structural)){
  const count=doc.getPageCount()
  const plain=await doc.save({useObjectStreams:false,updateFieldAppearances:false,addDefaultPage:false})
  doc=await P.PDFDocument.load(plain,{updateMetadata:false})
  if(doc.getPageCount()!==count||doc.context.enumerateIndirectObjects().some(structural))fail('페이지 구조를 보존할 수 없어 암호 사본을 저장하지 않았습니다.')
 }
 const key=random(32),cipher=await aes(key),hex=a=>P.PDFHexString.of(hex43(a)),ctx=doc.context
 const [u,ue]=await credential(utf(read),new U(),key)
 const [o,oe]=await credential(edit?utf(edit):random(32),u,key)
 const p=edit?-1324:-4,perms=random(16)
 new DataView(perms.buffer).setInt32(0,p,true);perms.fill(255,4,8);perms.set(utf('Tadb'),8)
 await transform(doc,cipher,false,P)
 const security=ctx.obj({Filter:'Standard',V:5,R:6,Length:256,P:p,EncryptMetadata:true,U:hex(u),UE:hex(ue),O:hex(o),OE:hex(oe),Perms:hex((await crypt(cipher,zero,perms)).slice(0,16)),CF:{StdCF:{CFM:'AESV3',AuthEvent:'DocOpen',Length:32}},StmF:'StdCF',StrF:'StdCF',MoaView34:edit?2:1})
 ctx.trailerInfo.Encrypt=ctx.register(security)
 const id=random(16);ctx.trailerInfo.ID=ctx.obj([hex(id),hex(id)])
 doc.catalog.set(P.PDFName.of('Version'),P.PDFName.of('2.0'))
 const data=await doc.save({useObjectStreams:false,updateFieldAppearances:false,addDefaultPage:false})
 data.set(utf('%PDF-2.0'))
 return new Blob([data],{type:'application/pdf'})
}
async function pdfOpen(file,ask){
 const P=await import('./es-PQGHBJET.js'),doc=await P.PDFDocument.load(await file.arrayBuffer(),{ignoreEncryption:true,updateMetadata:false})
 const ctx=doc.context,ref=ctx.trailerInfo.Encrypt,d=ctx.lookup(ref)
 if(!d?.has?.(P.PDFName.of('MoaView34')))return {file}
 const get=k=>d.get(P.PDFName.of(k)),bytes=k=>get(k).asBytes(),u=bytes('U'),edit=+String(get('P'))!==-4
 const empty=edit&&eq(await hash6(new U(),u.slice(32,40),new U()),u.slice(0,32))
 let reason=''
 for(;;){
  const v=await ask(edit,empty,reason)
  if(!v)return null
  const pass=utf(v.pass),owner=edit&&v.mode==='edit'
  const entry=owner?bytes('O'):u,extra=owner?u:new U()
  if(!eq(await hash6(pass,entry.slice(32,40),extra),entry.slice(0,32))){reason='암호가 일치하지 않습니다.';continue}
  const kek=await aes(await hash6(pass,entry.slice(40),extra)),wrapped=bytes(owner?'OE':'UE')
  const pad=await crypt(kek,wrapped.slice(16),new U())
  const key=await aes(await crypt(kek,zero,join(wrapped,pad),true))
  const perm=bytes('Perms'),clear=await crypt(key,zero,join(perm,await crypt(key,perm,new U())),true)
  if(!eq(clear.slice(8,12),utf('Tadb'))||new DataView(clear.buffer).getInt32(0,true)!==+String(get('P')))fail('PDF 보호 정보를 확인할 수 없습니다.')
  await transform(doc,key,true,P,ref)
  ctx.delete(ref);delete ctx.trailerInfo.Encrypt
  const data=await doc.save({useObjectStreams:false,updateFieldAppearances:false})
  return {file:new File([data],file.name,{type:'application/pdf'}),readonly:edit&&!owner}
 }
}
async function derive(pass,salt){
 const base=await crypto.subtle.importKey('raw',utf(pass),'PBKDF2',false,['deriveBits'])
 return new U(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt,iterations:600000},base,256))
}
async function box(key,iv,additionalData,data,dec=false){
 const k=await crypto.subtle.importKey('raw',key,'AES-GCM',false,['encrypt','decrypt'])
 return new U(await crypto.subtle[dec?'decrypt':'encrypt']({name:'AES-GCM',iv,additionalData},k,data))
}
const magic=utf('MOAVIEW34')
async function pack(blob,ext,read,edit){
 const flag=(read?1:0)+(edit?2:0),salt=random(16),iv=random(12),key=random(32)
 const head=join(magic,U.of(flag),salt,iv)
 const wrap=async(p,i)=>box(await derive(p,join(salt,U.of(i))),iv,head,key)
 const header=join(head,await wrap(read,1),edit?await wrap(edit,2):random(48))
 const type=utf(ext)
 return new Blob([header,await box(key,iv,header,join(U.of(type.length),type,new U(await blob.arrayBuffer())))],{type:'application/octet-stream'})
}
async function unpack(file,ask){
 const raw=new U(await file.arrayBuffer()),head=raw.slice(0,38),flag=head[9],salt=head.slice(10,26),iv=head.slice(26)
 if(!eq(head.slice(0,9),magic)||![1,2,3].includes(flag)||raw.length<152)fail('올바른 모아뷰 보호 파일이 아닙니다.')
 const edit=!!(flag&2)
 let reason=''
 for(;;){
  const v=await ask(edit,flag===2,reason)
  if(!v)return null
  const owner=edit&&v.mode==='edit',offset=owner?86:38
  let key
  try{key=await box(await derive(v.pass,join(salt,U.of(owner?2:1))),iv,head,raw.slice(offset,offset+48),true)}
  catch{reason='암호가 틀렸거나 파일이 손상됐습니다.';continue}
  const data=await box(key,iv,raw.slice(0,134),raw.slice(134),true)
  const ext=new TextDecoder().decode(data.slice(1,1+data[0]))
  if(!/^[a-z0-9]{1,12}$/i.test(ext)||ext==='moa')fail('지원하지 않는 형식입니다.')
  return {file:new File([data.slice(1+data[0])],file.name.slice(0,-4)+'.'+ext),readonly:edit&&!owner}
 }
}
export function fields(ext,was=false){
 return '<details class="lock34" '+(was?'open':'')+'><summary>암호 설정 <small>선택 사항</small></summary><div class="body34">'+
 (was?'<strong>새 암호를 입력하지 않으면 보호가 해제된 사본으로 저장됩니다.</strong>':'')+
 '<p>'+(ext==='pdf'?'PDF 형식으로 저장합니다. 편집 제한은 뷰어에 따라 다르게 적용됩니다.':'암호를 설정하면 모아뷰 전용 .moa 파일로 저장됩니다. 모아뷰의 파일 열기로 여세요.')+'</p>'+
 [['read34','열기 암호','문서를 읽을 때 필요'],['edit34','편집 암호','편집할 때 필요']].map(([id,t,sub])=>'<label><input type="checkbox" data-enable="'+id+'"> '+t+'<small>'+sub+'</small></label><div hidden class="pair34"><input type="password" disabled name="'+id+'" placeholder="'+t+'" aria-label="'+t+'" autocomplete="new-password"><input type="password" disabled name="'+id+'b" placeholder="한 번 더 입력" aria-label="'+t+' 확인" autocomplete="new-password"></div>').join('')+
 '<p>편집 암호만 설정하면 누구나 읽을 수 있습니다. 암호는 복구할 수 없습니다.</p><div class="warn34" role="alert"></div></div></details>'
}
export function bind(root,ext){
 const box=root.querySelector('.lock34')
 if(!box)return
 const toggles=[...box.querySelectorAll('[data-enable]')]
 const label=box.querySelector('summary small'),suffix=root.querySelector('.filename b')
 const update=()=>{
  const n=toggles.filter(t=>t.checked).length
  label.textContent=n?((toggles[0].checked?'열기':'')+(n===2?' + ':'')+(toggles[1].checked?'편집':'')+' 설정'):'선택 사항'
  if(suffix)suffix.textContent='.'+(n&&ext!=='pdf'?'moa':ext)
 }
 for(const t of toggles)t.addEventListener('change',()=>{
  const panel=t.parentElement.nextElementSibling;panel.hidden=!t.checked
  for(const i of panel.querySelectorAll('input')){i.disabled=!t.checked;i.value=''}
  if(t.checked)panel.firstChild.focus()
  update()
 })
 box.addEventListener('input',()=>box.querySelector('.warn34').textContent='')
 root.querySelector('form')?.addEventListener('submit',e=>{
  if(!values(root)){e.preventDefault();e.stopImmediatePropagation()}
 },true)
}
export function values(root){
 const box=root.querySelector('.lock34'),out={}
 if(!box)return out
 for(const t of box.querySelectorAll('[data-enable]')){
  if(!t.checked)continue
  const key=t.dataset.enable,i=box.querySelector('[name='+key+']'),p=i.value
  let msg=!p.trim()?'암호를 입력하세요.':utf(p).length>127?'암호는 한글 약 42자 또는 영문 127자까지 입력하세요.':p!==box.querySelector('[name='+key+'b]').value?'확인 암호가 일치하지 않습니다.':out.read34&&out.read34.normalize('NFC')===p.normalize('NFC')?'열기와 편집 암호를 다르게 설정하세요.':''
  if(msg){box.open=true;box.querySelector('.warn34').textContent=msg;i.focus();return null}
  out[key]=p
 }
 return out
}
export async function protect(blob,ext,{read34='',edit34=''}){
 if(!read34&&!edit34)return {blob,ext}
 cryptoOK()
 const pdf=ext==='pdf'
 try{
  const output=pdf?await pdfLock(blob,read34,edit34):await pack(blob,ext,read34,edit34)
  if(output.size>180*1024*1024)fail('암호화 후 180MB가 넘어 저장할 수 없습니다.')
  return {blob:output,ext:pdf?'pdf':'moa'}
 }catch(e){if(e.user)throw e;fail('암호화에 실패해 저장하지 않았습니다. 파일 형식과 보호 여부를 확인하세요.')}
}
export async function unlock(file,dialog){
 const moa=/\.moa$/i.test(file.name)
 if(!moa&&(!/\.pdf$/i.test(file.name)||!(await file.slice(-65536).text()).includes('/MoaView34')))return {file}
 cryptoOK()
 const ask=async(edit,empty,reason)=>{
  const html='<p>모아뷰 보호 문서</p>'+(edit?'<label>열기 방식<select name="mode"><option value="read">읽기 전용</option><option value="edit">편집 허용</option></select></label>':'')+'<label class="ask34"><span>열기 암호</span><input type="password" name="pass" autocomplete="off"></label><div role="alert" class="warn34">'+reason+'</div>'
  const v=await dialog('보호 문서 열기',html,'열기',root=>{
   const m=root.querySelector('select'),p=root.querySelector('[name=pass]')
   const sync=()=>{
    const editMode=m?.value==='edit'
    p.parentElement.hidden=!!empty&&!editMode
    p.parentElement.querySelector('span').textContent=editMode?'편집 암호':'열기 암호'
    p.value='';p.required=!p.parentElement.hidden
    if(p.required)p.focus()
   }
   if(m){m.onchange=sync;if(empty&&reason)m.value='edit'}
   sync()
  })
  return v
 }
 return moa?unpack(file,ask):pdfOpen(file,ask)
}
