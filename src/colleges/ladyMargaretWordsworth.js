import {building} from '../architecture/building.js'
import {hip} from '../architecture/hipped.js'
import {material} from '../architecture/materials.js'
import {face,pi,sides,groundLevel} from '../architecture/range.js'
import {carving} from '../architecture/ornament/relief.js'
import {archPath} from '../architecture/profiles.js'
import {facingDepth} from '../core/facade.js'
import {brick,tile,stone,cream,oak} from './norhamSite.js'

// The Builder, 1897, "Wordsworth Building, Lady Margaret Hall, Oxford"
// (Cosmo Books plate 32498188821). The older hall is visible at left.
// Contrary to the four Dutch gables in HE 1046693 the labelled photograph
// shows a hipped roof, segmental crowns and little triangular dormers.
const wall=material('brick',brick),dress=material('ashlar',stone),paint=material('paint',cream)
const width=29.4,depth=12.6,eaves=10.5,base=-1.25,rise=2.45
const centre=-2.55,breakWidth=9.6,offset=.89
const floors=[2.98,6.78,10.03],heights=[2.11,2.21,1.59]

function light(f,id,x,floor,w=1.24,y=floors[floor],height=heights[floor]){
  f.opening({id,kind:'sash',x,y,width:w,height,lights:w<1?2:3,rows:height<.7?2:floor===2||w<1?4:6,trim:paint,sill:dress})
  for(const k of sides)f.box(x+k*(w/2+.042),y,.017,.084,height,.095,dress)
  f.box(x,y+height/2+.041,.017,w+.168,.082,.095,dress)
}

// The coping follows a circular segment. It rolls forward twice, with a
// shadow under the outer lip, then runs back to meet the lead on the hip.
function crown(f,y,w,h,z,back,tint){
  const half=w/2,r=(half*half+h*h)/(2*h),a=Math.asin(half/r)
  const arc=Array.from({length:27},(_,i)=>{
    const t=a*(i/13-1)
    return [r*Math.sin(t),y+h-r*(1-Math.cos(t))]
  })
  carving(f,{colour:tint,range:700}).slab(arc,back,z-back)
  const g=carving(f,{colour:cream,range:700})
  g.tube(arc.map(([x,v])=>[x,v,z]),1,{section:[
    [-.105,-.12],[-.105,.035],[-.063,.035],[-.028,.084],[.014,.084],
    [.014,.135],[.099,.135],[.099,back-z]
  ],caps:true})
}

function quoins(f,count=27){
  // Five brick courses to a stone, alternating long and short faces.
  for(const k of sides)for(let i=0;i<count;i++){
    const w=i%2?.35:.61
    f.box(k*(f.w/2-w/2),.19+i*.38,.008,w,.376,.092,dress)
  }
}

export function belt(f,{around=[],from,to,mitres=[1,1]}={}){
  f.moulding({y:4.905,colour:dress,mitres,around,from,to,
    profile:[[-.012,-.162],[.068,-.162],[.068,.137],[.035,.162],[-.012,.162]]})
}

function cornice(f,open){
  f.moulding({y:eaves,colour:paint,mitres:[1,1],stopAt:open.map(([x,width])=>({x,width})),
    profile:[[-.032,-.292],[.157,-.292],[.157,-.168],[.301,-.168],[.301,-.048],[.11,0],[-.032,0]]})
}

function dormer(f,id,x){
  const d=f.elevation(id,face(f,x,.317),{width:1.56,base:9.08,top:11.03,skin:true,wall:dress})
  light(d,'sash',0,2,1.15)
  d.box(0,10.739,-1.06,1.56,.582,1.8,dress)
  d.box(0,9.768,-.239,1.56,1.376,.158,dress)
  d.gable(0,11.03,-1.78,3.64,.55,1.71,paint,pi/2)
  for(const k of sides){
    d.box(k*.445,11.326,-1.805,1.116,.104,3.9,'#6b6963',0,-k*.571)
    d.beam(0,11.64,.154,k*.966,11.013,.154,.12,paint)
  }
  d.box(0,11.024,.069,1.88,.102,.226,paint)
}

const stairWidth=3.55,flight=1.89,endLanding=1.18,gardenLanding=.77
function portal(f,end){
  const r=.8,sill=.96,spring=3.36,reach=end?.61:.49
  f.door({id:'entrance',width:1.6,sill,height:spring-sill,fanlight:'round',fanHeight:.8,
    paint:oak,trim:cream,paired:true})
  const g=carving(f,{colour:stone,range:500})
  const arc=archPath(0,spring,r,r,false)
  g.slab([...arc,[r,4.65],[-r,4.65]],-.004,reach)
  for(const k of sides){
    f.box(k*1.282,2.31,reach/2,.966,4.68,reach,dress)
    for(let j=0;j<8;j++)f.box(k*1.282,(j+.5)*.42,reach,.97,.396,.115,dress)
    if(!end)continue
    const x=k*1.228
    f.box(x,1.18,.677,.635,.52,.66,dress)
    f.box(x,1.464,.677,.707,.1,.714,dress)
    f.cyl(x,2.89,.707,.191,.236,2.775,stone,16)
    for(const [y,R,h] of [[1.55,.29,.106],[1.648,.247,.086],[4.16,.23,.074],[4.29,.287,.164]])
      f.cyl(x,y,.707,R,R,h,{ornament:cream},16)
    f.box(x,4.413,.707,.63,.118,.66,dress)
  }
  const at=(a,r)=>[-Math.cos(a)*r,spring+Math.sin(a)*r]
  for(let j=0;j<11;j++){
    const a=(j+.01)*pi/11,b=(j+.99)*pi/11,t=j===5?1.31:1.185
    g.slab([at(a,r),at(b,r),at(b,t),at(a,t)],reach-.014,j===5?.154:.091,.009)
  }
  const landing=end?endLanding:gardenLanding
  f.box(0,4.65,landing/2,3.784,.165,landing,dress)
  const ground=groundLevel(f,0,landing+flight),count=Math.ceil((sill-ground)/.175)
  const tread=flight/count
  f.box(0,(sill+base)/2,landing/2,3.55,sill-base,landing,dress)
  for(let i=0;i<count;i++){
    const h=sill-(sill-ground)*i/count
    f.box(0,(h+base)/2,landing+(i+.5)*tread,2.4+i*.64/count,h-base,tread,dress)
  }
  f.block(0,(landing+flight)/2,stairWidth,landing+flight)
  if(!end)return
  crown(f,4.724,3.55,.738,1.02,-.021,stone)
  g.oval(0,5.065,1.054,.249,.311,.102)
  for(const k of sides){
    const x=k*1.58
    f.box(x,(1.47+base)/2,1.262,.422,1.47-base,1.316,dress)
    f.box(x,1.488,1.262,.497,.098,1.413,dress)
    f.ball(x,1.731,1.73,.408,.408,.408,stone)
    g.tube([[k*.161,5.281,1.07],[k*.36,5.254,1.07],[k*.63,5.046,1.076],
      [k*.924,4.93,1.066],[k*.99,4.969,1.066]],.045)
  }
}

// POX0331920 confirms the west end repeats the central arched entrance
// and raised sash between dormers. The adjoining Talbot range dates that
// view later than the catalogue's 1895. Omit it for the detached phase.
function endWall(f){
  quoins(f)
  belt(f)
  for(const k of sides){
    const x=3.65*k
    for(let i=0;i<2;i++)light(f,'room-'+k+'-'+i,x,i)
    dormer(f,'dormer-'+k,x)
  }
  cornice(f,[[-3.65,1.56],[0,3.36],[3.65,1.56]])
  portal(f,true)
  light(f,'principal',0,1,1.56,6.79,2.32)
  const d=f.elevation('attic',face(f,0,.317),{width:3.36,base:8.56,top:11.22,skin:true})
  d.box(0,10.829,-1.34,3.36,.782,2.36,wall)
  d.box(0,9.499,-.239,3.36,1.878,.158,wall)
  light(d,'principal',0,2,1.54,9.891,2.18)
  for(const y of [7.98,11.036]){
    const g=carving(y>10?d:f,{colour:stone})
    g.slab([[-.19,y],[.19,y],[.306,y+.54],[-.306,y+.54]],-.011,.144,.018)
  }
  crown(d,11.22,3.72,.887,.102,-1.003,brick)
}

// Garden photograph. Two dormers to the west, three on the longer
// eastern arm. The three central axes rise intact through the eaves.
function garden(f){
  const axes=[-12.25,-9.63,5.43,8.55,11.56]
  quoins(f)
  cornice(f,axes.map(x=>[x,1.56]))
  belt(f,{around:[{x:centre,width:breakWidth,projection:offset}]})
  axes.forEach((x,i)=>{
    for(let j=0;j<2;j++)light(f,'room-'+i+'-'+j,x,j)
    dormer(f,'dormer-'+i,x)
  })
  for(const x of [-13.34,-8.36,4.36,12.64])f.cyl(x,(10.31+base)/2,.077,.049,.049,10.31-base,'#423c32',8)
}

function pavilion(model,s){
  const h=11.79
  const f=model.elevation('garden-entrance',s,{skin:true,width:breakWidth,top:h})
  s.block(0,-offset/2,breakWidth,offset)
  for(const k of sides){
    s.box(k*(breakWidth-facingDepth)/2,(h+base)/2,-(offset+facingDepth)/2,
      facingDepth,h-base,offset-facingDepth,wall)
  }
  s.box(0,(h+eaves)/2,-2.78,breakWidth,h-eaves,3.79,wall)
  hip(face(s,0,-3.57),breakWidth,7.14,h,1.34,tile)
  quoins(f,30)
  for(const k of sides){
    const x=3.14*k
    for(let i=0;i<3;i++)light(f,'room-'+k+'-'+i,x,i,1.27,i===2?10.2:floors[i])
    f.box(x,8.181,.049,.173,.472,.161,dress)
    const u=1.58*k
    f.box(u,8.22,.079,.447,6.33,.244,dress)
    for(const [y,w,h,d] of [[5.19,.678,.24,.387],[5.356,.546,.095,.298],[10.949,.533,.155,.273],
      [11.117,.668,.175,.382],[11.239,.801,.095,.416]])f.box(u,y,d/2-.026,w,h,d,dress)
  }
  portal(f,false)
  light(f,'saloon',0,1,1.53,6.76,2.231)
  light(f,'upper',0,2,1.34,10.2,1.59)
  f.box(0,5.552,.124,2.021,.135,.483,dress)
  for(const k of sides)f.box(k*.636,5.298,.117,.277,.372,.365,dress)
  crown(f,8.064,2.168,.517,.25,-.03,stone)
  for(const [y,h,d] of [[11.392,.198,.298],[11.679,.222,.626]])f.box(0,y,d/2-.1,breakWidth+.43,h,d,dress)
  for(let i=-19;i<=19;i++)f.box(i*.242,11.531,.204,.121,.165,.203,{ornament:stone})
  crown(f,h,5.16,1.53,.159,-1.406,brick)
  // Low railing above the hip, interrupted by square standards.
  for(const k of sides){
    const z=-3.57+k*.686
    for(const y of [13.103,13.798])f.box(0,y,z,4.718,.095,.128,paint)
    for(let i=-12;i<=12;i++)f.box(i*.192,13.449,z,i%6?.041:.128,.802,.092,paint)
    f.box(k*2.308,13.798,-3.57,.112,.095,1.412,paint)
    for(let i=-3;i<=3;i++)f.box(k*2.308,13.449,-3.57+i*.175,.056,.671,.054,paint)
  }
  f.box(0,12.855,-3.57,4.81,.495,1.467,'#686763')
}

// POX0110480 (catalogued 1895, despite the 1896 opening) looking west:
// plain cornice over flush attic sashes. The first narrow light starts
// above a basement vent. The service wing obscures the rest of this side.
function approach(f){
  quoins(f)
  cornice(f,[])
  // Return into the two re-entrant angles of the service wing.
  belt(f,{to:-8,mitres:[1,-1]})
  belt(f,{from:2,mitres:[-1,1]})
  for(const [i,x] of [-13.12,-10.89,-9.021,3.61,6.53,9.66,12.98].entries()){
    const narrow=i===0||i===2
    for(let j=0;j<3;j++){
      light(f,'court-'+i+'-'+j,x,j,narrow?.86:1.253,
        j===2?9.254:floors[j],narrow?[1.184,1.24,1.103][j]:[2.096,2.175,1.468][j])
    }
    if(narrow)light(f,'cellar-'+i,x,0,.767,.573,.555)
  }
  for(const x of [-12,-9.935,2.25,11.36])f.cyl(x,(10.31+base)/2,.077,.052,.052,10.31-base,'#493e35',8)
}

export function wordsworth(p){
  const s=face(p,0,depth/2)
  const w=width/2,d=depth/2,step=stairWidth/2,foot=w+endLanding+flight
  const front=d+offset,apron=front+gardenLanding+flight
  const model=building(s,{id:'lady-margaret/wordsworth',period:1898,width,depth,base,eaves,wall,
    outline:[[-w,-d],[w,-d],[w,-step],[foot,-step],[foot,step],[w,step],[w,d],
      [centre+breakWidth/2,d],[centre+breakWidth/2,front],[centre+step,front],
      [centre+step,apron],[centre-step,apron],[centre-step,front],
      [centre-breakWidth/2,front],[centre-breakWidth/2,d],[-w,d],[-w,step],
      [-foot,step],[-foot,-step],[-w,-step]].map(q=>p.survey(...q)),
    roof:{kind:'hipped',cover:tile,rise},
    source:'1898 OS inset, Wright & Wright 17 Norham Gardens p.12. The Builder 1897 Wordsworth Building (32498188821), POX0110480, POX0331920, HE 1046693.',
    inferred:'Plate proportions, west doorway detail, rear beyond first bays and stack depths.'})
  s.block(0,-depth/2,width,depth)
  // Four cut skins close the shell. Leave the volume behind them hollow.
  hip(p,width,depth,eaves,rise,tile)
  garden(model.elevation('garden',s,{skin:true}))
  pavilion(model,face(s,centre,offset))
  approach(model.elevation('approach',face(s,0,-depth,pi),{skin:true}))
  for(const k of sides){
    const plane=face(p,k*width/2,0,k*pi/2)
    endWall(model.elevation(k<0?'west':'east',plane,{width:depth,skin:true}))
  }
  // Four broad capped stacks show in The Builder. POX0331920 from the
  // opposite direction suggests another pair at the western hip. The
  // two broadside stacks are estimated from the intersecting sightlines.
  const stacks=[[-10.73,-1.78,.931,1.822],[-10.73,1.334,.931,1.822],
    [-5.96,3.91,1.468,.91],[4.95,4.12,1.742,.96],
    [11.633,1.456,.931,1.822],[11.633,-1.689,.931,1.822]]
  for(const [i,[x,z,w,d]] of stacks.entries()){
    model.part('stack-'+i,{kind:'chimney',x,y:12.504,z:z-depth/2,width:w,depth:d,height:4.14})
    p.box(x,12.504,z,w,4.14,d,wall)
    p.box(x,14.514,z,w+.062,.385,d+.062,dress)
    p.box(x,14.746,z,w+.305,.117,d+.305,dress)
    p.flue(x,14.807,z)
  }
}
