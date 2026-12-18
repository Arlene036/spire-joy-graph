'use strict'
const el=id=>document.getElementById(id)
const label={I:'战士',S:'猎人',Power:'能力',Skill:'技能',Attack:'攻击',Ancient:'先古',Token:'生成',Basic:'初始',Rare:'稀有',Common:'普通',Uncommon:'罕见'}
const featured={I:['RUPTURE','BLOODLETTING','DOMINATE','SECOND_WIND','ASHEN_STRIKE','JUGGLING','VICIOUS','WHIRLWIND'],S:['CORROSIVE_WAVE','CALCULATED_GAMBLE','ACROBATICS','MASTER_PLANNER','KNIFE_TRAP','ACCURACY','ACCELERANT','GRAND_FINALE']}
const art={
  sword:'M20 3 14 4 6.5 13l4 4L20 8zM4 11l9 9M3 21l5-5m-6 3 3 3',
  dagger:'M21 3Q12 3 5 13l5 5Q19 11 21 3ZM4 11l9 9M8 16l-5 5m7-8L18 5',
  shield:'m12 3 8 3v6c0 4-3 7-8 10-5-3-8-6-8-10V6zM12 7v10',
  spark:'m12 2 2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5Z',
  help:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM9 9a3 3 0 1 1 4.2 2.8Q12 12.4 12 14m0 3h.01',
  search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6',
  share:'M13 5h5a4 4 0 0 1 0 8h-4m-4-2H6a4 4 0 0 0 0 8h5m-3-4 8-6',
  undo:'M9 5 3 11l6 6M3 11h12a6 6 0 0 1 6 6v2',
  route:'M8 5a2 2 0 1 1-4 0 2 2 0 0 1 4 0ZM6 7v10a3 3 0 0 0 3 3h7M6 13h5a3 3 0 0 0 3-3V8h3m4 0a2 2 0 1 1-4 0 2 2 0 0 1 4 0Zm-1 12a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z',
  play:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM10 8l6 4-6 4Z',
  left:'m15 6-6 6 6 6',right:'m9 6 6 6-6 6',next:'M3 12h17m-6-6 6 6-6 6',
  close:'M5 5 19 19M19 5 5 19',
  cards:'M9 3h10v15H9zM5 6 2 8l4 13 8-1'
}
const kinds={Power:'spark',Skill:'shield',Attack:'sword'}
const markup=key=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="'+art[key]+'"/></svg>'
function elem(tag,cls,txt){const n=document.createElement(tag);if(cls)n.className=cls;if(txt!=null)n.textContent=txt;return n}
function icon(key){const i=elem('i','icon');i.innerHTML=markup(key);return i}
function button(txt,cls,fn){const b=elem('button',cls,txt);b.type='button';b.onclick=fn;return b}
function emblem(n){
  const i=elem('i','emblem')
  const symbol=n.id==='RUPTURE'?'<path d="M33 9C29 20 16 31 18 42a14 14 0 0 0 28-2c0-11-10-19-13-31Z" fill="#b64237" stroke="#ffa684" stroke-width="1.4"/><path d="m35 21-10 16 8-1-3 14 10-18-8 1Z" fill="#ffdf9d"/>':n.id==='CORROSIVE_WAVE'?'<g fill="none" stroke="#82deb7" stroke-width="3.4" stroke-linecap="round"><path d="M13 31c19 5 14-22 36-10-11 0-8 19-17 21M14 39c14 5 13-7 19-11M14 46q8 5 18-1t17 0"/></g>':'<g transform="translate(14 14) scale(1.5)" stroke="currentColor" fill="none" stroke-width="1.4" stroke-linejoin="round"><path d="'+art[kinds[n.type]]+'"/></g>'
  i.innerHTML='<svg width="64" height="64" viewBox="0 0 64 64" aria-hidden="true"><g fill="none" stroke="currentColor"><circle cx="32" cy="32" r="26" opacity=".34"/><path d="M7 23A27 27 0 0 1 23 7M41 7a27 27 0 0 1 16 16m0 18a27 27 0 0 1-16 16m-18 0A27 27 0 0 1 7 41"/><path fill="currentColor" d="m32 1 2 4-2 4-2-4ZM1 32l4-2 4 2-4 2Zm54 0 4-2 4 2-4 2ZM32 55l2 4-2 4-2-4Z"/></g>'+symbol+'</svg>'
  return i
}
document.querySelectorAll('[data-icon]').forEach(i=>i.innerHTML=markup(i.dataset.icon))
let state=fromHash(location.hash)
let hero=card(state.deck[0]).hero
let graph,positions,preferred,currentRoute,toastTimer,oldWidth=0
const chosen=()=>card(state.deck[0])
function navigate(next){
  const hash=asHash(next)
  if(hash!==location.hash)history.pushState(null,'',hash)
  state=next
  render()
}
function setRoot(id) {
  el('search').value=''
  el('catalog').scrollTop=0
  document.body.classList.remove('open')
  if(el('dialog').open)el('dialog').close()
  navigate({...state,deck:[id],overview:false,depth:state.overview?1:state.depth,coop:state.overview||state.coop||card(id).coop})
  window.scrollTo(0,0)
}
function advance(ids) {
  if(el('dialog').open)el('dialog').close()
  navigate({...state,deck:[...state.deck,...ids]})
  window.scrollTo(0,0)
}
function library(){
  const q=el('search').value.trim().toLowerCase().replace(/\s/g,'')
  const rows=cards.nodes.filter(n=>n.hero===hero&&[n.name,n.role,n.id.replaceAll('_','')].some(s=>s.toLowerCase().includes(q))).sort((a,b)=>a.name.localeCompare(b.name,'zh-CN'))
  document.querySelectorAll('[data-hero]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.hero===hero))
  const fav=featured[hero].map(card).filter(n=>rows.includes(n))
  const groups=q?[['搜索结果',rows]]:[['常用起点',fav],...['Power','Attack','Skill'].map(t=>[label[t]+'牌',rows.filter(n=>n.type===t&&!fav.includes(n))])]
  const list=el('catalog');list.replaceChildren()
  for(const [heading,data] of groups) {
    list.append(elem('div','group-title',heading+'  ·  '+data.length))
    for(const n of data) {
      const b=button('', 'entry '+n.type,()=>setRoot(n.id))
      b.setAttribute('aria-current',String(state.deck[0]===n.id))
      b.setAttribute('aria-label','从'+n.name+'开始，'+n.role)
      b.append(icon(kinds[n.type]),elem('span','',n.name),elem('span','category',n.coop?'联机':['Basic','Ancient','Token'].includes(n.rarity)?label[n.rarity]:n.cost+' 费'))
      list.append(b)
    }
  }
  if(!rows.length)list.append(elem('p','muted','未找到这张牌，试试切换职业。'))
  el('coop').checked=state.overview||state.coop||state.deck.some(id=>card(id).coop)
  el('coop').disabled=state.overview||state.deck.some(id=>card(id).coop)
}
function header(){
  const n=chosen()
  document.title=state.deck.map(id=>card(id).name).join(' → ')+' · Spire Joy'
  el('root-title').textContent=n.name
  if(state.overview){
    document.title='完整图谱 · Spire Joy'
    el('root-title').textContent='完整图谱'
    el('meta').textContent=cards.nodes.length+' 个节点 · '+allEdges.length.toLocaleString('en-US')+' 条有向关联'
    el('lead').textContent='含联机与生成牌。指向牌名高亮前后关联，点击展开全部后续。'
  }
  el('overview').setAttribute('aria-pressed',String(state.overview))
  const line=el('crumbs');line.replaceChildren()
  state.deck.forEach((id,i)=>{
    if(i)line.append(icon('right'))
    const name=card(id).name
    const b=i===state.deck.length-1?elem('span','',name):button(name,'plain',()=>navigate({...state,deck:state.deck.slice(0,i+1)}))
    line.append(b)
  })
  el('undo').disabled=state.deck.length<2
  document.querySelectorAll('[data-depth]').forEach(b=>b.setAttribute('aria-pressed',!state.overview&&Number(b.dataset.depth)===state.depth))
}
function vertex(id,level){
  const n=card(id),isRoot=level===0,combined=isRoot&&state.deck.length>1
  const b=button('','node '+n.type+(isRoot?' root':''),()=>isRoot?showDeck():level===1?advance([id]):showRoutes(id))
  b.dataset.id=id
  b.setAttribute('aria-label',(isRoot?'查看已选牌组':level===1?'加入':'查看路线')+' '+n.name+'，'+n.role)
  const words=elem('span','words')
  const name=combined?chosen().name+' +'+(state.deck.length-1):n.name
  const note=combined?'最新加入 · '+n.name:n.role
  words.append(elem('span','name',name),elem('small','',note))
  b.append(isRoot?emblem(combined?chosen():n):icon(kinds[n.type]),words,elem('span','fee',n.cost))
  // Removing a focused node during redraw dispatches blur synchronously.
  // Its old handlers must never operate on a new set of edges.
  const owner=graph
  const trace=()=>{if(owner===graph)highlight(isRoot?preferred:owner.routes.get(id)[0],id)}
  const restore=()=>{if(owner===graph)highlight(preferred)}
  b.onpointerenter=e=>{if(e.pointerType!=='touch')trace()}
  b.onfocus=trace
  b.onpointerleave=restore
  b.onblur=restore
  return b
}
let zoom=1
const ringOrders={I:ringOrder('I'),S:ringOrder('S')}

function drawAtlas(){
  const host=el('rings')
  host.replaceChildren()
  el('atlas-note').textContent='指向牌名查看它的所有关联，点击牌名展开后续选项。'
  for(const hero of ['I','S']){
    const ids=ringOrders[hero]
    const group=elem('section','ring-panel')
    const network=elem('div','network')
    const svg=wiresvg('svg',{viewBox:'0 0 560 560','aria-hidden':'true'})
    const edges=ids.flatMap(id=>bySource.get(id))
    group.append(elem('h2','',label[hero]+' · '+ids.length+' 个节点 · '+edges.length+' 条关联'),network)
    host.append(group)
    network.append(svg)
    const nodes=new Map(),wires=[]
    // The two directions have distinct ports, so a→b cannot cover b→a.
    for(const [i,id] of ids.entries()){
      const angle=360*i/ids.length-90, t=angle*Math.PI/180
      const cos=Math.cos(t), sin=Math.sin(t),left=cos<0
      const xy=(r,side=0)=>[280+r*cos-side*sin,280+r*sin+side*cos]
      const n=card(id)
      const b=button(n.name,'ring-card '+n.type,()=>setRoot(id))
      const [x,y]=xy(198)
      b.setAttribute('aria-label',label[hero]+' · 展开'+n.name+'的全部后续选项')
      b.title=n.name+' · '+n.role+' · 后续 '+bySource.get(id).length+' 张 · 前置 '+byTarget.get(id).length+' 张'
      b.dataset.id=id
      Object.assign(b.style,{left:x/5.6+'%',top:y/5.6+'%',transformOrigin:left?'100% 50%':'0 50%',
        transform:'translate('+(left?'-100%':'0')+',-50%) rotate('+(left?angle+180:angle)+'deg)'})
      const [cx,cy]=xy(192)
      svg.append(wiresvg('circle',{cx,cy,r:2.6,class:'dot '+n.type}))
      nodes.set(id,{b,xy,t})
      network.append(b)
    }
    const overlay=wiresvg('g',{})
    for(const e of edges){
      const a=nodes.get(e.from),b=nodes.get(e.to)
      const bend=142-60*Math.abs(Math.sin((a.t-b.t)/2))
      const path=wiresvg('path',{d:'M'+a.xy(189,2.2)+' C'+a.xy(bend,2.2)+' '+b.xy(bend,-2.2)+' '+b.xy(188,-2.2),
        class:'wire','stroke-width':.35+e.weight*.7,'data-source':e.from,'data-target':e.to})
      const title=wiresvg('title',{})
      title.textContent=formatPath([e.from,e.to])+' · '+e.reason
      path.append(title)
      svg.append(path)
      wires.push({e,path})
    }
    svg.append(overlay)
    const note=el('atlas-note')
    let active
    function spotlight(id){
      if(id===active)return
      active=id
      overlay.replaceChildren()
      network.classList.toggle('has-focus',!!id)
      const out=new Set(),into=new Set()
      if(id)for(const {e,path} of wires){
        if(e.from!==id&&e.to!==id)continue
        const outgoing=e.from===id
        if(outgoing)out.add(e.to)
        else into.add(e.from)
        const target=nodes.get(e.to)
        const edge=wiresvg('g',{class:outgoing?'outgoing':'incoming'})
        edge.append(wiresvg('path',{d:path.getAttribute('d'),'stroke-width':.75+e.weight*1.35}),
          wiresvg('polygon',{points:[target.xy(190,-2.2),target.xy(182,-5.4),target.xy(182,1)].join(' ')}))
        overlay.append(edge)
      }
      for(const [key,n] of nodes){
        n.b.classList.toggle('origin',key===id)
        n.b.classList.toggle('outgoing',out.has(key))
        n.b.classList.toggle('incoming',into.has(key))
      }
      note.textContent=id?card(id).name+' · '+card(id).role+'　后续 '+out.size+' 张　前置 '+into.size+' 张':'指向牌名查看它的所有关联，点击牌名展开后续选项。'
    }
    for(const [id,{b}] of nodes){
      b.onpointerenter=e=>{if(e.pointerType!=='touch')spotlight(id)}
      b.onfocus=()=>spotlight(id)
      b.onblur=()=>spotlight()
      b.onpointerleave=()=>{if(document.activeElement!==b)spotlight()}
    }
  }
  sizeAtlas(1)
}
function sizeAtlas(value){
  const frame=el('atlas-scroll')
  const host=el('rings')
  const cx=(frame.scrollLeft+frame.clientWidth/2)/Math.max(frame.scrollWidth,1)
  const cy=(frame.scrollTop+frame.clientHeight/2)/Math.max(frame.scrollHeight,1)
  zoom=Math.max(1,Math.min(3,value))
  frame.classList.toggle('zoomed',zoom>1)
  const cols=frame.clientWidth>=890?2:1
  const limit=cols===2?Math.max(510,window.innerHeight-360):740
  const base=Math.min(limit,740,(frame.clientWidth-2)/cols)
  host.style.gridTemplateColumns='repeat('+cols+', '+Math.floor(base*zoom)+'px)'
  el('out').disabled=zoom<=1
  el('in').disabled=zoom>=3
  el('fit').textContent=zoom===1?'还原':Math.round(zoom*100)+'%'
  frame.scrollLeft=zoom===1?0:cx*frame.scrollWidth-frame.clientWidth/2
  frame.scrollTop=zoom===1?0:cy*frame.scrollHeight-frame.clientHeight/2
}

function layout(){
  const frame=el('map-scroll')
  const cv=el('canvas')
  oldWidth=el('map').parentElement.clientWidth
  el('map').hidden=el('explain').hidden=state.overview
  el('atlas').hidden=!state.overview
  if(state.overview){drawAtlas();return}
  graph=graphFor(state.deck,state)
  el('lead').textContent=chosen().note||chosen().role
  const n=chosen()
  const coopCount=graph.ranked.filter(r=>card(r.id).coop).length
  el('meta').textContent=[label[n.hero],label[n.type],n.cost+' 费',n.coop?'联机':label[n.rarity],
    '下一张共 '+graph.ranked.length+' 张'+(coopCount?'（含 '+coopCount+' 张联机牌）':'')].join(' · ')
  const {layers,ranked}=graph
  positions=new Map()
  cv.classList.toggle('direct',state.depth===1)
  cv.classList.toggle('multi',state.depth>1)
  cv.style.minWidth=state.depth===1?'0':(layers.length*210-20)+'px'
  el('vertices').replaceChildren()
  el('columns').replaceChildren()
  const w=cv.clientWidth
  if(!w)return
  function place(id,level,cx,cy,width){
    const b=vertex(id,level)
    if(level&&card(id).coop)b.querySelector('.name').append(elem('span','coop-badge','联机'))
    Object.assign(b.style,{left:cx+'px',top:cy+'px',width:width+'px'})
    el('vertices').append(b)
    positions.set(id,{cx,cy,b,w:width,level})
  }
  function caption(text,x,y,width,cls=''){
    const title=elem('div','col '+cls,text)
    Object.assign(title.style,{left:x+'px',top:y+'px',width:width+'px'})
    el('columns').append(title)
    return title
  }
  const root=layers[0][0]
  if(state.depth===1){
    const groups=grouped(ranked)
    // Balance whole groups, keeping their order and never cutting a group.
    const narrow=w<650
    const gap=narrow?50:46
    const height=g=>g.ids.length*gap+34
    const sum=gs=>gs.reduce((n,g)=>n+height(g),0)
    let cut=groups.length,delta=Infinity
    if(!narrow)for(let i=1;i<groups.length;i++){
      const cost=Math.abs(sum(groups.slice(0,i))-sum(groups.slice(i)))
      if(cost<delta){delta=cost;cut=i}
    }
    const sides=[groups.slice(0,cut),groups.slice(cut)]
    const stacked=narrow||!sides[1].length
    cv.classList.toggle('stack',stacked)
    const rootW=stacked?Math.min(235,w-38):Math.min(185,w*.2)
    const bw=stacked?Math.min(w-50,425):Math.min(342,(w-rootW)*.39)
    const h=Math.max(stacked?0:314,...sides.map(sum))
    const top=stacked?109:12
    const full=top+h+12
    cv.style.height=full+'px'
    place(root,0,w/2,stacked?53:full/2,rootW)
    for(const [side,gs] of sides.entries()){
      let y=top+(h-sum(gs))/2
      const cx=stacked?w/2+14:side?w-bw/2-15:bw/2+15
      for(const group of gs){
        const prefix=state.deck.length>1?card(group.source).name+' · ':''
        const title=caption(prefix+group.need,cx,y,bw,'need')
        title.title=title.textContent
        y+=27
        for(const id of group.ids){
          place(id,1,cx,y+gap/2,bw)
          y+=gap
        }
        y+=7
      }
    }
  }else{
    cv.classList.remove('stack')
    const gap=window.matchMedia('(pointer:coarse)').matches?46:34,pad=16,count=layers.length
    cv.style.setProperty('--row-height',(gap-5)+'px')
    const bw=Math.min(230,(w-2*pad)/(count+(count-1)*.35))
    const h=Math.max(336,Math.max(...layers.map(x=>x.length))*gap+56)
    cv.style.height=h+'px'
    for(const [level,items] of layers.entries()){
      const cx=count===1?w/2:pad+bw/2+(w-pad*2-bw)*level/(count-1)
      const label=level?['','下一张','第二步','第三步'][level]+' · '+items.length:
        state.deck.length>1?'当前牌组':'起始牌'
      caption(label,cx,13,bw,'layer')
      for(const [index,id] of items.entries()){
        const cy=24+h/2+(index-(items.length-1)/2)*gap
        place(id,level,cx,cy,bw)
      }
    }
  }
  for(const p of positions.values())p.h=p.b.offsetHeight
  drawEdges()
  frame.scrollLeft=0
  frame.scrollTop=(frame.scrollHeight-frame.clientHeight)/2
  el('empty').hidden=ranked.length>0
  el('range').textContent='下一张共 '+ranked.length+' 张'+(state.depth>1?' · '+graph.edges.length+' 条路线连线':'')
  el('hint').textContent=state.depth===1?'点击任意候选加入牌组。分组显示主要配合，线越粗，当前规则给出的优先级越高。':
    '各层显示首次到达的牌，点击第二、三步的牌查看通往它的所有最短路线。完整图谱保留反向和跨层关联。'
  const paths=[...graph.routes.values()].flat().filter(r=>r.ids[0]===layers[1]?.[0])
  preferred=paths.sort((a,b)=>b.ids.length-a.ids.length||b.score-a.score)[0]
  highlight(preferred)
}
function wiresvg(tag,attrs) {
  const item=document.createElementNS('http://www.w3.org/2000/svg',tag)
  for(const [key,val] of Object.entries(attrs))item.setAttribute(key,String(val))
  return item
}
function drawEdges(){
  const svg=el('links')
  svg.replaceChildren()
  const stacked=el('canvas').classList.contains('stack')
  const ports=new Map()
  for(const e of graph.edges){
    for(const key of ['from','to']){
      const p=positions.get(e[key]),q=positions.get(e[key==='to'?'from':'to'])
      const side=p.cx<q.cx?'right':'left'
      const port=e[key]+'-'+side
      if(!ports.has(port))ports.set(port,[])
      ports.get(port).push({e,key,y:q.cy,p})
    }
  }
  for(const tied of ports.values()){
    tied.sort((a,b)=>a.y-b.y)
    tied.forEach(({e,key,p},i)=>{
      const spacing=Math.min(13,(p.h-12)/tied.length)
      e[key+'Y']=p.cy+(i-(tied.length-1)/2)*spacing
    })
  }
  for(const e of graph.edges){
    const a=positions.get(e.from), b=positions.get(e.to)
    const dir=b.cx>a.cx?1:-1
    const start=a.cx+dir*(a.w/2+1),end=b.cx-dir*(b.w/2+3)
    const sy=e.fromY,ey=e.toY,d=(end-start)*.43
    const track=b.cx-b.w/2-23
    const line=stacked?
      'M'+a.cx+','+(a.cy+a.h/2)+' v9 H'+track+' V'+(ey-6)+' q0,6 6,6 H'+(end-5):
      'M'+start+','+sy+' C'+(start+d)+','+sy+' '+(end-d)+','+ey+' '+(end-dir*5)+','+ey
    const group=wiresvg('g',{'data-source':e.source,'data-target':e.to})
    group.style.setProperty('--weight',(.52+e.score*2.5).toFixed(2))
    group.append(wiresvg('path',{d:line}),wiresvg('polygon',{points:[[end,ey],[end-dir*7,ey-3.5],[end-dir*7,ey+3.5]].join(' '),class:'tip'}))
    svg.append(group)
    e.mark=group
  }
}

function highlight(route,focus){
  if(!route){el('readout').replaceChildren();el('videos').hidden=true;return}
  currentRoute=route
  const list=focus?graph.routes.get(focus):[route]
  const used=new Set(list.flatMap(r=>r.edges))
  if(focus)for(const edge of graph.edges)if(edge.from===focus)used.add(edge)
  const lit=new Set([...used].map(e=>e.to))
  for(const edge of graph.edges)edge.mark.setAttribute('class',used.has(edge)?'lit':focus?'faint':'')
  for(const edge of used)el('links').append(edge.mark)
  for(const [id,p] of positions) {
    p.b.classList.toggle('active',lit.has(id))
    p.b.classList.toggle('selected',id===focus)
  }
  const note=el('readout'),chain=elem('div','chain')
  note.replaceChildren()
  if(route.edges.length){
    chain.append(elem('strong','',card(route.edges[0].source).name))
    for(const e of route.edges){
      const reason=elem('span','relation',e.reason)
      reason.append(icon('next'))
      chain.append(reason,elem('strong','',card(e.to).name))
    }
    const info=list.length>1?'共有 '+list.length+' 条路线汇合到这里，点击查看每条路线。':route.edges[0].mods.map(m=>m.why).join(' · ')||card(route.ids.at(-1)).role
    note.append(chain,elem('p','',info))
    const first=route.edges[0]
    if(first.via.length>1)note.append(elem('p','',first.via.map(v=>card(v.from).name+' · '+v.need).join('　/　')))
  }else note.append(elem('p','',chosen().role))
  el('videos').hidden=!clipIds().length
}

function dialog(title) {
  el('dialogtitle').textContent=title
  const body=el('dialogbody')
  body.replaceChildren()
  if(!el('dialog').open)el('dialog').showModal()
  el('dialog').scrollTop=0
  return body
}
function showDeck(){
  const body=dialog('已选牌组')
  body.append(elem('p','',formatPath(state.deck)))
  for(const id of state.deck){
    const n=card(id)
    body.append(elem('h3','',n.name+' · '+n.cost+' 费'),elem('p','',n.note||n.role))
  }
  const options=elem('div','row-actions')
  options.append(button('改选起点','gold',()=>{el('dialog').close();openLibrary()}))
  if(state.deck.length>1)options.append(button('只保留起始牌','',()=>setRoot(state.deck[0])))
  body.append(options)
}
function showRoutes(id){
  const n=card(id),routes=graph.routes.get(id)
  const body=dialog('通往'+n.name+'的路线')
  body.append(elem('p','',n.note||n.role),elem('h3','',routes.length+' 条可选路线 · 点击加入整条路径'))
  for(const r of routes){
    const path=button(formatPath([r.edges[0].source,...r.ids]),'option',()=>advance(r.ids))
    path.append(elem('small','',r.edges.map(e=>e.reason).join(' → ')))
    body.append(path)
  }
  const row=elem('div','row-actions')
  row.append(button('只加入'+n.name,'',()=>advance([id])),button('以此牌为起点','',()=>setRoot(id)))
  body.append(row)
}
function clipIds(){
  const ids=[...state.deck,...(currentRoute?.ids||[])]
  const priority=key=>cards.clips[key].observed?.some(id=>ids.includes(id))?1:0
  return [...new Set(ids.flatMap(id=>card(id).clips))].sort((a,b)=>priority(b)-priority(a))
}
function videos(){
  const body=dialog('真人实况 · 相关片段')
  const ids=[...state.deck,...(currentRoute?.ids||[])]
  body.append(elem('p','',formatPath(ids)),elem('p','muted','这些录像供对照玩法。只有明确可辨认的牌才标注为画面可见。无法从实战片段推断完整抓牌顺序。'))
  for(const key of clipIds()){
    const c=cards.clips[key],item=elem('div','clip')
    const t=Math.floor(c.seconds/60)+':'+String(c.seconds%60).padStart(2,'0')
    const visible=ids.filter(id=>c.observed?.includes(id)).map(id=>card(id).name)
    const link=elem('a','',c.player+' · '+t+' ↗')
    link.href=c.url;link.target='_blank';link.rel='noopener noreferrer'
    item.append(link,elem('small','',visible.length?'画面可见 '+visible.join('、'):'相关玩法'),elem('p','',c.detail))
    body.append(item)
  }
}
function about(){
  const body=dialog('关于构筑图谱')
  const items=[
    ['下一张','所有候选按主要配合分组，组内按规则优先级排列。点击候选加入当前牌组。切换「包含联机牌」可只看单人候选。'],
    ['两步与三步','每张牌放在从当前牌组出发最早能到达的那一层，保留所有连接相邻层的前向箭头。选中后重新计算。'],
    ['完整图谱','两个圆展示所有卡牌和原始有向关联，含联机牌与双向关联。指向牌名可查看它推荐哪些牌，以及哪些牌会推荐它。点击牌名展开所有后续。'],
    ['怎样理解排序','线的粗细表示规则给出的配合强度。第一步综合起始牌、最新选择和当前牌组的功能缺口。后续连线综合路径上的牌组与原始配合权重。金线突出一条可行路线。权重未经胜率校准，未计入血量、敌人、商店价格和升级差异。'],
    ['牌池与实况','《杀戮尖塔 2》v0.115.0，战士 90 张、猎人 91 张，另含小刀与巨石。1,313 条有向关联。初始、先古和生成牌可以作为起点。参考 22 份真人实况记录，部分为旧版本。配合与权重是设计假设，未经玩家样本校准。'],
    ['分享','分享路线会复制当前拿牌顺序、查看范围和联机选项的链接。全站在浏览器中计算，无需登录。Spire Joy 是玩家制作的非官方工具。']
  ]
  for(const [title,txt] of items)body.append(elem('h3','',title),elem('p','',txt))
}
async function share(){
  const url=(location.protocol==='file:'?'https://arlene036.github.io/spire-joy-graph/':location.href.split('#')[0])+asHash(state)
  try {
    await navigator.clipboard.writeText(url)
    el('toast').textContent='已复制当前路线链接'
    el('toast').hidden=false
    clearTimeout(toastTimer)
    toastTimer=setTimeout(()=>el('toast').hidden=true,2400)
  }catch{
    const body=dialog('分享路线')
    body.append(elem('p','',formatPath(state.deck)))
    const input=elem('input','share-input')
    input.value=url;input.readOnly=true;input.setAttribute('aria-label','复制这条路线的链接')
    body.append(input);input.focus();input.select()
  }
}
function openLibrary(){
  if(matchMedia('(max-width:910px)').matches)document.body.classList.add('open')
  el('search').focus()
}
function closeLibrary(){
  document.body.classList.remove('open')
  el('open-lib').focus()
}
function render(){
  hero=chosen().hero
  library();header();layout()
}
el('dismiss').onclick=()=>el('dialog').close()
el('dialog').addEventListener('click',e=>{
  const box=el('dialog').getBoundingClientRect()
  if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)el('dialog').close()
})
el('about').onclick=about
el('videos').onclick=videos
el('share').onclick=share
el('search').oninput=()=>{el('catalog').scrollTop=0;library()}
el('coop').onchange=e=>navigate({...state,coop:e.target.checked})
el('undo').onclick=()=>{if(state.deck.length>1)navigate({...state,deck:state.deck.slice(0,-1)})}
el('overview').onclick=()=>{if(!state.overview)navigate({...state,overview:true})}
el('in').onclick=()=>sizeAtlas(zoom+.5)
el('out').onclick=()=>sizeAtlas(zoom-.5)
el('fit').onclick=()=>sizeAtlas(1)
el('open-lib').onclick=openLibrary
el('close-lib').onclick=el('shade').onclick=closeLibrary
document.querySelectorAll('[data-hero]').forEach(b=>b.onclick=()=>{
  hero=b.dataset.hero;el('search').value='';el('catalog').scrollTop=0
  if(chosen().hero!==hero){
    navigate({...state,deck:[featured[hero][0]]})
  }else library()
})
document.querySelectorAll('[data-depth]').forEach(b=>b.onclick=()=>navigate({...state,overview:false,depth:Number(b.dataset.depth)}))
window.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&document.body.classList.contains('open'))closeLibrary()
})
window.addEventListener('hashchange',()=>{
  if(el('dialog').open)el('dialog').close()
  state=fromHash(location.hash);el('search').value='';render()
})
new ResizeObserver(()=>{
  if(el('map').parentElement.clientWidth!==oldWidth)layout()
  if(window.innerWidth>910)document.body.classList.remove('open')
}).observe(el('map').parentElement)
render()
