import {Color} from 'three'
import {building} from '../architecture/building.js'
import {face} from '../architecture/range.js'
import {material} from '../architecture/materials.js'
import {gothicOrder,blindPanel} from '../architecture/gothic/orders.js'
import {profile} from '../architecture/geometry/moulding.js'
import {section,quarterRoll} from '../architecture/profiles.js'
import {mouldings,profiledSupport} from '../architecture/nearby.js'
import {cap,loft} from '../architecture/geometry/surfaces.js'
import {roofPlanes} from '../architecture/roofs/roofPlanes.js'
import {roofStack} from '../architecture/roofs/assembly.js'
import {downpipe} from '../architecture/roofs/rainwater.js'
import {gableFace} from '../architecture/gable.js'
import {portals} from '../architecture/portal.js'
import {shield,gargoyle} from '../architecture/ornament/sculpture.js'
import {drapedStatue} from '../architecture/ornament/figureRelief.js'
import {ironBar,scroll} from '../architecture/craft/wrought.js'
import {placed} from '../core/placement.js'
import {facingDepth} from '../core/facade.js'

const pi=Math.PI,R=pi/2,D=[-1,1],ash='#c6af8c',dress='#dac6a2',warm='#b39a76'
const wall=material('weatheredAshlar',ash),slate='#65615b',stone=new Color(ash),edge=new Color(dress)
const belt=profile(-.012,-.078).projection(.115).astragal(.02).fillet(.035).weather(.105,.057).points
const string=profile(-.014,-.141).projection(.114).ovolo(.067,.065).fillet(.035)
  .projection(.036).astragal(.024).fillet(.046).weather(.198,.089).points
export {belt as westBelt,string as westString}
const label=[[-.02,-.018],[-.02,.026],[.009,.086],[.048,.091],[.063,.123],[.1,.123],[.141,.029],[.141,-.018]]
const jamb=[[-.011,-.059],[.032,.017],[.048,.036],[.083,.036],[.135,.014],[.135,-.016]]
const references="SJC Lodge Refurbishment, History (Front Quad 4), SJC Front Quad panorama. OHC POX0065019 c.1890, POX0066484 May 1896, POX0064460 and POX0119039. Street View St Giles July 2026."
function measured(f,id,width,depth,eaves,storeys){
  return building(f,{id:'st-johns/front/'+id,width,depth,eaves,wall,period:1898,storeys,
    source:references,inferred:'Window spacing, obscured south rooms, chimney heights, moulding depths, tower stair cap, gargoyles and carved details.'})
}
function trim(g,path,shape){
  const draw=mouldings(g,640)
  section(path,shape,(...pts)=>draw(edge,...pts))
}

// POX0066484 shows single barred lights alternating with pairs of
// separate hoods. Inside, the broad chambers have pale three-pane sashes.
function windowAt(f,id,x,sill,w,h,{lights=w>.91?3:1,rows=6,bars=false,hood=true}={}){
  const r=w/2,head=sill+h
  f.opening({id,x,y:sill+h/2,width:w,height:h,kind:'sash',lights,rows,
    trim:material('paint',bars?'#584c3f':'#dccfb9')})
  const g=face(f,x,0)
  trim(g,[[-r,sill],[-r,head],[r,head],[r,sill]],jamb)
  if(hood){
    const d=head-.28
    trim(g,[[-r-.352,d],[-r-.14,d],[-r-.14,head+.135],[r+.14,head+.135],[r+.14,d],[r+.352,d]],label)
  }
  if(bars){
    const n=Math.floor(w/.132)
    for(let i=1;i<n;i++){
      const u=w*(i/n-.5)
      ironBar(g,[[u,sill,.002],[u,head,.002]],{width:.019,depth:.019})
    }
    for(const y of [.36,.69])ironBar(g,[[-r,sill+y*h,.002],[r,sill+y*h,.002]])
  }
}

// Five planes between the two beds. Only the centre is a sliding
// sash. The slips of glass in the splays follow the canted plan.
function oriel(f){
  const plan=[[-1.08,0],[-.998,.392],[-.643,.768],[.643,.768],[.998,.392],[1.08,0]]
  const ring=(y,k)=>plan.map(([x,z])=>[x*k,y,z*k])
  const band=profiledSupport(f,ring,780)
  f.part('oriel',{kind:'bay',x:0,y:7.025,width:2.16,height:4.15,projection:.768})
  cap(mouldings(f,750),stone,ring(4.94,.302))
  band(stone,quarterRoll([4.94,.302],[5.261,.939],9))
  band(edge,[[5.261,.939],[5.282,1.034],[5.372,1.034],[5.426,1]])
  band(stone,[[5.426,1],[5.789,1]])
  band(edge,[[5.789,1],[5.821,1.057],[5.914,1.057],[5.96,1]])
  band(stone,[[8.564,1],[8.785,1]])
  band(edge,[[8.785,1],[8.846,1.079],[8.893,1.079],[8.938,1.16],[9.055,1.16],[9.117,1]])
  cap(mouldings(f,780),new Color('#646367'),ring(9.117,1))
  for(let i=0;i<5;i++){
    const [a,b]=plan[i],[u,v]=plan[i+1],w=Math.hypot(u-a,v-b)
    const g=f.elevation('bay-'+i,face(f,(a+u)/2,(b+v)/2,Math.atan2(b-v,u-a)),{
      base:5.96,top:8.564,width:w,skin:true})
    if(i===2)windowAt(g,'sash',0,6.115,.942,2.286,{hood:false})
    else if(i===1||i===3)g.opening({id:'side',x:0,y:7.258,width:w-.204,height:2.286,kind:'fixed',lights:1,rows:6})
  }
}

// The three canopies over the street door still have their separate
// brackets. Only Bernard above is occupied in 1898. The 1936 figure in
// the court and both 1961 flanking figures postdate the college view.
function tabernacle(f,x,y,w,h,occupied=false){
  const g=placed(f,x,0,0,y)
  blindPanel(g,{width:w,height:h,depth:.135,rise:w*.61,stone:dress,recess:'#947f66'})
  const ring=(v,s)=>[[-.5,0],[-.46,.34],[-.27,.55],[.27,.55],[.46,.34],[.5,0]]
    .map(([a,b])=>[a*w*s,v,b*w*s])
  const band=profiledSupport(g,ring,720)
  for(const k of D){
    g.cyl(k*w*.437,h*.48,.169,.047,.049,h*.96,edge,10)
    for(const v of [.21,h-.21])g.cyl(k*w*.437,v,.169,.078,.075,.112,stone,10)
  }
  band(edge,[[-.084,.62],[.058,1.042],[.119,1.042],[.18,.786],[.294,.786],[.356,1.082],[.452,1.082]])
  cap(mouldings(g,670),stone,ring(.452,1.082))
  band(edge,[[h-.301,.702],[h-.19,1.13],[h-.083,1.13],[h-.043,1.29],[h+.064,1.29],[h+.186,.783]])
  cap(mouldings(g,700),stone,ring(h+.186,.783))
  // Pendant cusps turn with the polygon of the canopy above the niche.
  const cornice=ring(h,1.129)
  for(let i=1;i<4;i++){
    const [a,,b]=cornice[i],[u,,v]=cornice[i+1]
    const span=Math.hypot(u-a,v-b)
    const panel=placed(g,(a+u)/2,(b+v)/2,Math.atan2(b-v,u-a),h-.256)
    blindPanel(panel,{width:span,height:.231,depth:.044,margin:.024,rise:.117,recess:warm,stone:dress})
    panel.cyl(-span/2,-.004,0,.047,.018,.174,dress,8)
  }
  if(occupied){
    g.box(0,.667,.189,.592,.448,.587,wall)
    g.box(0,.929,.218,.686,.076,.691,dress)
    drapedStatue(g,{x:0,y:.967,z:.261,height:h-1.486,colour:dress,bow:.104})
  }
}

function lantern(f){
  const g=face(f,0,.807),black=new Color('#333433')
  ironBar(f,[[0,4.61,.029],[0,4.67,.807],[0,4.39,.807]],{up:[1,0,0]})
  scroll(face(f,0,.419,R),{x:0,y:4.526,radius:.131})
  const ring=(y,r)=>D.flatMap(k=>[[k*r,y,k*r],[k*r,y,-k*r]])
  const low=ring(3.698,.148),high=ring(4.193,.235)
  g.cyl(0,3.946,0,.332,.209,.495,{gas:'#f4d38e'},4,0,0,pi/4)
  for(let i=0;i<4;i++)ironBar(g,[low[i],high[i]],{up:[1,0,0]})
  loft(g,black,[ring(3.625,.088),ring(3.68,.17),ring(3.716,.17)],{smooth:false,caps:true})
  loft(g,black,[ring(4.188,.271),ring(4.235,.271),ring(4.396,.057)],{smooth:false,caps:true})
}

export function johnsFront(p){
  const order=gothicOrder(p,{stone:ash,trim:dress,edge:dress})
  const portal=portals({stone:ash,trim:dress})
  const eaves=7.29,roof=11.23,half=2.56,depth=8.09
  const f=face(p,-4.38,4,-R),tower=measured(f,'gate',half*2,depth,15.89,[0,4.36,9.46])
  const arch={id:'passage',width:3.36,height:4.32,spring:3.05,depth,gates:true}
  for(const k of D){
    const x=k*(half+1.68)/2
    f.box(x,1.59,-depth/2,half-1.68,5.46,depth,wall)
    f.block(x,-depth/2,half-1.68,depth)
  }
  f.box(0,9.305,-depth/2,2*half,9.97,depth-2*facingDepth,wall)
  f.box(0,14.307,-depth/2,2*half,.034,depth,material('lead','#686660'))
  for(const k of D){
    const street=k===1
    const b=tower.elevation(street?'front':'quad',face(f,0,street?0:-depth,street?0:pi),{base:4.32,top:14.29,skin:true})
    if(street)portal(b,arch)
    else b.part('passage',{kind:'passage',x:0,y:2.16,...arch})
    trim(b,[[-2.181,2.96],[-2.181,4.813],[2.181,4.813],[2.181,2.96]],label)
    for(const j of D){
      shield(b,{x:j*1.778,y:4.431,z:.067,size:.418,colour:dress})
      if(street)tabernacle(b,j*1.604,4.989,.677,3.914)
      if(street||j<0)order.window(b,{id:'muniment-'+j,x:j*.996,sill:9.781,width:.735,
        height:1.699,rise:.17,design:{rise:.253,cusps:3}})
      if(street||j<0)order.label(b,{x:j*.996,spring:11.582,width:.909,drop:.35,profile:label})
    }
    if(street)oriel(b)
    else{
      windowAt(b,'chamber',0,5.625,1.138,2.375)
      lantern(b)
    }
    tabernacle(b,0,9.586,.779,3.887,street)
    const side=tower.elevation(street?'south':'north',face(f,k*half,-depth/2,k*R),{width:depth,base:9.46,top:14.29})
    for(const g of [b,side]){
      for(const y of [9.46,14.28])g.moulding({y,profile:y>14?string:belt,mitres:[1,1],colour:dress,range:960})
      const n=g===b?5:7
      order.battlement(g,{from:[-g.w/2,14.29],to:[g.w/2,14.29],count:n,low:.91,high:1.6,fraction:.647})
      for(let i=0;i<n;i++){
        const x=g.w*((i+.5)/n-.5)
        order.repeat(g,x,14.208,.092,'tower-spout',h=>gargoyle(h,{size:.428,length:.784,colour:ash,range:720}))
      }
    }
  }
  // The turret in POX0065019 has a shallow closed cap.
  const stair=face(f,-2.25,-7.836)
  stair.cyl(0,12.541,0,.579,.579,7.139,wall,8)
  stair.cyl(0,16.08,0,.711,.579,.247,dress,8)
  stair.cyl(0,16.415,0,.502,.703,.429,slate,8)
  portal(face(f,1.68,-4.31,-R),{height:2.618,width:1.098,spring:2.156})

  const wings=[],openings=[]
  function range(g,id,width,depth,streetPlan,courtPlan,attics,ends,offset=0){
    const b=measured(g,id,width,depth,roof,[0,3.98,7.29])
    const street=b.elevation('front',g,{skin:true,base:-1.12,top:eaves})
    const quad=b.elevation('quad',face(g,-offset/2,-depth,pi),{width:width-offset,skin:true,base:-1.12,top:eaves})
    const inset=ends?facingDepth:0
    g.box(-inset/2,(eaves-1.12)/2,-depth/2,width-inset,eaves+1.12,depth-2*facingDepth,wall)
    if(offset)g.box((width-offset)/2,eaves/2-1,facingDepth/2-depth,offset,eaves+2,facingDepth,wall)
    g.block(0,-depth/2,width,depth)
    const southern=id==='south'
    function rooms(h,axes){
      const stopAt=[]
      for(const [i,s] of axes.entries()){
        const [x,kind]=typeof s==='number'?[s]:s
        const small=kind==='narrow',door=kind==='stair'
        if(door){
          portal(h,{id:'stair-'+i,x,width:1.074,height:2.507,spring:1.926})
          stopAt.push({x,width:1.68,y:1.38,height:2.76})
        }else windowAt(h,'lower-'+i,x,small?1.173:1.028,small?.488:1.037,small?1.334:1.944,
          {bars:h===street&&!southern,rows:small?4:6})
        if(door){
          for(const k of D)windowAt(h,'landing-'+i+'-'+k,x+k*.563,4.422,.442,1.356,{rows:4})
        }else windowAt(h,'upper-'+i,x,4.422,small?.481:1.019,small?1.377:1.965,{rows:small?4:6})
      }
      for(const y of [.53,3.98,eaves]){
        const mitres=h===quad?[ends?-1:0,southern?-1:0]:[0,ends?1:0]
        h.moulding({y,profile:y===3.98?belt:string,stopAt,mitres,colour:dress,range:910})
      }
      const pipes=axes.slice(1).map((s,i)=>((s[0]??s)+(axes[i][0]??axes[i]))/2).filter((_,i)=>i%3===0)
      for(const x of pipes)downpipe(h,{path:[[x,7.624,.219],[x,7.093,.219],[x,6.94,.128],[x,4.25,.128],
        [x,4.135,.215],[x,3.785,.215],[x,3.631,.128],[x,.815,.128],[x,.614,.277],[x,.056,.277]]})
    }
    rooms(street,streetPlan)
    rooms(quad,courtPlan)
    function crenels(h,a,b){
      if(b-a>.31)order.battlement(h,{from:[a,eaves],to:[b,eaves],count:Math.max(1,Math.round((b-a)/1.092)),
        low:.96,high:1.67,fraction:.639})
    }
    crenels(quad,-quad.w/2,quad.w/2)
    // Wall dormers cut right down through the battlements. Both
    // slates die on the parent slope, with a pronounced stone verge.
    function dormers(host,frame,bays,w,runDepth,right){
      let from=-w/2
      for(const [i,x] of bays.entries()){
        const a=1.262,head=9.223,h=1.408,base=7.29
        crenels(host,from,x-a)
        from=x+a
        const d=host.elevation('gable-'+i,face(frame,x,.019),{width:2*a,base,top:head+h})
        gableFace(d,{width:2*a,base,eaves:head,rise:h,wall})
        d.opening({id:'three-light',x:0,y:8.407,width:1.828,height:1.286,kind:'square',lights:3,bars:0,rows:4})
        trim(d,[[-a-.093,head],[0,head+h+.09],[a+.093,head]],label)
        d.moulding({y:head-.078,profile:string,colour:dress})
        const draw=mouldings(d,980),run=(head-eaves)/(roof-eaves)*runDepth/2+.019
        for(const k of D)draw(stone,[k*a,base,0],[k*a,head,0],[k*a,head,-run],[k*a,base,-.019])
        const [u,v]=frame===g?g.point(x,-runDepth/4):g.point(...frame.point(x,-runDepth/4))
        wings.push({x:u,z:v,y:head,width:runDepth/2+.038,depth:2*a,rise:h,yaw:frame.yaw-p.yaw+R})
      }
      crenels(host,from,right)
    }
    const corner=width/2-(last-20.8)
    dormers(street,g,attics,width,depth,ends?corner:width/2)
    if(ends){
      const end=b.elevation('end',face(g,width/2,-depth/2,R),{width:depth,base:-1.12,top:eaves,skin:true})
      // POX0064460 gives the tall southern gable on St Giles.
      // In POX0119039 the little three-light gables turn the corner.
      const gw=last-20.8
      const cross=b.elevation('south-gable',face(g,corner+gw/2,0),{width:gw,base:eaves,top:roof})
      gableFace(cross,{width:gw,base:eaves,eaves,wall,rise:roof-eaves})
      cross.opening({id:'attic',x:0,y:8.401,width:1.904,height:1.278,kind:'square',lights:3,bars:0,rows:4})
      trim(cross,[[-gw/2,eaves],[0,roof],[gw/2,eaves]],label)
      for(const k of D){
        windowAt(end,'ground-'+k,1.42*k,1.218,k<0?.517:1.036,1.706)
        windowAt(end,'upper-'+k,1.42*k,4.421,k<0?.517:1.036,1.923)
      }
      for(const y of [.53,3.98,eaves])end.moulding({y,profile:y===3.98?belt:string,mitres:[1,0],colour:dress})
      dormers(end,face(g,width/2,-depth/2,R),[-.701],depth,gw,depth/2)
    }
  }

  // Axes run north to south on the street and in reverse inside.
  // The southwest corner turns into the long range behind the wall.
  const north=4-half,south=4+half,last=28.48
  range(face(p,-4,(-15+north)/2,-R),'north-west',north+15,7,
    [-6.346,-3.134,-1.734,[2.751,'narrow'],[6.417,'narrow']],
    [[-6.937,'narrow'],-4.739,[-1.314,'stair'],2.07,5.813],[-5.943,-.474,5.506],false)
  range(face(p,-4,(last+south)/2,-R),'south-west',last-south,7,
    [[-9.294,'narrow'],-6.226,[-3.321,'narrow'],[-1.915,'narrow'],1.809,7.12],
    [-5.702,[-1.052,'stair'],3.505,[5.889,'narrow']],[-8.681,-3.43,1.869],true,last-20.8)
  range(face(p,21,last),'south',36,last-20.8,
    [-16.15,-12.967,-9.122,[-5.313,'narrow'],-1.562,2.36,5.741,9.117,12.904,16.043],
    [[-16.633,'stair'],-13.104,-9.376,-5.387,[-1.52,'stair'],2.11,6.019,9.757,[13.068,'stair'],16.418],
    [-15.681,-10.27,-5.21,.101,5.293,10.449,15.667],false)
  wings.push({x:-.5,z:(north-15)/2,y:eaves,width:north+15,depth:7,rise:roof-eaves,yaw:-R},
    {x:-.5,z:(24.64+south)/2,y:eaves,width:24.64-south,depth:7,rise:roof-eaves,yaw:-R},
    {x:17.5,z:(20.8+last)/2,y:eaves,width:43,depth:last-20.8,rise:roof-eaves})
  for(const [x,z,top,n] of [[-.5,-10.14,13.12,2],[-.5,.42,12.861,1],[-.5,11.683,13.418,2],[-.5,22.254,13.043,2],
    [8,24.64,13.1,2],[19,24.64,12.94,1],[31.511,24.64,13.101,2]]){
    const cut=roofStack(p,{x,z,base:8.39,shoulder:10.141,sill:top-.76,top,width:n*.573,
      yaw:x<0?0:R,flues:n,pots:false,depth:.644,colour:stone})
    openings.push({...cut,upstand:.134})
  }
  roofPlanes(p,{wings,openings,thickness:.083,colour:slate})
  order.finish()
}
