import {site} from '../core/site.js'
import {facingDepth} from '../core/facade.js'
import {gableFace} from '../architecture/gable.js'
import {building} from '../architecture/building.js'
import {material} from '../architecture/materials.js'
import {face,pitch,pi,sides,slate} from '../architecture/range.js'
import {portals} from '../architecture/portal.js'

// Lincoln, west fronts, c.1905. POX0064486 (1900–10) and POX0070124
// (1900–05) look north past the oriel, before the new Rector's Lodgings.
// POX0104365 for the court dormers. NHLE 1369669 dates the crenellation
// to 1824 and removal from the gate tower to 1966. Street View June 2022
// 4JM-ajMJAWfB0pJsgG18bQ and GCafqEUlpSSAxH1_KqNtVg for aperture groups.
const stone='#c9b693',trim='#d7c8a9',shadow='#9c896d',wall=material('ashlar',stone)

function light(f,id,x,y,n,height=1.98,width=n*.755+.14){
  f.opening({id,x,y,width,height,kind:'square',lights:n,rows:4,bars:1,trim:material('ashlar',trim)})
  const top=y+height/2+.112
  f.box(x,top,.069,width+.432,.102,.252,shadow)
  for(const k of sides){
    const end=x+k*(width/2+.154)
    f.box(end,top-.205,.058,.113,.444,.233,trim)
    f.box(end+k*.062,top-.41,.084,.237,.125,.292,shadow)
  }
}

function battlements(f,h,count){
  const w=f.w,step=w/(count-.5)
  f.box(0,h+.334,0,w,.786,.396,wall)
  f.box(0,h+.718,0,w,.112,.46,trim)
  f.box(0,h-.134,.114,w,.14,.366,shadow)
  for(let i=0;i<count;i++){
    const x=(i-(count-1)/2)*step
    f.box(x,h+1.059,0,step*.5,.682,.396,wall)
    f.box(x,h+1.435,0,step*.5+.072,.104,.47,trim)
  }
}

function chimney(f,x,h,i){
  const y=h+3.99+(i%2)*.576
  f.box(x,(h+y)/2,-1.031,.759,y-h+.36,.884,wall)
  for(const [a,w] of [[-.713,.863],[-.205,.99],[0,1.073]])f.box(x,y+a,-1.031,w,.152,w+.078,trim)
  f.box(x,y+.332,-1.031,.551,.522,.651,stone)
  f.flue(x,y+.593,-1.031)
}

function gableEnd(model,s,w,h,depth,rise){
  const end=face(s,w/2,-depth/2,pi/2)
  gableFace(end,{width:depth,base:h,eaves:h,rise,wall})
  const f=model.elevation('garden',end,{width:depth,base:0,top:h+rise})
  f.bay({id:'oriel',x:0,width:3.616,frontWidth:1.862,projection:.97,base:2.234,top:6.64,
    tiers:[{y:3.472,height:1.752},{y:5.435,height:1.795}],lights:2,returnLights:2,
    joinery:'square',bars:0,rows:3,surround:stone,trim,courses:[2.312,6.64]})
  for(const k of sides){
    const a=face(end,k*1.369,.485,k*Math.atan2(.97,.877))
    for(const p of [a,face(end,k*.465,.97)]){
      const width=p===a?1.307:.931
      p.box(0,7.278,.034,width,.108,.198,trim)
      for(let i=-2;i<=2;i++)p.box(i*width/5,6.995,.036,.061,.555,.111,trim)
    }
    for(let i=0;i<4;i++){
      const x=(i+.5)*depth/8,y=h+(3.5-i)*rise/4
      end.box(k*x,y+.24,.047,depth/8,.772,.421,wall)
      end.box(k*x,y+.641,.049,depth/8+.06,.113,.49,trim)
    }
  }
  light(f,'attic',0,8.952,2,1.827)
}

export function lincolnTurl(){
  // Same survey axes as the two courts. Each gate retains the surveyed
  // centre and its full 2.66 m opening through to the quad.
  const m=site(0,0,442.15,166.33,-.288),portal=portals({stone,trim})
  function range(id,left,right,setback,depth,h,rise,openings,stacks,count,gate){
    const w=right-left,mid=(left+right)/2
    const s=face(m,setback,mid,-pi/2)
    const model=building(s,{id:'lincoln/'+id,period:1905,width:w,depth,eaves:h,wall,
      roof:{kind:rise?'pitched':'flat',rise,cover:slate},
      source:'NHLE 1369669. POX0064486, POX0070124 and POX0104365. OS 25-inch street line.',
      inferred:'Stone weathering, mouldings, parapet heights, shaft spacing, vault depth and court openings.'})
    const f=model.elevation('front',s,{base:-1,skin:true})
    const rear=model.elevation('court',face(s,0,-depth,pi),{base:-1,skin:true})
    const top=gate?gate.height:0
    for(const [a,b] of gate?[[left,gate.at-1.33],[gate.at+1.33,right]]:[[left,right]]){
      const x=(a+b)/2-mid
      s.box(x,(h-1)/2,-depth/2,b-a,h+1,depth-2*facingDepth,wall)
      s.block(x,-depth/2,b-a,depth)
      f.box(x,.314,.082,b-a,.839,.305,stone)
      f.box(x,.758,.137,b-a,.113,.345,shadow)
    }
    if(gate){
      const x=gate.at-mid
      s.box(x,(h+top)/2,-depth/2,2.66,h-top,depth-2*facingDepth,wall)
      f.cut(x,(top-1)/2,2.66,top+1)
      rear.cut(-x,(top-1)/2,2.66,top+1)
      portal(f,{id:'passage',x,width:2.66,depth,height:top,gates:true,spring:top-1.067})
      f.box(x,top+.529,.103,3.932,.161,.385,trim)
    }
    battlements(f,h,count)
    battlements(rear,h,count)
    if(rise){
      pitch(s,0,h,-depth/2,w,depth,rise,slate,wall,id==='chapel-west'?[-1]:sides)
    }else{
      for(const k of sides){
        const side=model.elevation('return-'+k,face(s,k*w/2,-depth/2,k*pi/2),{width:depth,base:9,top:h})
        battlements(side,h,6)
        for(const j of sides)light(side,'slit-'+j,j*1.38,11.668,1,1.376,.535)
      }
      s.box(0,h+.021,-depth/2,w,.133,depth,'#757572')
    }
    for(const [i,[at,n]] of openings.entries()){
      const x=at-mid
      for(const [j,y] of [1.969,5.739].entries()){
        light(f,'bay-'+i+'-'+j,x,y,n,j?2.219:1.846)
        if(!j&&i===1)rear.door({id:'stair',x:-x,width:1.154,height:2.452})
        else rear.opening({id:'court-'+i+'-'+j,x:-x,y,kind:'square',width:n*.74+.215,height:1.696,lights:n,rows:4,bars:1})
      }
      if(i%2===0){
        rear.box(-x,h+1.038,-1.721,1.397,1.827,2.399,wall)
        rear.gable(-x,h+1.892,-1.721,2.464,.636,1.432,wall,pi/2)
        rear.box(-x,h+1.493,-.498,.833,.738,.058,'#414948')
        for(const k of sides)rear.box(-x+k*.369,h+2.209,-1.681,1.044,.114,2.712,slate,0,-k*.739)
      }
    }
    stacks.forEach((at,i)=>chimney(f,at-mid,h,i))
    if(id==='chapel-west')gableEnd(model,s,w,h,depth,rise)
    return f
  }
  range('front-north',0,14.605,0,7.3,7.62,3.02,[[2.02,2],[5.77,2],[9.41,2],[12.94,2]],[3.76,10.92],11)
  const t=range('gate',14.605,19.895,-.32,7.94,14.51,0,[],[],4,{at:17.25,height:3.59})
  light(t,'chamber',0,6.382,2,2.479,1.991)
  t.opening({id:'niche',kind:'pointed',x:0,y:11.27,width:.869,height:1.839,lights:1,rows:3,rise:.419})
  for(const k of sides){
    t.box(k*2.452,7.094,.089,.419,14.831,.389,trim)
    t.box(k*2.452,11.179,.303,.608,.269,.632,shadow)
    t.cyl(k*1.52,11.425,.213,.151,.239,1.161,shadow,6)
  }
  range('front-south',19.895,34.4,0,7.3,7.62,3.02,[[21.448,2],[24.592,1],[27.827,1],[32.16,2]],[22.61,28.915],11)
  range('chapel-west',34.4,62.46,1.365,7.55,7.91,3.51,
    [[35.897,2],[38.676,1],[44.172,1],[46.72,2],[49.623,1],[52.497,1],[56.337,2],[60.387,2]],
    [36.159,43.66,51.452,59.223],20,{at:41.28,height:3.36})
}
