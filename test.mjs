import { readFileSync } from 'node:fs'
import { strict as assert } from 'node:assert'
import vm from 'node:vm'

const scripts = ['cards.js','rank.js','dag.js'].map(file => readFileSync(new URL(file,import.meta.url),'utf8'))
const scope = vm.createContext({URLSearchParams})
vm.runInContext(scripts.join('\n')+'\nthis.site={card,cards,graphFor,asHash,fromHash,recommend,allEdges,bySource,byTarget,ringOrder,grouped}',scope)
const {card,cards,graphFor,asHash,fromHash,recommend,allEdges,bySource,byTarget,ringOrder,grouped} = scope.site
const n = cards.nodes
const key=e=>e.from+'>'+e.to
const ids=arr=>Array.from(arr).sort().join(',')
assert.equal(n.length,183)
assert.equal(allEdges.length,1313)
assert.equal(new Set(allEdges.map(key)).size,allEdges.length)
const rings=['I','S'].flatMap(hero=>ringOrder(hero))
assert.equal(ids(rings),ids(n.map(c=>c.id)))
for(const index of [bySource,byTarget])
  assert.equal(ids(rings.flatMap(id=>index.get(id)).map(key)),ids(allEdges.map(key)))
let cases=0,joins=0,explored=0,direct=0
for(const seed of n){
  for(const coop of [false,true]){
    const deck=[seed.id]
    const g=graphFor(deck,{depth:3,coop})
    cases++
    const allowed=e=>coop||seed.coop||!card(e.to).coop
    const expected=bySource.get(seed.id).filter(allowed).map(e=>e.to)
    assert.equal(ids(g.layers[1]),ids(expected))
    assert.equal(ids(grouped(g.ranked).flatMap(x=>x.ids)),ids(expected))
    if(coop)direct+=g.layers[1].length
    const levels=new Map()
    g.layers.forEach((layer,i)=>layer.forEach(id=>{
      assert.ok(!levels.has(id));levels.set(id,i)
      assert.equal(card(id).hero,seed.hero)
      for(const route of g.routes.get(id)){
        assert.equal(route.ids.length,i)
        route.edges.forEach((e,j)=>{
          assert.equal(e.to,route.ids[j]);assert.equal(e.from,j?route.ids[j-1]:seed.id)
        })
        if(i)assert.equal(route.ids.at(-1),id)
      }
      if(g.routes.get(id).length>1)joins++
    }))
    // Independent reachability check for every layer, including all joins.
    const seen=new Set(deck)
    for(let step=1;step<=3;step++){
      const edges=(g.layers[step-1]||[]).flatMap(id=>bySource.get(id)).filter(e=>allowed(e)&&!seen.has(e.to))
      const valid=new Set(edges.map(e=>e.to))
      assert.equal(ids(g.layers[step]||[]),ids(valid))
      assert.equal(ids(g.edges.filter(e=>levels.get(e.to)===step).map(key)),ids(edges.map(key)))
      for(const id of valid)seen.add(id)
    }
    for(const e of g.edges){
      assert.equal(levels.get(e.to),levels.get(e.from)+1)
      assert.ok(card(e.source).groups.some(k=>k.targets.includes(e.to)&&k.need===e.reason))
      explored++
    }
    for(const depth of [1,2,3])for(const overview of [false,true]){
      const state={deck,depth,overview,coop:coop||seed.coop}
      assert.equal(asHash(fromHash(asHash(state))),asHash(state))
    }
  }
}
assert.equal(direct,1313)
assert.equal(fromHash('#BAD').deck[0],'RUPTURE')
assert.equal(fromHash('#RUPTURE,ACROBATICS').deck.length,1)
assert.equal(fromHash('#RUPTURE,RUPTURE').deck.length,1)
assert.equal(fromHash('#all').overview,true)
const old=fromHash('#RUPTURE?cols=3&group=3')
assert.equal(graphFor(old.deck,old).layers[1].length,17)
assert.equal(graphFor(['RUPTURE'],{coop:false}).layers[1].length,16)
assert.equal(graphFor(['CORROSIVE_WAVE']).layers[1].length,14)
assert.equal(graphFor(['RUPTURE','BLOODLETTING']).layers[1][0],'WHIRLWIND')
assert.equal(graphFor(['CORROSIVE_WAVE']).layers[1].slice(0,4).join(','),'CALCULATED_GAMBLE,ACROBATICS,BACKFLIP,PREPARED')
assert.equal(graphFor(['CORROSIVE_WAVE','CALCULATED_GAMBLE','ACROBATICS']).layers[1][0],'TACTICIAN')
for(const deck of [['RUPTURE','BLOODLETTING'],['DOMINATE','TAUNT','UPPERCUT'],['CORROSIVE_WAVE','CALCULATED_GAMBLE','ACROBATICS']]){
  const g=graphFor(deck,{depth:3})
  const expected=recommend(cards,deck,{coop:true}).map(r=>r.id)
  assert.equal(ids(g.layers[1]),ids(expected))
  assert.equal(ids(grouped(g.ranked).flatMap(x=>x.ids)),ids(expected))
  assert.ok(!g.ranked.some(r=>deck.includes(r.id)))
}
console.log({cases,direct,joins,explored})
