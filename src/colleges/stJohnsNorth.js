import {Color} from 'three'
import {face} from '../architecture/range.js'
import {building} from '../architecture/building.js'
import {material} from '../architecture/materials.js'
import {facingDepth} from '../core/facade.js'
import {gableFace} from '../architecture/gable.js'
import {gothicOrder} from '../architecture/gothic/orders.js'
import {profile} from '../architecture/geometry/moulding.js'
import {portals} from '../architecture/portal.js'
import {roofPlanes,roofFootprint} from '../architecture/roofs/roofPlanes.js'
import {leadRoof} from '../architecture/roofs/leadRoof.js'
import {roofStack} from '../architecture/roofs/assembly.js'
import {gutter,downpipe,tiles} from '../architecture/roofs/rainwater.js'
import {mouldings} from '../architecture/nearby.js'
import {stoneTrace} from '../architecture/stoneTrace.js'
import {archPath,section} from '../architecture/profiles.js'
import {rosette} from '../architecture/ornament/relief.js'
import {shield,boss,inscription} from '../architecture/ornament/sculpture.js'
import {drapedStatue} from '../architecture/ornament/figureRelief.js'

const pi=Math.PI,R=pi/2,sides=[-1,1]
const stone='#c2a67f',light='#e2cba5',dark='#997e5f',iron='#443f3a'
const wall=material('ashlar',stone),slate=material('slate','#75695f')
const drip=profile(0,-.114).projection(.075).astragal(.021).fillet(.022)
  .ovolo(.061,.051).projection(.048).fillet(.044).weather(.184,.062).points
const cornice=profile(0,-.22).projection(.094).cavetto(.068,.075).fillet(.043)
  .astragal(.025).projection(.051).drip(.061,.024).fillet(.066).weather(.274,.092).points
const source="Oxford History, St Giles east, Nos 5–8, Jackson's Oxford Journal 4 May 1878. OHC POX0131339 (1880–90). Street View Jan 2021, June 2022 and July 2026."
const inferred='Court elevations, heights, hidden ranges, rear roof junctions and the external appearance of the two lost houses.'
const cutStone=new Color(light),came=new Color('#394041')

// June 2022 oblique. The long uprights break round a small octagon
// under each cinquefoil. A heavier horizontal saddle ties the two halves.
function leading(f,width,height){
  const draw=mouldings(f,145)
  function strip(a,b,x,y,w=.012){
    const t=w/(2*Math.hypot(x-a,y-b)),u=(y-b)*t,v=(a-x)*t
    draw(came,[a-u,b-v,-.105],[a+u,b+v,-.105],[x+u,y+v,-.105],[x-u,y-v,-.105])
  }
  const half=(width-2*.082-.09)/4-.019
  const r=.758*half,h=height-.632
  for(const k of sides){
    const x=k*(half+.064)
    const point=j=>[x+r*Math.cos(pi*j/4),h+r*Math.sin(pi*j/4)]
    for(let i=0;i<8;i++){
      strip(...point(i),...point(i+1))
    }
    for(const j of [-1,0,1]){
      const offset=j*r*Math.SQRT1_2,u=x+offset,v=j?Math.abs(offset):r
      strip(u,.091,u,h-v)
      strip(u,h+v,u,height-(j?.248:.155))
    }
    for(let y=h;y>.132;y-=.224){
      if(y===h){
        strip(x-half,y,x-r,y)
        strip(x+r,y,x+half,y)
      }else strip(x-half,y,x+half,y)
    }
    strip(x-half,height*.495,x+half,height*.495,.034)
  }
}


// St Giles faces west. X increases southwards at the street and
// northwards on the back. The two houses beyond the tower stood to 1899.
export function johnsNorth(p){
  const order=gothicOrder(p,{stone,trim:light,edge:dark})
  const gate=portals({stone,trim:light})
  function register(id,f,width,depth,eaves,material=wall){
    return building(f,{id:'st-johns/north/'+id,width,depth,eaves,wall:material,period:1898,source,inferred})
  }
  function lights(f,id,x,sill,width,height,n=2,design){
    const glazed=id.startsWith('lower-')||id.startsWith('upper-')
    if(glazed)order.repeat(f,x,sill,0,['leading',width,height],g=>leading(g,width,height))
    order.window(f,{id,x,sill,width,height,rise:.148,jamb:.082,mullion:.09,rail:.084,
      pitch:glazed?0:.217,glass:'#3e494d',design:design??{lights:Array(n).fill({rise:.209,cusps:5})}})
  }
  function flower(f,x,y,z,size,mask=false){
    order.repeat(f,x,y,z,['boss',size,mask],g=>{
      if(mask)boss(g,{size,mask,colour:light})
      else rosette(g,{size,petals:4,colour:light})
    })
  }
  function verge(f,x,y,w,h){
    const draw=mouldings(f,720)
    section([[x-w/2,y],[x,y+h],[x+w/2,y]],[[0,-.24],[.084,-.24],[.146,-.138],[.122,.104],[.037,.104],[0,.018]],
      (...q)=>draw(cutStone,...q))
  }
  // The Baptist stands between two tall windows. Six foils sit over
  // four transomed lights. The blind central panel above carries the date.
  const street=face(p,-5.54,-78,-R),depth=10.66
  const tower=register('gate',street,6.2,depth,15.28)
  const vault=4.31
  for(const k of sides){
    street.box(2.34*k,vault/2-.76,-depth/2,1.52,vault+1.52,depth,wall)
    street.block(2.34*k,-depth/2,1.52,depth)
  }
  street.box(0,(15.28+vault)/2,-depth/2,6.2,15.28-vault,depth-2*facingDepth,wall)
  const gateFace=tower.elevation('front',street,{base:vault,skin:true})
  gate(gateFace,{id:'passage',width:3.16,height:vault,spring:3.13,depth,gates:true})
  for(const k of sides){
    const f=k===1?gateFace:tower.elevation('court',face(street,0,-depth,pi),{base:vault,skin:true})
    order.label(f,{spring:4.76,width:4.21,drop:1.44})
    shield(f,{x:0,y:4.582,z:.285,size:.494,colour:dark})
    for(const j of sides){
      flower(f,j*1.733,4.331,.05,.341)
      flower(f,j*2.116,3.338,.29,.292,true)
      lights(f,'saint-'+j,j*1.096,5.56,1.337,3.194,2,{tiers:[
        {head:2.654,lights:Array(2).fill({tiers:[{head:1.356,rise:.223,cusps:3},{rise:.309,cusps:5}]})},
        {lights:Array(3).fill({roundel:{radius:.148,foils:4,y:2.883}})}]})
      lights(f,'pair-'+j,j*1.232,9.73,1.334,1.896)
      lights(f,'single-'+j,j*1.349,12.738,.764,1.421,1)
      order.label(f,{x:j*1.349,spring:14.258,width:1.008,drop:.21})
      for(const y of [9.127,15.19])for(const a of [1.813,2.948])flower(f,a*j,y,.275,.407,true)
    }
    order.label(f,{spring:11.721,width:4.066,drop:.254})
    f.moulding({y:9.12,profile:cornice,colour:light})
    f.moulding({y:15.18,profile:cornice,colour:light,mitres:[1,1]})
    if(k>0){
      lights(f,'panel',0,9.73,1.01,1.896,2,{lights:Array(2).fill({blind:true,rise:.39,cusps:3})})
      inscription(f,{text:'MDCCCLXXX',height:.104,y:9.57,z:.044,colour:dark})
      const niche=face(f,0,.186)
      niche.cyl(0,5.912,0,.14,.076,.882,light,8)
      for(const [y,r,h] of [[6.36,.25,.17],[6.487,.31,.08],[8.688,.36,.204],[8.864,.416,.158]])
        niche.cyl(0,y,0,r,r*.81,h,light,8)
      f.box(0,6.332,.181,.377,.38,.439,stone)
      drapedStatue(f,{x:0,y:6.522,z:.255,height:1.758,twist:.226,bow:.147,colour:light})
      for(const j of [-1,0,1]){
        const g=face(niche,.251*j,.308-.105*Math.abs(j),j*.786)
        order.label(g,{spring:8.373,width:.277,rise:.226,drop:.086,stops:false,profile:[[0,0],[.029,.062],[.058,.034],[.063,-.014]]})
      }
      niche.cyl(0,9.184,0,.027,.438,.615,light,8)
    }
  }
  for(const j of sides){
    const f=tower.elevation('flank-'+j,face(street,3.1*j,-depth/2,j*R),{width:depth,base:11.82})
    f.moulding({y:15.18,profile:cornice,colour:light,mitres:[1,1]})
  }
  leadRoof(face(street,0,-depth/2),{support:roofFootprint({width:6.2,depth}),y:15.28,rolls:{across:0},
    edges:Array.from({length:4},()=>({depth:.334,gutter:.157,parapet:(f,{length,y})=>
      order.battlement(f,{from:[-length/2,y],to:[length/2,y],low:.646,high:1.133,depth:.334,count:length>7?7:4,fraction:.619})}))})

  function range(id,x,X,z,Z,y,rise,north=true,material=wall){
    const width=north?Z-z:X-x,depth=north?X-x:Z-z
    const f=north?face(p,x,(z+Z)/2,-R):face(p,(x+X)/2,Z)
    const b=register(id,f,width,depth,y,material)
    const core=face(f,0,-depth/2)
    const d=facingDepth
    core.box(0,y/2-.75,0,width-2*d,y+1.5,depth-2*d,material)
    core.block(0,0,width,depth)
    const front=b.elevation('front',f,{skin:true,base:-1.5})
    const back=b.elevation('back',face(core,0,-depth/2,pi),{skin:true,base:-1.5})
    const runs=id==='lodging'?[-depth/4,depth/4]:[0],span=depth/runs.length
    const ends=sides.flatMap(k=>runs.map((v,i)=>{
      const name=(k===1?'right':'left')+(runs.length>1?'-'+i:'')
      const g=b.elevation(name,face(core,k*width/2,v,k*R),{width:span,base:-1.5,top:y+rise})
      gableFace(g,{base:-1.5,eaves:y,rise,width:span,wall:material})
      verge(g,0,y,span,rise)
      return g
    }))
    const faces=[],openings=[]
    for(const g of [front,back]){
      g.moulding({y:y-.193,profile:drip,colour:light})
      gutter(g,{path:[[-width/2,y,.018],[width/2,y,.018]]})
    }
    function stack(u,top,flues=3,z=0){
      openings.push(roofStack(core,{x:u,z,yaw:R,base:y+rise-1.82,shoulder:y+rise-.51,sill:top-1.145,
        top,width:flues*.601,depth:.844,flues,colour:new Color(material.tint)}))
    }
    function finish(){
      roofPlanes(core,{wings:runs.map(z=>({width,depth:span,z,y,rise})),faces,openings,colour:slate,thickness:.073})
      for(const z of runs)tiles(core,{path:[[-width/2,y+rise,z],[width/2,y+rise,z]]})
    }
    return {front,back,ends,faces,stack,finish}
  }
  // Three repeating groups of lights.
  // The middle floor parts round the arch of relieving stones, then
  // the outer lights lean round the canted head of the bay above it.
  const scott=range('scott',-5.5,4.1,-74.9,-55.43,10.94,3.96)
  const pitch=19.47/3
  function relieving(f,x){
    const draw=mouldings(f,390)
    const at=(t,r)=>[x+r*Math.sin(t),1.48+r*Math.cos(t),.008]
    for(let i=-5;i<=5;i++){
      const a=(i-.49)*.094,b=(i+.49)*.094
      draw(new Color(i%2?'#cdb18c':'#b79b77'),at(a,3.114),at(b,3.114),at(b,3.405),at(a,3.405))
    }
  }
  function dormer(f,x,k,id){
    const e=11.156,rise=1.628,w=3.366,bottom=8.941
    const g=f.elevation('gable-'+id,face(f,x,.043),{width:w,base:bottom,top:e+rise,wall})
    gableFace(g,{width:w,base:bottom,eaves:e,rise,wall})
    g.cut(0,9.991,2.376,1.86)
    // The gable replaces the backing skin. Keep the course beneath
    // its projected sill continuous across the full elevation.
    f.cut(x,(bottom+10.94)/2,w,10.94-bottom)
    const plan=[[-1.241,0],[-.421,.322],[.421,.322],[1.241,0]]
    const arris=.322/(Math.hypot(.82,.322)+.82)
    for(let i=0;i<3;i++){
      const [a,b]=plan[i],[u,v]=plan[i+1],width=Math.hypot(u-a,v-b)
      const cheek=g.elevation('facet-'+i,face(g,(u+a)/2,(v+b)/2,Math.atan2(b-v,u-a)),{width,base:bottom,top:11.06,wall,skin:true})
      lights(cheek,'light',0,9.129,width-.048,1.754,1,{rise:.157,round:true})
      for(const y of [9.011,11.023])cheek.moulding({y,profile:drip,colour:light,mitres:[i?arris:0,i===2?0:arris]})
    }
    flower(g,0,11.784,.048,.276)
    verge(g,0,e,w,rise)
    const draw=mouldings(f,790)
    for(const sign of sides){
      const u=x+sign*w/2
      draw(cutStone,[u,10.94,.043],[u,e,.043],[u,e,-.262],[u,10.94,0])
      const point=(a,y,z)=>[k*a,y,k*(4.8+z)]
      scott.faces.push([point(u,e,.05),point(u,e,-.262),point(x,e+rise,-2.235),point(x,e+rise,.05)])
    }
  }
  for(const k of sides){
    const f=k>0?scott.front:scott.back
    for(const y of [1.517,4.42,7.858,8.96])f.moulding({y,profile:y===8.96?cornice:drip,colour:light,mitres:k>0?[0,1]:[1,0]})
    for(const i of [-1,0,1]){
      const x=i*pitch
      relieving(f,x)
      for(const j of sides){
        f.opening({id:'cellar-'+i+j,x:x+j*.774,y:.706,width:.606,height:.861,kind:'fixed',lights:3,rows:1,trim:iron})
        lights(f,'lower-'+i+j,x+j*.881,1.991,1.632,2.242)
        lights(f,'upper-'+i+j,x+j*1.586,5.387,1.389,2.282)
        for(const y of [1.691,4.882,8.537])flower(f,x+j*2.136,y,.057,.231,true)
      }
      dormer(f,x,k,i)
    }
    for(const i of [-1.422,-.5,.5,1.422]){
      const x=i*pitch
      downpipe(f,{path:[[x,10.595,.256],[x,9.35,.256],[x,9.227,.367],[x,8.802,.367],[x,8.604,.272],[x,.177,.272],[x,.082,.39]]})
      for(const y of [2.352,4.05,6.04,7.535,9.113]){
        f.box(x,y,.223,.516,.172,.143,iron)
        for(const j of sides)f.ball(x+.19*j,y,.31,.041,.047,.033,light)
      }
    }
  }
  for(const y of [1.517,4.42,7.858,8.96])scott.ends[1].moulding({y,profile:y===8.96?cornice:drip,colour:light,mitres:[1,1]})
  lights(scott.ends[1],'attic',0,11.28,1.354,1.812)
  for(const j of sides)for(const y of [5.38,8.64])lights(scott.ends[1],'return-'+j+y,j*2.387,y,1.355,1.991)
  for(const j of sides)scott.stack(j*pitch/2,16.532,4)
  scott.finish()

  // No. 7's shop and No. 8's carriage entrance are in the auction
  // particulars. The latter occupies the south end of the longer plot
  // as drawn here. Neither the fascia lettering nor its stock is known.
  function sash(f,id,x,y,width,height,lights=3){
    f.opening({id,x,y,width,height,kind:'sash',rows:4,lights,trim:material('paint','#e2d9bb')})
    f.box(x,y+height/2+.116,.035,width+.251,.188,.128,light)
  }
  for(const [id,z,Z,n,finish] of [['7',-89.33,-81.1,3,material('brick','#a2715b')],['8',-109.47,-89.33,6,material('render','#c7b999')]]){
    const house=range(id,-4.3,7.72,z,Z,9.21,3.71,true,finish)
    const step=(Z-z)/n
    for(const f of [house.front,house.back]){
      f.moulding({y:3.911,profile:drip,colour:light})
      f.moulding({y:8.855,profile:cornice,colour:light})
      for(let i=0;i<n;i++){
        const x=(i+.5-n/2)*step
        sash(f,'first-'+i,x,5.277,1.24,1.921)
        sash(f,'second-'+i,x,7.653,1.169,1.454)
        if(f===house.front&&id==='7')continue
        if(i===(f===house.front?n-1:1)){
          if(f===house.front)gate(f,{id:'yard',width:2.413,height:3.247,spring:2.588,x})
          else f.door({id:'yard',x,width:1.084,height:2.314})
        }else sash(f,'parlour-'+i,x,1.932,1.393,2.071)
      }
      downpipe(f,{path:[[f.w/2-.211,8.701,.221],[f.w/2-.211,.186,.221],[f.w/2-.211,.101,.338]]})
    }
    if(id==='7'){
      house.front.shop({id:'shop',x:.957,width:5.698,entry:-1,lights:4,style:'oak',tint:'#584132'})
      house.front.door({id:'passage',x:-2.931,width:1.167,height:2.446,fanHeight:.482,paint:'#43433a'})
    }
    for(const j of sides)house.stack(j*((Z-z)/2-1.267),14.321)
    house.finish()
  }

  // Yard buildings follow the OS returns. Work windows face the yards,
  // masonry party ends remain blind. Door locations are inferred.
  function service(id,x,X,z,Z,y,rise,north,n,doors,storeys=2){
    const shell=range(id,x,X,z,Z,y,rise,north,material('rubble','#b9a47f'))
    for(const f of [shell.front,shell.back]){
      const step=f.w/n
      for(let i=0;i<n;i++){
        const u=(i+.5-n/2)*step
        for(let j=0;j<storeys;j++){
          if(!j&&doors.includes(i))f.door({id:'door-'+i,x:u,width:1.183,height:2.324,kind:'boarded'})
          else if(id==='lodging')lights(f,'room-'+i+'-'+j,u,1.063+3.869*j,1.468,1.944)
          else f.opening({id:'room-'+i+'-'+j,x:u,y:(j+.54)*y/storeys,width:Math.min(1.523,step*.545),
            height:Math.min(1.798,y/storeys*.52),kind:'casement',lights:2,rows:4})
        }
      }
      f.moulding({y:.477,profile:drip,colour:dark,returns:[.25,.25]})
      if(storeys>1)f.moulding({y:y/2,profile:drip,colour:light})
      downpipe(f,{path:[[f.w/2-.306,y-.405,.257],[f.w/2-.306,.156,.257]]})
    }
    if(id==='lodging')shell.stack(2.9,y+rise+1.282,2,-(Z-z)/4)
    else if(storeys>1)shell.stack(0,y+rise+1.282,2)
    shell.finish()
    return shell
  }
  service('shop-yard',7.72,19.86,-89.33,-83.42,4.6,2.37,false,4,[2],1)
  service('yard',7.72,19.86,-109.47,-103.56,4.6,2.37,false,4,[1,3],1)
  service('stable',34.6,43.5,-107,-94,4.05,2.96,true,4,[0,2],1)
  service('east',31.84,39.6,-88.43,-67,7.61,3.09,true,6,[0,4])
  service('link',39.6,54.21,-75.5,-68.33,6.36,2.85,false,4,[1])
  service('return',49.12,54.21,-68.33,-56.18,6.36,2.61,true,4,[2])
  service('kitchens',32.44,40.12,-54,-26,7.56,3.25,true,7,[1,5])
  service('service',40.12,47,-44.2,-26,6.53,2.57,true,5,[1,3])
  service('court',3.15,9.51,-45.25,-37.83,8.17,3.23,true,2,[0])

  // The red gate is set in the wall, south of Scott. POX0131339
  // shows the stepped battlements and twin gables behind it.
  const lodge=service('lodging',-4.51,9.52,-37.83,-26,8.17,2.686,false,4,[2])
  for(const [i,f] of lodge.ends.entries()){
    for(const y of [1.26,4.912,7.278]){
      if(i===3&&y<4)continue
      lights(f,'side-'+y,0,y,1.148,1.776,1)
      order.label(f,{spring:y+1.874,width:1.357,drop:.231})
    }
    flower(f,0,9.724,.081,.347)
    f.box(0,9.714,.034,.432,.432,.123,dark,0,pi/4)
    f.cyl(0,10.986,0,.041,.128,.433,light,8)
  }
  const breast=face(p,-4.51,-31.915,-R)
  breast.box(0,5.36,.34,1.372,12.37,.713,wall)
  for(const k of sides){
    breast.cyl(.347*k,11.667,.306,.361,.361,1.804,wall,8)
    for(const y of [12.287,12.504])breast.cyl(.347*k,y,.306,.397,.413,.111,light,8)
    breast.cyl(.347*k,12.578,.306,.249,.249,.02,iron,8)
  }
  const red=face(p,-5.48,-55.43,-R+.055)
  const panel=face(red,3.148,0)
  const trace=stoneTrace(mouldings(panel,840))
  const arch=archPath(0,3.024,1.807,1.081,true,24)
  const redPaint=new Color('#973d34')
  for(let i=1;i<arch.length;i++){
    const [x,y]=arch[i-1],[u,v]=arch[i]
    trace.plane(cutStone,0,[[x,y],[x,4.106],[u,4.106],[u,v]])
    trace.plane(cutStone,-.492,[[x,y],[x,4.106],[u,4.106],[u,v]])
    trace.plane(redPaint,-.081,[[x,-.72],[x,y],[u,v],[u,-.72]])
    if(i%3===1)panel.box(x,y/2-.35,-.055,.021,y+.7,.045,'#692d24')
  }
  panel.box(0,1.151,-.315,3.614,3.746,.353,'#612e25')
  const draw=mouldings(panel,840)
  section([[-1.807,-.7],...arch,[1.807,-.7]],[[0,-.483],[0,.027],[.056,.088],[.123,.088],[.16,.032],[.213,.127],[.292,.127],[.322,-.012]],(...q)=>draw(cutStone,...q))
  for(const k of sides){
    panel.box(k*.891,2.416,-.019,1.773,.087,.104,redPaint)
    for(let i=0;i<7;i++)panel.ball(k*(i+.5)*.246,2.409,.042,.025,.025,.022,iron)
  }
  for(const [a,b,top] of [[0,1.341,4.92],[4.955,6.296,4.92],[6.296,17.627,3.635]]){
    const w=b-a
    red.box((a+b)/2,top/2-.65,-.246,w,top+1.3,.492,wall)
  }
  red.box(3.148,4.512,-.246,3.614,.816,.492,wall)
  red.obstacle(8.813,-.246,17.626,.492,0)
  order.battlement(red,{from:[0,4.92],to:[6.296,4.92],low:.338,high:.829,depth:.47,count:6})
  order.battlement(red,{from:[6.296,3.635],to:[17.627,3.635],low:.448,high:.972,depth:.47,count:10})
  order.finish()
}
