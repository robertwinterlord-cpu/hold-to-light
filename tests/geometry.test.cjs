'use strict'
// Run from any working directory with node --test tests/geometry.test.cjs
const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8')
const code = html.split('<script id="geometry">')[1].split('</script>')[0]
const {stock,slot,flip,pairs,gauge} = vm.runInNewContext(code + '\n;({stock,slot,flip,pairs,gauge})', {})
const same = (a,b) => assert.ok(Math.abs(a-b) < 1e-8, a+' ≠ '+b)
const steps = Array.from({length:17},(_,i)=>i/2 - 4)
const papers = []
for (const letter of [true,false]) for (const short of [true,false]) {
  for (const n of [6,8,10]) papers.push(stock(letter,short,n,0,0))
}

// The oracle uses physical sheet dimensions, independent of the application's flip function.
function view(p, x, y) {
  return p.shortEdge ? [x, (p.width===210 ? 297 : 279.4) - y] : [(p.height===297 ? 210 : 215.9)-x, y]
}

test('The flip exchanges columns for long edge, rows for short edge',()=>{
  for (const p of papers) for(let i=0;i<p.count;i++){
    const target = p.shortEdge ? p.count-2-(i-i%2)+i%2 : i^1
    const other = slot(p,target,false).center
    slot(p,i,true).center.forEach((v,d)=>same(v,other[d]))
    flip(p,...flip(p,...other)).forEach((v,d)=>same(v,other[d]))
  }
})
test('Partial sheets keep their vacant positions and start over at the next front',()=>{
  for(const p of papers) for(let n=1;n<=96;n++) {
    const fields = new Set()
    const offset = Math.floor((n-1)/p.count)*p.count
    for(let i=offset;i<n;i++){
      const front=slot(p,i,false), back=slot(p,i,true)
      assert.deepEqual(front,slot(p,i-offset,false))
      assert.deepEqual(back,slot(p,i-offset,true))
      const key=back.center.join(' ')
      assert(!fields.has(key))
      fields.add(key)
    }
    assert.equal(fields.size,n-offset)
  }
})
test('Both paper sizes, both flips, all sizes, all 289 pairs of translation errors',()=>{
  for (const setup of papers) for(const dx of steps) for(const dy of steps) {
    // Interpret the printer error as a shift observed from the front.
    const p = {...setup,x:-dx,y:-dy}
    for(let i=0;i<p.count;i++){
      const a=slot(p,i,false), b=slot(p,i,true)
      const [x,y]=view(p,...b.center)
      same(x+dx,a.center[0])
      same(y+dy,a.center[1])
      // Nothing lies in the outer 9 mm, including the worst corrected back.
      for (const {center:[u,v],w,h} of [a,b]){
        assert(u-w/2>=8.9999 && u+w/2<=p.width-8.9999)
        assert(v-h/2>=8.9999 && v+h/2<=p.height-8.9999)
      }
    }
  }
})
test('Each half-millimetre error has one straight pair of marks, independent of former corrections',()=>{
  for (const p of papers) for(const d of [0,1]) for(const drift of steps){
    const aligns=[]
    for (let i=-8;i<=8;i++){
      const a=gauge(p,Boolean(d),i,false)
      const back=gauge({...p,x:3,y:-3.5},Boolean(d),i,true)
      const b=view(p,...back)
      same(b[d]-a[d],i/2)
      same(b[1-d]-a[1-d],12)
      if(Math.abs(b[d]+drift-a[d])<.001) aligns.push(i/2)
    }
    assert.equal(aligns.length,1)
    same(aligns[0]+drift,0)
  }
})
test('Sub-step drift is removed to the nearest half millimetre',()=>{
  for(let centi=-400;centi<=400;centi++){
    const drift=centi/100
    for (const p of papers.slice(0,1)){
      const distance=k=>Math.abs(gauge(p,false,k,false)[0]-view(p,...gauge(p,false,k,true))[0]-drift)
      const best=steps.reduce((a,b)=>distance(2*a)<distance(2*b)?a:b)
      assert(Math.abs(drift+best)<=.25001)
    }
  }
})
test('Reject invalid quantities and calibration values, including blanks represented as NaN',()=>{
  for(const x of [NaN,Infinity,4.1,.25,-5,undefined,'0',null]){
    assert.throws(()=>stock(true,true,10,x,0))
    assert.throws(()=>stock(false,false,8,0,x))
  }
  for (const q of [3,5,7,9,11,8.4,NaN]) assert.throws(()=>stock(false,false,q,0,0))
})
test('Two columns accept Unicode text verbatim, mixed line endings and spreadsheet tabs',()=>{
  const input='  janela | window\r\n\r宇宙\tspace\n a|b\t c < d\n\n'+'🚣'.repeat(140)+' | 🙂'
  const actual=JSON.parse(JSON.stringify(pairs(input)))
  assert.deepEqual(actual,[['janela','window'],['宇宙','space'],['a|b','c < d'],['🚣'.repeat(140),'🙂']])
  assert.equal(pairs('a | b\n'.repeat(96)).length,96)
  for (const bad of ['a','a|b|c','|b','a |  ',' \n\r\n','x'.repeat(141)+' | y','a\tb\tc','a\tb\n'.repeat(97)]) {
    assert.throws(()=>pairs(bad))
  }
  assert.throws(()=>pairs('pass | first\n\n omits pair'),/Row 3/)
})
test('A very large paste is refused before line splitting',()=>{
  assert.throws(()=>pairs(" ╎ ".repeat(400000)),/smaller batch/)
  assert.throws(()=>pairs(" ".repeat(65536)+"x|y"),/65,536/)
  assert.equal(pairs(" ".repeat(65533)+"x|y")[0][0],"x")
  const row = "💧".repeat(140)
  assert.equal(pairs((row+"|"+row+"\r\n").repeat(96)).length,96)
})
test('The page works without imported assets or storage',()=>{
  assert.doesNotMatch(html,/(?:<script[^>]+src=|<iframe|@import|https?:\/\/|fetch\(|innerHTML|localStorage|document\.cookie)/i)
  assert.match(html,/item\.textContent = text/)
})
