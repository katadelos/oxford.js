import {Color} from 'three'
import {site} from '../core/site.js'
import {building} from '../architecture/building.js'
import {material} from '../architecture/materials.js'
import {face,pi,sides} from '../architecture/range.js'
import {mouldings} from '../architecture/nearby.js'
import {profile} from '../architecture/geometry/moulding.js'
import {perimeter} from '../architecture/geometry/perimeter.js'
import {samples,loft,cap} from '../architecture/geometry/surfaces.js'
import {section,archPath} from '../architecture/profiles.js'
import {stoneTrace} from '../architecture/stoneTrace.js'
import {roofPlanes,roofFootprint} from '../architecture/roofs/roofPlanes.js'
import {roofStack} from '../architecture/roofs/assembly.js'
import {downpipe} from '../architecture/roofs/rainwater.js'
import {stoneBalustrade} from '../architecture/balustrade.js'
import {columnRow} from '../architecture/classical/completeOrder.js'
import {pediment} from '../architecture/classical/portico.js'
import {arms,boss} from '../architecture/ornament/sculpture.js'

// January 1914. Insall, Hertford College Library (2021) pls 8–9
// (1865 and 1915) for roofline and fenestration. Picture Oxon POX0120073
// and POX0077991 for the court, rising stair and fourth Venetian opening.
// Street View, Catte Street June 2015 (594.92,48.04) and June 2022
// (600.01,76.79) for the return, rustication, orders and bowed ends.
const source='OS 25-inch, Insall Library report pls 8–9, POX0120073/0077991, Catte Street Street View 2015/2022'
const bath='#d1bb94',white='#e0cea9',slate='#676b70',base=-1.85
const wall=material('ashlar',bath),dress=material('ashlar',white)
const trim=material('paint','#e7dabe'),glass=material('glass','#364145')
const band=profile(-.02).projection(.19).fillet(.108).weather(.19,.054).points
const cornice=profile(-.02).projection(.14).ovolo(.089,.095).projection(.107).fillet(.146).weather(.336,.075).points
function range(s,id,width,depth,eaves,plan,ids){
  const b=building(s,{id:'hertford/catte-'+id,width,depth,eaves,wall,base,period:1914,source,
    inferred:'Rear room divisions, stack sections, carving and roof slopes approximate.',
    outline:plan.map(p=>s.survey(...p))})
  const faces=plan.map(([x,z],i)=>{
    const [u,v]=plan[(i+1)%plan.length]
    return b.elevation(ids[i],face(s,(x+u)/2,(z+v)/2,Math.atan2(z-v,u-x)),{width:Math.hypot(u-x,v-z),skin:true})
  })
  cap(mouldings(s,1600),new Color(slate),plan.map(([x,z])=>[x,eaves-.01,z]))
  return {b,faces}
}
function courses(faces,h){
  const ring=perimeter(faces)
  for(const y of [.43,4.16,4.61,h-.76,h-.32])ring.moulding({y,profile:y===h-.32?cornice:band,colour:white})
  for(let i=0;i<9;i++)ring.moulding({y:.79+i*.381,profile:[[-.01,0],[.014,.012],[.014,.029],[-.01,.04]],colour:'#ae9677',clearance:.055})
}
function roof(f,w,d,h,rise,hip,xs,z){
  const openings=xs.map(x=>({x,z,width:1.74,depth:.74}))
  roofPlanes(f,{wings:[{x:0,z:-d/2,y:h,width:w-.68,depth:d-.68,rise,hip}],colour:slate,thickness:.12,openings:openings.map(a=>({plan:roofFootprint(a),apron:.09,upstand:.14}))})
  for(const a of openings)roofStack(f,{...a,base:h-.08,shoulder:h+.72,sill:h+2.64,top:h+3.71,colour:new Color(bath)})
}
function sash(f,id,x,y,width,height,kind='sash',lights=3){
  f.opening({id,x,y,width,height,kind,lights,rows:Math.max(2,Math.round(height/.51)),glass,trim,sill:dress})
}
function room(f,id,x,y,w,h){
  sash(f,id,x,y,w,h)
  const top=y+h/2
  if(y<4){
    const t=stoneTrace(mouldings(f,540))
    for(let i=-3;i<=3;i++){
      const edge=u=>[x+u*w,top+.021]
      const crown=u=>[x+u*(w+.73),top+(i?.396:.462)]
      const a=(i-.48)/7,b=(i+.48)/7
      const p=[edge(a),edge(b),crown(b),crown(a)],c=new Color(i?bath:white)
      t.plane(c,i?.064:.095,p)
      t.bevel(c,p,i?.064:.095,p,-.01)
    }
  }else if(y<8){
    const draw=mouldings(f,600),u=w/2+.035,v=top+.035
    section([[x-u,y-h/2],[x-u,v],[x+u,v],[x+u,y-h/2]],[[0,0],[0,.09],[.06,.09],[.097,.143],[.155,.143],[.155,0]],(...p)=>draw(new Color(white),...p))
    f.box(x,v+.197,.085,w+.54,.094,.25,dress)
  }
}
function door(f,x){
  f.door({id:'entry',x,width:1.29,height:2.62,fanlight:'round',fanHeight:.645})
}
function corner(){
  const s=site(0,-9.04,609.3,45.25,pi/2-.16),w=21.06,d=11.82,r=2.04,h=11.39
  const arc=samples(10,t=>[r-r*Math.cos(t*pi/2),r*Math.sin(t*pi/2)-r])
  const {faces}=range(s,'corner',w,d,h,[[0,-d],...arc,[w,0],[w,-d]],
    ['lane',...arc.slice(1).map((_,i)=>'turn-'+i),'catte','south','court'])
  const lane=faces[0],front=faces.at(-3),rear=faces.at(-1)
  s.block((w+r)/2,-d/2,w-r,d)
  s.block(r/2,-(d+r)/2,r,d-r)
  s.obstacle(1.12,-1.12,1.62,1.62,pi/4)
  for(const [f,first,count,pitch] of [[front,4.07-(w+r)/2,6,2.89],[lane,-9.04+(r+d)/2,3,2.93],[rear,w/2-16.18,2,-2.94]]){
    for(let j=0;j<count;j++){
      for(const [y,width,height] of [[2.26,1.38,2.25],[6.38,1.39,2.21],[9.43,1.31,1.42]]){
        if(f===lane&&!j&&y<8)continue
        room(f,'room-'+j+'-'+Math.floor(y),first+j*pitch,y,width,height)
      }
    }
  }
  courses(faces,h)
  const x=4.07+1.5*2.89-(w+r)/2
  downpipe(front,{path:[[x,h-.38,.272],[x,.2,.272]]})
  roof(face(s,w/2,0),w,d,h,2.73,4.39,[6.9-w/2,15.74-w/2],-2.36)
}
function south(s){
  const w=20.29,d=8.79,h=11.59,a=w/2
  const {faces}=range(s,'south',w,d,h,[[-a,0],[a,0],[a,-d],[-a,-d]],['catte','south','court','north'])
  s.block(0,-d/2,w,d)
  for(const [i,f] of faces.slice(0,3).entries()){
    const n=i===1?3:6
    for(let j=0;j<n;j++){
      if(i===2&&(j===1||j===2))continue
      const x=(j-(n-1)/2)*(i===1?2.84:2.96)
      for(const [y,height] of [[2.23,2.48],[6.36,1.94],[9.39,1.36]]){
        if(!i&&!j&&y<4)door(f,x)
        else room(f,'room-'+j+'-'+Math.floor(y),x,y,1.38,height)
      }
    }
  }
  courses(faces,h)
  for(const x of [-2.976,5.904])downpipe(faces[0],{path:[[x,h-.31,.24],[x,.17,.24]]})
  roof(s,w,d,h,2.53,4.04,[-2.93,5.86],-d/2)
}
export function hertfordWest(ground){
  corner()
  const s=site(0,0,605.82,79.52,1.398)
  gate(s)
  south(face(s,24.37/2+10.13,0))
}

function passage(f,r,arc){
  const top=4.02
  f.cut(0,(base+top)/2,2*r,top-base)
  f.part('passage',{kind:'passage',x:0,y:(top+base)/2,width:2*r,height:top-base})
  const draw=mouldings(f,950),trace=stoneTrace(draw),c=new Color(white)
  const apex=(arc.length-1)/2
  for(const k of sides){
    trace.plane(new Color(bath),0,[...(k<0?arc.slice(0,apex+1):arc.slice(apex)),[k*r,top]])
    f.box(k*1.56,2.546,.167,.491,.204,.516,dress)
    room(f,'porter-'+k,k*4.57,2.379,1.632,2.032)
    f.box(k*1.921,2.058,.163,.369,4.2,.51,wall)
    f.box(k*1.921,.39,.185,.507,.78,.62,dress)
    f.box(k*1.921,4.025,.185,.515,.226,.62,dress)
  }
  section([[-r,base],...arc,[r,base]],[[0,-.03],[0,.206],[.047,.206],[.083,.145],[.204,.145],[.23,.25],[.29,.25],[.29,-.01]],(...p)=>draw(c,...p))
  f.box(0,4.33,.143,4.64,.29,1.09,dress)
  pediment(f,{y:4.47,z:.676,width:4.34,rise:1.349,depth:.473,colour:white,stonework:bath})
  for(const k of sides)f.box(k*1.921,.39,.39,.605,.78,.764,dress)
  columnRow(f,sides.map(k=>({x:k*1.921,z:.464})),{base:.78,bearing:4.185,radius:.192,order:'doric',colour:bath,trim:white})
  for(let j=-6;j<=6;j++)f.box(j*.319,4.114,.363,.154,.133,.215,dress)
  arms(f,{x:0,y:4.835,z:.705,size:.746,colour:white,crest:null})
}
function venetian(f,x,id){
  const y=6.36,h=2.431,r=.652,draw=mouldings(f,610),c=new Color(white)
  sash(f,id+'-fan',x,y+(h+r)/2,r*2,h+r,'fan')
  f.box(x,y-.12,.053,3.73,.159,.25,dress)
  for(const k of sides){
    sash(f,id+'-side-'+k,x+k*1.323,y+h/2,.549,h,'sash',1)
    f.box(x+k*1.293,y+h+.061,.047,1.161,.157,.281,dress)
    f.box(x+k*.873,y+h/2,.048,.203,h,.23,dress)
    f.box(x+k*1.752,y+h/2,.048,.185,h,.23,dress)
    for(const v of [y+.091,y+h-.091])f.box(x+k*.873,v,.076,.323,.182,.282,dress)
  }
  section(archPath(x,y+h,r+.052,r+.052,false),[[0,-.01],[0,.09],[.093,.09],[.133,.166],[.197,.166],[.197,-.01]],(...p)=>draw(c,...p))
  f.box(x,y+h+r+.179,.127,.253,.335,.191,dress)
}
// Taunt POX0122856 (1890). The coping dips between the urns. Work
// to the actual corner radii so the landing strings climb continuously.
function stairCrest(f,w,h){
  const outline=samples(20,t=>[(t-.5)*w,h+.82-.594*Math.sin(pi*t)**.74])
  const cut=[[-w/2,h-.06],...outline,[w/2,h-.06]]
  const draw=mouldings(f,780),trace=stoneTrace(draw)
  trace.plane(new Color(bath),.012,cut)
  trace.plane(new Color(bath),-.193,cut)
  trace.bevel(new Color(white),cut,.012,cut,-.193)
  section(outline,[[0,-.2],[0,.058],[.042,.097],[.106,.097],[.106,-.223]],
    (...p)=>draw(new Color(white),...p))
  const x=w/2-.034
  f.box(x,h+.842,-.066,.333,.218,.351,dress)
  f.cyl(x,h+1.064,-.066,.119,.093,.245,dress,10)
  f.ball(x,h+1.253,-.066,.168,.202,.168,white)
}

function polygon(b,s,stair,id){
  const r=stair?2.623:2.295,n=stair?2:1,h=stair?12.98:11.97
  const w=2*r*Math.tan(pi/8),faces=[]
  for(let j=-n;j<=n;j++){
    const a=j*pi/4
    const f=b.elevation(id+'-'+(j+n),face(s,r*Math.sin(a),r*Math.cos(a),a),{width:w,top:h,skin:true})
    faces.push(f)
    if(stair){
      if(!j)door(f,0)
      else sash(f,'lower',0,2.186,1.31,1.736,'fan')
      for(let i=0;i<3;i++){
        const y=4.824+2.484*i+.302*j
        sash(f,'landing-'+i,0,y,1.369,1.636,'fan')
        const draw=mouldings(f,460)
        section(archPath(0,y+.134,.714,.72,false),[[0,0],[0,.085],[.058,.115],[.123,.115],[.123,0]],
          (...p)=>draw(new Color(white),...p))
      }
      stairCrest(f,w,h)
    }else{
      for(const y of [2.289,5.917,9.179])sash(f,'room-'+Math.floor(y),0,y,1.204,2.073)
      f.cyl(0,7.53,.079,.36,.36,.167,white,20,0,pi/2)
      f.cyl(0,7.53,.162,.266,.266,.041,'#958367',20,0,pi/2)
      f.ball(0,7.53,.174,.211,.211,.069,white)
      for(const k of sides){
        f.box(k*.565,7.53,.034,.39,.083,.104,dress)
        for(const y of [3.866,11.274]){
          for(let j=0;j<4;j++)f.ball(k*(.118+.156*j),y+.023*j*j,.075,.115,.093,.074,white)
        }
      }
      for(const k of sides)f.box(k*(w/2-.1),6,.03,.17,11.72,.168,dress)
    }
  }
  // The polygon breaks the host plane between two arrises. Return
  // the terminal facets to the host before running the mitred courses.
  for(const k of sides){
    const z=stair?1.19-w/2:w/2-.533
    const end=face(s,k*r,(stair?-1.19:.533)+z/2,k*pi/2)
    const g=b.elevation(id+'-return-'+k,end,{width:z,top:h,skin:true})
    if(k<0)faces.unshift(g)
    else faces.push(g)
  }
  if(stair){
    for(let i=0;i<3;i++){
      const arrises=samples(5,t=>{
        const j=5*t-2.5,a=j*pi/4
        return [[-.028,0],[.145,0],[.177,.061],[.177,.137],[.059,.201],[-.028,.201]].map(([d,v])=>{
          const radius=(r+d)/Math.cos(pi/8)
          return [radius*Math.sin(a),3.626+2.484*i+.302*j+v,radius*Math.cos(a)]
        })
      })
      loft(s,new Color(white),arrises,{smooth:false,caps:true,range:760})
    }
    const path=perimeter(faces,{closed:false})
    path.moulding({y:.48,profile:band,colour:white})
    path.moulding({y:h-.32,profile:cornice,colour:white})
  }
  const rim=(y,q)=>samples(8,t=>[q*Math.sin(2*pi*t+pi/8),y,q*Math.cos(2*pi*t+pi/8)],true)
  if(stair)loft(s,new Color(slate),[rim(h,2.89),rim(14.66,.078)],{smooth:false,caps:true,range:1600})
  else loft(s,new Color(slate),[rim(h,2.51),rim(14.67,.245)],{smooth:false,caps:true,range:1600})
  return faces
}
function gate(s){
  const w=24.37,d=9.62,h=11.97,a=w/2,r=1.427
  const {b,faces}=range(s,'gate',w,d,h,[[-a,0],[a,0],[a,-d],[-a,-d]],['catte','south','court','north'])
  const [street,,court]=faces,arc=archPath(0,2.53,r,1.49,false)
  const opening=[[-r,base],...arc,[r,base]]
  loft(s,new Color(bath),[0,-d].map(z=>opening.map(([x,y])=>[x,y,z])),{closed:false,smooth:false,range:1600})
  for(const f of [street,court]){
    passage(f,r,arc)
    const bays=f===street?[-4.713,0,4.713]:[-9.678,-4.8,0,4.8]
    bays.forEach((x,i)=>venetian(f,x,'hall-'+i))
  }
  const bows=[]
  for(const k of sides){
    s.block(k*(a+r)/2,-d/2,a-r,d)
    const x=k*9.726
    bows.push(polygon(b,face(s,x,-.533),false,k<0?'north-bow':'south-bow'))
    s.obstacle(x,.681,3.983,1.978)
    s.footprint(x,.681,3.983,1.978)
  }
  const stations=[-7.07,-2.357,2.357,7.07]
  for(const x of stations){
    street.box(x,2.19,.151,.81,4.6,.557,wall)
    street.box(x,4.784,.272,.965,.612,.986,dress)
    street.box(x,11.183,.275,.98,.546,1.01,dress)
    court.box(x,5.37,.144,.595,10.75,.371,wall)
    for(const y of [.54,4.44,10.754])court.box(x,y,.281,.752,.202,.767,dress)
    pediment(court,{x,y:10.855,z:.62,width:.745,rise:.49,depth:.64,colour:white})
  }
  columnRow(street,stations.map(x=>({x,z:.3})),{base:5.09,bearing:10.91,radius:.306,order:'corinthian',flutes:14,colour:bath,trim:white})
  stoneBalustrade(street,{stations,z:-.13,bed:()=>h,stone:wall,cap:dress,spacing:.329,pierWidth:.58,collision:false})
  for(const x of stations){
    street.box(x,13.195,-.13,.711,.111,.729,dress)
    street.ball(x,13.467,-.13,.238,.287,.238,bath)
  }
  for(let i=-11;i<=11;i++)street.box(i*.554,11.492,.115,.194,.19,.244,dress)
  for(let i=-3;i<=3;i++)boss(street,{x:i*1.57,y:11.182,z:.042,size:.273,colour:white})
  door(court,-9.657)
  const stair=face(court,9.64,1.19)
  stair.block(0,.78,4.979,3.758)
  polygon(b,stair,true,'stair')
  const front={face:street,stopAt:['passage']}
  courses([front,...bows[0],front,...bows[1],front,faces[1],{face:court,stopAt:['passage']},faces[3]],h)
  roof(s,w,d,h,3.56,4.18,[-6.986,6.986],-d+1.071)
}
