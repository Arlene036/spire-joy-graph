'use strict'
const lookup = new Map(cards.nodes.map(n=>[n.id,n]))
const card = id => lookup.get(id)
const formatPath = ids => ids.map(id=>card(id).name).join(' → ')

// The overview reads the directed graph itself. Keep reverse edges, co-op
// cards and context-only starting points even if not available in a run.
const allEdges = cards.nodes.flatMap(n=>n.groups.flatMap(g=>
  g.targets.map((to,i)=>({from:n.id,to,reason:g.need,weight:g.prior[i]}))))
const bySource = new Map(cards.nodes.map(n=>[n.id,allEdges.filter(e=>e.from===n.id)]))
const byTarget = new Map(cards.nodes.map(n=>[n.id,allEdges.filter(e=>e.to===n.id)]))

// Place cards with shared neighbors near each other on each character's ring.
// This is only a drawing order. It never changes a priority or removes an edge.
function ringOrder(hero) {
  const ids=cards.nodes.filter(n=>n.hero===hero).map(n=>n.id)
  const links=new Map(ids.map(id=>[id,new Set([
    ...bySource.get(id).map(e=>e.to),...byTarget.get(id).map(e=>e.from)
  ])]))
  const pending=new Set(ids)
  const order=[]
  let next=hero==='I'?'RUPTURE':'CORROSIVE_WAVE'
  while(pending.size){
    pending.delete(next)
    order.push(next)
    const neighbors=links.get(next)
    let best=-1
    for(const id of pending) {
      const overlap=[...links.get(id)].filter(k=>neighbors.has(k)).length
      const score=overlap/Math.sqrt(links.get(id).size*neighbors.size)+(neighbors.has(id) ? .45 : 0)
      if(score>best){best=score;next=id}
    }
  }
  return order
}

// Projection for a selected deck. First layer = every eligible suggestion.
// Place each remaining card at its shortest distance, retaining ALL edges and
// histories that lead from one depth to the next. Cycles stay in the overview.
function graphFor(deck, {depth=1,coop=true}={}) {
  const anchor=deck.at(-1)
  const allowCoop=coop || deck.some(id=>card(id).coop)
  const ranked=recommend(cards,deck,{coop:allowCoop})
  const layers=[[anchor]],edges=[],seen=new Set(deck)
  const routes=new Map([[anchor,[{ids:[],edges:[],score:0}]]])
  if(!ranked.length) return {ranked,layers,edges,routes}
  layers.push([])
  for(const r of ranked) {
    const edge={from:anchor,to:r.id,reason:r.need,source:r.from,mods:r.mods,score:r.score,via:r.via}
    edges.push(edge);layers[1].push(r.id);seen.add(r.id)
    routes.set(r.id,[{ids:[r.id],edges:[edge],score:r.score}])
  }
  for(let level=2;level<=depth;level++) {
    const prev=layers.at(-1), incoming=new Map()
    for(const [index,parent] of prev.entries()){
      // Preserve the original per-history priority calculation. Every valid
      // parent→child edge survives, even for very low scores or large fan-in.
      const local=new Map()
      for(const route of routes.get(parent)){
        const path=[...deck,...route.ids]
        for(const r of recommend(cards,path,{coop:allowCoop})){
          if(seen.has(r.id))continue
          const via=r.via.find(v=>v.from===parent)
          if(!via)continue
          const score=.54*r.score+.46*via.base
          if(!(local.get(r.id)?.score>=score))
            local.set(r.id,{from:parent,source:parent,to:r.id,reason:via.need,score,index})
        }
      }
      for(const [id,e] of local){
        if(!incoming.has(id))incoming.set(id,[])
        incoming.get(id).push(e)
      }
    }
    if(!incoming.size)break
    // Mean parent position reduces crossings without trying n! permutations.
    const center=id=>incoming.get(id).reduce((s,e)=>s+e.index,0)/incoming.get(id).length
    const ordered=[...incoming.keys()].sort((a,b)=>center(a)-center(b))
    for(const id of ordered) {
      const paths=[]
      for(const e of incoming.get(id)){
        edges.push(e)
        for(const route of routes.get(e.from))
          paths.push({ids:[...route.ids,id],edges:[...route.edges,e],score:route.score+e.score})
      }
      routes.set(id,paths.sort((a,b)=>b.score-a.score))
      seen.add(id)
    }
    layers.push(ordered)
  }
  return {layers,edges,routes,ranked}
}

// Each candidate belongs to the most influential relation. The readout keeps
// every contributing card, including those from other groups.
function grouped(ranked){
  const groups=new Map()
  for(const r of ranked){
    const key=r.from+'|'+r.need
    if(!groups.has(key))groups.set(key,{source:r.from,need:r.need,ids:[]})
    groups.get(key).ids.push(r.id)
  }
  return [...groups.values()]
}

function asHash({deck,depth,coop,overview}) {
  const p=new URLSearchParams()
  if(overview)p.set('view','all')
  if(depth>1)p.set('depth',depth)
  if(coop===false)p.set('solo','1')
  return '#'+deck.join(',')+(p.size?'?'+p.toString():'')
}

function fromHash(hash) {
  const [parts,params]=hash.replace(/^#/,'').split('?')
  const p=new URLSearchParams(params)
  const ids=parts.split(',').slice(0,cards.nodes.length)
  const valid=ids.every(id=>lookup.has(id)&&card(id).hero===card(ids[0]).hero)&&new Set(ids).size===ids.length
  const deck=valid?ids:['RUPTURE']
  const depth=Number(p.get('depth'))
  return {deck,depth:[2,3].includes(depth)?depth:1,coop:p.get('solo')!=='1'||deck.some(id=>card(id).coop),overview:p.get('view')==='all'||parts==='all'}
}
