'use strict'
// Each screen is a projection of the cyclic knowledge graph. The left node
// represents the cards already chosen. All arrows go to the next depth.
const lookup = new Map(cards.nodes.map(n=>[n.id,n]))
const card = id => lookup.get(id)
const formatPath = ids => ids.map(id=>card(id).name).join(' → ')

function graphFor(deck, {depth=2,width=4,page=0,coop=false}={}) {
  const anchor=deck.at(-1)
  const allowCoop=coop || deck.some(id=>card(id).coop)
  const ranked=recommend(cards,deck,{coop:allowCoop})
  const pages=Math.max(1,Math.ceil(ranked.length/width))
  const offset=Math.min(pages-1,Math.max(0,page))*width
  const first=ranked.slice(offset,offset+width)
  const layers=[[anchor]],edges=[],seen=new Set(deck)
  const routes=new Map([[anchor,[{ids:[],edges:[],score:0}]]])
  if(!first.length) return {ranked,pages,page:0,layers,edges,routes}
  layers.push([])
  for(const r of first) {
    const edge={from:anchor,to:r.id,reason:r.need,source:r.from,mods:r.mods,score:r.score}
    edges.push(edge);layers[1].push(r.id);seen.add(r.id)
    routes.set(r.id,[{ids:[r.id],edges:[edge],score:r.score}])
  }
  for(let level=2;level<=depth;level++) {
    const prev=layers.at(-1), candidates=[]
    for(const parent of prev) {
      // Only show genuine direct edges from this parent. When two routes
      // have merged, score the new edge under both histories independently.
      const local=new Map()
      for(const route of routes.get(parent)) {
        const path=[...deck,...route.ids]
        for(const r of recommend(cards,path,{coop:allowCoop})) {
          if(seen.has(r.id))continue
          const via=r.via.find(v=>v.from===parent)
          if(!via)continue
          const score=.54*r.score+.46*via.base
          if(!(local.get(r.id)?.score>=score))
            local.set(r.id,{from:parent,to:r.id,source:parent,reason:via.need,score})
        }
      }
      const sorted=[...local.values()].sort((a,b)=>b.score-a.score)
      sorted.forEach((e,i)=>{e.index=i;candidates.push(e)})
    }
    if(!candidates.length)break
    // Preserve one continuation per parent when possible, then favour
    // well-supported shared endpoints. Bound fan-in to keep arrows legible.
    const cap=width+(width>3?1:0)
    const picked=new Set(), connections=[]
    function wire(e) {
      if(connections.includes(e))return false
      if(!picked.has(e.to)&&picked.size>=cap)return false
      if(connections.filter(l=>l.to===e.to).length>=3)return false
      if(connections.filter(l=>l.from===e.from).length>=3)return false
      connections.push(e);picked.add(e.to)
      return true
    }
    for(const p of prev) candidates.filter(e=>e.from===p).some(wire)
    const quality=e=>e.score-.055*e.index
    candidates.sort((a,b)=>quality(b)-quality(a))
    for(const e of candidates) if(!picked.has(e.to)&&picked.size<cap)wire(e)
    for(const e of candidates) {
      if(connections.length>=Math.max(prev.length,picked.size)+Math.floor(width*.75))break
      if(picked.has(e.to)&&e.index<=3)wire(e)
    }
    const children=[...picked]
    // Exact crossing minimisation on a layer of at most five nodes.
    const sourcePos=connections.map(e=>prev.indexOf(e.from))
    let ordered=children, best=Infinity
    function perm(head,tail){
      if(tail.length){tail.forEach((id,i)=>perm([...head,id],tail.filter((_,j)=>j!==i)));return}
      let penalty=0
      const dest=connections.map(e=>head.indexOf(e.to))
      for(let i=0;i<dest.length;i++) {
        for(let j=0;j<i;j++) if((sourcePos[i]-sourcePos[j])*(dest[i]-dest[j])<0)penalty+=20
        penalty+=Math.abs((sourcePos[i]+.5)/prev.length-(dest[i]+.5)/head.length)
      }
      if(penalty<best){best=penalty;ordered=head}
    }
    perm([],children)
    for(const id of ordered) {
      const paths=[]
      for(const e of connections.filter(e=>e.to===id)){
        for(const route of routes.get(e.from))
          paths.push({ids:[...route.ids,id],edges:[...route.edges,e],score:route.score+e.score})
      }
      routes.set(id,paths.sort((a,b)=>b.score-a.score))
      seen.add(id)
    }
    layers.push(ordered);edges.push(...connections)
  }
  return {layers,edges,routes,ranked,pages,page:offset/width}
}

function asHash(state) {
  const {deck,depth,page,coop,columns}=state
  const p=new URLSearchParams()
  if(depth===3)p.set('depth','3')
  if(page>0)p.set('group',String(page+1))
  if(coop)p.set('coop','1')
  if(columns===3||columns===4)p.set('cols',columns)
  return '#'+deck.join(',')+(p.size?'?'+p.toString():'')
}

function fromHash(hash) {
  const [parts,params]=hash.replace(/^#/,'').split('?')
  const p=new URLSearchParams(params)
  const deck=parts.split(',').slice(0,cards.nodes.length)
  if(!deck.every(id=>lookup.has(id)&&card(id).hero===card(deck[0]).hero)||new Set(deck).size!==deck.length)
    return {deck:['RUPTURE'],depth:2,page:0,coop:false}
  const columns=Number(p.get('cols'))
  return {deck,depth:p.get('depth')==='3'?3:2,page:Math.max(0,Math.min(99,(Number(p.get('group'))||1)-1)|0),coop:p.get('coop')==='1',columns:[3,4].includes(columns)?columns:undefined}
}
