import { readFileSync } from 'node:fs'
import { strict as assert } from 'node:assert'
import vm from 'node:vm'

const scripts = ['cards.js','rank.js','dag.js'].map(file => readFileSync(new URL(file,import.meta.url),'utf8'))
const scope = vm.createContext({URLSearchParams})
vm.runInContext(scripts.join('\n')+'\nthis.site={card,cards,graphFor,asHash,fromHash,recommend}',scope)
const {card,cards,graphFor,asHash,fromHash,recommend} = scope.site
const n = cards.nodes
assert.equal(n.length,183)
assert.equal(n.reduce((s,c)=>s+c.groups.reduce((t,g)=>t+g.targets.length,0),0),1313)
let cases=0,joins=0,explored=0
for (const seed of n) {
  for (const width of [3,4]) {
    const deck=[seed.id]
    const all=recommend(cards,deck,{coop:true}).map(r=>r.id)
    const seen=[]
    for(let page=0;page<Math.ceil(all.length/width);page++){
      const state={deck,depth:3,width,columns:width,page,coop:true}
      assert.equal(asHash(fromHash(asHash(state))),asHash(state))
      const g=graphFor(deck,state)
      cases++
      seen.push(...g.layers[1])
      const levels=new Map()
      g.layers.forEach((layer,i)=>layer.forEach(id=>{
        assert.ok(!levels.has(id));levels.set(id,i)
        assert.equal(card(id).hero,seed.hero)
        for(const route of g.routes.get(id)){
          assert.equal(route.ids.length,i)
          route.edges.forEach((e,j)=>assert.equal(e.to,route.ids[j]))
          if(i)assert.equal(route.ids.at(-1),id)
        }
        if(g.routes.get(id).length>1)joins++
      }))
      for(const edge of g.edges){
        assert.equal(levels.get(edge.to),levels.get(edge.from)+1)
        assert.ok(card(edge.source).groups.some(k=>k.targets.includes(edge.to)&&k.need===edge.reason))
        explored++
      }
    }
    assert.equal(all.join(','),seen.join(','))
  }
}
assert.equal(fromHash('#BAD').deck[0],'RUPTURE')
assert.equal(fromHash('#RUPTURE,ACROBATICS').deck.length,1)
assert.equal(fromHash('#RUPTURE,RUPTURE').deck.length,1)
assert.equal(graphFor(['RUPTURE']).routes.get('TEAR_ASUNDER').length,3)
assert.equal(graphFor(['RUPTURE','BLOODLETTING']).layers[1][0],'WHIRLWIND')
assert.equal(graphFor(['CORROSIVE_WAVE']).layers[1].join(','),'CALCULATED_GAMBLE,ACROBATICS,BACKFLIP,PREPARED')
assert.equal(graphFor(['CORROSIVE_WAVE','CALCULATED_GAMBLE','ACROBATICS']).layers[1][0],'TACTICIAN')
assert.ok(!graphFor(['RUPTURE']).ranked.some(r=>card(r.id).coop))
console.log({cases,joins,explored})
