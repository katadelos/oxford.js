import {Color} from 'three'
import {placed,retain} from '../core/placement.js'
import {facingDepth as skin} from '../core/facade.js'
import {shrub} from '../landscape/trees.js'
import {handrail} from '../architecture/circulation/stairs.js'
import {layPaving} from '../survey/flagstones.js'
import {basementGrille} from './ashmoleanIron.js'
import {building} from '../architecture/building.js'
import {material} from '../architecture/materials.js'
import {mouldings,repeatRelief} from '../architecture/nearby.js'
import {archPath,section} from '../architecture/profiles.js'
import {glassFaces} from '../architecture/masonry/deepOpening.js'
import {revolve,loft,samples} from '../architecture/geometry/surfaces.js'
import {carving,flower} from '../architecture/ornament/relief.js'
import {course} from '../architecture/geometry/moulding.js'
import {monumentalStair} from '../architecture/circulation/monumental.js'
import {pavilionRoof,belts,attic,pilaster,order,fascia,relief} from './ashmoleanPavilion.js'
import {language} from './ashmoleanSculpture.js'
import {terrace,taylorStair} from './ashmoleanLevels.js'

// NHLE 1047111. Box Ground body, paler Portland dressings and the
// darker Permian sandstone under the entire swept terrace.
const bath=material('ashlar','#d4b88b'),stone=material('ashlar','#e4d4b9'),
  cap=material('ashlar','#f0dfc3'),sand=material('weatheredAshlar','#988572'),
  glass=material('glass','#485556'),paint=material('paint','#d7c9b4'),
  bronze=material('iron','#36342f'),brass=material('brass','#987143'),oak=material('wood','#493525')
const portland=new Color(stone.tint),light=new Color(cap.tint),side=[-1,1]
const width=15.28,depth=31.80,base=-2.65,eaves=17.84,pitch=4.32,axis=3.60

function frame(g,path,profile,colour=portland){
  const draw=mouldings(g,640)
  section(path,profile,(...p)=>draw(colour,...p))
}

export function pavilion(f,k){
  const east=k>0,centre=k*31.57,b=placed(f,centre,axis,0,0)
  const model=building(placed(b,0,depth/2,0,0),{
    id:east?'ashmolean/taylor':'ashmolean/west-pavilion',width,depth,eaves,base,wall:bath,period:1898,
    source:'POX0110097 (1885), POX0109909 (1880), POX0105059 (1880), NHLE 1047111',
    inferred:'Rear fenestration, paint, lantern bars and internal door positions'
  })
  const front=model.elevation('front',placed(b,0,depth/2,0,0),{skin:true})
  const rear=model.elevation('rear',placed(b,0,-depth/2,Math.PI,0),{skin:true})
  const outside=model.elevation(east?'st-giles':'west',placed(b,k*width/2,0,k*Math.PI/2,0),{skin:true,width:depth-2*skin})
  const court=model.elevation('court',placed(b,-k*width/2,0,-k*Math.PI/2,0),{skin:true,width:depth-2*skin})
  const w=width-2*skin,d=depth-2*skin
  const geometry={width,depth,eaves}
  pavilionRoof(b,geometry,east)
  belts(b,geometry,east)
  for(const g of [front,rear,court,outside])attic(g,g===court||g===outside?depth:width,g===front||g===court||(east&&g===outside))
  beaumont(front)
  inner(court,k)
  service(rear,3,width,false,!east)
  plinth(front,-width/2,width/2,[0])
  balustrade(front,0,9,4.65)
  for(const j of side){
    const a=j*(2.325+.729),c=j*width/2
    panel(front,Math.min(a,c),Math.max(a,c))
  }
  if(east){
    const plan=taylorStair(),clear=plan.width,lintel=5.39,foot=terrace-plan.rise
    for(const g of [outside,court]){
      const y=g===outside?foot:terrace
      g.aperture({x:0,width:clear,base,top:lintel,part:'passage'})
      g.part('passage',{kind:'passage',x:0,y:(lintel+y)/2,width:clear,height:lintel-y,depth:width})
    }
    for(const j of side){
      b.box(0,(eaves+base)/2,j*(d+clear)/4,w,eaves-base,(d-clear)/2,bath)
      b.obstacle(0,j*(depth+clear)/4,width,(depth-clear)/2)
    }
    b.box(0,(eaves+lintel)/2,0,w,eaves-lintel,clear,bath)
    b.footprint(0,0,width,depth)
    const stair=placed(f,23.93+plan.landing,axis,Math.PI/2,foot)
    monumentalStair(stair,plan,{id:'taylor',stone,trim:cap,cheek:.14,coping:.17,guard:.16})
    stair.box(0,plan.rise-.133,-plan.landing/2,clear,.24,plan.landing,stone)
    stGiles(outside)
    passage(outside,foot,plan)
    for(const j of side){
      const start=j*1.34,end=j*depth/2,edge=j*(1.5*pitch+.729)
      const gaps=[j*2*pitch,j*3*pitch].sort((a,b)=>a-b)
      plinth(outside,Math.min(start,end),Math.max(start,end),gaps)
      balustrade(outside,j*pitch,10,pitch)
      panel(outside,Math.min(edge,end),Math.max(edge,end))
    }
    // Turn the street plinth at the south-eastern corner without
    // overlapping the long rusticated faces.
    const corner=placed(front,width/2,0,0,0)
    plinth(corner,0,1.92)
    panel(corner,0,1.92)
    panel(placed(corner,0,0,Math.PI/2,0),-1.338,0)
    const bottom=width+1.92-plan.landing-plan.run
    stair.box(0,-.133,plan.run+bottom/2,clear,.24,bottom,sand)
    landing(stair,plan,bottom)
    shrubbery(outside)
  }else{
    service(outside,7,depth,true,false)
    b.box(0,(eaves+base)/2,0,w,eaves-base,d,bath)
    b.block(0,0,width,depth)
  }
}

// The pair of shorter lights beside the entrance has a tablet UNDER
// the hood, in place of the projecting eared surround of the next bay.
// Street View SinPW57DrUge1rbw7SMtjA (March 2026), checked against
// POX0110097 (1885). Two leaves, four panes in height.
function taylorLight(g,id,x,w,{upper=false,tablet=false,blind=false,pediment=false}={}){
  const sill=upper?7.73:2.48,head=upper?12.18:tablet?5.23:!x?5.858:6.04
  const height=head-sill,y=sill+height/2,r=w/2
  if(blind){
    g.aperture({x,width:w,base:sill,top:head,part:id})
    g.part(id,{kind:'panel',x,y,width:w,height,depth:.12})
    g.box(x,y,-.137,w,height,.039,bath)
  }else g.opening({id,kind:'casement',x,y,width:w,height,lights:upper&&w>2?4:2,rows:upper?3:4,glass,trim:paint,sill:false})
  const f=retain(g,'ashmolean-light')
  if(upper){
    // POX0110075 (Taunt, 1920). Paired leaves with a broad centre
    // stile and four panes across, the smaller lights have two.
    if(w>2)f.box(x,y,-.031,.158,height,.187,paint)
    for(const k of side){
      f.box(x+k*(r+.143),y,.066,.286,height,.141,bath)
      f.box(x+k*(r+.141),head-.057,.092,.39,.114,.2,stone)
    }
    return
  }
  if(!blind){
    // A weatherboard laps the foremost rail. Carry its projecting
    // drip round both horns and set the pivot plates behind it.
    f.box(x,sill+.025,-.022,w-.015,.052,.131,paint)
    f.box(x,sill+.013,.051,w-.013,.017,.022,paint)
    for(const k of side){
      const u=x+k*(r-.061)
      for(const y of [sill+.242,head-.239]){
        f.box(u,y,-.022,.042,.146,.052,bronze)
        f.cyl(u-k*.017,y,.014,.012,.012,.111,bronze,9)
        for(const s of side)f.ball(u+k*.011,y+.052*s,.006,.006,.006,.005,brass)
      }
    }
  }
  const lip=tablet?.16:.37
  f.box(x,sill-.074,.096,w+lip*2,.148,.423,cap)
  if(tablet){
    f.box(x,5.404,.019,pitch-.79,.348,.058,stone)
    f.box(x,5.85,.085,2.078,.73,.222,stone)
    f.box(x,5.87,.194,1.91,.57,.087,cap)
    for(const k of side){
      f.box(x+.84*k,5.45,.12,.39,.07,.26,stone)
      for(let i=-2;i<=2;i++)f.box(x+.84*k+i*.072,5.39,.15,.045,.069,.146,cap)
    }
  }else{
    frame(f,[[x-r,sill],[x-r,head],[x+r,head],[x+r,sill]],
      [[0,-.1],[0,.114],[.037,.147],[.073,.147],[.073,.12],
        [.21,.12],[.237,.162],[.26,.162],[.26,.188],[.308,.188],[.308,-.014]])
    for(const k of side)f.box(x+k*(r+.344),head+.117,.087,.084,.41,.211,stone)
  }
  const bed=tablet?6.20:head+.308,half=tablet?1.21:r+.467
  course(f,portland,[[x-half,bed,0],[x+half,bed,0]],
    [[-.018,0],[.18,0],[.18,.07],[.24,.108],[.24,.14],[.31,.183],[.31,.249],
      [.4,.249],[.4,.331],[.44,.364],[.44,.411],[.34,.432],[0,.452]])
  if(pediment){
    const l=half+.045,t=bed+.415,peak=t+.66
    mouldings(f,640)(portland,[x-l,t,.214],[x,peak,.214],[x+l,t,.214])
    frame(f,[[x-l,t],[x,peak],[x+l,t]],[[0,-.012],[0,.324],[.051,.397],[.113,.397],[.113,.453],[.168,.453],[.168,-.012]])
    f.cyl(x,t+.247,.239,.182,.197,.107,cap,16,0,Math.PI/2)
  }
}

function lunette(g,x,id){
  const sill=13.72,r=1.31
  const path=archPath(x,sill,r,r,false,18)
  g.aperture({x,width:2*r,base:sill,top:sill+r,part:id})
  g.part(id,{kind:'lunette',x,y:sill+r/2,width:2*r,height:r,rise:r,lights:2,depth:.124})
  {
    const f=retain(g,'lunette')
    const draw=mouldings(g,640),wall=new Color(bath.tint)
    for(let j=1;j<path.length;j++){
      const [a,b]=path[j-1],[u,v]=path[j]
      draw(wall,[a,b,0],[a,sill+r,0],[u,sill+r,0],[u,v,0])
    }
    glassFaces(g,640)(new Color(glass.tint),...path.map(([u,v])=>[u,v,-.124]))
    frame(g,path,[[0,-.14],[0,.165],[.072,.193],[.12,.163],
      [.144,.091],[.248,.091],[.31,.15],[.361,.155],[.417,.085],[.417,-.012]])
    frame(g,path,[[-.09,-.112],[-.09,-.063],[0,-.063],[0,-.112]],new Color(paint.tint))
    frame(g,archPath(x,sill,r-.32,r-.32,false,14),[[-.016,-.109],[-.016,-.074],[.016,-.074],[.016,-.109]],new Color(paint.tint))
    for(const k of side){
      const a=k/Math.SQRT2
      f.beam(x+a*(r-.32),sill+(r-.32)/Math.SQRT2,-.082,
        x+a*(r-.08),sill+(r-.08)/Math.SQRT2,-.082,.037,paint)
    }
    f.box(x,sill+r/2,-.008,.135,r,.25,stone)
  }
}

// Taunt 1885, HWT:4790. Four columns and two balustraded intervals
// on St Giles. The outer bays have eared heads and NO pediments.
function stGiles(g){
  const axes=[-1.5,-.5,.5,1.5].map(i=>i*pitch)
  const seats=order(g,axes,{street:true})
  for(const [i,seat] of seats.entries()){
    language(g,seat,i)
    g.part(['italian','french','german','spanish'][i],{
      kind:'statue',x:seat.x,y:seat.y+1.4,z:seat.z,width:1.8,depth:1.3,height:2.8})
  }
  for(const k of side){
    for(const x of [pitch*2.5,depth/2-.53])pilaster(g,k*x)
    relief(g,k*11.04,true)
    const edge=k*depth/2,start=k*1.5*pitch
    fascia(g,Math.min(edge,start),Math.max(edge,start))
  }
  for(let i=-3;i<=3;i++){
    const x=pitch*i,central=Math.abs(i)<2
    if(i)taylorLight(g,i===-1?'south-tablet':'lower-'+i,x,central?1.37:1.75,{tablet:central})
    taylorLight(g,'upper-'+i,x,central?2.27:1.61,{upper:true})
    if(central)lunette(g,x,'lunette-'+i)
  }
}

// Both projecting ends carry twin urns and one lunette. The little
// tympana enclose a central flower rather than a second run of plait.
function beaumont(g){
  order(g,[-2.325,2.325])
  for(const k of side){
    pilaster(g,k*(width/2-.52))
    relief(g,k*4.91,false)
    const a=k*2.325,b=k*width/2
    fascia(g,Math.min(a,b),Math.max(a,b))
  }
  for(const i of [-1,0,1]){
    taylorLight(g,'lower-'+i,i*4.65,i?1.73:2.39,{pediment:!!i})
    taylorLight(g,'upper-'+i,i*4.65,i?1.61:2.58,{upper:true})
  }
  lunette(g,0,'lunette')
  balcony(g)
}

// Ten ovoid balusters between the plinths in the side photograph.
// Hold the square foot and abacus in the same repeat as the turned body.
function baluster(f){
  const body=[[1.514,.073],[1.538,.101],[1.58,.071],[1.614,.057],[1.686,.072],
    [1.82,.098],[1.917,.095],[1.999,.074],[2.044,.046],[2.074,.079],[2.122,.083]]
  revolve(f,portland,body,{steps:10,creases:[1,3,8],range:380})
  for(const y of [1.498,2.14]){
    loft(f,light,[-.046,.046].map(h=>[[-.107,y+h,.107],[.107,y+h,.107],
      [.107,y+h,-.107],[-.107,y+h,-.107]]),{smooth:false,caps:true,range:380})
  }
}
function balustrade(g,x,n,interval){
  const f=retain(g,'turned-balustrade',380),w=interval-1.45,z=1.605
  f.box(x,1.429,z,w,.093,.474,stone)
  f.box(x,2.201,z,w,.091,.473,stone)
  f.box(x,2.28,z,w,.077,.533,cap)
  repeatRelief(g,Array.from({length:n},(_,i)=>({x:x+(i-(n-1)/2)*w/n,z})),baluster)
}

// Open grilles below the balustrade on Beaumont (POX0109909) and
// behind the wall returns on St Giles (POX0110097). Recess the iron
// into the rustication, leaving the weathering above continuous.
function plinth(g,a,b,grilles=[]){
  const w=b-a,x=(a+b)/2
  g.obstacle(x,.96,w,1.92)
  g.box(x,(base+1.39)/2,.86,w,1.39-base,1.72,sand)
  for(const [y,h,d,c] of [[(base-.434)/2,-.434-base,1.917,sand],[1.173,.147,1.888,sand],[1.296,.099,1.916,sand],[1.374,.063,1.854,stone]])
    g.box(x,y,d/2,w,h,d,c)
  const cuts=[[a,b]]
  for(const u of grilles){
    const left=u-.741,right=u+.741,last=cuts.pop()
    cuts.push([last[0],left],[right,last[1]])
    basementGrille(g,u,.34,1.856,1.48,1.53,13)
  }
  for(const [l,r] of cuts){
    for(let i=0;i<3;i++){
      const n=Math.max(1,Math.round((r-l)/1.33)),d=(r-l)/n
      for(let j=0;j<n+(i%2);j++){
        const p=Math.max(l,l+(j-(i%2)/2)*d),q=Math.min(r,l+(j+1-(i%2)/2)*d)
        g.box((p+q)/2,-.18+i*.51,1.782,q-p-.024,.487,.168,sand)
      }
    }
  }
}

function panel(g,a,b,z=1.548){
  const x=(a+b)/2,w=b-a
  g.box(x,1.84,z,w,.894,.405,stone)
  g.box(x,1.501,z,w,.157,.516,stone)
  g.box(x,2.205,z,w,.088,.518,stone)
  g.box(x,2.282,z,w,.072,.603,cap)
}

// Along each court the northernmost column meets the gallery. The
// opposing doors share a line of sight with the St Giles gateway.
// R. Mathis, Oxford - Ashmolean Museum - coté, 2011, and POX0110097.
// The width at the south corner is taken up by two quieter windows.
function inner(g,k){
  const axes=[-1.5,-.5,.5,1.5].map(i=>i*4.2*k)
  order(g,axes,{court:true})
  for(const j of [-1,0,1,2,3]){
    const x=k*(j<2?4.2*j:8.53+(j-2)*4.48)
    if(j)taylorLight(g,'lower-'+j,x,1.73)
    taylorLight(g,'upper-'+j,x,j<2?2.35:1.61,{upper:true})
    if(j<2)lunette(g,x,'lunette-'+j)
  }
  for(const x of [10.78,15.37])pilaster(g,k*x)
  relief(g,11.04*k,true)
  const edge=k*depth/2,start=k*6.30
  fascia(g,Math.min(edge,start),Math.max(edge,start))
  for(const s of side){
    const a=s===k?depth/2:7.2
    g.box(s*(a+1.34)/2,1.87,.11,a-1.34,.9,.28,stone)
    g.box(s*(a+1.34)/2,2.258,.159,a-1.34,.129,.381,cap)
  }
  portal(g,terrace)
  if(k<0){
    g.aperture({x:0,width:2.68,base:terrace,top:5.39,part:'randolph-door'})
    g.part('randolph-door',{kind:'door',x:0,y:3.405,width:2.68,height:3.97})
    leaves(g,terrace,2.68,3.97)
  }
}

// Plainer yard sides. The older west gallery relied on top light.
// Keep the old blind west bays. Upper lights on the northern wall
// overlooking the earlier museum are inferred, omitting openings below
// the lower abutment. The Taylor return predates Hughes's extension.
function service(g,n,w,blind,joined){
  const step=n===3?4.65:pitch
  for(let i=0;i<n;i++){
    const x=(i-(n-1)/2)*step
    if(!joined)taylorLight(g,'lower-'+i,x,1.75,{blind})
    if(joined)g.opening({id:'upper-'+i,x,y:11.58,width:1.69,height:1.75,kind:'casement',lights:2,rows:2,glass,trim:paint,sill:stone})
    else taylorLight(g,'upper-'+i,x,1.61,{upper:true,blind})
  }
  if(joined)return
  for(let i=0;i<=n;i++)pilaster(g,i===0?.53-w/2:i===n?w/2-.53:(i-n/2)*step)
  g.box(0,2.21,.091,w,.223,.223,stone)
  g.box(0,(base+2.10)/2,.07,w,2.10-base,.164,sand)
}

function leaves(g,sill,w,h){
  const f=retain(g,'passage-door')
  f.box(0,sill+h/2,-.08,w,h,.131,oak)
  for(const k of side){
    const x=k*w/4
    f.box(x,sill+h/2,.012,w/2-.043,h-.082,.081,oak)
    for(const j of [0,1,2]){
      const y=sill+(j+.5)*h/3
      f.box(x,y,.064,w*.365,h*.252,.024,'#30241f')
      f.box(x,y,.079,w*.326,h*.238,.03,'#574231')
      const a=w*.163,b=h*.119
      // Return the stepped ovolo around all four corners.
      const ring=(u,v,z)=>[[-u,-v],[u,-v],[u,v],[-u,v]].map(([i,t])=>[x+i,y+t,z])
      loft(g,new Color('#59402c'),[ring(a+.021,b+.021,.077),ring(a+.013,b+.013,.104),
        ring(a+.004,b+.004,.113),ring(a-.003,b-.003,.111),ring(a-.006,b-.006,.094)],{smooth:false})
      for(const s of side)f.ball(x+s*(a+.04),y,.083,.013,.013,.008,brass)
    }
    f.box(k*.112,sill+1.044,.064,.098,.253,.019,brass)
    f.box(k*.112,sill+.988,.078,.012,.037,.009,'#241d19')
    f.cyl(k*.112,sill+1.011,.078,.012,.012,.01,'#241d19',10,0,Math.PI/2)
    for(const y of [.949,1.143])f.ball(k*.112,sill+y,.074,.006,.006,.004,'#c4a667')
    f.cyl(.113*k,sill+1.093,.072,.034,.034,.066,'#7c502d',12,0,Math.PI/2)
    f.ball(.113*k,sill+1.093,.107,.047,.048,.057,'#986637')
  }
}

// Portal transom beneath the deeply projecting open stone balcony.
// The underside of its scroll consoles steps down to the door lintel.
function portal(g,sill){
  const top=5.39,r=1.34,f=retain(g,'balcony',380)
  frame(f,[[-r,sill],[-r,top],[r,top],[r,sill]],[[0,-.16],[0,.11],[.049,.152],[.103,.152],
    [.141,.095],[.261,.095],[.292,.17],[.347,.17],[.347,.25],[.415,.25],[.415,-.019]])
  f.box(0,6.207,.086,2.37,.784,.19,bronze)
  for(let j=-6;j<=6;j++)f.box(j*.178,6.19,.194,.031,.74,.062,'#635b4e')
  balcony(g)
}

function balcony(g){
  const f=retain(g,'carved-balcony',380)
  f.box(0,6.699,.691,3.353,.232,1.394,stone)
  f.box(0,6.831,.722,3.41,.085,1.464,cap)
  f.box(0,7.576,1.244,3.45,.138,.418,cap)
  const scroll=carving(g,{x:0,y:7.186,z:1.247,colour:stone.tint})
  scroll.oval(0,0,0,.339,.351,.155,18)
  flower(scroll.child(0,0,.123,.522),8)
  for(const k of side){
    f.box(k*1.449,7.2,1.244,.364,.767,.322,stone)
    f.box(k*1.449,7.197,.555,.202,.726,1.208,stone)
    const c=placed(f,k*1.344,0,0,0)
    for(const j of side){
      scroll.tube(samples(22,t=>{
        const a=3.84*Math.PI*t,R=.354*(1-.92*t)
        return [k*(.639-R*Math.cos(a)),j*(.168-R*.461*Math.sin(a)),.032]
      }),.068,{steps:5,scale:t=>1-.55*t})
    }
    f.box(k*1.344,6.253,.351,.327,.88,.738,stone)
    f.beam(k*1.344,5.968,.419,k*1.344,6.516,1.088,.288,stone)
    c.cyl(0,6.418,1.022,.214,.214,.361,cap,16,Math.PI/2)
    for(const j of side)c.cyl(.19*j,6.418,1.022,.106,.106,.037,stone,14,Math.PI/2)
  }
}

// The small crown in the baluster bay to the north of the Taylor
// entrance (POX0110097) stops at the bottom panes. Its container is
// hidden. Keep it inside the parapet and keep the other recess empty.
function shrubbery(g){
  const x=pitch+.081,z=.773
  const pot=placed(g,x,z,0,1.389)
  revolve(pot,new Color('#946348'),[[0,.271],[.039,.284],[.373,.354],[.381,.38],
    [.435,.386],[.449,.374],[.449,.318],[.417,.311]],{steps:24,creases:[1,2,3,4,5,6]})
  pot.cyl(0,.388,0,.321,.321,.058,'#574333',21)
  const soil=placed(pot,0,0,0,.417)
  for(let i=0;i<11;i++){
    const a=i*2.4,r=.225*Math.sqrt(i/10)
    shrub(soil,r*Math.sin(a),r*Math.cos(a),2.437-3.65*r+.248*Math.sin(i*3.52))
  }
}

function landing(f,plan,bottom){
  const data=[],half=plan.width/2
  function set(near,length,rise,rows){
    for(let i=0;i<rows;i++){
      const a=near+i*length/rows,b=near+(i+1)*length/rows
      const cuts=i%2?[-half,-half/2,half/2,half]:[-half,0,half]
      for(let j=1;j<cuts.length;j++){
        const l=cuts[j-1],r=cuts[j]
        data.push(l,rise,a,r,rise,a,r,rise,b,l,rise,b,(5*i+j)%8)
      }
    }
  }
  set(-plan.landing,plan.landing,plan.rise,11)
  set(plan.run,bottom,0,3)
  layPaving(f,data)
}

function support(g,k,y,z){
  const x=k*1.34
  g.cyl(x-k*.011,y-.108,z,.081,.081,.031,bronze,16,Math.PI/2)
  g.cyl(x-k*.058,y-.108,z,.019,.019,.093,bronze,10,Math.PI/2)
  g.cyl(x-k*.108,y-.073,z,.017,.017,.099,bronze,9)
  g.box(x-k*.108,y-.033,z,.069,.023,.128,brass)
  for(const j of side)g.ball(x-k*.026,y-.104,z+.059*j,.008,.008,.008,brass)
}

// Bordeleau, Charles Robert Cockerell, Architect in Time, pp.144–45,
// figs 5.4–5.5. The stair ascends INSIDE the gateway. The opposite
// order comes into view before reaching the door of the library.
// The paired gate lies back flat against the lining. Gate ironwork,
// hall joinery, flags and ceiling panels are inferred.
function passage(g,foot,plan){
  portal(g,foot)
  const f=retain(g,'taylor-gates')
  for(const k of side){
    const x=k*1.272
    for(const z of [.61,-.689]){
      f.box(x,foot+1.479,z,.077,2.912,.077,bronze)
      f.ball(x,foot+2.992,z,.081,.082,.081,bronze)
    }
    for(let i=1;i<=9;i++){
      const z=.61-i*.13
      f.box(x,foot+1.434,z,.031,2.673,.032,bronze)
      f.cyl(x,foot+2.805,z,.015,.046,.154,bronze,6)
    }
    for(const h of [.23,.468,2.463,2.63])f.box(x,foot+h,-.041,.085,.078,1.363,bronze)
    for(const h of [.23,2.63]){
      f.cyl(x,foot+h,.608,.058,.058,.141,bronze,11)
      f.box(k*1.449,foot+h,.342,.096,.092,.625,bronze)
      f.box(k*1.365,foot+h,.612,.175,.076,.082,bronze)
      f.box(k*1.431,foot+h,.09,.197,.167,.074,bronze)
      for(let i=1;i<=9;i++)f.ball(x-k*.043,foot+h,.61-.13*i,.009,.009,.009,'#5a5246')
    }
    for(let i=1;i<=9;i++){
      const z=.61-i*.13
      f.cyl(x,foot+2.707,z,.036,.036,.024,bronze,9)
      f.cyl(x,foot+2.893,z,.006,.018,.047,brass,8)
    }
    f.obstacle(x,-.041,.121,1.367)
    f.box(2.16*k,.968,1.883,1.54,.419,.096,sand)
    f.sign(k<0?'INSTITUTIO':'TAYLORIANA',k*2.16,.968,1.936,1.326,.231,'#aa977b','#473d2d')
    for(const y of [.771,1.123])f.box(2.16*k,y,1.852,1.541,.055,.186,sand)
    const jamb=placed(g,k*1.34,-7.24,-k*Math.PI/2,0)
    jamb.box(0,3.074,.014,2.3,3.31,.047,stone)
    leaves(placed(jamb,0,.141,0,0),terrace+.014,1.93,3.071)
    jamb.box(0,4.741,.105,2.442,.154,.285,cap)
    for(let i=0;i<4;i++){
      const z=-5.235-i*3.219
      f.box(k*1.301,3.353,z,.091,3.889,.285,stone)
      f.box(k*1.285,5.085,z,.117,.265,.387,cap)
    }
    f.box(k*1.283,5.279,-width/2,.129,.214,width,stone)
    const low=plan.run+plan.landing-width,high=plan.landing-width
    const u=k*1.232,y=terrace+.927,v=foot+.927
    handrail(g,[[k*1.337,y,high-.28],[u,y,high-.256],[u,y,high],[u,v,low],[u,v,low+.207],[k*1.337,v,low+.239]],{colour:oak})
    for(let j=0;j<=3;j++)support(f,k,y-plan.rise*j/3,high+plan.run*j/3)
    for(let j=0;j<4;j++){
      const z=-5.235-j*3.219
      f.box(k*1.274,terrace+.19,z,.153,.395,.396,stone)
      f.box(k*1.268,terrace+.393,z,.164,.071,.406,cap)
      f.box(k*1.263,terrace+.459,z,.119,.053,.345,stone)
      for(const y of [4.839,4.955,5.181])f.box(k*1.252,y,z,.175,.056,.389,cap)
    }
  }
  for(let i=0;i<8;i++){
    const z=-(i+.5)*width/8
    f.box(0,5.364,z,2.41,.072,width/8-.173,stone)
    f.box(0,5.321,z+width/16,2.481,.136,.145,cap)
    for(const k of side){
      f.box(0,5.312,z+k*(width/16-.106),2.281,.06,.057,bath)
      f.box(k*1.106,5.312,z,.064,.063,width/8-.214,bath)
      f.box(k*1.051,5.33,z,.038,.039,width/8-.255,cap)
    }
    f.cyl(0,5.308,z,.171,.154,.047,cap,24)
    for(let j=0;j<10;j++){
      const a=j*.2*Math.PI
      f.ball(.107*Math.sin(a),5.28,z+.107*Math.cos(a),.043,.031,.047,stone)
    }
    f.ball(0,5.259,z,.073,.053,.073,cap)
  }
}
