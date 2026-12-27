import {Color} from 'three'
import {retain} from '../core/placement.js'
import {carving} from '../architecture/ornament/relief.js'
import {face,pi,sides} from '../architecture/range.js'
import {masonry} from '../architecture/materials.js'
import {roofPlanes} from '../architecture/roofs/roofPlanes.js'
import {honey,ash,pale,oak,dark,lead,shade} from './schoolsFabric.js'
import {light,arcade,head,string,order,through,limestone,panel,foil} from './divinityStone.js'
import {portal,emblem} from './divinityPorch.js'

const right=pi/2,bands=[1.52,4.95,8.37,11.83,15.42]

// The lead return and gutter rest inside the parapet. The long reading
// room ends against the two transverse roofs (Potter, fig. 4). Clark
// 1906 pp 67–68 describes the copper towards Schools Quadrangle.
export function roof(f,w,d,y,rise,copper=false){
  const l=w/2-.25,r=d/2-.34
  const a=[-l,y+rise,0],b=[l,y+rise,0],paint=copper?'#758c80':lead
  roofPlanes(f,{faces:sides.map(k=>[a,b,[l,y,k*r],[-l,y,k*r]]),
    thickness:.119,colour:paint,flashing:copper?'#8f9e8c':'#79726b'})
  for(const k of sides){
    f.gable(k*(l+.023),y,0,.191,rise,2*r,ash)
    f.box(0,y-.054,k*(r+.065),w,.122,.49,paint)
  }
  const n=Math.round(2*l/.766)
  for(let i=1;i<n;i++){
    const x=l*(2*i/n-1)
    for(const k of sides)f.beam(x,y+.012,k*r,x,y+rise+.012,0,.031,copper?'#83998a':'#6b6961')
  }
}

function wall(f,l,r,b,t,d,ground=false){
  masonry(f,(l+r)/2,(b+t)/2,-d/2,r-l,t-b,d,ash,0,'ashlar')
  if(ground)f.block((l+r)/2,-d/2,r-l,d)
}

// The panelling on the stairs and the east wall was set out in one
// run. The sill breaks through the upper band and leaves the feet of
// the sunk panels below it. See Clark, pl IV and pp 16–18.
function front(f){
  const end=10.325
  for(const k of sides){
    for(let i=0;i<4;i++){
      const l=[1.513,1.369,3.371,3.371][i]
      const y=bands[i]
      arcade(f,k*(end+l)/2,y+.053,0,end-l,bands[i+1]-y-.111,i<2?23:18)
    }
    for(const [i,y] of bands.entries()){
      const l=[1.479,1.676,0,3.359,0][i]
      string(f,k<0?-end:l,k<0?-l:end,y)
    }
    f.box(k*5.921,.337,.115,8.806,1.013,.257,ash)
    string(f,k<0?-end:1.506,k<0?-1.506:end,.77,.123)
    const pipe=k*4.154
    f.cyl(pipe,7.522,.26,.061,.061,15.24,'#504b44',8)
    f.cyl(pipe,15.031,.247,.211,.089,.342,lead,6)
    for(let j=0;j<6;j++)f.box(pipe,1.922+j*2.51,.197,.176,.137,.273,lead)
  }
  for(let j=-8;j<=8;j++)f.box(j*.39,8.563,.019,.045,.314,.081,honey)
  arcade(f,0,14.063,0,6.7,1.291,17,true)
  for(let i=-8;i<=8;i++){
    const x=i*.392
    const t=Math.min(1,Math.abs(x)/3.17)
    const y=12.15+2.66*Math.sqrt(1-t*t)*(1-.24*t)+.181
    if(y<15.03)f.box(x,(15.03+y)/2,.019,.045,15.03-y,.081,honey)
  }
}

// RCHME ground and first-floor plans. Stair wells belong to the Schools
// corner towers, door surrounds and both upper passage linings to Humfrey.
export function artsEnd(s,facade){
  const east=face(s,1.51,0,right),back=face(s,-5.04,0,right)
  for(const k of sides){
    wall(east,k<0?-13.35:1.11,k<0?-1.11:13.35,-.99,7.66,1.14,true)
    for(const [l,r,y] of [[3.17,10.58,7.66],[10.58,12.15,10.85],[12.15,13.35,7.66]])
      wall(east,k<0?-r:l,k<0?-l:r,y,15.42,1.14)
    wall(back,k<0?-13.35:2.57,k<0?-2.57:13.35,7.66,15.42,1.06)
  }
  for(const [l,r] of [[-13.35,-1.11],[1.11,9.64],[11.72,13.35]])wall(back,l,r,-.99,7.66,1.06,true)
  portal(east,'court')
  portal(back,'school')
  portal(face(back,10.68,0),'yard')
  front(east)
  light(east,{w:6.34,sill:8.79,top:14.81,n:7,d:1.14,ceiling:15.42,rise:2.66})
  roof(face(s,-2.295,0,right),28.1,7.61,15.42,1.61,true)
  facade(1.51,0,right).parapet(-10.325,10.325,[-8.268,-2.756,2.756,8.268],16.04)

  const west=face(s,-6.1,0,-right)
  for(const k of sides){
    const end=face(s,-2.295,k*14.05,k>0?0:pi)
    const centre=k*9.76
    // The heads survive on small corbels after the panel shafts were cut
    // away. Stop clear of the blocked school arch and the NW fanlight.
    for(const y of bands.slice(1)){
      string(west,centre-4.289,centre+4.289,y)
      arcade(west,centre,y-.55,0,8.43,.49,20,true)
      if(y===4.95||y===11.83)continue
      string(end,-3.805,3.805,y)
      arcade(end,0,y-.556,0,7.53,.491,18,true)
    }
    if(k===1)string(west,5.47,14.05,1.52)
    else{
      string(west,-14.05,-12.13,1.52)
      string(west,-9.23,-5.47,1.52)
    }
    for(const j of sides){
      wall(end,j<0?-3.805:2.1,j<0?-2.1:3.805,-.99,7.66,.7,true)
      wall(end,j<0?-3.805:2.08,j<0?-2.08:3.805,7.66,15.42,.7)
      const u=j*3.437
      for(const y of [4.95,11.83]){
        string(end,u-.368,u+.368,y)
        arcade(end,u,y-.501,0,.722,.451,2,true)
      }
    }
    light(end,{w:4.20,base:-.99,sill:1.22,top:6.86,n:4,d:.7,ceiling:7.66,rise:1.83,open:k===1})
    end.block(0,-.35,4.2,.7)
    light(end,{w:4.16,sill:8.87,top:14.21,n:4,d:.7,ceiling:15.42,rise:1.56,bar:11.33,glass:k<0?'artsNorth':null})
    facade(-2.295,k*14.05,k>0?0:pi).parapet(-3.805,3.805,[-3.45,3.45],16.04)
    facade(-6.1,centre,-right).parapet(-4.29,4.29,[],16.04)
  }
}

// The Chancellor's Court door, not an opening to the reading room.
// RCHME Oxford, pp 1–10. Rusticated jambs, console key and curved
// pediment. The defaced detail of the shield is treated in low relief.
function courtDoor(f){
  f=retain(f,'chancellors-court')
  const r=.952,y=2.39
  f.box(0,1.222,-.23,r*2,2.46,.148,dark)
  through(f,head(r,y,r,0),7.66,.78)
  const tympanum=[...head(r,y,r,0),[r,y-.01],[-r,y-.01]]
  panel(f,tympanum,[],-.16,.121,new Color(oak))
  for(const k of sides){
    f.box(k*.476,1.177,-.144,.925,2.422,.128,oak)
    for(const h of [.57,1.719]){
      f.box(k*.476,h,-.081,.764,.912,.103,dark)
      f.box(k*.476,h,-.036,.652,.813,.061,oak)
    }
    // Heads on the upper panels, their wing feathers worked in the oak.
    const g=carving(f,{x:k*.476,y:1.742,z:-.019,colour:'#73482e',range:26})
    g.oval(0,0,.059,.091,.113,.058,8)
    g.oval(0,-.013,.114,.018,.036,.018,6)
    for(const j of sides){
      g.tint(dark).oval(j*.039,.022,.113,.021,.009,.014,5)
      for(let i=0;i<3;i++){
        g.oval(j*(.094-.031*i),.032+i*.036,.065,.041,.037,.048,6)
        const u=.263-.027*i,v=.112-.084*i
        g.slab([[j*.047,-.043-i*.023],[j*u,v],[j*(u-.037),v-.077],[j*.087,-.119-i*.019]],0,.063,.012)
      }
    }
    for(let j=0;j<7;j++)f.box(k*1.113,.153+j*.347,.084,.325,.32,.313,honey)
    f.box(k*1.491,1.932,.12,.294,3.33,.462,ash)
    for(const h of [.242,.437,3.286,3.466])f.box(k*1.491,h,.145,.451,.138,.495,pale)
    f.box(k*.173,1.251,-.002,.078,.237,.089,'#8b6843')
  }
  for(let j=0;j<13;j++){
    const t=pi*(j+.5)/13
    f.box(1.122*Math.cos(t),y+1.122*Math.sin(t),.104,.321,.242,.333,honey,0,t)
  }
  order(f,head(r,y,r,0),.131,.101,.123)
  f.box(0,3.443,.264,.271,.429,.376,honey)
  f.cyl(0,3.603,.44,.114,.114,.341,pale,10,right)
  f.box(0,3.699,.114,3.611,.287,.562,ash)
  for(const h of [3.539,3.883])string(f,-1.822,1.822,h,.256)
  const arc=samplesArc(1.799,3.937,.651)
  for(const d of [0,.103])order(f,arc.map(([x,y])=>[x,y+d]),.273,.133,.163)
  for(const k of sides){
    const swag=[[.193,4.316],[.361,4.167],[.569,4.092],[.737,4.086],[.911,4.133],[1.133,4.273]]
    order(f,swag.map(([x,y])=>[k*x,y]),.217,.107,.127)
    order(f,swag.map(([x,y])=>[k*x,y-.084]),.18,.068,.106)
    order(f,[[k*.189,4.053],[k*.295,4.166],[k*.246,4.386],[k*.342,4.448]],.331,.064,.101)
  }
  f.box(0,4.211,.168,.48,.396,.346,honey)
  emblem(f,0,4.229,.359,false)
}

function samplesArc(r,y,h){
  return Array.from({length:19},(_,i)=>{
    const t=i/9-1
    return [t*r,y+(1-t*t)*h]
  })
}

function lower(f,w){
  light(f,{w,base:-.99,sill:1.297,top:6.677,n:4,ceiling:7.66,d:.723,rise:1.21,point:0})
  // The unvisited court and Convocation House are closed below Selden.
  // Keep the rear plane behind the whole opening and its two returns.
  f.box(0,3.81,-1.18,w+1.17,6.86,.113,'#353137')
}

export function selden(f,facade){
  const m=face(f,-36.9,0)
  m.block(0,0,9.6,28.65)
  roof(face(m,0,0,right),28.65,9.6,15.5,1.34)
  const west=face(m,-4.8,0,-right),east=face(m,4.8,0,right)
  // The end windows and the west triplet have elliptical heads. Only the
  // central west light is open above. The other two are blocked in stone.
  for(const k of sides){
    const end=face(m,0,k*14.325,k>0?0:pi)
    for(const j of sides){
      wall(end,j<0?-4.8:2.38,j<0?-2.38:4.8,-.99,15.5,.7)
      end.box(j*4.387,7.488,.192,.559,16.01,.411,honey)
      for(const h of [4.12,8.048,12.294])string(end,j*4.387-.326,j*4.387+.326,h,.365)
    }
    lower(end,4.76)
    light(end,{w:4.76,sill:9.1,top:14.4,n:4,ceiling:15.5,d:.7,rise:1.334,point:0,glass:k<0?'seldenNorth':null})
    string(end,-4.8,4.8,.662)
    string(end,-4.8,4.8,7.85)
    facade(-36.9,k*14.325,k>0?0:pi).parapet(-4.8,4.8,[-4.46,4.46],16.12)
    wall(east,k<0?-13.625:2.695,k<0?-2.695:13.625,7.66,15.5,.86)
    wall(west,k<0?-13.625:1.89,k<0?-1.89:13.625,7.66,15.5,.7)
    const blind=face(west,k*9.345,0)
    order(blind,[[-1.89,8.61],...head(1.89,13.016,1.337,0),[1.89,8.61]],.041,.107,.079,limestone)
    string(blind,-1.92,1.92,8.61)
  }
  for(const x of [-9.345,0,9.345])lower(face(west,x,0),3.78)
  for(const [l,r] of [[-13.625,-11.235],[-7.455,-1.89],[1.89,7.455],[11.235,13.625]])
    wall(west,l,r,-.99,7.66,.7)
  light(west,{w:3.78,sill:8.61,top:14.36,n:4,ceiling:15.5,d:.7,rise:1.337,point:0,glass:'seldenWest'})
  // Square two-light and the only entrance to the court from Theatre Yard.
  for(const [l,r] of [[-13.625,6.65],[8.62,10.673],[12.577,13.625]])
    wall(east,l,r,-.99,7.66,.78)
  const square=face(east,7.635,0)
  square.box(0,.314,-.39,1.97,2.612,.78,ash)
  square.box(0,6.131,-.39,1.97,3.058,.78,ash)
  square.box(0,3.104,-.39,1.97,2.977,.056,'#343538')
  arcade(square,0,1.62,-.231,1.918,2.984,2)
  square.box(0,3.09,-.218,.133,3.001,.323,pale)
  for(let j=1;j<8;j++)square.box(0,1.62+j*.37,-.352,1.97,.024,.025,lead)
  for(const h of [1.57,4.71])string(square,-1.131,1.131,h)
  courtDoor(face(east,11.625,0))
  for(const k of sides){
    const g=k>0?east:west
    if(k<0)string(g,-14.325,14.325,.662)
    for(const h of [7.85,15.23]){
      if(k<0)string(g,-14.325,14.325,h)
      else for(const j of sides)string(g,j<0?-14.325:5.47,j<0?-5.47:14.325,h)
    }
    const cap=facade(-36.9+k*4.8,0,k*right)
    if(k<0)cap.parapet(-14.325,14.325,[-9.345,-3.115,3.115,9.345],16.12)
    else for(const j of sides)cap.parapet(j<0?-14.325:5.47,j<0?-5.47:14.325,[j*9.345],16.12)
  }
}
