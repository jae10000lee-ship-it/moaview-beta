// Reuse the bundled PDF.js reader. Only the stream bytes of supported images
// are transformed. Text, annotations, ID, encryption dictionary and permissions
// stay byte-for-byte intact. The reader opens only without a user password.
const encoder = new TextEncoder()
const decoder = new TextDecoder('latin1')
const unsupported = '보안 설정을 유지하며 압축할 수 없는 PDF입니다. 편집 가능한 원본을 선택하세요.'

function check(condition) {
  if (!condition) throw new Error(unsupported)
}

function classicTable(raw) {
  const end = decoder.decode(raw.subarray(Math.max(0, raw.length - 1024)))
  const marker = /startxref\s+(\d+)\s+%%EOF\s*$/.exec(end)
  check(marker)
  const start = Number(marker[1])
  check(start > 0 && start < raw.length && raw.length - start < 12000000)
  const table = decoder.decode(raw.subarray(start))
  const header = /^xref\s+0\s+(\d+)[ \t]*\r?\n/.exec(table)
  check(header && +header[1] <= 200000)
  const rows = []
  const row = /(\d{10}) (\d{5}) ([nf]) ?\r?\n/y
  row.lastIndex = header[0].length
  for (let id = 0; id < Number(header[1]); id++) {
    const match = row.exec(table)
    check(match)
    if (match[3] === 'n') {
      const offset = +match[1]
      check(offset > 0 && offset < start)
      rows.push({id, offset, gen:+match[2], position:match.index})
    }
  }
  const trailer = table.slice(row.lastIndex)
  check(/^\s*trailer\b/.test(trailer) && !/\/(Prev|XRefStm)\b/.test(trailer))
  check(!/\/Linearized\b/.test(decoder.decode(raw.subarray(0,1024))))
  rows.sort((a,b) => a.offset - b.offset)
  return {start, rows, length:table.lastIndexOf('startxref')}
}

function rebuild(raw, table, replacements) {
  const {rows, start, length} = table
  const index = raw.slice(start, start + length)
  let size = rows[0].offset
  const chunks = [raw.subarray(0, size)]
  for (const [i, row] of rows.entries()) {
    const end = rows[i+1]?.offset ?? start
    check(end > row.offset)
    const replacement = replacements.get(row.id)
    if (replacement) {
      const header = decoder.decode(raw.subarray(row.offset, row.offset+48))
      check(header.startsWith(row.id + ' ' + row.gen + ' obj'))
    }
    const chunk = replacement || raw.subarray(row.offset, end)
    index.set(encoder.encode(String(size).padStart(10, '0')), row.position)
    size += chunk.length
    chunks.push(chunk)
  }
  const footer = encoder.encode('startxref\n' + size + '\n%%EOF\n')
  const output = new Uint8Array(size + index.length + footer.length)
  let position = 0
  for (const chunk of [...chunks, index, footer]) {
    output.set(chunk, position)
    position += chunk.length
  }
  return output
}

export async function protectedImages(raw, doc) {
  const table = classicTable(raw)
  const {LocalPdfManager, CipherTransform, bytesToString, stringToBytes} = await import('../pdf.worker.min.mjs')
  function read(data) {
    const manager = new LocalPdfManager({source:data, docId:'compress', evaluatorOptions:{isEvalSupported:false}})
    const pdf = manager.pdfDocument
    pdf.checkHeader()
    pdf.parseStartXRef()
    pdf.parse(false)
    check(pdf.xref.encrypt && pdf.numPages > 0)
    return pdf
  }
  const original = read(raw)
  const rows = new Map(table.rows.map(row => [row.id,row]))
  const replacements = new Map()
  function cipher(ref) {
    check(rows.get(ref.objectNumber)?.gen === ref.generationNumber)
    const transform = original.xref.encrypt.createCipherTransform(ref.objectNumber, ref.generationNumber)
    const StreamCipher = transform.StreamCipherConstructor
    return new CipherTransform(StreamCipher,StreamCipher)
  }
  for (const [, object] of doc.context.enumerateIndirectObjects()) {
    const dict = object.dict ?? object
    if (typeof dict.keys !== 'function') continue
    for (const key of dict.keys()) {
      if (String(key) === '/ByteRange') throw new Error('전자서명된 PDF입니다. 서명 전 원본을 선택하세요.')
    }
  }
  return {
    doc,
    decode(ref, contents, length) {
      // A final encrypted CR byte can be mistaken for the CR in a CRLF delimiter.
      // Read the exact declared byte count, including indirectly specified lengths.
      if (length !== contents.byteLength) {
        const offset = rows.get(ref.objectNumber).offset
        const header = decoder.decode(raw.subarray(offset,offset+65536))
        const stream = />>\s*stream[ \t]*\r?\n/.exec(header)
        check(stream && length > 0 && length < raw.length)
        const start = offset + stream.index + stream[0].length
        const end = start + length
        check(/^\s*endstream\b/.test(decoder.decode(raw.subarray(end,end+20))))
        contents = raw.subarray(start,end)
      }
      const StreamCipher = cipher(ref).StreamCipherConstructor
      return new StreamCipher().decryptBlock(contents, true)
    },
    encode(ref, data) {
      return stringToBytes(cipher(ref).encryptString(bytesToString(data)))
    },
    replace(ref, stream) {
      const prefix = encoder.encode(ref.toString().replace(/R$/, 'obj\n'))
      const suffix = encoder.encode('\nendobj\n')
      const output = new Uint8Array(prefix.length + stream.sizeInBytes() + suffix.length)
      output.set(prefix)
      const written = stream.copyBytesInto(output, prefix.length)
      output.set(suffix, prefix.length + written)
      replacements.set(ref.objectNumber,output)
    },
    finish() {
      if (!replacements.size) throw new Error('보호된 PDF에서 더 줄일 수 있는 그림을 찾지 못했습니다.')
      const output = rebuild(raw, table, replacements)
      const verified = read(output)
      check(verified.numPages === original.numPages)
      check(verified.xref.trailer.get('Encrypt').get('P') === original.xref.trailer.get('Encrypt').get('P'))
      check(verified.xref.trailer.get('ID')[0] === original.xref.trailer.get('ID')[0])
      return output
    }
  }
}
