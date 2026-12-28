// JA4_ • a little Linux pilot. All coordinates are in sprite pixels.
// Run studio.cjs to redraw the profile, then flight.cjs for the Pages edition.
const PALETTE = {
 K:'080a17',N:'171d31',D:'3b4a67',A:'ffcf20',
 k:'0b0d20',n:'191c34',u:'323458',v:'59628b',w:'92b0cc',s:'cae0ef',i:'fffcf0',f:'ffffff',
 d:'491632',b:'821b39',r:'b7233b',R:'e63939',a:'ff6551',h:'ffab77',
 o:'78392c',t:'b96728',g:'ed9d37',G:'ffcb55',y:'ffe58a',Y:'fff7cc',p:'ff9475',
 j:'1773a9',c:'26cce5',C:'87f8ff',l:'e4ffff',z:'3954ad'
}
const shade={D:'u',Y:'y',y:'G',G:'g',g:'t',t:'o',h:'a',a:'R',R:'r',r:'b',b:'d',i:'s',s:'w',w:'v',v:'u'}
const cache=new Map()
function paint(id,draw){
 if(cache.has(id))return cache.get(id)
 const m=new Map()
 let side=0,dy=0
 function pixel(x,y,c){
  x=Math.round(x);y=Math.round(y+dy)
  if(side===1)x=-x-1
  m.set((y+64)*128+x+64,side===1?(shade[c]||c):c)
 }
 function bar(c,x,y,x2=x,y2=y){
  for(let j=y;j<=y2;j++)for(let i=x;i<=x2;i++)pixel(i,j,c)
 }
 function line(c,x,y,a,b){
  let n=Math.max(Math.abs(a-x),Math.abs(b-y),1)
  for(let i=0;i<=n;i++)pixel(x+(a-x)*i/n,y+(b-y)*i/n,c)
 }
 function poly(c,...xy){
  const pts=[]
  for(let i=0;i<xy.length;i+=2)pts.push(xy.slice(i,i+2))
  const ys=pts.map(p=>p[1])
  for(let y=Math.min(...ys);y<=Math.max(...ys);y++){
   let cut=[]
   pts.forEach(([x1,y1],i)=>{
    const [x2,y2]=pts[(i+1)%pts.length]
    if((y1>y)!=(y2>y))cut.push(x1+(x2-x1)*(y-y1)/(y2-y1))
   })
   cut.sort((a,b)=>a-b)
   for(let i=0;i<cut.length;i+=2)bar(c,Math.ceil(cut[i]),y,Math.floor(cut[i+1]))
  }
  pts.forEach((p,i)=>line(c,...p,...pts[(i+1)%pts.length]))
 }
 function mirror(fn){side=0;fn(0);side=1;fn(1);side=0}
 function ring(c,x,y,r,h=r){
  for(let j=-h;j<=h;j++)for(let i=-r;i<=r;i++)if(i*i/(r+.25)**2+j*j/(h+.25)**2<=1)pixel(x+i,y+j,c)
 }
 function lift(v){dy=v}
 draw({bar,line,poly,mirror,ring,pixel,lift})
 // Merge identical horizontal runs on adjacent scan lines before emitting paths.
 const rows={},out={},rects=[]
 for(const [k,c] of m){
  if(!PALETTE[c])throw Error(c)
  const x=k%128-64,y=Math.floor(k/128)-64
  ;(rows[y]??={})[x]=c
 }
 let last={}
 for(let y=-48;y<60;y++){
  const row=rows[y]||{},curr={}
  for(let x=-48;x<=48;){
   const c=row[x]
   if(!c){x++;continue}
   let u=x+1
   while(row[u]===c)u++
   const key=c+':'+x+':'+u
   if(last[key]){curr[key]=last[key];curr[key].h++}
   else{curr[key]={c,x,y,w:u-x,h:1};rects.push(curr[key])}
   x=u
  }
  last=curr
 }
 for(let {c,x,y,w,h} of rects)(out[c]??=[]).push('M'+x+' '+y+'h'+w+'v'+h+'h-'+w+'Z')
 let svg=Object.entries(out).map(([c,d])=>'<path fill="#'+PALETTE[c]+'" d="'+d.join('')+'"/>').join('')
 cache.set(id,svg)
 return svg
}
// Home pose. The shell retracts into the collar. A swept crest stays visible at rest.
function bird(blink,look,crest=true){
 return paint('bird'+blink+look+crest,({mirror,poly:P,line:L,bar:B,pixel:q,ring:O,lift})=>{
  mirror(()=>{
   P('K',-1,-29,-6,-29,-11,-27,-14,-23,-15,-18,-15,-8,-17,-3,-14,2,-8,3,-1,3)
   P('N',-1,-28,-6,-28,-11,-26,-13,-22,-14,-17,-14,-9,-15,-3,-12,1,-1,2)
   P('K',-1,-26,-7,-26,-11,-23,-13,-17,-13,-8,-15,-3,-10,0,-1,1)
   L('D',-11,-24,-8,-26);L('D',-6,-27,-2,-27)
   L('D',-13,-19,-12,-22);q(-13,-17,'N')
   // Black ear cups with a crimson seam and a three-pixel status light.
   P('k',-15,-16,-17,-14,-17,-9,-15,-7,-14,-8,-14,-16)
   B('r',-16,-14,-15,-9);B('G',-16,-13,-16,-11)
   // White bib rises up to the lower mandible.
   P('s',-1,-10,-7,-8,-8,-6,-7,-3,-10,0,-6,3,-1,4)
   P('i',-1,-8,-5,-7,-6,-3,-9,0,-5,3,-1,4)
   // A pair of tapered eye patches. The black bridge stays visible above the bill.
   P('w',-10,-14,-10,-18,-8,-21,-5,-22,-2,-20,-1,-17,-1,-13,-3,-10,-8,-10)
   P('f',-9,-14,-9,-18,-7,-20,-4,-20,-2,-18,-2,-12,-7,-11)
   L('s',-9,-18,-7,-21)
   if(blink){
    B('K',-10,-21,-1,-11)
    L('i',-9,-15,-7,-17);L('i',-7,-17,-5,-17);L('s',-5,-17,-3,-15)
   }
  })
  if(crest){
   // Three ragged tips, leaning in the direction of flight.
   P('K',-7,-25,-5,-30,-9,-33,-3,-32,0,-30,4,-33,3,-30,8,-31,5,-27,-1,-25)
   L('D',-6,-32,-2,-30);L('D',-1,-29,2,-31)
   L('N',-4,-29,-2,-28);q(4,-30,'D')
  }
  if(!blink)for(let x of [-5,4]){
   x+=look
   O('K',x,-16,2,3);B('K',x-1,-18,x+1,-13)
   B('D',x-1,-14,x+1,-13);B('f',x-1,-17,x,-17);q(x-1,-16,'f');q(x+1,-14,'c')
  }
  // Two planes of the bill and a dark, curved gape.
  lift(1)
  P('K',-11,-10,-8,-13,-3,-15,2,-15,6,-13,10,-11,10,-9,6,-6,1,-4,-2,-4,-8,-7)
  P('t',-10,-10,-7,-12,-3,-14,2,-14,8,-11,9,-10,5,-7,1,-5,-2,-5,-7,-7)
  P('A',-10,-10,-6,-12,-3,-14,2,-14,7,-11,9,-10,2,-8,-3,-8)
  P('Y',-8,-10,-4,-12,-2,-13,1,-13,-2,-12,-5,-10)
  L('G',-3,-9,5,-10);B('y',-3,-13,0,-13)
  L('o',-9,-9,-4,-8);B('o',-3,-8,1,-8);L('o',2,-8,9,-11);q(8,-10,'K')
  B('G',-3,-7,2,-7);B('g',-2,-6,1,-6);q(7,-10,'t')
 })
}
function shell(){
 return paint('shell',({mirror,poly:P,line:L,bar:B,pixel:q,ring:O})=>{
  mirror(s=>{
   // The helmet shell and the dark rubber seal.
   P('k',-1,-28,-7,-28,-12,-26,-16,-22,-18,-16,-18,-7,-14,-1,-9,2,-1,3)
   P('r',-1,-27,-7,-27,-12,-25,-15,-22,-17,-16,-17,-7,-13,-2,-9,1,-1,2)
   P('R',-1,-27,-6,-27,-12,-25,-15,-21,-16,-14,-13,-12,-1,-17)
   L('a',-13,-24,-16,-19);L('h',-11,-25,-7,-26)
   P('d',-17,-10,-14,-8,-13,-4,-8,0,-2,1,-4,2,-10,1,-14,-2)
   P('k',-1,-24,-9,-23,-13,-20,-15,-14,-15,-8,-12,-3,-8,-1,-1,1)
   P('n',-1,-23,-9,-22,-13,-19,-14,-15,-14,-10,-11,-5,-9,-4,-1,-3)
   // Hinges above the jaw.
   P('k',-17,-17,-19,-15,-19,-9,-17,-7,-15,-8,-15,-16)
   B('b',-18,-15,-16,-9);B('R',-18,-14,-17,-11);B('a',-18,-14,-18,-12)
   B('g',-16,-13,-16,-11);B('k',-16,-10,-16,-9)
   L('R',-15,-6,-11,-2);L('g',-14,-5,-13,-4)
   L('a',-16,-8,-14,-5);L('g',-14,-5,-12,-3)
   B('c',-18,-13,-18,-12)
  })
 })
}
function mask(stage,glow){
 // The plate foreshortens as it hinges up. Its lower lip sits over the brow.

 return paint('mask'+stage+glow,({mirror,poly:P,bar:B,line:L,pixel:q})=>{
  if(!stage){
   mirror(()=>{
    P('k',-1,-31,-6,-31,-10,-30,-14,-27,-16,-23,-16,-19,-13,-17,-10,-19,-6,-20,-1,-20)
    P('R',-1,-30,-7,-30,-12,-27,-15,-23,-14,-19,-8,-21,-1,-21)
    P('b',-1,-28,-6,-28,-10,-26,-13,-22,-8,-23,-1,-23)
    P('o',-13,-25,-9,-28,-6,-28,-4,-24,-1,-24,-1,-21,-9,-21,-14,-19,-15,-21)
    P('G',-13,-25,-9,-28,-6,-28,-5,-24,-1,-23,-1,-22,-9,-22,-14,-20,-14,-22)
    L('Y',-13,-24,-9,-27);B('y',-6,-23,-2,-23)
    B('r',-3,-27,-1,-25);B('a',-5,-29,-1,-29)
    L('d',-12,-20,-8,-21)
   })
   return
  }
  const y0=[0,-31,-30,-29,-28,-27][stage]
  const y1=[0,-15,-10,-5,-1,2][stage]
  const y=v=>Math.round(y0+(v+27)*(y1-y0)/29)
  const reshape=arr=>arr.map((v,i)=>i%2?y(v):v)
  const a=(c,...v)=>P(c,...reshape(v)), b=(c,...v)=>B(c,...reshape(v)), l=(c,...v)=>L(c,...reshape(v))
  mirror(()=>{
   a('k',-1,-27,-7,-27,-12,-25,-16,-20,-16,-11,-14,-5,-8,1,-4,2,-1,2)
   a('r',-1,-26,-7,-26,-12,-24,-15,-20,-15,-10,-13,-6,-8,0,-4,1,-1,1)
   a('R',-1,-26,-7,-26,-11,-24,-14,-20,-12,-18,-1,-18)
   b('a',-6,-26,-1,-25);l('h',-11,-24,-7,-25)
   a('k',-15,-17,-12,-22,-7,-24,-5,-24,-4,-19,-1,-19,-1,-3,-5,-4,-7,-2,-10,-5,-14,-9)
   a('o',-14,-17,-12,-21,-6,-23,-5,-18,-1,-18,-1,-4,-5,-5,-7,-3,-10,-6,-14,-10)
   a('G',-14,-17,-11,-21,-6,-23,-5,-17,-1,-17,-1,-5,-5,-5,-7,-4,-10,-7,-13,-10)
   a('y',-13,-17,-11,-21,-7,-22,-6,-16,-1,-16,-1,-13,-11,-14)
   l('Y',-12,-18,-10,-21);l('Y',-9,-21,-7,-22)
   l('t',-12,-12,-8,-5);l('o',-12,-10,-10,-7)
   a('g',-11,-11,-3,-9,-1,-10,-1,-6,-6,-6)
   a('k',-14,-15,-11,-15,-3,-13,-1,-13,-1,-11,-3,-10,-10,-11,-12,-12)
   a(glow?'c':'u',-12,-14,-10,-14,-3,-12,-3,-11,-9,-12,-11,-12)
   l(glow?'l':'v',-11,-13,-4,-12)
   if(glow)l('f',-9,-13,-4,-12)
   a('k',-9,-5,-6,-6,-1,-6,-1,-4,-5,-4,-7,-3)
   b('o',-4,-5,-1,-5)
   a('G',-7,-3,-5,-4,-1,-4,-1,-2,-5,-2)
   l('y',-4,-4,-1,-4);l('a',-12,-4,-9,-1)
   b('d',-4,0,-1,0)
  })
 })
}
function torso(lock){
 return paint('torso'+lock,({mirror,poly:P,line:L,bar:B,pixel:q})=>{
  mirror(()=>{
   // Pear-shaped black mantle, white enamel belly and a short red breastplate.
   P('K',-1,-6,-11,-5,-16,0,-19,9,-19,15,-17,20,-12,24,-5,25,-1,25)
   P('N',-1,-5,-11,-4,-15,1,-18,8,-18,15,-16,19,-11,23,-1,24)
   P('K',-1,-2,-11,0,-16,9,-16,17,-11,22,-1,24)
   P('w',-1,-1,-9,0,-14,7,-15,14,-13,19,-9,22,-4,23,-1,23)
   P('s',-1,-1,-9,1,-13,7,-14,14,-12,19,-7,21,-1,22)
   P('i',-1,0,-9,2,-12,8,-13,15,-10,19,-6,20,-1,21)
   P('f',-1,2,-9,3,-11,8,-11,15,-8,18,-1,18)
   if(lock){
    P('k',-17,6,-13,4,-10,8,-12,13,-16,16,-17,14)
    P('r',-16,6,-13,5,-11,8,-13,13,-16,14)
    L('a',-14,7,-15,12);L('g',-13,9,-14,13)
    for(let y=10;y<16;y+=3){
     P('d',-1,y,-8,y-3,-7,y,-1,y+3)
     P('r',-1,y,-7,y-2,-6,y,-1,y+2)
     L('a',-6,y-1,-2,y)
    }
   }
   // Shoulder yoke and two small gold fins, contoured around the reactor.
   P('d',-1,3,-9,-3,-14,-3,-17,0,-16,5,-13,10,-7,8,-4,10,-1,12)
   P('r',-1,4,-10,-2,-14,-2,-16,0,-14,7,-11,5,-6,7,-1,11)
   P('R',-1,4,-11,-2,-14,-1,-14,2,-10,4,-5,5,-2,8)
   L('a',-13,0,-6,4);L('h',-13,0,-10,1)
   L('G',-13,4,-8,6);L('t',-13,5,-10,6)
   L('n',-15,9,-14,15);B('g',-16,9,-16,11)
  })
  for(let y=-5;y<5;y++)for(let x=-5;x<5;x++){
   const r=Math.hypot(x+.5,y+.5)
   if(r<5.2)q(x,6+y,r<2.35?'f':r<3?'C':r<4?'j':r<4.5?'u':'k')
  }
  B('s',-2,1,1,1);B('c',-2,10,1,10)
 })
}
function boots(flying){
 return paint('boots'+flying,({mirror,poly:P,bar:B,line:L,lift})=>{
  mirror(s=>{
   lift(flying&&s?-2:0)
   if(!flying){
    // Golden webbing splays out from the red heel plates.
    P('K',-5,20,-11,15,-15,15,-18,19,-23,20,-22,24,-24,27,-17,28,-6,28,-3,26,-4,22)
    P('r',-7,20,-12,16,-15,16,-18,22,-7,24)
    P('o',-5,22,-11,18,-15,18,-18,21,-22,22,-21,24,-22,26,-16,27,-6,27,-4,26)
    P('g',-6,22,-12,18,-15,18,-17,21,-21,22,-20,24,-21,26,-13,26,-6,26,-5,25)
    P('A',-7,22,-13,18,-15,18,-17,21,-21,22,-18,24,-20,25,-11,25,-6,24)
    L('y',-16,21,-14,19);L('Y',-15,20,-14,19)
    L('G',-19,22,-16,22);L('t',-20,24,-16,23)
    L('G',-14,25,-11,24)
    B('t',-11,26,-7,26);L('g',-17,22,-13,22);L('h',-13,17,-11,17)
   }else{
    P('K',-4,18,-15,16,-18,20,-18,25,-15,28,-4,28,-2,25)
    P('r',-5,18,-14,17,-17,20,-16,25,-5,26,-3,24)
    P('G',-8,21,-14,19,-17,21,-16,23,-6,24)
    L('Y',-16,21,-14,20);L('a',-13,25,-7,25)
    L('d',-15,23,-7,24);L('a',-12,19,-9,21);B('g',-7,22,-6,23)
    B('u',-14,26,-5,26);B('c',-13,27,-6,27);B('l',-12,27,-7,27)
   }
  })
 })
}
function wing(kind){
 if(kind==='fly'||kind==='boost')return flipper(kind)
 return paint('wing'+kind,({mirror,poly:P,bar:B,line:L,ring:O})=>{
  mirror(s=>{
   if(s&&kind.startsWith('wave')){
    const x=kind==='wave2'?-29:-24
    P('K',-15,0,-19,-2,x+3,-10,x+1,-16,x-2,-17,x-4,-14,x-4,-7,-25,2,-19,7,-14,6)
    P('N',-18,0,x+2,-10,x,-15,x-2,-15,x-3,-9,x-1,-4,-22,3,-18,4)
    L('D',x-2,-14,x-3,-9)
    P('r',x-2,-4,x+4,-9,x+6,-5,x+1,-1)
    L('G',x-1,-3,x+3,-6);O('j',x,-10,2);O('l',x,-10,1)
   }else{
    P('K',-12,-3,-17,-3,-21,0,-24,6,-25,14,-24,19,-22,20,-19,17,-15,8)
    P('N',-19,0,-23,6,-24,13,-23,18,-20,14,-17,5)
    L('D',-23,8,-24,13);L('D',-23,14,-23,16)
    P('b',-24,9,-19,11,-20,14,-24,12)
    L('R',-24,9,-19,11);L('G',-23,11,-21,12)
   }
   P('k',-13,-4,-18,-3,-21,0,-22,5,-18,7,-15,5,-12,0)
   P('r',-14,-3,-18,-2,-20,0,-21,4,-18,5,-16,3)
   L('a',-19,0,-16,-2);L('h',-18,-1,-16,-2)
   B('G',-20,3,-17,3);B('t',-20,4,-18,4)
  })
 })
}
function flipper(kind){
 return paint('arm'+kind,({mirror,poly:P,bar:B,line:L,ring:O})=>{
  mirror(s=>{
   const wave=s&&kind.startsWith('wave')
   const jet=kind==='fly'||kind==='boost', raised=kind==='wave2'
   if(!s&&kind==='boost'){
    // The leading flipper swings forward and the hand closes as he banks.
    P('k',-12,0,-19,-1,-20,-7,-23,-11,-24,-18,-23,-22,-17,-23,-15,-21,-14,-16,-16,-11,-15,-7,-11,-3)
    P('g',-13,2,-18,-1,-19,-6,-17,-9,-13,-4)
    L('Y',-18,-5,-17,-2)
    P('b',-19,-7,-22,-11,-22,-16,-16,-16,-16,-11,-17,-7)
    P('R',-22,-13,-22,-16,-17,-16,-17,-12,-20,-10)
    B('a',-22,-15,-22,-12);B('g',-20,-10,-18,-10)
    P('r',-23,-17,-23,-20,-21,-22,-17,-22,-16,-17,-19,-16)
    B('a',-21,-22,-18,-22);B('R',-22,-21,-19,-18)
    L('d',-22,-18,-20,-18);B('c',-22,-21,-21,-19);B('f',-22,-21,-22,-20)
   }else if(wave){
    const w=raised?-24:-21
    P('k',-13,0,-17,0,w+1,-5,w+6,-8,w,-13,w-4,-12,w-6,-9,w-5,-3,-20,6,-16,8,-12,7)
    P('g',-14,1,-17,1,w,-4,w-3,-2,-20,5,-16,6,-14,5)
    L('y',w,-2,-18,3)
    P('r',w-4,-5,w+2,-8,w+3,-4,w,-1,w-3,-2)
    O('k',w,-9,5,5);O('R',w,-9,4,4)
    B('a',w-3,-12,w+1,-12);O('j',w,-9,3,3);O('C',w,-9,2);O('f',w,-9,1)
   }else{
    const x=jet?-22:-17,y=jet?11:14
    P('k',-11,1,-15,0,-19,3,x-3,y-3,x-4,y+1,x-2,y+3,x+3,y+3,x+5,y,-11,7)
    P('t',-13,3,-17,3,x-1,y-5,x+3,y-4,-13,6)
    L('G',-17,4,x,y-5)
    P('d',x-2,y-3,x,y-6,x+4,y-4,x+4,y,x+2,y+2,x-2,y+2,x-3,y)
    P('R',x-2,y-3,x,y-5,x+3,y-3,x+2,y,x-2,y)
    L('a',x-2,y-3,x+1,y-3)
    B('b',x-1,y+1,x+2,y+1)
    if(jet){B('c',x-2,y+2,x+2,y+2);B('f',x-1,y+2,x+1,y+2)}
    else{L('k',x-2,y+1,x,y+1);B('g',x+2,y,x+3,y)}
   }
   P('k',-11,-2,-16,-2,-19,1,-19,4,-17,6,-13,5,-10,1)
   P('r',-11,-1,-16,-1,-18,1,-18,4,-14,4)
   L('a',-17,1,-14,0);B('g',-17,3,-15,3)
  })
 })
}
function flame(phase,boost){
 return paint('jets'+phase+boost,({mirror,bar:B,poly:P,pixel:q,lift})=>{
  mirror(s=>{
   for(const [x,y,l] of [[-22,14,9],[-9,28-2*s,16]]){
    if(!s&&boost&&x===-22)continue
    const r=(s+phase+(x===-9?1:0))%3,h=l-r*2
    P('j',x-3,y,x+2,y,x+1,y+5,x,y+h-1,x-2,y+6)
    P('c',x-2,y,x+1,y,x,y+h-2,x-1,y+h-3)
    P('C',x-2,y,x+1,y,x,y+h-4)
    B('l',x-1,y,x,y+3);B('f',x,y,x,y+1)
    q(x+3,y+3+r*2,'C');q(x-3,y+8-r*2,'c')
    q(x,y+h+1,'l');q(x-1,y+h+3,'c')
    if(r===1)B('G',x-4,y+3,x-4,y+4)
   }
  })
 })
}
// A tiny local terminal. The command and reply are hand-lettered pixels.
function terminal(state){
 return paint('tty'+state,({poly:poly,bar:bar,pixel:pixel})=>{
  const P=(c,...args)=>poly(c,...args.map((v,i)=>i%2?v:v+42))
  const B=(c,x,y,u,v)=>bar(c,x+42,y,u+42,v)
  const q=(x,y,c)=>pixel(x+42,y,c)
  P('k',-71,-40,-68,-43,-26,-43,-23,-40,-23,-24,-26,-21,-31,-21,-27,-16,-37,-21,-68,-21,-71,-24)
  P('v',-70,-40,-68,-42,-26,-42,-24,-40,-24,-24,-26,-22,-33,-22,-31,-19,-37,-22,-68,-22,-70,-24)
  P('k',-69,-40,-68,-41,-26,-41,-25,-40,-25,-24,-26,-23,-36,-23,-38,-23,-68,-23,-69,-24)
  B('u',-68,-41,-26,-39)
  B('a',-66,-40,-65,-40);B('G',-62,-40,-61,-40);B('C',-58,-40,-57,-40)
  const glyph={
   '$':[4,15,20,14,5,30,4],u:[0,0,17,17,17,19,13],n:[0,0,22,25,17,17,17],
   a:[0,0,14,1,15,17,15],m:[0,0,26,21,21,21,21],e:[0,0,14,17,31,16,14],
   L:[16,16,16,16,16,16,31],i:[4,0,12,4,4,4,14],x:[0,0,17,10,4,10,17]
  }
  const text=(x,y,t,c)=>{
   for(const ch of t){
    glyph[ch].forEach((bits,j)=>{for(let i=0;i<5;i++)if(bits&(16>>i))q(x+i,y+j,c)})
    x+=6
   }
  }
  text(-67,-38,'$','g')
  text(-57,-38,'uname'.slice(0,state===1?2:5),'s')
  if(state>=3)text(-67,-30,'Linux','C')
  if(state===3)B('i',-36,-25,-33,-24)
 }).replace(/M(-?\d+) /g,(_,x)=>'M'+(Number(x)-42)+' ')
}
function pieces({tty=0,perched=false,stage=0,mode='stand',blink=false,look=0,lit=true,phase=0,squat=0,nod=0}={}){
 const flight=mode==='fly'||mode==='boost'
 return [
  [flight?'fire'+phase+mode:'',flight?flame(phase,mode==='boost'):''],
  [mode,wing(mode),squat],
  ['core'+(stage>2),torso(stage>2),squat],
  ['boots'+flight,boots(flight)],
  [stage===0&&!perched?'bird'+blink+look:stage<5?'visor'+blink+look:'shell',
   stage===0&&!perched?bird(blink,look):stage<5?shell()+bird(blink,look,false):shell(),squat+nod],
  [(stage||perched)?'mask'+stage+(lit&&stage===5):'',(stage||perched)?mask(stage,lit&&stage===5):'',squat+nod],
  [tty?'tty'+tty:'',tty?terminal(tty):'']
 ]
}
function frame(state){
 return pieces(state).map(([id,d,y])=>y?'<g transform="translate(0 '+y+')">'+d+'</g>':d).join('')
}
// 192 ticks per lap at 10 drawings per second. Positions interpolate independently.
// Entries are tick, horizontal position, vertical position, scale and bank angle.
// The browser may start separate README images at different times when lazy loading.
const PERIOD=192
const routes={
 workshop:[
  [0,163,39,.8,0],[28,163,39,.8,0],[30,163,40,.8,0],[32,163,39,.8,0],
  [35,163,30,.79,-5],[38,160,24,.72,-13],[41,155,22,.66,-28],[44,144,24,.6,-47],
  [47,133,31,.55,-48],[50,123,47,.5,-32],[54,116,73,.44,-10],[57,115,92,.41,0],
  [165,208,62,.47,-46],[169,190,43,.55,-41],[172,177,32,.63,-30],
  [176,166,27,.71,-10],[179,163,29,.76,0],[183,163,39,.8,0],[192,163,39,.8,0]],
 heading0:[[54,113,-13,.28,30],[56,118,4,.25,57],[59,139,6,.25,78],[61,151,9,.25,52],[63,155,26,.26,15]],
 heading1:[[61,153,-13,.26,-25],[64,145,5,.25,-58],[66,131,7,.24,-70],[68,122,19,.24,-18]],
 panels:[[66,122,-19,.4,-15],[69,119,5,.43,-25],[72,111,20,.47,-48],[75,95,22,.48,-71],[78,75,15,.43,-73],[81,54,12,.43,-66],[84,39,18,.46,-47],[86,33,29,.5,-25],[90,34,62,.48,5]],
 heading2:[[87,100,-15,.26,42],[90,108,5,.24,70],[93,131,6,.25,80],[96,150,7,.25,66],[98,159,24,.26,9]],
 keycaps:[[96,161,-22,.35,-13],[99,157,5,.39,-19],[102,152,21,.41,-10],[105,152,56,.42,0]],
 heading3:[[103,153,-15,.25,-12],[106,149,6,.26,-45],[108,134,6,.24,-80],[111,117,19,.24,-22]],
 heading4:[[109,112,-11,.25,-18],[111,106,5,.25,-55],[113,91,8,.25,-60],[115,86,22,.26,-8]],
 'last-light':[
  [112,167,-48,.91,18],[116,174,10,1,16],[119,188,37,1.06,14],[122,196,50,1.12,5],
  [125,198,64,1.16,0],[128,198,73,1.16,0],[149,198,73,1.16,0],[151,198,72,1.16,0],
  [154,196,53,1.1,-8],[157,185,34,.98,-23],[161,166,10,.9,-35],[165,140,-54,.86,-26]]
}
// Monotone cubic interpolation keeps the pilot on the landing platform.
function sample(route,t){
 if(t<route[0][0]||t>route[route.length-1][0])return null
 let i=0
 while(i+2<route.length && route[i+1][0]<t)i++
 const A=route[i],B=route[i+1],D=B[0]-A[0],u=(t-A[0])/D
 const slope=(j,k)=>(route[j+1][k]-route[j][k])/(route[j+1][0]-route[j][0])
 function tangent(j,k){
  if(j<1||j>=route.length-1)return 0
  const v=slope(j-1,k),w=slope(j,k)
  return v*w>0?2*v*w/(v+w):0
 }
 return A.map((a,k)=>a+(B[k]-a)*u*u*(3-2*u)+D*u*(1-u)*((1-u)*tangent(i,k)-u*tangent(i+1,k))).slice(1)
}
function pose(t){
 t=Math.floor(t)%192
 const p={stage:0,perched:[20,21,65,73,134,142,188,189].includes(t),tty:t<17?(t%8<4?3:4):t===190?1:t===191?2:0,lit:false,mode:'stand',phase:t%3,blink:[4,5,16,138,189].includes(t),
   look:t>9&&t<15?1:t>=136&&t<140?-1:0,nod:[3,4,5,6,15,16,17,138,139,140].includes(t)?1:0}
 if(t>=22&&t<188){
  p.stage=Math.min(5,t-21,188-t)
  if(t>=128&&t<142)p.stage=Math.max(0,Math.min(5,134-t))
  if(t>=142&&t<=148)p.stage=Math.min(5,t-142)
 }
 if(t>=6&&t<=15 || t>=135&&t<138)p.mode=Math.floor(t/2)%2?'wave1':'wave2'
 if(t>=27&&t<129 || t>=148&&t<=183)p.lit=true
 if(t>=29&&t<32||t>=128&&t<=130||t===149||t===150||t===183||t===184)p.squat=2
 if(t>=32&&t<128||t>=151&&t<183)p.mode='fly'
 if(t>=71&&t<85 || t>=157&&t<172)p.mode='boost'
 if(t>=61&&t<=77){
   p.stage=Math.max(0,65-t,t-73)
   p.blink=t===68
  }
  return p
}
// Export one small set of reusable layers per image. No scripts or remote resources in SVG.
function overlay(name){
 const route=routes[name]
 if(!route)return ''
 const layers=Array.from({length:7},()=>new Map()),coords=[]
 const move=(x,y,s,r)=>'translate('+x.toFixed(2)+'px,'+y.toFixed(2)+'px) rotate('+r.toFixed(1)+'deg) scale('+s.toFixed(3)+')'
 const pc=t=>+(t*100/PERIOD).toFixed(5)+'%'
 for(let t=0;t<=PERIOD;t++){
  const pos=sample(route,t)
  if(!pos)continue
  const [x,y]=pos
  if(name==='workshop'&&t>57&&t<165)continue
  const still=t>0&&t<PERIOD&&pos.every((v,j)=>v===sample(route,t-1)?.[j]&&v===sample(route,t+1)?.[j])
  if(!still)coords.push(pc(t)+'{transform:'+move(...pos)+'}')
  pieces(pose(t)).forEach(([id,d,y=0],z)=>{
   if(!id)return
   if(!layers[z].has(id))layers[z].set(id,{d,ticks:new Map()})
   layers[z].get(id).ticks.set(t,y)
  })
 }

 const def=name==='workshop',fallback=def?'translate(163 39) scale(.8)':'translate(-150 -150)'
 let css='@keyframes route{'+coords.join('')+'}', rules='.pilot{animation:route 19.2s linear infinite}', shapes='',i=0
 for(const map of layers)for(const {d,ticks} of map.values()){
  const cls='pilot'+(i++),frames=[]
  let prev=null
  for(let t=0;t<=PERIOD;t++){
   const y=ticks.get(t)
   const value=y===undefined?'opacity:0':'opacity:1;transform:translateY('+y+'px)'
   if(value!==prev)frames.push(pc(t)+'{'+value+'}')
   prev=value
  }
  if(frames.length>1){
   css+='@keyframes '+cls+'{'+frames.join('')+'}'
   rules+='.'+cls+'{animation:'+cls+' 19.2s steps(1,end) infinite}'
  }
  shapes+='<g class="'+cls+'" opacity="'+(ticks.has(0)?1:0)+'">'+d+'</g>'
 }
 const landing=name==='workshop'?[163,62,20,3,[0,31,38,177,183,192]]:name==='last-light'?[198,106,27,4,[0,122,128,151,155,192]]:null
 let ground=''
 if(landing){
   const [cx,cy,rx,ry,t]=landing
   const a=name==='workshop'?[.72,.74,0,0,.74,.72]:[0,0,.66,.66,0,0]
   ground='<ellipse class="ground" cx="'+cx+'" cy="'+cy+'" rx="'+rx+'" ry="'+ry+'" fill="#08091b" opacity="'+a[0]+'"/>'
   css+='@keyframes touchDown{'+t.map((v,i)=>pc(v)+'{opacity:'+a[i]+'}').join('')+'}'
   rules+='.ground{animation:touchDown 19.2s linear infinite}'
 }
 return '<style>'+css+'@media (prefers-reduced-motion:no-preference){'+rules+'}</style>'+ground+'<g class="pilot" transform="'+fallback+'">'+shapes+'</g>'
}
module.exports={frame,pieces,pose,sample,routes,overlay}
