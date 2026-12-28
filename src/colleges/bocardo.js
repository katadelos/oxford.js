import * as T from 'three'
import {bondRun} from '../architecture/masonry/brickwork.js'
import {downpipe,gutter} from '../architecture/roofs/rainwater.js'
import {roofPlanes,roofFootprint} from '../architecture/roofs/roofPlanes.js'
import {face,run,sides,pi,iron} from '../architecture/range.js'
import {material} from '../architecture/materials.js'
import {gableFace} from '../architecture/gable.js'
import {mouldings,patch} from '../architecture/nearby.js'
import {retain} from '../core/placement.js'
import {block,elevation} from '../districts/central/cornmarket.js'
import {bocardoShops} from './bocardoShops.js'

// F. Codd, 1879–80. Read the plate before the modern tenancies. The
// third pipe is beyond the door of 49, and the highest gable covers
// Boswell's oriel *and* the offices. The same bands turn around just
// two of the projections. POX0104207 (1911), POX0104196 and POX0104152
// (1910), Oxford History 47–51, Jackson's Oxford Journal 23 Oct 1880.
// Surviving fabric: Aug 2024 views from 18, 22 and 50 Cornmarket.
const brick='#dbc89f',stone='#d9c39f',light='#e0ccac',aged='#ad9670'
const timber='#ded2bb',lead='#68615b',oak='#44332b',tile='#725148'
const wall=material('brick',brick)
const eaves=13.072,depth=15.43
const bottom={y:5.139,height:2.304},middle={y:8.318,height:2.243},high={y:11.552,height:1.961}

export function bocardo(){
  const f=block(run(281.89,207.16,274.941,185.442),'cornmarket/47-51',eaves,depth,brick,
    '47–51. Codd, Jackson’s Oxford Journal 23 Oct 1880. Oxfordshire History Centre POX0104207, POX0104196, POX0104152. Surviving upper floors, 2010 and 2024',
    {role:'brick',rear:false,frontDepth:.614,endDepth:{[-1]:.617},ends:[-1],roof:{rise:4.931},
      vestibule:{x:-.376,width:2.4,depth:3.43,top:3.816},
      inferred:'Roof behind the gables, north turret cap, flank and rear openings, paint and stained glass colours.'})
  bocardoShops(f)
  roofs(f)
  serviceWindows(f)
  hoppers(f)
  foort(f)
  chambers(f)
  woodwardTurret(f)
}

// Two ranks of projecting buff headers and recessed red ones, with a
// little blue-black brick in the middle of each bay between them. The
// bond continues round the corner drum. Lay the exposed faces and all
// four returns of a proud header on the same straight or circular course.
const ochre='#ba9d70',red='#a1553c',blue='#605858',cream='#dac496'
function diaper(f,y,span,point,closed=false){
  const q=mouldings(f,380)
  const n=Math.round(span/.286),w=span/n
  function block(l,r,b,t,z,c,base){
    const a=point(l,b+y,z),d=point(l,t+y,z),e=point(r,b+y,z),g=point(r,t+y,z)
    const col=new T.Color(c)
    q(col,a,e,g,d)
    if(!base)return
    const A=point(l,b+y,base),D=point(l,t+y,base),E=point(r,b+y,base),G=point(r,t+y,base)
    q(col,A,E,e,a)
    q(col,A,a,d,D)
    q(col,E,G,g,e)
    q(col,D,d,g,G)
  }
  for(let i=0;i<n;i++){
    const a=i*w,b=a+w/2,m=a+w
    for(const s of [a,b]){
      const u=s+w/2
      block(s,u,-.324,.29,.018,ochre,.001)
      block(s,u,-.268,-.176,.038,red)
      block(s,u,.173,.265,.038,red)
      block(s,u,-.164,-.116,.054,aged,.017)
      block(s,u,.116,.162,.054,aged,.017)
      block(s,u,-.322,-.281,.044,stone,.014)
      block(s,u,.27,.324,.096,stone,.014)
    }
    for(const off of [-.264,.177])block(a+.008,b-.008,off,off+.083,.094,cream,.031)
    const shift=closed||i<n-1?.25*w:0
    block(b+shift-.056,b+shift+.056,-.034,.034,.03,i%2?blue:red)
    block(a+.013,b-.006,.044,.106,.026,red)
  }
}
function band(f,span,y){
  if(span>.16)diaper(f,y,span,(x,h,d)=>[x-span/2,h,d])
}

const radial=(a,y,r)=>[r*Math.sin(a),y,r*Math.cos(a)]
function lathe(f){
  const draw=patch(f,380)
  return (c,...path)=>{
    const rows=path.map(([y,r])=>Array.from({length:64},(_,i)=>radial(pi*i/32,y,r)))
    draw(new T.Color(c),rows,{wrap:true})
  }
}

// The southern window is round even at the glass. Six leaded rows
// above a curved clear pane, set back from the masonry of the drum.
// The little central flower survives on the forward light. Colours and
// the continuation on Frewin Court inferred from the 2024 oblique.
function curvedLight(s,angle,step){
  const glass='#485153',bead='#e0cfb4',q=mouldings(s,380)
  const a=angle-step/2,b=angle+step/2,l=a+.071,r=b-.071
  const width=r-l,low=7.187,top=9.453,rail=8.745
  function piece(c,left,right,...path){
    const col=new T.Color(c)
    const n=Math.ceil((right-left)*14)
    let row
    for(const [y,radius] of path){
      const next=Array.from({length:n+1},(_,i)=>radial(left+(right-left)*i/n,y,radius))
      if(row)for(let i=0;i<n;i++)q(col,row[i],row[i+1],next[i+1],next[i])
      row=next
    }
  }
  piece(stone,a,l,[low,.855],[top,.855])
  piece(stone,r,b,[low,.855],[top,.855])
  for(const u of [l,r]){
    const k=u===l?1:-1
    for(const [d,D,v,V] of [[0,.021,.855,.834],[.021,.021,.834,.736],[.021,.054,.736,.736],[.054,.054,.736,.711]]){
      const p=(h,t,z)=>radial(u+k*t,h,z)
      q(new T.Color(d>.02&&D>.02?bead:stone),p(low,d,v),p(low,D,V),p(top,D,V),p(top,d,v))
    }
  }
  piece(glass,l,r,[low,.715],[top,.715])
  for(const y of [low+.018,rail,top-.018])
    piece(bead,l,r,[y-.023,.709],[y-.023,.742],[y+.023,.742],[y+.023,.709])
  const x=i=>l+.054+(width-.108)*i/7,h=j=>rail+.026+(top-rail-.071)*j/6
  piece('#343433',x(0),x(7),[h(0),.719],[h(6),.719])
  for(let i=0;i<7;i++)for(let j=0;j<6;j++){
    let c=['#817c5e','#705554','#567168','#697477'][(i+2*j)%4]
    if(i===3&&(j===2||j===3))c='#b79f69'
    piece(c,x(i)+.008,x(i+1)-.008,[h(j)+.006,.725],[h(j+1)-.006,.725])
  }
}

function needle(f,x,y,z,h){
  f.cyl(x,y+.093,z,.053,.103,.182,iron,10)
  f.ball(x,y+.089,z,.088,.082,.088,lead)
  f.cyl(x,y+h/2,z,.009,.022,h,iron,8)
  for(const k of sides){
    const u=k*.089
    f.beam(x,y+h*.32,z,x+u,y+h*.54,z,.019,iron)
    f.beam(x,y+h*.32,z,x,y+h*.54,z+u,.019,iron)
    f.ball(x+u,y+h*.54,z,.019,.031,.019,iron)
    f.ball(x,y+h*.54,z+u,.019,.031,.019,iron)
  }
  for(const t of [.31,.47,.81,1])f.ball(x,y+h*t,z,.032,.049,.032,iron)
}

// POX0104207 resolves a short hanging finial below three diminishing
// rings, then two belts separated by ONE storey of glass. Let the stone
// run right into the arris. No seam down the middle of the corbel.
function woodwardTurret(f){
  const x=-f.w/2+.07,z=-.078
  f.part('round-oriel',{kind:'bay',x,y:10.771,width:1.973,height:12.28,projection:.92})
  const t=retain(face(f,x,z),'round-oriel',380),turn=lathe(t)
  turn(stone,[4.642,.008],[4.827,.047],[4.844,.083],[4.88,.098],[4.909,.097],[4.936,.077])
  turn(light,[4.934,.077],[5.051,.09],[5.222,.116],[5.41,.174],[5.55,.241],[5.608,.282])
  const rings=[[5.608,.282,.393],[5.793,.393,.551],[6.006,.551,.705],[6.234,.705,.862]]
  for(const [i,[y,r,R]] of rings.entries()){
    const d=(rings[i+1]?.[0]??6.392)-y
    turn(stone,[y,r],[y,r+.024],[y+.034,r+.034],[y+.066,r+.026])
    turn(light,[y+.066,r+.026],[y+d*.67,r+.044],[y+d*.92,R-.031],[y+d,R])
  }
  turn(stone,[6.392,.862],[6.392,.886],[6.539,.886],[6.539,.853])
  for(const y of [6.863,10.244]){
    turn(aged,[y-.324,.852],[y+.324,.852])
    diaper(t,y,2*pi*.851,(u,h,d)=>radial(u/.851,h,.851+d),true)
  }
  turn(aged,[7.187,.931],[7.205,.868],[7.205,.695],[7.183,.693])
  const step=pi*4/15
  for(let i=-2;i<=2;i++)curvedLight(t,-pi/4+i*step,step)
  turn(stone,[9.453,.695],[9.453,.855],[9.66,.855],[9.673,.874],[9.696,.874],[9.697,.851])
  turn(ochre,[9.697,.851],[9.92,.851])
  turn(aged,[10.568,.884],[10.6,.851],[10.837,.851])
  for(const y of [9.763,9.852,10.636,10.721,10.806])turn(ochre,[y,.851],[y,.859],[y+.063,.859],[y+.063,.851])
  turn(iron,[10.834,.84],[10.843,.935],[10.894,.982],[10.982,.982],[11.007,.951])
  // Lapped tile courses, redder down the skirt. The last fifth is a
  // lead sheath with a scalloped hem beneath the wrought-iron needle.
  const radialAt=y=>.925-.196*(y-10.979)
  for(let j=0;j<33;j++){
    const y=10.979+.109*j,r=radialAt(y)
    turn(['#705046','#72544c','#674d44','#694b40','#745548'][j%5],
      [y,r-.033],[y,r+.004],[y+.124,r-.018])
  }
  turn('#837e73',[14.566,.235],[14.584,.249],[15.547,.046])
  turn(lead,[14.948,.169],[14.948,.18],[14.99,.171],[14.99,.163])
  for(let j=0;j<16;j++){
    const a=j*pi/8
    t.ball(.232*Math.sin(a),14.57,.232*Math.cos(a),.042,.038,.042,lead)
  }
  needle(t,0,15.504,0,1.264)
}

// Quoins at the jambs are toothed into the white brick. The arch of
// relieving bricks above the stone runs over only the third-floor heads.
function surround(f,x,lo,hi,width,lintel=true){
  const t=retain(f,'jambs'),h=hi-lo,n=Math.round(h/.213)
  for(const k of sides)for(let i=0;i<n;i++){
    const w=i%2?.151:.281
    t.box(x+k*(width+w)/2,lo+(i+.5)*h/n,-.017,w,h/n-.004,.078,i%2?stone:light)
  }
  if(lintel)t.box(x,hi+.092,-.019,width+.339,.189,.081,stone)
  t.box(x,lo-.056,.037,width+.45,.105,.226,aged)
}
function relieving(f,x,y,width){
  const q=mouldings(f,380),n=2*Math.floor(width/.15)+1
  const point=(u,r)=>[x+u*(width/2+.057*r),y+.25*r+.204*(1-u*u),.006]
  for(let j=0;j<n;j++){
    const l=(j*2+.06)/n-1,r=((j+1)*2-.06)/n-1
    q(new T.Color(j%3===0?'#ad956e':'#bfa785'),point(l,0),point(r,0),point(r,1),point(l,1))
  }
}
function sashes(f,x,{y,height},span,n=1,arch=false){
  const mullion=.123,pitch=(span+mullion)/n
  for(let i=0;i<n;i++){
    const u=x+(i+.5-n/2)*pitch
    f.opening({id:f.key('sash'),kind:'sash',x:u,y,width:pitch-mullion,height,lights:1,rows:2,trim:timber,sill:false})
    if(i)f.box(u-pitch/2,y,-.008,mullion,height,.089,stone)
  }
  surround(f,x,y-height/2,y+height/2,span)
  if(arch)relieving(f,x,y+height/2+.196,span+.127)
}

function crest(s,y,scrolls=false){
  const f=retain(s,'roof-rail'),w=f.w,h=scrolls?.296:.21
  const count=Math.max(2,Math.round(w/(scrolls?.373:.291)))
  const post=(x,base,H)=>f.box(x,y+base+H/2,.012,.022,H,.022,iron)
  for(const v of [.067,h])f.box(0,y+v,.012,w+.02,.023,.023,iron)
  for(let j=0;j<=count;j++){
    const x=w*(j/count-.5),high=j%2===0||j===count
    post(x,.034,high?h+.093:h-.117)
    for(const k of sides){
      const base=high?h+.062:h-.093
      f.beam(x,y+base,.012,x+k*.036,y+base+.046,.012,.013,iron)
      if(!scrolls)continue
      const path=a=>[x+k*(.034+.036*Math.cos(a)),y+.119+.041*Math.sin(a),.012]
      for(let i=0;i<8;i++)f.beam(...path(.75*i),...path(.75*(i+1)),.013,iron)
      if(high)f.ball(x+k*.031,y+base+.053,.012,.014,.026,.016,iron)
    }
  }
}
function bayHead(b,y,carved){
  const f=retain(b,'oriel-head')
  for(const [v,d,h,c] of [[-.224,.081,.095,light],[-.14,.063,.096,stone],[-.064,.091,.056,aged]])
    f.box(0,y+v,.011,b.w+.021,h,d*2,c)
  const n=Math.round(f.w/(carved?.142:.115))
  for(let j=0;j<n;j++){
    const u=f.w*((j+.5)/n-.5)
    if(carved){
      f.ball(u,y-.265,.088,.058,.047,.047,stone)
      f.ball(u,y-.258,.128,.027,.021,.014,aged)
    }else f.box(u,y-.182,.085,.053,.066,.054,light)
  }
  crest(b,y,carved)
}

const draper={id:'woodward-oriel',x:-8.531,width:3.584,frontWidth:2.666,projection:.673,lights:3}
const trunks={id:'boswell-oriel',x:-3.972,width:3.433,frontWidth:3.335,projection:.693,lights:3}
const boots={id:'lillingston-oriel',x:4.146,width:3.48,frontWidth:2.101,projection:.76,lights:2}

// 1910 POX0104196 and the view from 18 Cornmarket both show narrow
// return lights at Boswell's. Only Woodward has scrolls in the crest
// and the floral bed mould in place of the other two dentilled hoods.
function chambers(f){
  for(const [a,b] of [[-10.43,-5.689],[-2.255,2.406],[5.886,6.896]])
    band(face(f,(a+b)/2,0),b-a,6.863)
  band(face(f,.471,0),f.w-.947,10.244)
  for(const spec of [draper,trunks,boots]){
    const short=spec===draper,top=short?6.963:10.343
    const faces=f.bay({...spec,tiers:short?[bottom]:[bottom,middle],trim:timber,surround:stone,
      returnLights:1,mullion:.137,base:3.812,top})
    for(const b of faces){
      if(!short)band(b,b.w,6.863)
      bayHead(b,top,short)
    }
    if(spec===boots){
      // Long's painted lettering is inside the left front light.
      const u=-.52
      faces[0].sign('LONG’S\nREGISTRY',u,5.722,-.068,.786,.405,'#364043','#efe1c2')
    }
  }
  sashes(f,-8.527,middle,3.063,3)
  for(const t of [bottom,middle])sashes(f,-.387,t,2.003,2)
  for(const [x,y,text] of [[-.92,5.749,'DRESS'],[.146,5.749,'MAKING'],[.146,5.547,'SCHOOL']])
    f.sign(text,x,y,-.067,.545,.132,'#364043','#ebd7b8')
  for(const [x,w,n] of [[-8.547,2.04,2],[-3.925,2.938,3],[-.646,.919,1],[4.163,2.746,3],[9.225,1.918,2]])
    sashes(f,x,high,w,n,x===-8.547||x===4.163||x===9.225)
}

// On No.47 three upper lights step back under the brick band. The
// fourth stands on the outer corner of the lead pentice, higher than
// its neighbours. The little spire appears at the edge of Oxford
// History's northward c.1900 postcard. The oak case survives without
// its roof. Restore the tiled broach and the pale scalloped edge.
function foort(f){
  const x=9.116,width=4.297,project=.858
  const base=3.82,ledge=6.306,seat=6.988
  const baseTop=9.365,crown=9.764
  const plane=face(f,x,0),t=retain(plane,'foort-joinery',380),paint='#45372e'
  function casing(id,origin,w,lo,hi,n,paired=false){
    const g=elevation(f.model,'foort-'+id,origin,{base:lo,top:hi,width:w,wall:material('wood',oak),skin:true})
    const b=retain(g,'oak-shafts'),p=(w-.14)/n,H=hi-lo,m=(hi+lo)/2
    for(let i=0;i<n;i++){
      const u=(i+.5-n/2)*p,cut=p-.136
      g.opening({id:'light-'+i,x:u,y:m,width:cut,height:H-.32,kind:'fixed',lights:1,rows:1,trim:timber,sill:false})
      b.box(u,m+H*.162,-.078,cut,.048,.065,timber)
      if(paired)b.box(u,m-H*.169+.081,-.078,.035,H*.662-.16,.044,timber)
    }
    for(let i=0;i<=n;i++){
      const u=(i-n/2)*p
      b.box(u,m,.013,.132,H-.161,.052,paint)
      b.cyl(u,m-.051,.036,.042,.05,H-.328,oak,8)
      for(const h of [lo+.171,hi-.466,hi-.408]){
        b.cyl(u,h,.036,.069,.056,.043,paint,10)
        b.cyl(u,h+.026,.036,.057,.069,.019,oak,10)
      }
      b.box(u,hi-.257,.036,.136,.263,.1,paint)
    }
    for(const [y,d,h,c] of [[lo+.071,.109,.115,paint],[lo+.148,.156,.042,oak],
      [hi-.1,.144,.176,paint],[hi-.166,.152,.037,oak],[hi-.014,.199,.067,lead]])
      b.box(0,y,.019,w+.032,h,d,c)
  }
  casing('lower',face(plane,0,project),width,base,ledge,4,true)
  for(const k of sides)casing('return-'+k,face(plane,k*width/2,project/2,k*pi/2),project,base,ledge,1)
  const r=1.127,upper=.317,u=(width-r)/2,v=width/2-r
  casing('upper',face(plane,-r/2,upper),width-r,seat,baseTop,3)
  t.box(-r/2,(seat+baseTop)/2,.063,width-r,baseTop-seat,.196,oak)
  t.box(-width/2,(seat+baseTop)/2,upper/2,.123,baseTop-seat,upper,paint)
  t.box(-r/2,baseTop-.028,upper/2,width-r+.071,.095,upper+.189,lead)
  const height=seat-ledge,fall=Math.atan2(height,project-upper)
  t.box(-r/2,(seat+ledge)/2,(project+upper)/2,width-r+.127,.068,Math.hypot(height,project-upper)+.081,lead,0,0,fall)
  const q=mouldings(t)
  for(const a of [-width/2,v])q(new T.Color(lead),[a,ledge,project],[a,ledge,upper],[a,seat,upper])
  for(let i=0;i<6;i++){
    const a=-width/2+(width-r)*i/5
    t.beam(a,ledge+.047,project+.012,a,seat+.039,upper,.033,'#756c61')
  }
  const p=project+.02
  casing('turret',face(plane,u,p),r,seat,crown,1)
  casing('inner',face(plane,v,(p+upper)/2,-pi/2),p-upper,seat,crown,1)
  casing('outer',face(plane,width/2,p/2,pi/2),p,seat,crown,1)
  t.box(u,(seat+ledge)/2,p/2,r,seat-ledge,p,oak)
  for(let i=0;i<5;i++)t.box(v+(i+.5)*r/5,(seat+ledge)/2,p+.012,r/5-.018,height-.109,.04,paint)
  t.box(u,crown+.01,p/2,r+.116,.104,p+.25,oak)
  // The cap rises in diminishing courses on the square timber case.
  const axis=.348,R=.659,rise=2.5
  for(let j=0;j<22;j++){
    const y=crown+.059+j*rise/22,d=R*(1-j/22)
    t.cyl(u,y+.064,axis,Math.SQRT2*(d-.031),Math.SQRT2*(d+.009),.128,j%3?tile:'#86604a',4,0,0,pi/4)
  }
  for(const k of sides){
    for(let j=-5;j<=5;j++){
      t.ball(u+j*.112,crown-.016,axis+k*.654,.056,.066,.022,cream)
      t.ball(u+k*.654,crown-.016,axis+j*.112,.022,.066,.056,cream)
    }
  }
  needle(t,u,crown+rise+.022,axis,.997)
}

// The inner gables take a square pair and a single. At either end
// the opening has a shallow arched head. The stone sill is continued
// well beyond the jambs in the form of a dark stepped brick ledge.
const peaks=[
  [-8.616,4.976,16.371,1.001,0],
  [-2.665,6.312,17.914,1.856,2],
  [4.138,5.172,16.926,.916,1],
  [9.226,4.13,16.087,.986,0]
]
function attic(f,x,width,top,span,n){
  const plane=face(f,x,0),spring=eaves+.121,rise=top-spring
  gableFace(plane,{width,base:eaves,eaves:spring,rise,wall,thickness:.269})
  const g=elevation(f.model,'gable-'+x,plane,{width,base:eaves,top})
  const t=retain(g,'stone-coping',380)
  const sill=n?13.808:13.723
  if(n)sashes(g,0,{y:sill+.732,height:1.464},span,n)
  else{
    const h=1.315,rise=.298,level=sill+h-rise
    g.opening({id:'arch',kind:'segmental',x:0,y:sill+h/2,width:span,height:h,
      rise,lights:1,bars:1,rows:2,trim:timber,sill:false})
    surround(g,0,sill,level,span,false)
    const q=mouldings(g,380)
    function head(a,u,z){
      return [(span/2+u)*Math.sin(a),level+(rise+u)*Math.cos(a),z]
    }
    for(let i=-8;i<8;i++){
      const a=pi*i/16,b=pi*(i+1)/16
      q(new T.Color(stone),head(a,0,.021),head(b,0,.021),head(b,.155,.021),head(a,.155,.021))
      q(new T.Color(aged),head(a,0,-.119),head(b,0,-.119),head(b,0,.021),head(a,0,.021))
    }
  }
  const pattern=Array.from({length:Math.ceil(rise/.076)},(_,j)=>
    ['BcgCcbCgB','bBcCbgBcC','CbgBgbCcC','cBgBbcCcC'][j%4])
  bondRun([{f:g}],{pattern,palette:{b:'#ab9270',c:'#a6906e',g:'#947c60'},beds:[spring],
    rake:[[-width/2,spring],[0,top],[width/2,spring]],joint:.008})
  t.box(0,sill-.075,.063,width*.642,.082,.19,'#937c61')
  t.box(0,sill-.012,.081,width*.656,.043,.214,aged)
  for(const k of sides){
    const a=k*width/2
    t.beam(a,spring+.001,-.08,0,top+.028,-.08,.207,aged)
    t.beam(a,spring+.1,-.074,0,top+.15,-.074,.069,'#897a66')
    for(const frac of [.123,.582]){
      const u=frac*rise,h=.286,v=h*width/(2*rise),d=.347
      const l=k*(width/2-u*width/(2*rise)),b=l-k*v
      const q=mouldings(t,380)
      q(new T.Color(stone),[l,spring+u,.007],[b,spring+u+h,.007],[b-k*d,spring+u+h,.007],[b-k*d,spring+u,.007])
    }
  }
  // Fine iron shafts seen against the sky in Taunt's 1911 exposure.
  needle(t,0,top+.075,-.112,n?.943:1.084)
}

const ridge=17.091,streetRise=ridge-eaves
const party=[-6.166,1.375,6.737]
function stack(f,x,z,top,n,rows=1){
  const width=n*.379+.089,d=rows*.357+.187,base=eaves-.027
  const t=retain(face(f,x,z,pi/2),'flue-stack',380)
  t.box(0,(base+top)/2,0,width,top-base,d,wall)
  for(const [y,out,h,c] of [[-.479,.024,.097,aged],[-.32,.056,.113,brick],
    [-.238,.084,.059,aged],[-.155,.111,.095,brick],[-.04,.146,.134,aged]])
    t.box(0,y+top,0,width+out,h,d+out,c)
  for(let i=0;i<n;i++)for(let j=0;j<rows;j++){
    const u=(i+.5-n/2)*.379,v=(j+.5-rows/2)*.357
    t.cyl(u,top+.156,v,.13,.153,.283,'#a7805c',12)
    t.cyl(u,top+.311,v,.151,.152,.073,'#be9870',12)
    t.cyl(u,top+.352,v,.11,.11,.013,'#392b24',12)
    t.flue(u,top+.334,v)
  }
  return {plan:roofFootprint({x,z,width:d,depth:width}),upstand:.146}
}

// A pitched dormer on the rear and a narrow one just visible behind
// the raised party wall. The triangular cheeks finish in the slope.
// Sign of side puts opposite cheek and glazing back to back on the
// two long runs. Nothing goes across the lead gutters in the well.
function dormer(f,x,z,side,width,y,fall,front=false){
  const a=width/2,h=front?1.296:1.427,r=width*.542
  const g=face(f,x,z,side>0?0:pi),draw=mouldings(g,380)
  gableFace(g,{width,base:y,eaves:y+h,rise:r,wall:material('wood',timber)})
  const p=elevation(f.model,'dormer-'+x,g,{width,base:y,top:y+h+r})
  p.opening({id:'light',x:0,y:y+h/2,width:width-.214,height:h-.172,kind:'sash',lights:front?1:2,rows:2,trim:timber})
  const u=h/fall,b=(h+r)/fall
  const faces=[]
  for(const k of sides){
    draw(new T.Color(lead),[k*a,y,0],[k*a,y+h,0],[k*a,y+h,-u])
    p.beam(k*a,y+h,.117,0,y+h+r,.117,.117,timber)
    faces.push([[k*a,y+h,.148],[k*a,y+h,-u],[0,y+h+r,-b],[0,y+h+r,.148]])
  }
  roofPlanes(g,{faces,colour:tile,thickness:.062})
  return {plan:[[-a,0],[a,0],[a,-u],[0,-b],[-a,-u]].map(([dx,dz])=>[x+dx,z+side*dz]),upstand:.061}
}

// Earth L22, 272 198, plan, 252° elevation, lane and rear obliques.
// Two parallel ridges with a shallow lead well. The outer roofs turn
// down the plots, on the left along Frewin Court. Keep the OS back line.
// The well lights, rear dormers and shorter stacks follow the surviving
// layout. Date of their joinery and north roof covering is uncertain.
function roofs(f){
  const L=-f.w/2,R=f.w/2,A=party[0],B=party[2]
  const z=-3.134,well=15.136,back=-10.751,lip=.088
  const faces=[],openings=[],wings=[]
  const field=(l,r,a,y,b,h,c)=>faces.push({points:[[l,y,a],[r,y,a],[r,h,b],[l,h,b]],colour:c})
  field(L,R,-.042,eaves+lip,z,ridge)
  // Drop the far cheek of the lane gable to its own eave. Taking the
  // well through the returned pitch would wall up the nearer dormer.
  const south=(L+A)/2
  field(L,south,z,ridge,-4.718,eaves+lip)
  field(south,R,z,ridge,-4.718,well)
  field(south,R,-4.718,well,-7.983,well,lead)
  field(A,B,-7.983,well,back,16.584)
  field(A,B,back,16.584,-depth,eaves+lip)
  // Rear chimney cheeks stand on full-depth party walls.
  for(const x of [A,B]){
    const t=face(f,x,-(depth+7.983)/2,pi/2),q=mouldings(t,380)
    const a=(depth-7.983)/2
    for(const v of [-.073,.073]){
      q(new T.Color(aged),[-a,eaves,v],[a,eaves,v],[a,eaves+lip,v],[-a,well,v])
      q(new T.Color(aged),[-a,well,v],[a,eaves+lip,v],[-back-7.983-a,16.584,v])
    }
    const g=face(f,x,0)
    g.box(0,(well+eaves)/2,-6.356,.146,well-eaves,3.265,wall)
  }
  // The narrow northern plot has an independent slate hip. The
  // higher roof continuing along the lane is a gable at either end.
  wings.push({x:south,z:(z-depth)/2,y:eaves+lip,width:depth+z,depth:A-L,rise:streetRise-lip,yaw:pi/2})
  const end=face(f,south,-depth,pi)
  gableFace(end,{width:A-L,base:eaves,eaves:eaves+lip,rise:streetRise-lip,wall})
  const rear=elevation(f.model,'rear-attic',end,{width:A-L,base:eaves,top:ridge})
  rear.opening({id:'attic',kind:'sash',lights:2,rows:2,x:-.771,y:14.134,width:.853,height:1.169,trim:timber})
  for(const k of sides)end.beam(k*(A-L)/2,eaves+.163,.017,0,ridge+.114,.017,.119,aged)
  wings.push({x:(B+R)/2,z:(z-depth)/2,y:eaves+lip,width:depth+z,depth:R-B,rise:2.376,hip:[1.3,1.75],yaw:pi/2})
  for(const k of sides){
    const side=face(f,k*f.w/2,z,k*pi/2),a=-z-.042
    // On the left return the ridge is off centre. Fill the short
    // southern gable up to the valley on a second, steeper rake.
    if(k<0){
      const q=mouldings(side,800),c=new T.Color(brick)
      q(c,[1.584,eaves,0],[a,eaves,0],[a,eaves+lip,0],[0,ridge,0])
    }
    gableFace(side,{width:k<0?3.168:2*a,base:eaves,eaves:eaves+lip,rise:streetRise-lip,wall})
    if(k<0){
      const g=elevation(f.model,'lane-gable',side,{width:2*a,base:eaves,top:ridge})
      sashes(g,.342,{y:14.205,height:1.449},.782)
    }else side.box(3.22,(well+eaves)/2,-.081,3.272,well-eaves,.136,wall)
    side.beam(-k*a,eaves+.119,.009,0,ridge+.066,.009,.121,aged)
    side.beam(0,ridge+.066,.009,k*1.584,(k<0?eaves+lip:well)+.059,.009,.121,aged)
  }
  laneAttic(f,wings,openings,(streetRise-lip)/(south-L))
  // Each rake returns at its own ridge height. The tallest cross-gable
  // takes a small hip where it overtops the principal ridge.
  for(const [x,width,top,span,n] of peaks){
    attic(f,x,width,top,span,n)
    const rise=top-eaves-.137
    const a=width/2
    for(const k of sides){
      const u=x+k*a
      const front=[[u,eaves+.053,-.163],[x,eaves+.053+rise,-.163]]
      const rear=front.map(([l,h])=>[l,h,z])
      if(top<=ridge)faces.push([...front,...rear.reverse()])
      else{
        const d=top-ridge-.084
        faces.push([...front,[x,top-.084,z+d],[u,eaves+.053,z+d]])
        faces.push([[u,eaves+.053,z+d],[x,top-.084,z+d],[x,ridge,z],[u,eaves+.053-d,z]])
      }
    }
  }
  const rise=(ridge-eaves-lip)/(-z-.042)
  openings.push(dormer(f,.293,-1.107,1,.873,eaves+lip+1.065*rise,rise,true))
  const fall=(16.584-eaves-lip)/(depth+back)
  for(const x of [-4.748,-1.495,2.545,5.246])
    openings.push(dormer(f,x,-depth+1.118,-1,1.716,eaves+lip+1.118*fall,fall))
  for(const args of [[A,-2.789,18.608,6],[1.364,-2.715,18.173,3],[B,-2.882,18.636,5,2],
    [A,-10.283,18.431,6],[1.364,-10.316,18.079,3,2],[B,-10.634,18.413,5,2],
    [L+.462,-6.772,17.155,3],[L+.462,-11.482,17.422,4]])
    openings.push(stack(f,...args))
  roofPlanes(f,{faces,wings,openings,colour:tile,thickness:.117,flashing:lead})
  ridgeTiles(f,-3.134,ridge)
  ridgeTiles(f,-10.751,16.584)
  const t=retain(f,'well')
  for(const x of [-4.934,-1.472,2.637,5.084]){
    t.box(x,well+.048,-6.35,1.361,.152,1.625,lead)
    t.box(x,well+.172,-6.35,1.182,.103,1.367,'#676d6b')
    for(let j=-2;j<=2;j++)t.box(x+j*.263,well+.22,-6.35,.033,.034,1.394,iron)
  }
}

// The projecting brick pier at the right of Boswell's single sash
// springs off the chequered course. The little dormer rises behind
// its cap. All four pipes feed back into the fascia before the shops.
function hoppers(f){
  const t=retain(f,'rain-heads',380)
  for(const x of [-10.409,...party]){
    const z=x===party[1]?.308:.226,h=x<-10?12.848:12.996
    downpipe(t,{path:[[x,h,z],[x,11.046,z],[x,10.863,.15],[x,10.57,.15]]})
    downpipe(t,{path:[[x,10.411,.162],[x,3.956,.162],[x,3.84,.07]],radius:.062})
    for(const [y,d] of [[h,z],[10.411,.162]]){
      t.box(x,y+.23,d-.068,.352,.138,.307,iron)
      for(let j=-3;j<=3;j++){
        t.cyl(x+j*.054,y+.337,d+.198,.014,.018,.065,iron,6)
        t.ball(x+j*.054,y+.381,d+.198,.016,.016,.016,iron)
      }
    }
    if(x<=-10)continue
    t.box(x,13.205,-.051,.558,.157,.361,aged)
    t.box(x,13.34,-.061,.477,.091,.277,lead)
  }
  const p=retain(face(f,.736,0),'raised-party',380)
  p.box(0,12.624,.12,.733,4.18,.308,wall)
  for(const k of sides)for(let j=0;j<4;j++)
    p.box(k*.285,11.063+j*.643,.181,.171,.214,.219,light)
  for(let j=0;j<4;j++){
    const w=.565+.066*j
    p.box(0,10.185+j*.115,.041+.029*j,w,.117,.171+.052*j,aged)
    for(let k=-1;k<=1;k++)p.box(k*w/3,10.185+j*.115,.125+.056*j,w*.18,.095,.061,cream)
  }
  for(const y of [12.911,14.706]){
    p.box(0,y,.096,.816,.151,.411,stone)
    p.box(0,y+.098,.08,.858,.058,.473,aged)
  }
  t.box(-2.789,12.908,.039,6.324,.172,.182,stone)
  t.box(-2.789,12.819,.055,6.323,.048,.226,aged)
}

// Earth L21, 272 198, 342° and 72°. Two narrow lights in the far
// corner, a pair of smaller dormers between the stacks, and the four
// unequal windows along the court. The lower openings in deep shade
// and the return of the string under the turret are inferred.
function serviceWindows(f){
  const s=f.left,t=retain(s,'frewin-stone')
  for(const [x,w] of [[-5.943,.938],[-2.247,.913],[-.531,.716],[2.253,.884],[5.271,1.159]]){
    for(const [i,{y,height}] of [bottom,middle,high].entries()){
      if(!i&&x===-5.943)continue
      const h=height-(i===2?.313:.268)
      s.opening({id:s.key('sash'),kind:'sash',lights:1,rows:2,x,y,width:w,height:h,trim:timber})
      t.box(x,y+h/2+.086,.015,w+.326,.172,.09,stone)
    }
  }
  for(const x of [-6.622,-5.42])sashes(s,x,{y:5.19,height:1.876},.662)
  for(const y of [6.863,10.244]){
    t.box(0,y,.037,depth,.163,.156,aged)
    t.box(0,y+.114,.039,depth,.079,.224,stone)
    t.box(0,y-.157,.01,depth,.061,.144,aged)
  }
  // Corbelling directly beneath the oriel. The feather edge dies
  // against the first ashlar jamb in the lane.
  for(let j=0;j<5;j++)t.box(depth/2-.762,4.115+j*.102,.022,1.528,.071,.126+j*.032,brick)
  gutter(s,{path:[[-depth/2,13.043,.01],[depth/2-.731,13.043,.01]]})
  for(const x of [-7.244,1.028])downpipe(t,{path:[[x,12.759,.181],[x,3.975,.181],[x,3.822,.065]]})
  const r=f.rear
  const row=(x,w,n,y,height)=>r.opening({id:r.key('sash'),kind:'sash',lights:n,rows:2,x,y,width:w,height,trim:timber})
  for(const [x,w,n] of [[-9.083,1.074,1],[-4.827,1.086,1],[-2.186,1.995,2],
    [1.794,1.095,1],[4.84,2.01,2],[7.948,1.044,1],[10.179,.689,1]]){
    for(const y of [1.981,5.14,8.296,11.35])row(x,w,n,y,y<3?1.503:1.611)
  }
  gutter(r,{path:[[-6.726,13.038,.012],[6.124,13.038,.012]]})
  for(const x of [-6.71,-.914,6.09])
    downpipe(retain(r,'yard-downpipe'),{path:[[x,12.753,.145],[x,.525,.145],[x,.332,.271]]})
}

// In the lane one full gable breaks through the eaves behind the
// first stack. Earth 342° shows two much smaller dormers forward
// of it. Keep their cheeks clear of the flues and the principal pitch.
function laneAttic(f,wings,openings,fall){
  const x=-2.274,w=2.309,z=-depth/2+x,h=16.259,spring=eaves+.09
  const plane=face(f.left,x,0)
  gableFace(plane,{width:w,base:eaves,eaves:spring,rise:h-spring,wall})
  const g=elevation(f.model,'court-gable',plane,{width:w,base:eaves,top:h})
  sashes(g,0,{y:14.092,height:1.425},.785)
  for(const k of sides)plane.beam(k*w/2,spring+.01,-.034,0,h+.032,-.034,.128,aged)
  wings.push({x:-f.w/2+1.38,z,width:2.721,depth:w,y:spring,rise:h-spring-.07})
  for(const [u,d] of [[-.571,1.009],[2.173,1.275]]){
    const cut=dormer(f.left,u,-.476,1,d,spring+.476*fall,fall,true)
    openings.push({...cut,plan:cut.plan.map(([v,b])=>[-f.w/2-b,v-depth/2])})
  }
}

// Open half-round cresting visible between the short ridges at 18
// Cornmarket. Stop each length at the actual chimney cheeks.
function ridgeTiles(f,z,h){
  const t=retain(f,'ridge-tiles'),rear=z<-5
  const ends=rear?[[-5.828,1.012],[1.871,6.216]]:
    [[-10.896,-6.481],[-5.82,-3.253],[-2.052,.917],[1.706,6.221],[7.25,11.188]]
  for(const [l,r] of ends){
    const n=Math.round((r-l)/.248)
    for(let i=0;i<n;i++){
      const a=l+(r-l)*i/n,d=(r-l)/n
      const point=j=>[a+d*.5*(1-Math.cos(j*pi/6)),h+.053+d*.44*Math.sin(j*pi/6),z]
      for(let j=0;j<6;j++)t.beam(...point(j),...point(j+1),.044,'#995f43')
      t.box(a+d/2,h+.024,z,d-.006,.066,.185,'#9b674d')
    }
  }
}
