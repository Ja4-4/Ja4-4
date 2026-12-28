// JA4_ • After Hours. Run with Node. No dependencies, fonts or source images.
const fs=require('fs')
let W=192
const colors='100f23 201c38 37305b 574478 925980 d46a79 ff925e ffc36a fff1c7 9defed 49bdd1 35759d 273e6a 962e4d e64543 633049 5a928b 2b626d ffdc81 ba642c 7c391e 561830 feffff ff6850 712539'.split(' ')
let grid,seed=77
const rand=n=>Math.floor((seed=seed*16807%2147483647)/2147483647*n)
function page(h,c=0){grid=Array.from({length:h},()=>Array(W).fill(c))}
function p(x,y,c){if(grid[y]&&x>=0&&x<W)grid[y][x]=c}
function box(x,y,w,h,c){for(let j=0;j<h;j++)for(let i=0;i<w;i++)p(x+i,y+j,c)}
function line(x,y,u,v,c){let n=Math.max(Math.abs(x-u),Math.abs(y-v),1);for(let i=0;i<=n;i++)p(Math.round(x+(u-x)*i/n),Math.round(y+(v-y)*i/n),c)}
function oval(x,y,r,h,c){for(let j=-h;j<=h;j++)for(let i=-r;i<=r;i++)if(i*i*h*h+j*j*r*r<=r*r*h*h)p(x+i,y+j,c)}
function dot(x,y,r,c){oval(x,y,r,r,c)}
function star(x,y,c=8){box(x-1,y,3,1,c);box(x,y-1,1,3,c)}
function tile(x,y,rows){rows.forEach((s,j)=>[...s].forEach((k,i)=>{if(k!=='.')p(x+i,y+j,parseInt(k,18))}))}
const abc='ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789_+-./<>: '
const font='699f99 e9e99e 788887 e9999e f8e88f f8e888 78b997 99f999 e4444e 722296 9acaa9 88888f 9ff999 9ddbb9 699996 e99e88 6999b7 e99ea9 78611e f22222 999996 999966 999ff9 996699 996222 f1248f 69bd96 4c444e e1168f e1611e 99f111 f8e11e 68e996 f12244 696996 699716 00000f 044f44 000f00 000004 112448 248421 842248 040040 000000'.split(' ')
function text(x,y,s,c,z=1){for(let ch of s){let a=font[abc.indexOf(ch)];for(let j=0;j<6;j++)for(let i=0;i<4;i++)if(parseInt(a[j],16)&8>>i)box(x+i*z,y+j*z,z,z,c);x+=5*z}}
function save(name,title){
 let h=grid.length, out=colors.map(()=>[])
 grid.forEach((row,y)=>{for(let x=0;x<W;){let c=row[x],u=x+1;while(row[u]===c)u++;out[c].push('M'+x+' '+y+'h'+(u-x)+'v1H'+x+'Z');x=u}})
 fs.writeFileSync(__dirname+'/'+name+'.svg',[
 '<svg xmlns="http://www.w3.org/2000/svg" width="1536" height="'+h*1536/W+'" viewBox="0 0 '+W+' '+h+'" shape-rendering="crispEdges">',
 '<title>'+title+'</title>',...out.map((a,i)=>a.length?'<path fill="#'+colors[i]+'" d="'+a.join('')+'"/>':''),
 animate(name),require('./pilot.cjs').overlay(name),name==='last-light'?'<!-- HTF{one_more_panel} -->':'','</svg>'].join('\n'))
}
function sky(y){
 let tones=[1,2,3,4,5,6,7]
 for(let j=0;j<y;j++)for(let i=0;i<W;i++){
 let t=j/y*6.65;p(i,j,tones[Math.floor(t)+((i+j)%2===0&&t%1>.77?1:0)])
 }
 for(let i=0;i<62;i++)p(rand(W),rand(19),rand(2)?8:4)
 for(let i=0;i<20;i++){let a=rand(W),b=14+rand(16);box(a,b,6+rand(23),1,4);box(a+5,b-1,7,1,4);box(a-2,b+1,10,1,5)}
 for(let i=0;i<W;i+=5){let h=rand(8)+3;box(i,y-h,5,h,3);box(i+1,y-h-1,1,2,3)}
 for(let i=0;i<W;i+=7){let h=rand(7)+2;box(i,y-h,7,h,1);for(let j=0;j<3;j++)if(rand(3))p(i+j*2+1,y-h+1,7)}
}
function table(y){
 box(0,y,W,40,0);box(0,y+2,W,40,2);box(0,y+2,W,1,4)
 for(let j=0;j<43;j++)box(rand(W),y+3+rand(15),rand(22)+2,1,rand(2)?1:3)
}
function gear(x,y,r){
 for(let [a,b] of [[0,0],[1,3],[2,6],[3,14],[4,0],[5,11],[6,1]])if(r>a)dot(x,y,r-a,b)
 if(r>7)for(let i=0;i<12;i++)p(x+Math.round((r-3)*Math.cos(i*Math.PI/6)),y+Math.round((r-3)*Math.sin(i*Math.PI/6)),0)
 star(x-2,y-3,8)
}
page(68);sky(49);table(49)
for(let i of [109,154,187]){box(i,0,3,49,0);box(i+3,0,1,49,3)}
box(106,16,86,2,1)
for(let y=0;y<68;y++){let x=114-Math.floor(y/3);box(0,y,x,1,0);box(x-5,y,3,1,14);p(x-6,y,6);box(x-10,y,3,1,13)}
for(let i=0;i<50;i++)p(rand(87),rand(68),1)
const word=['111111...1111.....11........','111111..111111...111........','...11...11..11..1111........','...11...11..11.11.11........','...11...111111.111111.......','11.11...111111.111111.......','11111...11..11....11..111111','.111....11..11....11..111111']
for(let dy of [2,0])word.forEach((s,j)=>[...s].forEach((k,i)=>{if(k==='1')box(9+i*3,13+j*3+dy,3,3,dy?13:i>=22?14:i>=15?j>4?6:7:j>5?7:8)}))
text(13,47,'AYMAN ALMUTAIRI',8)
for(let i=0;i<3;i++)box(13+4*i,57,2,1,14)
box(25,57,61,1,2)
box(114,54,58,6,0);box(115,54,56,3,17)
for(let x=118;x<170;x+=5)box(x,55,2,1,9)
for(let t=0;t<3;t++)for(let i=0;i<=44;i++)p(132+i,Math.round(15+10*Math.sin(i/44*3.14))-t,0)
function arm(x,y,u,v){
 let n=Math.max(Math.abs(u-x),Math.abs(v-y))
 for(let [r,c] of [[7,0],[5,13],[4,14],[2,6]])for(let i=0;i<=n;i++)dot(Math.round(x+(u-x)*i/n),Math.round(y+(v-y)*i/n)-Number(r===2)*2,r,c)
}
arm(194,31,170,8);arm(170,8,137,21);arm(137,21,127,37)
gear(170,8,12);gear(137,21,10);gear(127,37,6)
for(let i=0;i<9;i++)box(125-Math.floor(i/2),41+i,5,1,[0,11,9,11,0,3,3,0,9][i])
save('workshop','JA4_ / Ayman Almutairi')
page(46,1)
for(let i=0;i<50;i++)p(rand(62),rand(36),rand(2)?3:8)
star(8,7);star(52,14)
for(let i=0;i<62;i++){
 let j=31+Math.floor((i-28)**2/113);box(i,j,1,19,12);box(i,j,1,4,11);box(i,j,1,2,9)
 if(i%14<8)box(i,j+5,1,2,10)
}
for(let i=0;i<34;i++){
 let y=15-Math.floor(i/4),x=13+i
 box(x,y,1,12,0);box(x,y+1,1,9,7);box(x,y+2,1,7,i%4?12:10);p(x,y+5,11)
}
box(24,9,12,15,0);box(25,10,10,13,6);box(26,10,6,11,7);box(27,10,2,11,8)
oval(30,23,7,3,0);oval(30,22,6,2,8);line(30,23,33,28,7);star(33,28)
box(65,0,62,46,3);tablePatch()
function tablePatch(){
 box(65,34,62,12,1);box(65,34,62,1,5)
 box(91,31,10,6,0);box(85,37,22,2,0)
 box(73,5,46,28,0);box(74,6,44,25,6);box(75,7,42,24,4);box(77,8,38,20,1);box(78,9,36,18,12)
 for(let i=0;i<14;i++){let w=Math.floor(i*.59);box(96-w,11+i,2*w+1,1,9);if(i>8)box(96-w+2,11+i,w,1,10)}
 oval(96,24,2,4,12);p(113,29,9)
 box(80,40,30,5,0);for(let i=82;i<109;i+=3){box(i,41,2,1,5);box(i,43,2,1,4)}
 box(90,43,10,1,7);oval(116,42,3,2,4)
}
box(130,0,62,46,15)
for(let i=0;i<8;i++)box(130,i*6,62,1,13)
box(141,6,32,38,0);box(142,5,30,37,6);box(144,7,26,33,8);box(149,4,15,5,2);box(151,4,11,2,11)
for(let i=0;i<5;i++)box(147,13+i*5,18-i*2,2,4)
for(let i=0;i<14;i++)box(171+i,27+i,6,6,0)
for(let i=0;i<12;i++)box(173+i,29+i,3,3,6)
dot(166,22,13,0);dot(166,22,11,10);dot(166,22,9,12)
for(let i=0;i<4;i++)box(160+4*i,21-i,3,5+i,14)
line(160,18,163,15,9);star(163,15)
for(let x of [62,127])box(x,0,3,46,0)
save('panels','ASTRA / arch-rice / Ja4Scanner')

page(36)
const icons=[
 ['..99999..','..9b999..','....999..','9999999..','999...777','99.777777','...77....','...777b..','...7777..'],
 ['..8888...','.88..88..','88.......','88..7...7.','88.777.777','88..7...7.','.88..88..','..8888...'],
 ['8888.8888','.88..88..','.88..88..','.88..8888','.88....88','.88....88','.88..8888'],
 ['99.......','.99......','..99.....','...99....','..99.....','.99......','99..99999'],
 ['888888888','88.......','88.......','88888888.','......88.','88....88.','.88..88..','..8888...']
]
for(let [i,s] of ['PYTHON','C++','TS','SHELL','HTML'].entries()){
 let x=2+i*38,c=[10,7,4,16,6][i]
 box(x,5,36,27,1);box(x+1,3,34,28,3);box(x+2,2,32,26,c);box(x+3,2,30,1,8)
 box(x+3,4,30,22,1);box(x+3,26,30,1,0)
 tile(x+13,6,icons[i]);text(x+18-Math.floor(s.length*5/2),18,s,8)
 box(x+4,29,28,1,2);box(x+5,28,25,1,c)
}
save('keycaps','Python / C++ / TypeScript / Shell / HTML')

// The mechanical plate is drawn separately by sketch.py.
page(60);sky(44)
dot(93,9,5,8);dot(95,7,4,2)
star(74,6);star(120,12);star(55,14)
for(let x of [4,39,137,184]){box(x,0,3,46,0);box(x+3,0,1,46,3)}
for(let x of [52,64,113,125]){
 let y=x===52||x===125?15:21
 box(x-1,y,3,42-y,1);box(x,y-5,1,5,0);p(x,y-5,7)
 for(let i of [y+1,y+8]){box(x-2,i,5,2,0);box(x-1,i,3,1,7)}
}
oval(89,37,12,10,0);oval(89,37,11,9,17);box(89,24,1,4,7);p(89,23,8)
for(let i of [-7,-3,1,5])line(89+i,29+Math.floor(Math.abs(i)/3),89+i*1.4|0,37,16)
box(48,36,81,8,1);box(48,36,81,1,7)
for(let x=50;x<128;x+=4){box(x,40,2,3,7);p(x,39,8)}
table(44)
oval(26,56,24,2,0);oval(156,55,24,3,0)
for(let i=0;i<4;i++){
 let x=5+[0,4,1,6][i],y=51-5*i
 box(x,y,34,6,0);box(x+1,y+1,32,4,[14,10,7,14][i]);box(x+6,y+2,27,2,8);box(x+3,y+1,1,4,7)
}
line(2,33,16,20,0);line(3,34,17,21,3);line(16,19,9,3,0);line(17,19,10,3,3);box(9,3,16,2,0)
dot(16,20,3,0);dot(16,20,1,7)
dot(26,12,10,0);dot(26,12,9,14);box(15,13,23,11,2);oval(26,14,11,3,0);oval(26,14,9,2,7);oval(26,14,5,1,8)
for(let y=17;y<36;y++)for(let x=19;x<38;x++)if((x+y)%3===0&&x>23-(y-17)/3)p(x,y,4)
oval(57,53,11,2,0);oval(64,47,4,4,7);oval(64,47,2,2,2)
box(50,41,14,12,0);box(51,42,12,10,7);box(51,42,12,1,15);box(52,43,2,9,8)
tile(55,44,['..ee.','.ee..','eeee.','..e..','.e...'])

for(let j=0;j<3;j++)line(76,54-j,103,48-j,[0,6,7][j])
for(let i of [113,120,129]){dot(i,52+i%3,2,7);dot(i,52+i%3,1,1)}
// Keep the city on its 192-column grid. The mask gets four samples per cell.
grid=grid.flatMap(row=>{const r=row.flatMap(c=>[c,c]); return [r,r.slice()]})
W=384
const [ink,red0,red1,red2,red3,red4,red5,red6,red7,g0,g1,g2,g3,g4,g5,g6,g7,g8,night,ice,white]=
 '100d1e 290f22 521226 781629 a01f32 c63038 e04a43 ff8161 ffb494 492327 744020 985821 bc7928 df9d37 f3c75e ffdf87 fff0b9 fff9db 223049 82efff f3ffff'.split(' ').map(hex=>colors.push(hex)-1)
const X=272,Y=9
const px=(x,y,c)=>p(x+X,y+Y,c)
const disc=(x,y,a,b,c)=>oval(x+X,y+Y,a,b,c)
function edge(c,...a){
 for(let i=2;i<a.length;i+=2)line(X+a[i-2],Y+a[i-1],X+a[i],Y+a[i+1],c)
}
// Fill horizontal spans at pixel centers, including the left boundary only.
function plane(c,...a){
 const ys=a.filter((_,i)=>i%2)
 for(let y=Math.min(...ys);y<Math.max(...ys);y++){
  const xs=[]
  for(let j=0;j<a.length;j+=2){
   const k=(j+2)%a.length,dy=a[k+1]-a[j+1]
   if((a[j+1]>y)!=(a[k+1]>y))
    xs.push(Math.round(a[j]+(a[k]-a[j])*(y+.5-a[j+1])/dy))
  }
  xs.sort((a,b)=>a-b)
  for(let j=0;j<xs.length;j+=2)box(X+xs[j],Y+y,xs[j+1]-xs[j],1,c)
 }
}
disc(42,101,48,5,ink)
// Candy red shell, temple seam and cool rim light from the window.
plane(ink,0,43,2,30,6,21,13,12,22,6,34,2,49,1,60,3,71,9,80,18,85,29,87,42,86,58,82,71,77,78,60,92,42,103,20,103,12,96,6,80,4,67,1,56)
plane(red0,2,41,5,27,11,17,21,9,34,4,49,3,59,5,70,11,78,19,83,30,85,41,84,57,80,70,74,78,59,90,41,101,21,101,13,94,7,78)
plane(red2,3,37,8,23,15,14,25,8,35,5,52,4,65,9,74,15,80,24,82,35,79,59,75,71,66,81,45,94,24,98,6,73)
plane(red3,3,36,9,22,17,13,32,6,49,4,62,8,74,17,81,31,80,44,68,59,55,52,9,57)
plane(red4,5,29,13,18,23,11,35,6,50,5,62,10,71,17,77,25,75,38,59,48,15,44)
plane(red5,8,26,13,18,23,11,38,6,51,6,61,10,43,9,31,11,16,20)
plane(red6,13,19,21,12,35,7,48,6,36,9,24,13)
edge(red7,16,16,24,11,33,8)
edge(4,57,5,67,9,75,16,81,25,84,35)
edge(5,67,10,72,14,78,21)
edge(red1,45,5,55,8,65,15,71,22)
edge(red5,48,6,54,8,60,12)
plane(red2,64,16,71,20,79,30,82,41,76,38,62,45)
plane(red4,56,42,64,34,75,28,81,28,83,41,73,39,65,45)
edge(red0,54,42,62,35,74,29,81,28)
edge(red5,59,39,68,33,76,30)
edge(red1,53,46,62,43,70,44,79,51)
plane(red1,45,92,50,70,64,56,76,58,81,66,74,76,65,84)
plane(red3,45,90,52,69,64,55,72,62,71,72,65,79,53,87)
plane(red4,51,82,57,67,64,60,69,64,67,70)
edge(red0,46,95,58,86,69,79,78,69)
edge(red5,48,92,57,86,66,80)
edge(red6,50,91,60,84)
// Circular ear cap and radial locking slot.
disc(75,52,10,15,ink);disc(75,52,9,14,red1)
disc(75,52,8,13,red4);disc(76,52,7,12,red3)
edge(red6,68,50,69,46,72,42,75,41)
edge(red2,70,58,73,62,77,62,81,57)
edge(red1,83,49,74,52,74,54,83,51)
edge(red5,76,54,82,52)
edge(4,83,44,84,50,83,57)
edge(red0,67,63,68,71,72,76)
disc(60,77,2,2,red5);disc(60,76,2,2,red0);px(60,75,4)
// Azimuth of the face is set by the offset of the upper recess.
plane(ink,0,46,3,31,8,22,16,15,23,11,26,29,36,29,40,8,48,10,57,14,64,20,56,38,64,46,65,55,54,67,48,83,53,91,40,98,19,98,10,90,3,70)
plane(g3,2,45,5,31,10,22,17,16,22,14,25,31,37,31,41,10,49,13,56,16,62,20,54,39,62,47,63,55,52,66,46,83,50,90,40,96,19,96,12,89,5,70)
plane(g4,2,46,6,31,12,21,21,14,24,32,38,32,42,11,53,15,60,20,53,38,44,46,31,50,12,50)
plane(g5,5,41,9,29,16,19,21,16,24,33,38,33,43,12,50,15,52,21,45,34,34,45,20,49,6,47)
plane(g6,8,41,14,25,21,19,23,34,31,35,24,46,11,47)
plane(g7,11,39,16,30,20,26,21,36,23,42,19,46,12,45)
plane(g8,13,41,17,34,19,34,20,41,17,45,13,44)
plane(g6,38,33,43,12,52,16,55,20,49,27,43,31)
plane(g7,42,24,45,14,54,18,50,22)
plane(g2,55,22,61,20,54,38,61,47,54,43,49,41)
plane(g1,59,25,54,39,49,42,51,36)
edge(g8,43,13,48,15,53,17)
edge(g5,54,39,60,46)
edge(ink,53,39,57,29,63,20)
edge(g2,5,45,14,48,23,49,34,49,46,45,53,41)
disc(47,19,2,2,g3);disc(47,19,1,1,g7);px(47,19,g1)
disc(17,23,1,1,g3);px(17,23,g1)
// Inner red panel and the narrow vent.
plane(red1,22,13,32,10,40,10,36,30,25,30)
plane(red3,23,13,33,11,39,11,36,26,25,28)
plane(red4,25,17,38,15,35,24,26,26)
edge(red0,22,13,24,26,25,30,36,30,40,9)
edge(ink,24,17,33,15,38,15)
edge(red1,24,18,33,16,38,16)
edge(red5,25,19,33,17,37,17)
edge(red2,26,28,35,28)
// Side insets and the long uninterrupted front of the faceplate.
plane(g2,4,53,18,54,35,53,52,46,61,47,63,54,56,62,48,77,45,84,24,90,11,83,6,70)
plane(g3,6,54,15,54,34,52,58,46,60,54,49,60,40,70,36,81,20,83,12,73)
plane(g4,7,55,22,55,31,52,49,52,42,62,35,72,32,81,22,82,14,74)
plane(g5,10,55,25,55,34,53,31,64,24,76,19,79,14,69)
plane(g6,12,57,19,56,27,54,26,63,22,70,16,67)
plane(g7,14,57,21,56,24,59,22,65,19,66,16,63)
edge(g8,18,58,18,61,20,63)
plane(g1,6,60,12,68,18,84,13,88,10,79)
plane(g1,38,79,43,65,50,58,60,51,62,54,52,64,45,82,41,85)
plane(g6,37,80,43,70,49,64,61,56,52,66,47,76,44,83,41,86)
plane(g4,37,80,44,71,53,64,47,75,44,83,41,86)
plane(g2,41,84,46,74,52,68,47,79,45,83)
plane(ink,46,82,49,71,54,64,63,56,57,68,51,81)
plane(1,48,79,52,69,60,61,53,74)
edge(3,51,72,54,67,58,63)
edge(g7,47,68,54,62,61,57)
edge(g0,56,43,62,47)
disc(59,51,2,2,g1);disc(59,51,1,1,g5);px(59,51,g1)
plane(red0,5,66,11,76,15,87,12,90,8,84)
// Jaw, squared chin and gold return below the mouth.
plane(g0,12,85,21,79,37,79,43,85,48,81,53,89,43,96,18,95)
plane(g4,13,87,20,81,37,81,42,87,47,83,51,89,42,94,33,92,22,93,15,91)
plane(g6,16,87,20,82,29,82,27,91,19,92)
plane(g2,34,82,37,82,42,88,47,84,51,89,42,94,35,91)
edge(g7,20,83,30,83)
edge(g1,14,85,20,79,37,79,42,84,48,81)
edge(ink,11,82,15,86,20,80,36,80,42,86,47,82)
edge(ink,11,83,15,87,20,81,36,81,42,87,47,83)
plane(red1,13,91,22,92,24,89,32,89,34,91,42,94,48,91,41,100,20,101)
plane(red3,15,93,23,93,25,90,31,90,34,92,42,95,38,99,21,99)
plane(red5,17,94,23,93,28,93,27,99,21,99)
edge(red6,19,94,23,94)
edge(ink,20,100,39,100,49,94,62,86)
// Light strips. The two apertures follow the lower edge of the brow.
plane(ink,2,46,14,49,23,50,32,50,46,46,53,42,57,48,52,53,41,56,33,56,31,52,24,52,22,56,11,56,5,54)
edge(g1,1,45,11,48,21,49,32,49,45,45,53,41)
edge(g5,2,44,10,47,21,48,31,48,45,44)
edge(g3,42,56,52,53,57,49)
function lenses(level){
 const core=[1,12,10,white,white][level],rim=[ink,night,11,10,ice][level]
 plane(rim,4,48,14,51,23,51,22,55,13,55,7,54)
 plane(rim,32,51,45,48,53,44,55,49,50,52,40,55,33,55)
 plane(core,6,49,14,51,22,52,21,54,13,54,8,53)
 plane(core,34,51,45,48,52,45,53,49,47,51,39,54,34,54)
 if(level>=3){
  edge(ice,10,53,15,54,21,54)
  edge(ice,35,54,41,54,50,51)
 }
 if(level===4){
  edge(white,8,50,15,52,22,52)
  edge(white,33,52,43,50,52,47)
  edge(10,4,53,10,55);edge(10,43,54,51,52,55,49)
 }
}
lenses(0)
save('last-light','Madinah at dusk / after hours')
W=192
colors.length=25
for(let [i,s] of ['HEY. I AM AYMAN','THREE PROJECTS','LANGUAGES + TOOLS','FROM THE SKETCHBOOK','ONE LAST FLAG'].entries()){
 page(12,0);box(0,0,2,12,14);text(6,3,s,8);let x=s.length*5+11;box(x,6,172-x,1,2)
 for(let j=0;j<3;j++)box(177+5*j,5,3,3,[14,6,7][j])
 save('heading'+i,s)
}
// 48-frame loops. Only changed pixels are stored in each animation cel.
function effects(name,f){
 const stars={
  workshop:[[116,5],[126,12],[142,3],[151,6],[182,4],[110,24]],
  panels:[[17,4],[44,6],[56,21],[5,24],[28,6],[49,3]],
  'last-light':[[48,7],[69,13],[80,4],[104,10],[112,4],[129,8],[145,5],[174,8],[32,6]]
 }
 const scale=W/192
 const light=(x,y,c)=>box(x*scale,y*scale,scale,scale,c)
 stars[name].forEach(([x,y],i)=>{
  const t=(f+17*i)%48
  light(x,y,t<16?8:4)
  if(t<9)for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]])light(x+dx,y+dy,t<4?9:3)
  light(x,y,t<16?8:4)
 })
 if(name==='workshop'){
  for(let i=0;i<23;i++){
   const t=(f+i*7+Math.floor(i/2))%[12,16,24][i%3],vx=(i%2?1:-1)*(.65+(i*13%9)/9),vy=1.8+(i*5%13)/5
   const x=j=>Math.round(122+j*vx),y=j=>Math.round(52-j*vy+.115*j*j)
   if(y(t)>58||t>15)continue
   line(x(t),y(t),x(t+1.25),y(t+1.25),i%3?6:10)
   p(x(t),y(t),t>10?14:i%3?7:9)
  }
  const r=[4,4,5,4,4,3,4,4,5,5,4,4][f%12]
  dot(122,52,r,10);dot(122,52,3,9);box(122-r*2,52,r*4+1,1,9);box(122,51-r,1,2*r+3,9);dot(122,52,2,8)
  line(118,60,126,60,r===5?10:11)
 }
 if(name==='panels'){
  let x=3+f
  if(f<31)line(x,7-Math.floor(f/6),x+3,6-Math.floor(f/6),f<24?11:3)
  p(113,29,f<34?9:3)
 }
 if(name==='last-light'){
  lenses(f<23?3:f<26?2:f<28?1:f<39?0:f<41?1:f<43?2:f<46?4:3)
  for(let j=0;j<12;j++){
   let y=40-j,x=56+Math.round(Math.sin((j+f/3)*Math.PI/4)*(1+j/9))
   if((j*3+f)%24<16)light(x,y,j>7?4:j>4?5:8)
  }
 }
}
function animate(name){
 if(!['workshop','last-light','panels'].includes(name))return ''
 const base=grid, frames=[], n=48
 for(let f=0;f<n;f++){
  grid=base.map(row=>row.slice());effects(name,f)
  if(process.env.JA4_PROOF) {
   fs.mkdirSync('proof',{recursive:true})
   fs.writeFileSync('proof/'+name+f+'.bin',Buffer.from(grid.flat()))
   fs.writeFileSync('proof/'+name+'.json',JSON.stringify({width:W,colors}))
  }
  const paths=colors.map(()=>[])
  grid.forEach((row,y)=>row.forEach((c,x)=>{if(c!==base[y][x])paths[c].push('M'+x+' '+y+'h1v1h-1Z')}))
  frames.push('<g class="cel" style="animation-delay:'+((f-n)*100)+'ms" opacity="'+(f===0?1:0)+'">'+paths.map((a,i)=>a.length?'<path fill="#'+colors[i]+'" d="'+a.join('')+'"/>':'').join('')+'</g>')
 }
 grid=base
 return '<style>@media (prefers-reduced-motion:no-preference){.cel{animation:step 4800ms steps(1,end) infinite}}@keyframes step{0%{opacity:1}2.083333%,100%{opacity:0}}</style>'+frames.join('\n')
}
