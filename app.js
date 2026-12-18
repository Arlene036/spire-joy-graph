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
let graph,positions,vertical,preferred,currentRoute,toastTimer,oldWidth=0,oldHeight=0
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
  navigate({...state,deck:[id],page:0,coop:state.coop||card(id).coop})
  window.scrollTo(0,0)
}
function advance(ids) {
  if(el('dialog').open)el('dialog').close()
  navigate({...state,deck:[...state.deck,...ids],page:0})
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
  el('coop').checked=state.coop||state.deck.some(id=>card(id).coop)
  el('coop').disabled=state.deck.some(id=>card(id).coop)
}
function header(){
  const n=chosen()
  document.title=state.deck.map(id=>card(id).name).join(' → ')+' · Spire Joy'
  el('root-title').textContent=n.name
  el('meta').textContent=[label[hero],label[n.type],n.cost+' 费',n.coop?'联机':label[n.rarity]].join(' · ')
  el('lead').textContent=n.note||n.role+'。'+n.groups.slice(0,2).map(g=>g.need+'，可找'+g.targets.slice(0,2).map(id=>card(id).name).join('、')).join('。')+'。'
  const line=el('crumbs');line.replaceChildren()
  state.deck.forEach((id,i)=>{
    if(i)line.append(icon('right'))
    const name=card(id).name
    const b=i===state.deck.length-1?elem('span','',name):button(name,'plain',()=>navigate({...state,deck:state.deck.slice(0,i+1),page:0}))
    line.append(b)
  })
  el('undo').disabled=state.deck.length<2
  document.querySelectorAll('[data-depth]').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.depth)===state.depth))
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
function layout(){
  const cv=el('canvas'),w=cv.clientWidth
  if(!w)return
  oldWidth=w
  vertical=w<(state.depth===3?810:610)
  const width=state.columns||(w<535?3:4)
  state.columns=width
  graph=graphFor(state.deck,{depth:state.depth,width,page:state.page,coop:state.coop})
  state.page=graph.page
  const {layers,ranked,page,pages}=graph
  positions=new Map()
  cv.classList.toggle('vertical',vertical)
  cv.style.height=vertical?(layers.length*147+12)+'px':''
  const h=cv.clientHeight,pad=vertical?9:Math.max(20,w*.04),count=layers.length
  oldHeight=h
  const nodeW=Math.min(210,(w-pad*2)/(count===4?4.82:3.86))
  el('vertices').replaceChildren();el('columns').replaceChildren()
  for(const [level,items] of layers.entries()) {
    const x=count===1?w/2:pad+nodeW/2+(w-pad*2-nodeW)*level/(count-1)
    const y=level*147
    const title=elem('div','col'+(level?' step':''))
    title.append(elem('b','','0'+level),document.createTextNode(level===0?(state.deck.length>1?'当前牌组':'起始牌'):['','下一张','第二步','第三步'][level]))
    title.style.left=(vertical?w/2:x)+'px'
    title.style.top=(vertical?(level?y-6:y+9):19)+'px'
    if(vertical&&level)title.lastChild.textContent=''
    el('columns').append(title)
    for(const [index,id] of items.entries()) {
      const b=vertex(id,level)
      const slot=(w-2*pad)/items.length
      const cx=vertical?pad+slot*(index+.5):x
      const span=Math.min(h-57,items.length*115)
      const cy=vertical?y+77:44+(h-57-span)/2+span*(index+.5)/items.length
      const bw=vertical?Math.min(level?175:235,slot-6):nodeW
      Object.assign(b.style,{left:cx+'px',top:cy+'px',width:bw+'px'})
      if(!level&&vertical)b.style.height='75px'
      if(level&&vertical)b.style.height=w<375?'88px':'80px'
      if(level&&!vertical&&bw<171)b.classList.add('compact')
      if(level&&!vertical&&bw<151)b.classList.add('narrow')
      if(level&&vertical&&bw<83){
        b.classList.add('tiny')
        b.querySelector('small').textContent=label[card(id).type]+' · '+card(id).cost
      }
      el('vertices').append(b)
      positions.set(id,{cx,cy,b,w:bw})
    }
  }
  for(const rec of positions.values())rec.h=rec.b.offsetHeight
  drawEdges()
  el('empty').hidden=ranked.length>0
  el('paging').hidden=!ranked.length
  el('range').textContent='候选 '+(page*width+1)+'–'+Math.min((page+1)*width,ranked.length)+' / '+ranked.length
  el('next').disabled=page+1>=pages
  el('prev').disabled=page===0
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
  const flip=(x,y)=>vertical?y+','+x:x+','+y
  const across=p=>vertical?p.cx:p.cy
  const along=p=>vertical?p.cy:p.cx
  const size=p=>vertical?p.h:p.w
  function split(e,target){
    const part=target?'to':'from',other=target?'from':'to'
    const tied=graph.edges.filter(r=>r[part]===e[part]).sort((a,b)=>across(positions.get(a[other]))-across(positions.get(b[other])))
    const n=positions.get(e[part])
    const spacing=Math.min(15,((vertical?n.w:n.h)-22)/tied.length)
    return (tied.indexOf(e)-(tied.length-1)/2)*spacing
  }
  for(const e of graph.edges){
    const a=positions.get(e.from), b=positions.get(e.to)
    const start=along(a)+size(a)/2+1,end=along(b)-size(b)/2-3
    const sy=across(a)+split(e,false),ey=across(b)+split(e,true),d=(end-start)*.47
    const line='M'+flip(start,sy)+' C'+flip(start+d,sy)+' '+flip(end-d,ey)+' '+flip(end-6,ey)
    const group=wiresvg('g',{})
    const pin=flip(start,sy).split(',')
    group.append(wiresvg('path',{d:line}),wiresvg('circle',{cx:pin[0],cy:pin[1],r:2.7,class:'pin'}),wiresvg('polygon',{points:[flip(end,ey),flip(end-8,ey-4),flip(end-8,ey+4)].join(' '),class:'tip'}))
    svg.append(group)
    e.mark=group
  }
}
function highlight(route,focus){
  if(!route){el('readout').replaceChildren();el('videos').hidden=true;return}
  currentRoute=route
  const list=focus?graph.routes.get(focus):[route]
  const used=new Set(list.flatMap(r=>r.edges))
  for(const edge of graph.edges)edge.mark.setAttribute('class',used.has(edge)?'lit':focus?'faint':'')
  for(const edge of used)el('links').append(edge.mark)
  for(const [id,p] of positions) {
    p.b.classList.toggle('active',list.some(r=>r.ids.includes(id)))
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
    ['从一张牌开始','选择一张起始牌，第一列候选按推荐顺序排列。点击下一张，把它加入当前牌组。更远的牌可以先看完整路线。想看其他直接候选，用图下方的箭头翻组。'],
    ['为什么有些箭头会汇合','不同组合可能用得上同一张牌。图谱允许两张牌互相配合，当前路线只向下一层展开，同一张牌只出现一次。这样就得到一张有向无环图（DAG）。每次继续选牌都会重新计算后续路线。'],
    ['怎样理解排序','金线突出一条可行路线。第一步综合起始牌、最新选择和当前牌组的功能缺口。后续步骤只连接确有配合的牌，为了可读性会筛选部分分支。排序来自人工规则，未计入血量、敌人、商店价格和升级差异。'],
    ['牌池与实况','《杀戮尖塔 2》v0.115.0，战士 90 张、猎人 91 张，另含小刀与巨石。1,313 条有向关联。初始、先古和生成牌可以作为起点。参考 22 份真人实况记录，部分为旧版本。配合与权重是设计假设，未经玩家样本校准。'],
    ['分享','分享路线会复制当前拿牌顺序、候选组和预览深度的链接。全站在浏览器中计算，无需登录。Spire Joy 是玩家制作的非官方工具。']
  ]
  for(const [title,txt] of items)body.append(elem('h3','',title),elem('p','',txt))
}
async function share(){
  const url=location.href.split('#')[0]+asHash(state)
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
el('coop').onchange=e=>navigate({...state,coop:e.target.checked,page:0})
el('undo').onclick=()=>{if(state.deck.length>1)navigate({...state,deck:state.deck.slice(0,-1),page:0})}
el('prev').onclick=()=>navigate({...state,page:state.page-1})
el('next').onclick=()=>navigate({...state,page:state.page+1})
el('open-lib').onclick=openLibrary
el('close-lib').onclick=el('shade').onclick=closeLibrary
document.querySelectorAll('[data-hero]').forEach(b=>b.onclick=()=>{
  hero=b.dataset.hero;el('search').value='';el('catalog').scrollTop=0
  if(chosen().hero!==hero){
    navigate({...state,deck:[featured[hero][0]],page:0})
  }else library()
})
document.querySelectorAll('[data-depth]').forEach(b=>b.onclick=()=>navigate({...state,depth:Number(b.dataset.depth)}))
window.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&document.body.classList.contains('open'))closeLibrary()
})
window.addEventListener('hashchange',()=>{
  if(el('dialog').open)el('dialog').close()
  state=fromHash(location.hash);el('search').value='';render()
})
new ResizeObserver(()=>{
  if(el('canvas').clientWidth!==oldWidth||el('canvas').clientHeight!==oldHeight)layout()
  if(window.innerWidth>910)document.body.classList.remove('open')
}).observe(el('canvas'))
render()
