import {Color} from 'three'
import {material} from '../../architecture/materials.js'
import {face,pi,sides,stone,oak} from '../../architecture/range.js'
import {sash,slateRoof} from '../../architecture/streetHouse.js'
import {entablature,pediment} from '../../architecture/classical/portico.js'
import {consoleBracket} from '../../architecture/ornament/relief.js'
import {mouldings,repeatRelief} from '../../architecture/nearby.js'
import {section,archPath} from '../../architecture/profiles.js'
import {stoneTrace} from '../../architecture/stoneTrace.js'

const honey='#b7a07e',lime='#d2bb97',dress=new Color(lime)
const rusticated=material('ashlar',honey)
const edge=[[0,-.02],[0,.064],[.022,.093],[.05,.086],[.067,.057],[.098,.057],[.119,.113],[.146,.113],[.164,-.014]]
export function architrave(g,w,b,t,colour=dress){
  const draw=mouldings(g,380)
  section([[-w/2,b],[-w/2,t],[w/2,t],[w/2,b]],edge,(...p)=>draw(colour,...p))
}

// A ring of wedge-shaped stones above each recessed arch. Return the
// joints to the wall plane so they still read from the Magpie Lane end.
function archRing(g,r){
  const draw=mouldings(g,480),spring=2.532
  for(let i=0;i<11;i++){
    const point=(t,d,z)=>[-Math.cos(t*pi/11)*d,spring+Math.sin(t*pi/11)*d,z]
    const z=i===5?.222:.171,h=r+(i===5?.327:.274)
    const ring=d=>[point(i+.013,r,d),point(i+.013,h,d),point(i+.987,h,d),point(i+.987,r,d)]
    const a=ring(z),b=ring(-.007)
    draw(dress,...a)
    for(let j=0;j<4;j++)draw(dress,a[j],b[j],b[(j+1)%4],a[(j+1)%4])
  }
  section(archPath(0,spring,r-.022,r-.022,false),[[0,-.027],[0,.108],[.035,.147],[.061,.162]],
    (...p)=>draw(dress,...p))
}

function arcade(f,n){
  const pitch=f.w/n,r=pitch*.297,spring=2.532
  const bays=Array.from({length:n},(_,i)=>({x:(i-(n-1)/2)*pitch}))
  repeatRelief(f,bays,g=>archRing(g,r))
  for(const [i,{x}] of bays.entries()){
    const door=i===n-1&&n===5
    if(door)f.door({id:'bank-door',x,width:2*r,height:spring-.1,sill:.1,paired:true,paint:oak,
      kind:'panelled',fanlight:'round',fanHeight:r})
    else{
      const b=.483,t=spring+r
      f.opening({id:'bank-'+(i+1),kind:'fan',x,y:(b+t)/2,width:2*r,height:t-b,
        lights:3,rows:4,trim:material('paint','#4c3f32')})
      f.box(x,.438,.085,2*r+.095,.084,.259,lime)
      f.box(x,-.059,.046,2*r,.917,.139,stone)
    }
    for(let j=0;j<10;j++){
      const y=(j+.5)*spring/10
      for(const k of sides){
        const w=pitch/2-r
        f.box(x+k*(r+w/2),y,.062,w-.004,spring/10-.014,.171,rusticated)
      }
    }
    if(n===4){
      const g=face(f,x,0),draw=mouldings(g,490)
      const arc=archPath(0,5.503,.674,.674,false)
      stoneTrace(draw).plane(new Color('#a99272'),.013,arc)
      section(arc,edge,(...p)=>draw(dress,...p))
    }
  }
  if(n===4)f.box(0,5.509,.063,f.w,.066,.163,lime)
}

// Oxford History 092_093_in_2023. Four 1775 bays with blind heads,
// then five 1798 bays with alternating segmental and triangular hoods.
// Barclay & Company from 1900. Lettering, joinery and depths inferred.
export function oldBank(premises){
  const shared={period:1911,source:'Oxford History 92–93, list 1047250, 2023 photograph. Barclay & Company from 1900.',
    depth:12.169,wall:material('ashlar',stone),roof:{...slateRoof,rise:2.533,stacks:[1]}}
  for(const site of [
    {id:'high-street/93',from:[645.41,255.25],to:[636.08,256.88],bays:4,eaves:11.935,
      storeys:[{...sash,y:4.639,height:1.666},{...sash,y:7.542,height:1.734},{...sash,y:10.624,height:1.453}]},
    {id:'high-street/92',from:[656.77,253.13],to:[645.41,255.25],bays:5,eaves:13.435,
      storeys:[{...sash,y:4.947,height:2.226},{...sash,y:8.38,height:1.994},{...sash,y:11.921,height:1.557}]}
  ]){
    const {front:f}=premises({...shared,...site}),n=site.bays,w=f.w
    arcade(f,n)
    const main=n===5
    entablature(f,{width:w,y:3.53,height:.258,depth:.167,dentils:.139,colour:honey})
    entablature(f,{width:w,y:main?10.02:8.962,height:.583,depth:.19,dentils:.152,modillions:main?.677:0,colour:honey})
    entablature(f,{width:w,y:site.eaves-.391,height:.328,depth:.094,colour:lime})
    f.box(0,main?7.079:6.502,.054,w,.089,.174,lime)
    const brackets=[]
    for(let i=0;i<n;i++){
      const x=w*((i+.5)/n-.5),g=face(f,x,0)
      for(const [j,{y,height}] of site.storeys.entries()){
        if(j===2)continue
        architrave(g,1.326,y-height/2,y+height/2)
      }
      if(main){
        pediment(g,{y:6.335,z:.214,width:1.961,rise:.37,depth:.223,round:i%2===1,colour:lime,stonework:honey})
        for(const k of sides)brackets.push({x:x+k*.828})
      }else{
        g.box(-w/8+.089,10.74,.056,.178,2.433,.166,lime)
      }
    }
    if(main){
      repeatRelief(f,brackets,g=>consoleBracket(g,{y:5.77,z:.083,size:.56,colour:honey}))
      f.sign('BARCLAY  &  COMPANY',0,3.435,.211,w*.48,.193,'#705846','#e2cca0')
    }
  }
}
