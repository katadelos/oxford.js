import {Color} from 'three'
import {placed,retain} from '../core/placement.js'
import {facingDepth as skin} from '../core/facade.js'
import {building} from '../architecture/building.js'
import {material} from '../architecture/materials.js'
import {sides,pi,gradedSill,groundLevel} from '../architecture/range.js'
import {stockSection} from '../architecture/geometry/stock.js'
import {pavedApron} from '../survey/pavedApron.js'
import {mouldings} from '../architecture/nearby.js'
import {archPath,section} from '../architecture/profiles.js'
import {roofWing,roofPlanes,roofFootprint} from '../architecture/roofs/roofPlanes.js'
import {roofLight} from '../architecture/roofs/leadwork.js'

// North looking south. Worlledge, Pusey Lane (2022), pp.11–13. Match
// the stepped 1898 outline to the gables in EPW022533 (1928). Three
// groups of three tall lights, with an isolated high light to their
// right. Check the pairs of skylights against EAW003128 and POX 450677.
// The 1931 Summary Guide, p.14, places three upper galleries above
// the library, archaeology collections and lecture room. These are roof
// divisions, not five identical rooms. The eastern return is conjectural.
const brick=material('brick','#a96e53'),red=material('brick','#8c513c')
const trim=material('ashlar','#d6bd96'),sill=material('ashlar','#c0a587')
const slate='#57585b',lead='#707073',iron=material('iron','#3d3e38')
const glass=material('glass','#445356'),paint=material('paint','#a9a18b')
const nose=stockSection('museum-sill',[
  [-.5,-.5],[.303,-.5],[.331,-.39],[.359,-.36],[.394,-.39],[.419,-.5],
  [.482,-.5],[.5,-.453],[.5,.238],[.481,.303],[-.047,.5],[-.5,.5]
])(trim)
const source='OS 1898, Worlledge, Pusey Lane, pp.11–13. EPW022533, EAW003128, POX 450677. Summary Guide (1931), p.14.'
const inferred='Colour, fenestration outside north view, exact heights, roof glazing, stack and loading door positions.'

function shell(f,id,x0,x1,north,south,eaves,rise){
  const width=x1-x0,depth=south-north,x=(x0+x1)/2,z=(south+north)/2
  const b=placed(f,x,z,0,0),base=-3.16
  const model=building(placed(b,0,-depth/2,pi,0),{id:'ashmolean/'+id,width,depth,base,eaves,wall:brick,
    period:1898,source,inferred,roof:{kind:'pitched',rise}})
  b.box(0,(base+eaves)/2,0,width-2*skin,eaves-base,depth-2*skin,brick)
  b.block(0,0,width,depth)
  const face=(id,u,v,a,w)=>model.elevation(id,placed(b,u,v,a,0),{width:w,skin:true})
  return {b,width,depth,eaves,rise,
    front:face('front',0,-depth/2,pi,width),back:face('south',0,depth/2,0,width),
    west:face('west',-width/2,0,-pi/2,depth-2*skin),east:face('east',width/2,0,pi/2,depth-2*skin)}
}

function light(f,x,id,lo,top,w,rise=0){
  const h=top-lo,head=top-rise,r=w/2
  f.opening({id,x,y:lo+h/2,width:w,height:h,kind:rise?'fan':'sash',
    glass,trim:paint,sill:false,lights:3,rows:h>2.8?5:3,rise})
  f.box(x,lo-.085,.075,w+.382,.17,.356,nose)
  const g=retain(f,'gallery-light')
  for(const k of sides){
    g.box(x+k*(r+.045),lo+.077,.018,.102,.145,.092,red)
    g.box(x+k*(r-.031),(head+lo)/2,-.011,.038,head-lo,.051,paint)
  }
  g.box(x,lo+.027,-.012,w,.048,.079,paint)
  g.box(x,lo+.012,.029,w-.012,.011,.013,'#d9cbac')
  if(!rise){
    const n=Math.ceil((r+.113)/.097),len=r+.095
    f.box(x,top+.131,.019,w+.404,.262,.091,red)
    for(const k of sides)for(let i=0;i<n;i++){
      g.box(x+k*(.107+len*(i+.5)/n),top+.13,.084,len/n-.006,.246,.056,red)
    }
    g.box(x,top+.094,.119,.21,.26,.094,trim)
    g.box(x,top+.232,.114,.24,.043,.135,sill)
    return
  }
  const path=archPath(x,head,r,rise,false,12),q=mouldings(f,380)
  const c=new Color(red.tint),stone=new Color(trim.tint)
  section(path,[[0,-.084],[0,.052],[.185,.052],[.195,.083],[.24,.083],[.24,-.013]],
    (...p)=>q(c,...p))
  for(const k of sides)f.box(x+k*r,head,.057,.42,.153,.217,trim)
  const block=[[x-.102,top-.022],[x-.163,top+.264],[x+.163,top+.264],[x+.102,top-.022]]
  q(stone,...block.map(p=>[...p,.117]))
  section(block,[[0,.117],[0,.029]],(...p)=>q(stone,...p))
}

// Cast-iron sockets and collars at the ends of the valley drains.
// Keep the gallery wall visibly behind the pipe, round the projecting
// sill course with the shoe and cut the grate flush with the paving.
function rainwater(f,x,top){
  const g=retain(f,'rain-head'),lo=groundLevel(g,x,.31)
  const high=top-.303,mid=(high+lo)/2,z=.314
  g.cyl(x,mid+.124,z,.063,.063,high-lo-.248,iron,12)
  g.cyl(x,high+.12,z,.162,.082,.26,iron,6)
  for(const [dy,d,t] of [[.027,.203,.046],[.223,.32,.073],[.274,.352,.034]])
    g.box(x,high+dy,z,d,t,d*.92,iron)
  const n=Math.ceil((high-lo)/2.164)
  for(let j=0;j<n;j++){
    const y=lo+.606+(high-lo-.876)*j/n
    g.cyl(x,y,z,.079,.076,.154,iron,14)
    for(const v of [-.067,.074])g.cyl(x,y+v,z,.086,.086,.021,iron,14)
    g.box(x,y,.119,.043,.069,.273,iron)
    g.box(x,y,.184,.273,.064,.049,iron)
    for(const k of sides)g.ball(x+k*.109,y,.214,.011,.011,.011,'#6b6658')
  }
  g.beam(x,lo+.266,z,x,lo+.116,.461,.121,iron)
  g.box(x,lo+.116,.481,.132,.122,.113,iron)
  g.box(x,lo+.017,.648,.355,.037,.39,'#292a28')
  for(let j=-3;j<=3;j++)g.box(x+.048*j,lo+.037,.648,.021,.024,.375,iron)
  for(const k of sides)g.box(x,lo+.04,.648+k*.18,.373,.029,.033,iron)
}

function row(f,n,{door=-1,low=false,span=f.w,at=0}={}){
  const spacing=span/n,w=Math.min(1.83,spacing*.615)
  for(let i=0;i<n;i++){
    const x=at+(i-(n-1)/2)*spacing
    if(i===door){
      const y=gradedSill(f,x,1.87,.092)
      f.door({id:'yard-door',x,sill:y,height:3.29-y,width:1.87,paint:'#3d493f',kind:'boarded',paired:true})
      f.box(x,y-.173,.116,2.042,.346,.396,sill)
      f.box(x,3.422,.053,2.293,.264,.321,trim)
      f.box(x,3.584,.076,2.401,.073,.368,nose)
      for(const k of sides){
        const u=x+k*.992
        f.box(u,(3.29+y)/2,.051,.116,3.29-y,.132,red)
        f.box(u,y+.148,.084,.17,.311,.185,sill)
        for(const v of [y+.494,2.779]){
          f.box(u,v,.131,.098,.213,.04,iron)
          f.cyl(u-.053*k,v,.147,.021,.021,.172,iron,9)
          for(const j of sides)f.ball(u,v+j*.072,.155,.011,.011,.007,iron)
        }
      }
      pavedApron(f,x-1.04,.299,2.08,1.155,3,2,.071,.022)
    }else light(f,x,'lower-'+i,low?.77:1.11,low?3.04:4.55,w)
    if(low)light(f,x,'upper-'+i,4.87,7.15,w)
    else light(f,x,'upper-'+i,6.84,10.71,w,.485)
  }
  for(const [v,h,d,c] of [[low?3.99:5.79,.197,.18,trim],[low?3.82:5.62,.143,.138,red],
    [low?7.92:11.89,.248,.251,red],[low?8.073:12.054,.108,.301,trim]]){
    f.box(at,v,d/2,span,h,d,c)
  }
}

function gable(f,w,y,rise,vent){
  f.gable(0,y,-.11,.22,rise,w,brick,pi/2)
  const g=retain(f,'gallery-coping',380)
  for(const k of sides){
    g.beam(k*(w/2+.03),y,.028,0,y+rise,.028,.217,trim)
    g.beam(k*(w/2-.23),y,.006,0,y+rise-.173,.006,.13,red)
  }
  if(!vent)return
  const a=y+rise*.318
  f.cyl(0,a,.013,.451,.451,.098,trim,24,0,pi/2)
  f.cyl(0,a,.079,.339,.339,.062,'#373636',24,0,pi/2)
  for(let i=-2;i<=2;i++)g.box(0,a+i*.113,.125,2*Math.sqrt(.105-(i*.113)**2),.048,.067,iron,0,0,.28)
}

// Each pair is set into the actual slopes, leaving slate between the
// ends of consecutive glazing frames. The lead valleys belong to the
// shared roof, including the unequal spans over the north break.
function northRoof(room,lights,stack){
  const {b,width,depth,eaves:y,rise}=room
  const openings=[],wing=roofWing({width:depth,depth:width,y,rise,yaw:pi/2})
  for(const k of sides){
    const g=retain(b,'museum-eaves',380)
    g.box(k*(width/2-.063),y+.054,0,.167,.152,depth,lead)
    for(const [z,d] of lights){
      const plan=roofFootprint({x:k*width*.23,z,width:width*.25,depth:d})
      plan.push(plan.shift())
      openings.push(roofLight(b,{plan,bearing:wing[k>0?1:0],bars:Math.ceil(d/.795),glass:'#748b91'}))
    }
  }
  if(stack){
    const x=width/2-.94,z=depth/2-1.08,top=15.82
    openings.push({plan:roofFootprint({x,z,width:1.048,depth:.728})})
    b.box(x,(top+y)/2,z,1.048,top-y,.728,brick)
    for(const v of [top-.321,top-.077])b.box(x,v,z,1.24,.148,.92,red)
    for(const k of sides){
      b.cyl(x+k*.247,top+.402,z,.155,.204,.812,'#985a43',10)
      b.cyl(x+k*.247,top+.791,z,.188,.188,.115,'#824a3a',10)
    }
  }
  roofPlanes(b,{faces:wing,openings,colour:slate,thickness:.11})
}

function gallery(f,id,x0,x1,n,s,rise,count,stack=false){
  const room=shell(f,id,x0,x1,n,s,12.14,rise)
  const {front,back,width,eaves,depth}=room
  if(count===1){
    for(const [i,x] of [-1.81,0,1.81].entries())light(front,x,'lower-'+i,1.11,3.95,1.12)
    light(front,0,'stair',6.92,10.26,2.14,.84)
    front.box(0,5.79,.095,width,.197,.19,trim)
  }else row(front,count)
  for(const k of sides){
    const g=retain(front,'gutter')
    g.box(k*(width/2-.202),5.98,.047,.361,12.02,.157,red)
    if(k>0)rainwater(front,width/2-.194,eaves)
  }
  gable(front,width,eaves,rise,true)
  gable(back,width,eaves,rise,false)
  const lights=[],run=depth-3.2,panes=depth>26?3:2
  for(let i=0;i<panes;i++)lights.push([run*((i+.5)/panes-.5),run/panes-.86])
  northRoof(room,lights,stack)
  return room
}

// The low transverse roof links the Drawing School and the north ranges.
// Leave both yards open. No Egyptian gallery south of the studio.
function link(f,id,a,b,south,door){
  const {b:g,width,depth,eaves:y,rise,west}=shell(f,id,a,b,-19.21,south,8.14,1.51)
  if(door){
    row(west,2,{door:1,low:true})
    rainwater(west,-depth/2+.319,y)
    gable(west,depth,y,rise,false)
  }
  const wing=roofWing({width,depth,y,rise}),openings=[]
  for(const k of sides){
    const plan=roofFootprint({z:k*depth*.259,width:width*.66,depth:depth*.192})
    openings.push(roofLight(g,{bearing:wing[k>0?1:0],plan,bars:12}))
  }
  roofPlanes(g,{faces:wing,openings,colour:slate,thickness:.11})
}

function studio(f){
  // Earlier (1886) Slade studio. The 1898 map shows a short return and
  // an enclosed yard. The glazing and pitches are conjectural, distinct
  // from the pale flat-roofed addition marked in the 1946 aerial.
  const r=shell(f,'slade',-52.27,-39.21,-39.79,-27.18,8.14,2.63)
  const {front,west,back,width,depth,eaves:y,rise,b}=r
  row(back,4,{low:true})
  for(const k of sides)rainwater(back,k*(width/2-.371),y)
  row(west,3,{low:true,door:1})
  row(front,4,{low:true})
  gable(west,depth,y,rise,false)
  const slopes=roofWing({width,depth,y,rise}),openings=[]
  for(const x of [-3.24,3.24]){
    openings.push(roofLight(b,{plan:roofFootprint({x,z:-3.07,width:5.38,depth:3.914}),
      bearing:slopes[0],bars:7}))
  }
  roofPlanes(b,{faces:slopes,openings,colour:slate,thickness:.123})
  // Return along the lane to the brick boundary behind Beaumont. Alfred
  // owns the cross wall from (115.64,-53.88) to (121.41,-56.04).
  const dx=.683,dz=18.48,length=Math.hypot(dx,dz)
  const wall=placed(f,-52.105,-27.18,Math.atan2(dx,dz),0)
  wall.box(0,-.591,length/2,.33,4.842,length,brick)
  wall.box(0,1.885,length/2,.427,.128,length,trim)
  wall.block(0,length/2,.33,length,false)
  for(let i=0;i<=4;i++){
    const z=.335+(length-.67)*i/4
    wall.box(0,-.478,z,.526,4.82,.498,red)
    wall.box(0,1.986,z,.584,.12,.556,trim)
  }
}

export function northGalleries(f){
  const west=gallery(f,'west-store',-39.21,-33.11,-39.79,-19.21,1.95,1,true)
  gallery(f,'north-west',-33.11,-25.49,-40.94,-19.21,2.36,3)
  gallery(f,'north-middle',-25.49,-16.58,-42.59,-19.21,2.64,3)
  gallery(f,'antiquities',-16.58,-7.39,-42.59,-19.21,2.66,3,true)
  // Recover the narrow way between the store off Alfred Lane and the
  // east gallery. Keep the store corner and the long garden wall fixed.
  const east=gallery(f,'north-east',-7.39,6.46,-42.59,-12,3.18,4)
  row(east.east,8,{door:2})
  for(const k of sides)rainwater(east.east,k*(east.depth/2-.511),east.eaves)
  row(west.west,2,{at:6.305,span:7.65})
  link(f,'lecture-room',-39.21,-23.93,-12.3,true)
  link(f,'library',-23.93,-7.39,-12,false)
  studio(f)
}
