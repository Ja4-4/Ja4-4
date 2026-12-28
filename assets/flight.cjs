// Builds the standalone page and, optionally, a narrowly scoped Chromium extension.
// No runtime dependencies. Rebuild the artwork first with studio.cjs.
const fs=require('fs'),path=require('path'),art=require('./pilot.cjs')
const root=path.resolve(__dirname,'../..')
const slug='Ja4-4'
const stops=[
 [0,.9,.29,1,0],[31,.9,.29,1,0],[36,.89,.17,.94,-9],[41,.82,.07,.87,-32],
 [49,.57,.17,.79,-61],[55,.41,.45,.75,-36],[61,.55,.68,.74,33],[66,.76,.54,.7,41],
 [70,.81,.29,.70,-8],[74,.67,.09,.72,-56],[82,.22,.1,.8,-78],[88,.04,.3,.84,-28],
 [94,.16,.61,.86,39],[102,.65,.8,.75,75],[107,.86,.63,.7,37],[110,.83,.43,.71,-9],
 [115,.63,.39,.77,-64],[121,.22,.62,.83,-57],[125,.07,.8,.94,-17],
 [128,.065,1,1,0],[150,.065,1,1,0],[154,.065,.76,.98,0],[159,.04,.43,.9,-9],
 [165,.08,.12,.77,26],[170,.32,.04,.7,66],[175,.72,.1,.8,68],
 [180,.891,.17,.93,12],[183,.9,.29,1,0],[192,.9,.29,1,0]
]
function pathData(){
 const layers=Array.from({length:7},()=>new Map()),timeline=[]
 for(let t=0;t<192;t++){
  const state=art.pose(t)
  if(t>=157&&t<172)state.mode='fly'
  timeline.push(art.pieces(state).map(([id,d,y=0],z)=>{
   if(!id)return [-1,0]
   if(!layers[z].has(id))layers[z].set(id,{i:layers[z].size,paths:Array.from(d.matchAll(/fill="(#[\da-f]+)" d="([^"]+)"/g),m=>[m[1],m[2]])})
   return [layers[z].get(id).i,y]
  }))
 }
 return {layers:layers.map(m=>Array.from(m.values(),x=>x.paths)),timeline}
}
// This function is serialized verbatim into the page and content script.
function startFlight({layers,timeline,extension,stops},sample){
 const onProfile=()=>!extension||location.hostname==='github.com'&&/^\/ja4-4\/?$/i.test(location.pathname)
 if(!onProfile()||document.getElementById('ja4-flight-host'))return
 const host=document.createElement('div')
 host.id='ja4-flight-host'
 const shadow=host.attachShadow({mode:'open'})
 const el=(tag,parent,css)=>{
  const e=document.createElement(tag)
  if(css)e.className=css
  parent.appendChild(e)
  return e
 }
 const css=`
 :host{all:initial;position:fixed!important;inset:0!important;pointer-events:none!important;z-index:98!important;overflow:hidden!important}
 svg{overflow:visible;display:block;position:absolute;top:0;left:0;will-change:transform;filter:drop-shadow(0 3px 0 #0a0c1d50)}
 .pad{position:absolute;bottom:0;left:0;background:#16172a;box-shadow:0 0 0 2px #343552,0 3px 0 2px #111226;border-top:3px solid #89f5f5;height:5px}
 .controls{position:absolute;right:14px;bottom:14px;display:flex;align-items:center;gap:1px;background:#191c32;border:1px solid #555979;box-shadow:0 2px #090a17;border-radius:6px;overflow:hidden}
 button{pointer-events:auto;border:0;background:#191c32;color:#ffdda0;cursor:pointer;padding:9px 11px;font:600 12px/16px ui-monospace,monospace}
 button:hover,button:focus-visible{background:#323550;color:#fff;outline:1px solid #87f8ff;outline-offset:-2px}
 button[hidden]{display:none}
 @media(max-width:560px){.controls{bottom:8px;right:8px}button{padding:7px 8px}}
 `
 if(typeof CSSStyleSheet!=='undefined'&&CSSStyleSheet.prototype.replaceSync&&'adoptedStyleSheets' in shadow){
  const sheet=new CSSStyleSheet()
  sheet.replaceSync(css)
  shadow.adoptedStyleSheets=[sheet]
 }else el('style',shadow).textContent=css
 const pad=el('div',shadow,'pad')
 const svgElement=(tag,parent,attrs)=>{
  const node=document.createElementNS('http://www.w3.org/2000/svg',tag)
  for(const key in attrs)node.setAttribute(key,attrs[key])
  parent.appendChild(node)
  return node
 }
 const trails=Array.from({length:14},(_,i)=>{
  const d=el('div',shadow,'trail')
  d.style.cssText='position:absolute;top:0;left:0;opacity:0;will-change:transform;background:'+(i%4===0?'#ffcf67':i%3===0?'#fff':'#51e9ff')
  return d
 })
 const svg=svgElement('svg',shadow,{viewBox:'-50 -50 100 100','shape-rendering':'crispEdges','aria-hidden':'true'})
 const parts=layers.map(row=>row.map(paths=>{
  const group=svgElement('g',svg,{visibility:'hidden'})
  for(const [fill,d] of paths)svgElement('path',group,{fill,d})
  return group
 }))
 const controls=el('div',shadow,'controls')
 const play=el('button',controls),replay=el('button',controls),hide=el('button',controls)
 replay.textContent='↻';replay.title='Replay flight'
 hide.textContent='×';hide.title='Hide pilot'
 for(const b of [play,replay,hide]){b.type='button';if(b.title)b.setAttribute('aria-label',b.title)}
 document.documentElement.appendChild(host)
 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 let paused=motion.matches,hidden=false,previous=-1,last=0,clock=0,raf=0,dirty=true,geometry
 const measure=()=>{
  const w=document.documentElement.clientWidth,h=window.innerHeight
  const cap=Math.min(3.15,w/198,h/217)
  let k=Math.min(Math.max(1.34,cap),w/85,h/108)
  let targetX=w*.88,targetY=h*.3
  const hero=document.querySelector('img[alt^="JA4_"]')
  if(hero){
   const {left,top,width,height}=hero.getBoundingClientRect()
   const y=top+height*.91-k*29
   if(width>140&&y>k*44&&y<h-k*46){targetX=left+width*.849;targetY=y}
  }
  svg.style.width=svg.style.height=(k*100)+'px'
  dirty=false
  return {w,h,k,targetX,targetY}
 }
 const draw=()=>{
  const t=(clock/100)%192,step=Math.floor(t)
  if(step!==previous){
   timeline[step].forEach(([id,dy],z)=>{
    const old=previous<0?-1:timeline[previous][z][0]
    if(old!==id&&old>=0)parts[z][old].setAttribute('visibility','hidden')
    if(id>=0){
     const g=parts[z][id]
     if(old!==id)g.setAttribute('visibility','visible')
     g.setAttribute('transform','translate(0 '+dy+')')
    }
   })
   previous=step
  }
  if(dirty)geometry=measure()
  const {w,h,k,targetX,targetY}=geometry
  let [u,v,size,angle]=sample(stops,t)
  const mx=43*k,my=44*k,bottom=h-k*29-22
  let x=mx+u*(w-2*mx),y=my+v*(bottom-my)
  const align=Math.max(0,Math.min(1,t<80?(45-t)/14:(t-173)/10))
  x+=(targetX-x)*align;y+=(targetY-y)*align
  const radius=(Math.abs(angle)>10?44:34)*k*size
  x=Math.max(radius,Math.min(w-radius,x))
  const landing=Math.max(0,Math.min(1,(t-123)/5,(155-t)/5))
  y=Math.max(t<=17||t>=189?44*k:radius,Math.min(h-(44-15*landing)*k*size-5,y))
  svg.style.transform='translate3d('+Math.round(x-50*k)+'px,'+Math.round(y-50*k)+'px,0) rotate('+angle+'deg) scale('+size+')'
  // A short wake, measured from the moving boot nozzles, not the head.
  const fast=(t>40&&t<122 || t>154&&t<179)
  for(let i=0;i<trails.length;i++){
   const piece=trails[i]
   if(!fast){piece.style.opacity=0;continue}
   const dt=(1+Math.floor(i/2))*.43
   const [bx,by,bs,ba]=sample(stops,t-dt)
   const rad=ba*Math.PI/180,dx=(i%2?-9:9)+Math.sin(t*2+i)*dt*1.6,dy=34+dt*1.4
   const tx=mx+bx*(w-2*mx)+(dx*Math.cos(rad)-dy*Math.sin(rad))*bs*k
   const ty=my+by*(bottom-my)+(dx*Math.sin(rad)+dy*Math.cos(rad))*bs*k
   const spread=Math.min(1,Math.max(0,t-40),Math.max(0,122-t)) + Math.min(1,Math.max(0,t-154),Math.max(0,179-t))
   piece.style.width=piece.style.height=Math.ceil(k*(2.5-dt*.51))+'px'
   piece.style.transform='translate3d('+Math.round(tx)+'px,'+Math.round(ty)+'px,0)'
   piece.style.opacity=spread*(1-dt/3.4)*.75
  }
  const a=Math.max(0,Math.min(1,(t-123)/4,(155-t)/4))
  pad.style.opacity=a
  if(a){
   pad.style.width=39*k+'px';pad.style.bottom='13px'
   pad.style.left=(mx+.065*(w-2*mx)-19.5*k)+'px'
  }
 }
 function tick(now){
  raf=0
  if(!onProfile()||!host.isConnected){host.remove();stop();return}
  if(last&&!paused&&!hidden)clock=(clock+Math.min(80,now-last))%19200
  last=now
  draw()
  if(!paused&&!hidden&&!document.hidden)raf=requestAnimationFrame(tick)
 }
 function update(){
  if(!onProfile()){host.remove();stop();return}
  play.textContent=hidden?'Show pilot':paused?'▶ Fly':'Ⅱ Pause'
  hide.hidden=replay.hidden=hidden
  svg.style.display=pad.style.display=hidden?'none':'block'
  if(hidden)for(const trail of trails)trail.style.opacity=0
  if(raf)cancelAnimationFrame(raf)
  last=0;raf=0;dirty=true
  if(!hidden&&!document.hidden){draw();if(!paused)raf=requestAnimationFrame(tick)}
 }
 play.onclick=()=>{if(hidden){hidden=false;paused=motion.matches}else paused=!paused;update()}
 hide.onclick=()=>{hidden=true;update()}
 replay.onclick=()=>{hidden=false;paused=false;clock=0;update()}
 const resize=()=>{dirty=true;if(paused&&!hidden)draw()}
 const reduce=()=>{paused=motion.matches;if(paused)clock=0;update()}
 const abort=new AbortController(),opt={signal:abort.signal,passive:true}
 function stop(){if(raf)cancelAnimationFrame(raf);abort.abort()}
 document.addEventListener('visibilitychange',update,opt)
 document.addEventListener('turbo:load',update,opt)
 window.addEventListener('popstate',update,opt)
 window.addEventListener('resize',resize,opt)
 window.addEventListener('scroll',resize,opt)
 motion.addEventListener('change',reduce,opt)
 update()
}
const source=extension=>';('+startFlight.toString()+')('+JSON.stringify({...pathData(),stops,extension})+','+art.sample.toString()+');'
module.exports={stops,pathData,startFlight,source}
// Exclude the README pilot when a single pilot already flies across the viewport.
function background(name){
 const svg=fs.readFileSync(path.join(__dirname,name+'.svg'),'utf8')
 const start=svg.indexOf('<style>@keyframes route')
 const end=svg.indexOf('<!-- HTF')
 const bare=start<0?svg:svg.slice(0,start)+svg.slice(end<0?svg.indexOf('</svg>'):end)
 return 'data:image/svg+xml;base64,'+Buffer.from(bare).toString('base64')
}
function rebuildPage(){
 const file=path.join(root,'docs/index.html')
 let page=fs.readFileSync(file,'utf8')
 page=page.replace(/data-panel="([\w-]+)" src="[^"]*"/g,(_,key)=>'data-panel="'+key+'" src="'+background(key)+'"')
 page=page.replace(/<script id="pilot">[\s\S]*?<\/script>/,()=>'<script id="pilot">'+source(false)+'</script>')
 fs.writeFileSync(file,page)
}
function extension(dir){
 fs.mkdirSync(dir,{recursive:true})
 const matches=[slug,slug.toLowerCase()].flatMap(id=>['','/','?*','/?*'].map(s=>'https://github.com/'+id+s))
 const manifest={
  manifest_version:3,name:'JA4_ • Flight',version:'1.0.0',
  description:'Fly a tiny armored Linux penguin around the Ja4-4 GitHub profile. All graphics are bundled locally.',
  content_scripts:[{matches,js:['pilot.js'],css:['panels.css'],run_at:'document_idle'}]
 }
 let css='/* Only hide the duplicate within matching profile illustrations. */\n'
 for(const name of Object.keys(art.routes)){
  css+='html:has(#ja4-flight-host) body img[src*="/assets/after-hours/'+name+'.svg"]{content:url("'+background(name)+'") !important;}\n'
 }
 fs.writeFileSync(path.join(dir,'manifest.json'),JSON.stringify(manifest,null,2)+'\n')
 fs.writeFileSync(path.join(dir,'panels.css'),css)
 fs.writeFileSync(path.join(dir,'pilot.js'),source(true))
}
if(require.main===module){
 rebuildPage()
 if(process.argv.includes('--extension'))extension(path.resolve(root,'../JA4-Chrome'))
}
