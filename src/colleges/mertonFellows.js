import {Color} from 'three'
import {loft} from '../architecture/geometry/surfaces.js'
import {ivy} from '../landscape/shoots.js'
import {building} from '../architecture/building.js'
import {material} from '../architecture/materials.js'
import {face,pi,sides,pitch,trim,iron} from '../architecture/range.js'
import {columnRow} from '../architecture/classical/completeOrder.js'
import {gableFace} from '../architecture/gable.js'
import {arcade,column} from '../architecture/arcade.js'
import {hoodMould} from '../architecture/hood.js'

const wall=material('weatheredAshlar','#c7b496'),rubble=material('rubble','#b7a488')
const dress=material('ashlar','#cfb78f'),stone='#cab38f',shade='#958266',roof='#686664'
const source='OS XXXIII.15.23, Commons Fellows Quad, Merton College.jpg (2012), Geograph 2989437'
const lodgings='POX0105361, St Alban link and Warden’s Lodgings, OS XXXIII.15.23'
function describe(f,suffix,width,depth,eaves,rise){
  return building(f,{id:'merton/fellows'+suffix,width,depth,eaves,wall,period:1903,
    source:suffix==='-return'||suffix==='-street'?lodgings:source,
    inferred:'Window spacing on hidden returns, stairs, shaft sections and carved relief.',
    roof:{rise,cover:material('slate',roof)}})
}

// Four orders on the lawn side (NHLE 1200042, Commons view through
// Fitzjames Arch). The paired feet break forward at each pedestal. The
// ornament and shields are relief masses; no conjectural heraldry.
function southGate(p){
  const front=face(p,0,-4.835,pi),model=describe(front,'',4.28,9.67,9.78,3.47)
  const f=model.elevation('front',front,{top:14.3})
  f.part('arch',{x:0,y:1.735,width:2.45,height:3.47,kind:'passage'})
  f.part('orders',{x:0,y:7.13,width:4.84,height:14.26})
  f.box(0,8.31,.13,4.25,9.61,.39,dress)
  // Narrow panels between the pairs carry up past the lattice frieze.
  for(const k of sides){
    f.box(k*1.061,11.84,.349,.729,2.218,.088,stone)
    for(const i of sides)f.box(k*1.061+i*.311,11.84,.401,.069,2.168,.056,trim)
    for(const y of [7.449,10.65]){
      f.box(k*.896,y,.39,.944,.556,.156,shade)
      for(const i of sides){
        f.box(k*.896+i*.317,y,.485,.226,.226,.075,stone,0,pi/4)
        f.box(k*.896,y+i*.193,.49,.921,.069,.074,trim)
      }
      f.cyl(k*.896,y,.492,.173,.173,.109,trim,8,0,pi/2)
      f.cyl(k*.896,y,.554,.084,.084,.053,shade,8,0,pi/2)
    }
  }
  const levels=[0,3.87,7.14,10.34,13.35]
  for(const [i,order] of ['tuscan','doric','ionic','corinthian'].entries()){
    const ground=levels[i],base=ground+.66,bearing=levels[i+1]-.36
    const axes=[]
    for(const k of sides){
      const x=k*1.78
      for(const u of [-.208,.208])axes.push({x:x+u,z:.706})
      f.box(x,ground+.313,.358,.84,.65,.878,dress)
      f.box(x,base-.057,.43,.928,.114,.96,trim)
      f.box(x,bearing+.131,.43,.97,.251,.98,stone)
      f.box(x,bearing+.3,.45,1.052,.12,1.09,trim)
      for(const u of [-.208,.208]){
        f.box(x+u,ground+.319,.805,.33,.386,.047,shade)
        f.box(x+u,ground+.319,.839,.222,.222,.05,trim,0,pi/4)
      }
      if(!i){
        f.box(x,1.82,.168,.802,3.65,.476,wall)
        f.obstacle(x,.415,.838,.836)
      }
    }
    columnRow(f,axes,{base,bearing,order,radius:.135-i*.008,colour:stone,trim})
    f.box(0,bearing+.13,.301,4.36,.25,.76,dress)
    f.box(0,bearing+.299,.343,4.48,.122,.881,trim)
    f.box(0,bearing+.041,.322,4.38,.086,.823,trim)
  }
  for(const k of sides){
    f.box(k*.807,5.38,.39,.48,2.42,.159,shade)
    f.box(k*.807,5.38,.48,.405,2.29,.062,stone)
    f.ball(k*.807,6.55,.49,.16,.19,.13,trim)
    f.box(k*.529,8.608,.391,.188,2.71,.23,trim)
    f.box(k*.529,9.972,.432,.39,.201,.29,stone)
  }
  for(const [y,w] of [[4.636,.714],[5.789,.924],[11.978,1.08]]){
    f.box(0,y,.412,w,.924,.233,shade)
    f.box(0,y,.543,w-.127,.79,.088,stone)
    f.box(0,y+.46,.523,w+.109,.087,.204,trim)
    const contour=[[0,-.322],[-.256,-.142],[-.308,.055],[-.302,.291],[0,.242],[.302,.291],[.308,.055],[.256,-.142]]
    loft(f,new Color(trim),[.567,.681].map(z=>contour.map(([u,v])=>[u*w,y+v,z])),{caps:true,smooth:false})
    for(const k of sides){
      f.ball(k*w*.322,y+.268,.643,.079,.087,.068,trim)
      f.beam(k*w*.28,y+.245,.642,k*w*.371,y-.208,.642,.049,trim)
    }
  }
  f.box(0,13.58,.314,1.25,.46,.752,dress)
  f.gable(0,13.794,.343,.894,.433,1.53,dress,pi/2)
  for(const k of sides)f.beam(0,14.26,.802,.825*k,13.79,.802,.117,trim)

  const rear=model.elevation('rear',face(p,0,4.835+.16),{base:3.556,skin:true,wall:rubble})
  for(const side of [f,face(p,0,4.835)]){
    hoodMould(side,{spring:2.05,radius:1.318,rise:1.513,pointed:true,drop:2.37,thickness:.186})
    hoodMould(face(side,0,.087),{spring:2.05,radius:1.262,rise:1.457,pointed:true,drop:2.37,thickness:.073,colour:stone})
  }
  stack(rear,0,1)
  for(const k of sides){
    light(rear,'upper-'+k,k*1.215,8.01,2,1.64)
    light(rear,'lower-'+k,k*1.215,4.87,2,1.64)
  }
}

function stack(f,x,n){
  const w=n*.636+.43
  const bed=[[7.126,.153],[7.249,.212],[7.8,.534],[7.951,.591]]
  loft(f,new Color(stone),bed.map(([y,z])=>[[x-w/2,y,-.06],[x+w/2,y,-.06],[x+w/2,y,z],[x-w/2,y,z]]),{smooth:false})
  f.box(x,7.939,.239,w+.036,.117,.739,stone)
  f.box(x,9.11,.23,w,2.31,.721,dress)
  f.box(x,10.284,.24,w+.186,.177,.838,trim)
  for(let j=0;j<n;j++){
    const u=x+(j-(n-1)/2)*.636
    f.box(u,11.846,.084,.606,3.12,.857,wall)
    f.box(u,13.361,.085,.66,.17,.949,stone)
  }
  f.box(x,13.571,.084,w-.19,.257,1.079,trim)
  f.box(x,13.714,.084,w-.31,.104,.986,shade)
}

// South and east fronts, see the meadow panorama merton-college-3
// (Wagtail Mapbox), Oxford attraction/Merton-College.jpg (Enjourney)
// and Geograph 2989437. Six gables with two deep oriels to the meadow.
// The flues climb from the wall between gables, not the ridge.
function light(f,id,x,y,n,h=1.59,bars=0){
  const bay=.561
  for(let i=0;i<n;i++){
    f.opening({id:id+'-'+i,x:x+(i-(n-1)/2)*bay,y,width:bay-.089,height:h,
      kind:'segmental',rise:.132,lights:1,rows:Math.round(h/.349),bars,trim:dress})
  }
  const width=bay*n+.184
  f.box(x,y+h/2+.071,.014,width,.138,.139,stone)
  return width
}

function gable(f,id,x,w,h,rise,n){
  const b=face(f,x,0),back=3.88
  const g=f.elevation(id,b,{width:w,top:h+rise,base:h,wall:rubble})
  gableFace(g,{width:w,eaves:h,base:h,rise,wall:rubble})
  g.gable(0,h,-(back+.16)/2,back-.16,rise,w,rubble,pi/2)
  if(n)light(g,'attic',0,h+.755,n,1.172)
  for(const k of sides){
    g.box(k*w/4,h+rise/2,-back/2,Math.hypot(w/2,rise),.128,back,roof,0,-k*Math.atan2(2*rise,w))
    g.beam(k*(w/2+.035),h,.039,0,h+rise+.062,.039,.151,trim)
  }
  g.cyl(0,h+rise+.34,.01,.061,.13,.658,trim,8)
  g.ball(0,h+rise+.691,.01,.103,.124,.103,trim)
}

function oriel(f,x){
  const w=4.45,d=.955
  const b=f.elevation('oriel',face(f,x,d),{width:w,base:5.56,top:9.78,skin:true})
  f.box(x,7.67,(d-.16)/2,w-.32,4.22,d-.16,dress)
  light(b,'gallery',0,7.772,7,2.65,1)
  for(const k of sides){
    const end=f.elevation('cheek-'+k,face(f,x+k*w/2,d/2,k*pi/2),{width:d,base:5.56,top:9.78,skin:true})
    light(end,'return',0,7.772,1,2.65,1)
  }
  for(const [y,width,depth] of [[5.29,4.04,.54],[5.419,4.29,.746],[5.554,4.57,.974],[6.309,4.66,1.057],[9.32,4.62,1.057]]){
    f.box(x,y,depth/2,width,.152,depth,trim)
  }
  gable(b,'head',0,5.06,9.78,2.91,3)
}
function garden(f,count,h,orielAt=-1){
  const span=f.w/count
  for(const y of [.587,3.189,6.386,h-.092])f.box(0,y,.025,f.w,.171,.26,stone)
  for(let i=0;i<count;i++){
    const x=(i+.5-count/2)*span
    if(i===orielAt)oriel(f,x)
    else gable(f,'gable-'+i,x,Math.min(span-.78,6.15),h,2.991,3)
    for(const k of sides){
      const u=x+k*span*.229
      for(const [j,y] of [1.79,4.65,8.064].entries()){
        if(i===orielAt&&j===2)continue
        const w=light(f,'room-'+i+'-'+k+'-'+j,u,y,2,1.68)
        hoodMould(f,{x:u,spring:y+.978,radius:w/2+.083,drop:.321,thickness:.104,colour:stone})
      }
    }
    if(i>0){
      stack(f,x-span/2,3)
      pipe(f,x-span/2-1.338,h)
    }
  }
}
function pipe(f,x,h){
  f.cyl(x,h/2,.194,.064,.064,h,iron,8)
  f.cyl(x,h-.391,.195,.158,.077,.312,iron,8)
  for(const y of [.661,3.036,6.284,8.987])f.cyl(x,y,.195,.095,.091,.104,iron,8)
}

// The string changes level over every head; the top row sits immediately
// below the coping. Turismoletterario, oxford-tolkien-merton_college_fellowsquad.jpg.
// The stepped parapet retained an earlier dial (British Sundial Society
// S0582); leave the face plain since the painted scheme is from 1974.
function court(f,start,end,h,bays,dial){
  const c=(start+end)/2,w=end-start
  f.course({y:.54,height:.252,z:.037,depth:.31,material:dress})
  f.box(c,h+.173,.031,w,.689,.497,wall)
  f.box(c,h+.444,.031,w,.126,.574,trim)
  const count=Math.round(w/1.379)
  for(let j=0;j<count;j++){
    const x=start+(j+.5)*w/count
    if(dial&&Math.abs(x-c)<2.03)continue
    f.box(x,h+.727,.054,.757,.56,.462,dress)
    f.box(x,h+1.012,.055,.865,.117,.523,trim)
  }
  if(dial){
    for(let j=0;j<4;j++){
      const width=4.66-j*1.008
      f.box(c,h+.711+j*.469,.056,width,.517,.46,dress)
      f.box(c,h+.959+j*.469,.057,width+.076,.109,.547,trim)
    }
    f.cyl(c,h+2.629,.04,.46,.46,.471,stone,18,0,pi/2)
    f.box(c,h+1.355,.297,1.106,1.106,.186,shade)
    f.box(c,h+1.355,.402,.984,.984,.071,stone)
    f.cyl(c,h+1.355,.448,.446,.446,.066,shade,24,0,pi/2)
    f.beam(c,h+1.494,.477,c-.317,h+1.159,.981,.039,iron)
    // The bracket in the east elevation falls between bays, just to
    // the right of the dial. Its glass and finial are inferred.
    const lamp=face(f,c+2.378,0)
    lamp.box(0,3.718,.041,.125,.409,.15,iron)
    lamp.beam(0,3.539,.079,0,3.869,.654,.048,iron)
    lamp.beam(0,3.869,.051,0,3.869,.771,.049,iron)
    lamp.cyl(0,3.941,.692,.117,.039,.172,iron,8)
    lamp.cyl(0,4.213,.692,.242,.152,.388,{gas:'#f1d394'},4,0,0,pi/4)
    for(const a of sides)for(const b of sides){
      lamp.beam(a*.111,4.019,.692+b*.111,a*.174,4.407,.692+b*.174,.023,iron)
    }
    lamp.cyl(0,4.479,.692,.052,.307,.154,iron,4,0,0,pi/4)
    lamp.ball(0,4.601,.692,.054,.081,.054,iron)
  }
  for(const [j,y] of [1.793,4.874,8.058].entries()){
    let left=start
    function course(right){
      if(right>left)f.box((left+right)/2,y+.683,.048,right-left,.116,.241,stone)
    }
    for(const [i,[x,n]] of bays.entries()){
      if(!n&&!j){
        f.door({id:'stair-'+i,x,width:1.16,height:2.109,kind:'boarded',sill:.079})
        f.box(x,.056,.127,1.456,.182,.596,stone)
        for(const k of sides){
          f.box(x+k*.679,1.179,.043,.147,2.22,.194,dress)
          f.beam(x+k*.591,1.962,.077,x,2.168,.077,.117,stone)
        }
        f.box(x,2.259,.047,1.525,.159,.213,dress)
        continue
      }
      const width=light(f,'chamber-'+i+'-'+j,x,y,n||2,1.669)
      if(j===2)continue
      const r=width/2+.083
      course(x-r)
      hoodMould(f,{x,spring:y+1.013,radius:r,drop:.33,thickness:.119,colour:stone})
      left=x+r
    }
    if(j!==2)course(end)
  }
  f.box(c,h-.613,.054,w,.143,.258,dress)
  for(const [x,n] of bays){
    if(!n)pipe(f,x-.992,h)
    else f.box(x-.394,.288,.012,.274,.238,.058,iron)
  }
}

function range(ground,id,a,b,A,B,d,h,rise,k){
  const x=(a+A)/2,z=(b+B)/2,w=Math.hypot(A-a,B-b)
  const frame=face(ground.level(x,z),x,z,Math.atan2(b-B,A-a))
  const inner=face(frame,0,k*d/2,k===1?0:pi),outer=face(frame,0,-k*d/2,k===1?pi:0)
  const m=describe(inner,'-'+id,w,d,h,rise)
  frame.box(0,h/2-.77,0,w,h+1.54,d-.32,rubble)
  frame.block(0,0,w,d)
  pitch(frame,0,h,0,w,d,rise,roof,rubble)
  const inside=m.elevation('front',inner,{base:-1.54,skin:true})
  const outside=m.elevation('rear',outer,{base:-1.54,skin:true,wall:rubble})
  return [inside,outside]
}

export function fellowsQuad(ground,passage){
  stAlban(ground)
  const [west,back]=range(ground,'west',727.29,434.37,736.81,465.41,9.38,9.74,3.51,-1)
  court(west,-11.48,west.w/2,9.74,[[-9.72,3],[-6.14,0],[-2.72,3],[1.14,2],[4.82,3],[8.04,0],[11.11,2],[14.66,3]])
  garden(back,4,9.74)
  const [east,lawn]=range(ground,'east',764.05,419.01,776.99,453.19,9.51,9.75,3.48,1)
  court(east,-16.331,12.897,9.75,[[-14.88,2],[-11.33,3],[-7.82,0],[-4.58,2],[-1.1,3],[2.236,0],[5.134,3],[8.56,2],[11.79,2]],true)
  garden(lawn,5,9.75)
  // A separate narrow flue punctuates the meeting of the two roofs.
  stack(lawn,-lawn.w/2+.291,1)
  stack(back,back.w/2-.291,1)
  for(const k of sides){
    const [front,meadow]=k<0?range(ground,'sw',734.08,466.14,754.97,460.24,9.67,9.78,3.47,-1)
      :range(ground,'se',759.08,459.05,780.38,452.78,9.67,9.78,3.47,-1)
    const start=k*front.w/2
    const schedule=[[1.27,2],[4.956,3],[8.513,0],[11.791,3]].map(([u,n])=>[start-k*u,n]).sort((a,b)=>a[0]-b[0])
    court(front,Math.min(start,start-k*13.283),Math.max(start,start-k*13.283),9.78,schedule)
    garden(meadow,3,9.78,k<0?0:2)
    stack(meadow,k*(meadow.w/2-.536),1)
  }
  passage(725.72,429.28,727.29,434.37,9.38,9.74,3.51,2.63,p=>{
    const width=Math.hypot(727.29-725.72,434.37-429.28)
    for(const k of sides){
      const side=face(p,0,k*4.69,k===1?0:pi)
      const b=west.elevation(k===1?'service':'passage',face(side,0,.16),{base:3.567,top:9.74,width,skin:true})
      hoodMould(side,{spring:2.05,radius:1.405,rise:1.51,pointed:true,drop:2.41,thickness:.18})
      for(const [j,y] of [4.874,8.058].entries()){
        light(b,'chamber-'+j,0,y,3,1.669)
        hoodMould(b,{spring:y+1.013,radius:1.021,drop:.33,thickness:.119,colour:stone})
      }
      if(k<0)parapet(b,0,width,10.183)
    }
  })
  passage(754.97,460.24,759.08,459.05,9.67,9.78,3.47,2.45,southGate)
}

// POX0105361 shows the old arrangement: two low arches, one large
// transomed window over each, then a blank bay and a single gabled bay.
// Lang, Oxford (Victorian Web, Merton College), records the 1882 link.
// The back elevation and the repetition of the piers within are inferred.
function stAlban(ground){
  const w=7.738,d=7.08,h=8.39,span=2.681,spring=2.094,top=3.368
  const frame=face(ground.level(756.94,394.78),756.94,394.78,Math.atan2(-6.32,1.04))
  const front=face(frame,0,d/2),model=describe(front,'-street',w,d,h,2.609)
  frame.footprint(0,0,w,d)
  frame.box(0,(top+h)/2,0,w,h-top,d-.32,wall)
  pitch(frame,0,h,0,w,d,2.609,roof,wall)
  for(const k of sides){
    const x=k*(w/2+span)/2,width=w/2-span
    frame.box(x,(top-1.25)/2,0,width,top+1.25,d,wall)
    frame.obstacle(x,0,width,d)
    const f=model.elevation(k===1?'front':'rear',face(frame,0,k*d/2,k===1?0:pi),{base:top,skin:true})
    arcade(f,{id:'passage',count:2,span,spring,rise:1.19,top,depth:d/2,wall})
    for(const t of sides){
      const x=t*span
      f.box(x,spring/2-.33,.014,.521,spring+.66,.521,dress)
      f.box(x,spring-.086,.042,.661,.175,.627,trim)
      const u=t*span/2
      light(f,'reader-'+t,u,5.521,2,2.917,1)
      hoodMould(f,{x:u,spring:7.193,radius:.818,drop:.39})
    }
    f.box(0,3.44,.063,w,.154,.32,dress)
    parapet(f,0,w,h)
  }
  frame.box(0,top-.131,0,.552,.298,d,stone)
  for(const z of [-d/2+.239,0,d/2-.239])column(frame,{x:0,z,top:spring,radius:.255})
  for(const k of sides){
    frame.box(k*span,spring/2-.33,0,.482,spring+.66,d,dress)
    frame.obstacle(k*span,0,.482,d)
  }
  const [f,rear]=range(ground,'return',760.64,398.08,764.13,419.3,13.27,h,3.61,1)
  const start=-f.w/2,x=start+6.348
  light(f,'room',start+1.509,5.521,2,2.917,1)
  hoodMould(f,{x:start+1.509,spring:7.193,radius:.818,drop:.39})
  light(f,'service',start+1.509,1.695,3,1.498)
  parapet(f,start+2.028,4.056,h)
  f.box(start+2.028,3.44,.063,4.056,.154,.32,dress)
  // The one gable predates the second, paired gable in modern views.
  const peak=f.elevation('gable',face(f,x,.231),{base:-1,top:h,width:4.64,skin:true})
  peak.box(0,(h-1)/2,-.204,4.64,h+1,.088,wall)
  gable(peak,'top',0,4.64,h,2.633,0)
  for(const [j,y] of [1.895,6.16].entries()){
    light(peak,'study-'+j,0,y,j?2:3,j?3.125:2.41,j)
    hoodMould(peak,{spring:y+(j?1.783:1.421),radius:j?.85:1.142,drop:.412})
  }
  tower(f,start+10.33)
  ivy(f,[[start-1.421,4.61,.086,.67,2.718],[start+3.882,4.04,.107,1.061,2.97],
    [x-1.558,3.279,.317,.49,2.671],[x+1.438,4.692,.309,.365,2.412]])
  for(const y of [.504,3.489,h-.12])rear.box(0,y,.049,rear.w,.168,.283,dress)
  for(let i=0;i<5;i++){
    const u=(i-2)*rear.w/5
    light(rear,'upper-'+i,u,5.719,3,2.662,1)
    if(i!==1)light(rear,'lower-'+i,u,1.813,2,2.109)
    else rear.door({id:'garden',x:u,width:1.315,height:2.367,kind:'boarded'})
    if(i%2)stack(rear,u,3)
    else gable(rear,'roof-'+i,u,4.105,h,2.406,2)
  }
}
function parapet(f,x,w,h){
  f.box(x,h-.736,.065,w,.193,.341,trim)
  f.box(x,h-.208,.07,w,.522,.47,dress)
  const n=Math.round(w/1.127)
  for(let i=0;i<n;i++){
    const u=x+(i+.5-n/2)*w/n
    f.box(u,h+.226,.069,.669,.509,.476,wall)
    f.box(u,h+.491,.079,.742,.114,.542,trim)
  }
}
function tower(f,x){
  const w=3.158,d=1.677,h=10.877
  const b=f.elevation('stair',face(f,x,d),{width:w,base:-1,top:h,skin:true})
  b.box(0,(h-1)/2,-(d+.16)/2,w,h+1,d-.16,wall)
  b.block(0,-d/2,w,d)
  b.door({id:'entry',width:1.18,height:2.305,kind:'boarded'})
  hoodMould(b,{spring:2.578,radius:.852,drop:.433})
  for(const k of sides){
    b.box(k*(w/2-.19),h/2-.369,.091,.354,h+.743,.308,dress)
    parapet(face(b,k*w/2,-d/2,k*pi/2),0,d,h)
  }
  parapet(b,0,w,h)
  b.cyl(-1.251,5.639,.013,.783,.783,12.819,wall,10)
  b.obstacle(-1.251,.19,1.412,1.172)
  for(const y of [.4,3.381,10.237])b.cyl(-1.251,y,.013,.858,.858,.144,trim,10)
  b.cyl(-1.251,11.982,.013,.862,.862,.195,trim,10)
  for(let i=0;i<6;i++){
    const a=i*pi/3
    b.box(-1.251+.607*Math.sin(a),12.301,.013+.607*Math.cos(a),.422,.481,.396,stone,a)
  }
  for(const k of sides)ivy(face(b,-1.251,.013,k*pi/3),[[0,6.735,.744,.387,4.895]])
  ivy(b,[[-1.294,6.666,.788,.55,5.561],[.066,6.759,.063,1.193,4.092],
    [.849,4.49,.084,.684,2.75]])
}
