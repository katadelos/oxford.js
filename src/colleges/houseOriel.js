import {Color} from 'three'
import {building} from '../architecture/building.js'
import {face,pi,sides} from '../architecture/range.js'
import {archPath,quarterRoll,section} from '../architecture/profiles.js'
import {mouldings,profiledSupport} from '../architecture/nearby.js'
import {stoneTrace,insetContour} from '../architecture/stoneTrace.js'
import {site} from '../core/site.js'
import {tomAngle} from '../survey/tomSurvey.js'
import {ash,buff,light,dark,pane,trim} from './houseStone.js'

const lead=new Color('#55565a'),sand=new Color('#d1b38a')

// Extrude along the elevation normals. Intersect successive offsets at
// their bisector so each section has a single arris, even at a sharp cant.
// The two ends terminate on the host wall z=0.
function outline(plan){
  const normals=plan.slice(1).map(([x,z],i)=>{
    const a=x-plan[i][0],b=z-plan[i][1],d=Math.hypot(a,b)
    return [-b/d,a/d]
  })
  const joins=plan.map((_,i)=>{
    if(i===0||i===normals.length)return [1/normals[i?i-1:0][0],0]
    const [a,b]=normals[i-1],[c,d]=normals[i],q=1+a*c+b*d
    return [(a+c)/q,(b+d)/q]
  })
  return (y,offset=0,scale=1)=>plan.map(([x,z],i)=>[
    x*scale+offset*joins[i][0],y,z*scale+offset*joins[i][1]])
}

export function oriel(s,model,{plan,base,top,tiers,courses,bracket,roof=.07,names,colour=buff,margin=.16,lightDetail,rows}){
  const quad=mouldings(s,640),ring=outline(plan)
  function sweep(profile){
    let last
    for(const [y,d,c=light,k=1] of profile){
      const next=ring(y,d,k)
      if(last)for(let j=1;j<plan.length;j++)quad(c,last[j-1],last[j],next[j],next[j-1])
      last=next
    }
    return last
  }
  function cap(points,c){
    for(let i=2;i<points.length;i++)quad(c,points[0],points[i-1],points[i])
  }
  for(const y of courses)sweep([[y-.104,0],[y-.082,.066,dark],[y-.011,.103],
    [y+.021,.085,colour],[y+.056,.116],[y+.087,.116],[y+.12,0,colour]])
  if(bracket){
    // Each row ends a section at a height and fraction of the oriel
    // plan. Recesses and flats break the normals between curved rolls.
    const extrude=profiledSupport(s,(y,scale)=>ring(y,0,scale))
    let from=bracket[0]
    cap(ring(from[0],0,from[1]),dark)
    for(const [y,scale,c,shape] of bracket.slice(1)){
      const to=[y,scale]
      extrude(c,shape==='roll'?quarterRoll(from,to):
        shape==='cove'?quarterRoll(to,from).reverse():[from,to])
      from=to
    }
  }else cap(ring(base),dark)
  cap(sweep([[top,0],[top,.105],[top+.046,.105,lead],[top+roof,0,lead,roof>.2?.55:.99]]),lead)

  // Each face is a single perforated stone plate. The opening contours
  // also form the inner reveals. No box behind the angled cheek glazing.
  const facets=[]
  for(let i=0;i<plan.length-1;i++){
    const [x,z]=plan[i],[X,Z]=plan[i+1],width=Math.hypot(X-x,Z-z)
    const p=face(s,(x+X)/2,(z+Z)/2,Math.atan2(z-Z,X-x))
    const f=model.elevation(names[i],p,{width,base,top,wall:ash})
    facets.push(f)
    if(names[i]==='front')f.part('assembly',{x:0,y:(tiers[0][0]+tiers[0][1])/2,width:2*plan.at(-1)[0],height:2*top-tiers[0][0]-tiers[0][1],kind:'oriel'})
    const {plane,bevel}=stoneTrace(mouldings(f,640)),cuts=[]
    const r=width/2
    for(const [j,[lo,hi,rise,head,counts]] of tiers.entries()){
      f.cut=(u,y,w,h)=>{
        const b=y-h/2,a=w/2,spring=b+h-rise
        const mouth=[[u-a,b],...archPath(u,spring,a,rise,head==='pointed',7),[u+a,b]]
        const step=insetContour(mouth,.035),back=insetContour(mouth,.061)
        cuts.push(mouth)
        lightDetail?.(f,mouth,u,b,w,h)
        bevel(light,mouth,0,step,-.046)
        bevel(dark,step,-.046,step,-.094)
        bevel(colour,step,-.094,back,-.153)
        bevel(dark,back,-.153,back,-.221)
        return -.12
      }
      const count=counts[i],step=(width-2*(Array.isArray(margin)?margin[i]:margin))/count
      for(let l=0;l<count;l++)pane(f,'tier-'+(j+1)+'-'+(l+1),step*(l+.5-count/2),
        (lo+hi)/2,step-.098,hi-lo,rise,1,.22,rows??Math.round((hi-lo)/.419))
    }
    plane(colour,0,[[-r,base],[-r,top],[r,top],[r,base]],cuts)
  }
  return facets
}

const three=['left','front','right']
function bay(s,id,plan,base,top,source){
  const depth=plan[1][1],front=face(s,0,depth)
  const model=building(front,{id:'christ-church/'+id,source,period:1899,
    width:plan.at(-1)[0]*2,depth,base,eaves:top,wall:ash,outline:plan.map(([x,z])=>s.survey(x,z)),
    inferred:'Projection, metalwork, corbel profiles and glazing divisions'})
  // Keep the abutment frame on the measured bay for deferred stonework.
  return {model,s:face(front,0,-depth)}
}

// Frontal detail, Commons The_Meadow_Building,_Christ_Church,_Oxford_2025-05-04.jpg.
// Compare the side lights in Christ_Church_college_south_facade_Oxford_UK.JPG.
// Two shafts share a footing and abacus. Leaf cuts and depths are inferred.
function gateLight(f,mouth,x,b,w,h){
  const draw=mouldings(f,640),rail=b+h*.448
  section(mouth.slice(1,-1),[[0,0],[.036,.046],[.066,.019],[.094,.068],[.111,0]],
    (a,b,c,d)=>draw(sand,a,b,c,d))
  f.box(x,rail,-.133,w-.086,.063,.105,{inset:'#e9dfca'})
  f.box(x,b+h/2-.058,-.128,.017,h-.119,.041,{inset:'#cfc6b5'})
}

function gateColumns(s,plan,b,spring){
  const draw=mouldings(s,640)
  for(const [x,z] of [...plan,[0,plan[1][1]]]){
    const centre=x===0
    const rim=(y,r)=>[
      [x-r,y,z-.078],[x-r,y,z+.081],[x-r*.71,y,z+.156],
      [x+r*.71,y,z+.156],[x+r,y,z+.081],[x+r,y,z-.078],[x-r,y,z-.078]]
    const band=profiledSupport(s,rim)
    for(const edge of [rim(b-.026,.198),rim(b+.175,.137),rim(spring-.278,.143),rim(spring,.232)]){
      for(let j=2;j<edge.length-1;j++)draw(buff,edge[0],edge[j-1],edge[j])
    }
    band(buff,[[b-.026,.198],[b+.084,.198],[b+.125,.162]])
    band(light,quarterRoll([b+.125,.162],[b+.175,.137],4))
    for(const dx of centre?[-.066,.066]:[0]){
      const r=centre?.076:.126
      s.cyl(x+dx,(b+spring-.105)/2,z+.039,r,r,spring-b-.443,trim,12)
    }
    band(light,[[spring-.278,.143],[spring-.248,.161]])
    band(buff,quarterRoll([spring-.248,.161],[spring-.055,.213],5))
    for(let i=-2;i<=2;i++){
      const u=x+.074*i,v=spring-.127
      const a=[u,v-.084,z+.156],c=[u+.022*i,v+.059,z+.156],tip=[u,v+.009,z+.209]
      for(const k of sides){
        const edge=[u+k*.042,v+.021,z+.156]
        draw(k<0?light:sand,a,edge,tip)
        draw(buff,edge,c,tip)
      }
    }
    band(light,[[spring-.055,.213],[spring-.037,.232],[spring,.232]])
  }
}

// The fan ribs follow the sloping face from each pendant to the soffit.
function gateFeet(s){
  const draw=mouldings(s,640)
  for(const k of sides){
    const x=k*.551
    // Clip the fan to the cant of the lowest course, including its returns.
    const leaf=(y,r,d)=>{
      const side=sign=>{
        const outside=sign===k
        return [[x+sign*r,y,0],[x+sign*r*(outside?.76:1),y,d*.59],
          [x+sign*r*(outside?.32:.61),y,d]]
      }
      return [...side(-1),...side(1).reverse()]
    }
    const strip=profiledSupport(s,leaf)
    const foot=[6.965,.077,.18],lip=[7.071,.142,.257],neck=[7.109,.107,.208]
    strip(buff,quarterRoll(foot,lip))
    strip(light,[lip,neck])
    const fan=Array.from({length:9},(_,i)=>{
      const t=i/8,u=t*(.74+.26*t)
      return [neck[0]+.485*t,neck[1]+.432*u,neck[2]+.762*u]
    })
    strip(sand,fan)
    for(const slope of [-.5,0,.25]){
      profiledSupport(s,(y,r,d)=>{
        const u=x+k*slope*r
        const width=Math.min(.029,.104*r)
        return [[u-width,y,d],[u,y,d+.04],[u+width,y,d]]
      })(light,fan)
    }
    const rim=leaf(...foot)
    for(let i=2;i<rim.length;i++)draw(dark,rim[0],rim[i-1],rim[i])
  }
}

export function meadowBay(host){
  const plan=[[-1.93,0],[-1.09,1.55],[1.09,1.55],[1.93,0]]
  const {model,s}=bay(host,'meadow/oriel',plan,8.39,15.03,'Deane, Meadow Building (1862–66). OHC POX0101671, POX0077942')
  const [,front]=oriel(s,model,{plan,base:8.39,top:15.03,roof:.65,names:three,colour:sand,
    margin:[.315,.112,.315],rows:1,lightDetail:gateLight,
    tiers:[[9.4,11.56,.52,'pointed',[1,2,1]],[12.56,14.47,.56,'pointed',[1,2,1]]],
    courses:[8.49,9.24,11.98,12.412,14.95],
    bracket:[[7.594,.657],[7.754,.756,sand,'roll'],[7.789,.742,dark],
      [7.843,.781,light],[7.983,.876,sand,'roll'],[8.012,.856,dark],
      [8.087,.892,buff,'cove'],[8.192,.964,sand,'roll'],[8.221,.948,dark],
      [8.288,.991,light],[8.325,.991,sand],[8.39,1,buff]]})
  gateFeet(s)
  front.part('corbels',{x:0,y:7.41,width:4.28,height:3.31,kind:'bracket'})
  const draw=mouldings(s,640)
  for(let i=1;i<plan.length;i++){
    const ridge=([x,z])=>[x*.55,15.68,z*.55]
    draw(lead,ridge(plan[i-1]),ridge(plan[i]),[0,16.031,0])
  }
  gateColumns(s,plan,9.4,11.04)
  gateColumns(s,plan,12.56,13.91)
}
export function meadowOriel(){meadowBay(face(site(0,0,562.68,598.56,-.104),0,5.58))}

// St Aldate's, July 2026 Street View 07i_SmWvDTZthGXyppJoXA.
// Four round heads in each tier, one on each cant. The shield and
// flanking scrolls suggest the surviving relief at street distance.
function shield(f,y,z,r){
  const {plane,bevel}=stoneTrace(mouldings(f))
  const path=[[-1,1],[0,.91],[1,1],[.91,-.44],[.65,-.873],[0,-1.24],[-.65,-.873],[-.91,-.44]]
  const shape=k=>path.map(([u,v])=>[u*r*k,y+v*r*k])
  bevel(dark,shape(1),z,shape(.95),z+.071)
  plane(light,z+.071,shape(.95),[shape(.82)])
  bevel(buff,shape(.82),z+.071,shape(.75),z+.118)
  plane(buff,z+.118,shape(.75))
  for(const k of sides)for(let i=0;i<3;i++){
    const x=k*r*(1.11+i*.146)
    f.ball(x,y+r*(.43-i*.54),z+.054,r*.164,r*.294,.097,trim)
  }
}
export function pavilionBay(host){
  const plan=[[-1.953,0],[-1.393,.931],[1.393,.931],[1.953,0]]
  const {model,s}=bay(host,'st-aldate/north-oriel',plan,5.726,9.75,'OHC POX0144770 (c.1900), Street View 07i_SmWvDTZthGXyppJoXA')
  const [,front]=oriel(s,model,{plan,base:5.726,top:9.75,names:three,margin:[.181,.072,.181],
    tiers:[[6.59,8.022,.301,'round',[1,4,1]],[8.119,9.512,.301,'round',[1,4,1]]],
    courses:[5.762,6.444,9.691],
    bracket:[[5.061,.578],[5.191,.725,buff,'cove'],[5.23,.842,dark],
      [5.328,.923,buff,'roll'],[5.351,.912,dark],[5.398,.943,light,'roll'],
      [5.433,.937,dark],[5.53,.979,buff,'roll'],[5.558,.963,dark],
      [5.62,1,light,'cove'],[5.726,1,buff]]})
  front.part('corbels',{x:0,y:5.417,width:4.25,height:2.3,kind:'bracket'})
  shield(front,6.095,.002,.193)
}
export function pavilionArms(s){
  shield(s,10.214,.212,.317)
}
export function northOriel(){pavilionBay(face(site(0,0,464,508,-tomAngle),-58.8,-47.15,-pi/2))}

export function gardenBay(s,model){
  const plan=[[-1.358,0],[-1.358,1.647],[1.358,1.647],[1.358,0]]
  oriel(s,model,{plan,base:1.46,top:7.65,names:['oriel-left','oriel','oriel-right'],
    tiers:[[2.023,2.954,.154,'round',[1,3,1]],[3.076,4.032,.15,'round',[1,3,1]],
      [5.08,6.02,.15,'round',[1,3,1]],[6.142,7.08,.15,'round',[1,3,1]]],
    courses:[1.46,4.42,7.65],bracket:[[.79,.49],[.96,.623,buff,'roll'],[1.008,.61,dark],
      [1.201,.82,buff,'cove'],[1.313,.929,light,'roll'],[1.341,.919,dark],
      [1.412,1,buff,'roll'],[1.46,1,light]]})
}

export function hallBay(f,model){
  const a=3.2,b=a*Math.tan(pi/8),plan=[[-a,0],[-a,b],[-b,a],[b,a],[a,b],[a,0]]
  f.block(0,1.4,6.41,3.67)
  const lights=[1,3,3,3,1]
  oriel(f,model,{plan,base:-.75,top:15.62,roof:.71,names:plan.slice(1).map((_,i)=>'bay-'+(i+1)),
    courses:[1.58,4.321,5.87,8.19,15.04,15.61],
    tiers:[[1.842,4.134,.27,'round',[1,2,2,2,1]],[6.52,8.039,.24,'pointed',lights],
      [8.362,11.09,.226,'pointed',lights],[11.245,14.421,.54,'pointed',lights]]})
  for(const [x,z] of plan.slice(1,-1))f.cyl(x,7.412,z,.12,.158,15.67,trim,8)
}

// Dearmer (1899), p.39. Blocked refectory bay. Keep the faces solid.
export function refectoryBay(s,model){
  const a=1.283,b=a*Math.tan(pi/8)
  oriel(s,model,{plan:[[-a,0],[-a,b],[-b,a],[b,a],[a,b],[a,0]],
    names:['west','sw','south','se','east'].map(id=>'blocked-'+id),tiers:[],
    base:8,top:11.72,roof:1.47,courses:[8.08,8.39,10.57,11.64],
    bracket:[[5.73,.21],[5.999,.342,light,'roll'],[6.13,.32,buff],
      [7.53,.87,buff],[7.732,.96,light,'roll'],[7.819,.928,dark],[8,1,buff,'cove']]})
}
