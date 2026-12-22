import {face,sides} from '../../architecture/range.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {crown} from './marketJoinery.js'
import {material} from '../../architecture/materials.js'
import {streetHouse,sash,slateRoof,storeyLight} from '../../architecture/streetHouse.js'

// Oxford History, The High, north 19–23 and 24–31. Salter's 1772 survey
// gives the unequal division of 19/20 and 4.75 m for 21. The view west
// before the 1908 demolition shows awnings and the old end by Amsterdam
// Passage. The later OS revision carries the replacement college wing.
// 1901 occupiers, including Lunn at 23 (JOJ, 19 Dec 1899), before he
// moved next door. Shepperd used both shops under different roof lines.
const render=tint=>material('render',tint)
const fronts=[
  {id:'high-street/19-20',to:[513.25,269.88],depth:8.23,eaves:12.84,bays:4,wall:render('#cda89e'),
    dentils:true,storeys:[{...sash,height:2.361},sash,{...sash,height:1.341}],shops:[
      {id:'shop-19',width:3.74,name:'L. E. FRENCH',tint:'#523638',trade:'hats',entry:1},
      {id:'shop-20',name:'SHEPPERD BROTHERS',tint:'#303433',trade:'robes',entry:-1}]},
  {id:'high-street/21',to:[517.86,268.74],eaves:13.16,bays:2,wall:render('#c9b28c'),
    dentils:true,storeys:[sash,sash,{...sash,height:1.375}],shop:{id:'shop-21',name:'ROBE MAKERS',tint:'#303433',trade:'robes',entry:1}},
  {id:'high-street/22',to:[522.9,267.48],eaves:10.05,bays:2,wall:render('#d7c9ae'),mansard:true,
    storeys:[sash,sash],shop:{id:'shop-22',awning:true,name:'E. BASSETT',tint:'#43534a',trade:'drugs',entry:-1}},
  {id:'high-street/23',to:[528.08,266.2],eaves:12.86,bays:2,wall:render('#d59f8b'),
    storeys:[sash,sash,{kind:'projection'}],attic:3,shop:{id:'shop-23',name:'COLIN LUNN',tint:'#57382d',trade:'cigars',entry:1}},
  {id:'high-street/24-25',to:[544.06,262.37],eaves:11.28,bays:6,wall:render('#cabcaa'),
    storeys:[sash,sash],shops:[{id:'shop-24',width:8.21,awning:true,name:'RYMAN & CO.',tint:'#363f39',trade:'prints',entry:1},
      {id:'shop-25',awning:true,name:'PRINTSELLERS',tint:'#363f39',trade:'prints',entry:-1}]},
  {id:'high-street/26',to:[548.04,261.46],eaves:10.16,bays:2,wall:render('#d4c5ac'),
    storeys:[sash,sash],shop:{id:'shop-26',name:'A. E. STEW',tint:'#433747',trade:'wool',entry:-1}}
]
export const highBrasenoseIds=fronts.map(plot=>plot.id)

export function highBrasenose(only){
  for(const [i,plot] of fronts.entries()){
    if(only&&plot.id!==only)continue
    const from=i?fronts[i-1].to:[503.1,272.4]
    const number=plot.id.slice('high-street/'.length)
    const roof={...slateRoof,rise:2.48,stacks:plot.bays>3?[-1,1]:[1],parapet:!plot.mansard}
    const {front,model}=streetHouse({depth:11.95,...plot,period:1901,from,roof,cornice:true,
      source:'Oxford History, The High, north '+number+' and 24–31, pre-1908 view west. OS 25-inch. Nos 19–23 surviving elevations (2018, 2025) and Lunn advertisement, JOJ 19 Dec 1899.',
      inferred:'Depths, shop paint, signs, stock and the lost frontage divisions east of 23.'})
    const h=plot.eaves,w=front.w,pitch=(h-3.61)/plot.storeys.length
    if(plot.mansard)bassettRoof(model,front,h,w)
    if(plot.attic){
      for(let k=-1;k<=1;k++)storeyLight(front,2,k+1,{...sash,x:k*1.284,y:h-pitch/2,width:1.105,height:1.529})
    }
    if(plot.dentils)crown(front,0,h-.217,.063,w,true)
    for(const [j,light] of plot.storeys.entries()){
      if(light.kind==='projection')continue
      const height=light.height??Math.min(pitch*.696,2.341)*(j===plot.storeys.length-1?.844:1)
      const width=Math.min(1.314,w/plot.bays*.608)
      for(let k=0;k<plot.bays;k++){
        const x=w*((k+.5)/plot.bays-.5),y=3.61+(j+.5)*pitch
        if(!j&&i!==0)crown(front,x,y+height/2+.029,.023,width+.333)
        if(i===0&&j===1)for(const d of sides)front.box(x+d*(width/2-.041),y-height/2-.176,.067,.132,.166,.169,'#e1dacb')
        if(i<4){
          for(const d of sides)front.box(x+d*(width/2+.045),y,.019,.082,height+.063,.098,'#e6dfcb')
          if(j||!i)front.box(x,y+height/2+.041,.019,width+.17,.082,.098,'#e6dfcb')
        }
      }
    }
  }
}

// No.22, Oxford History photograph 2018. Steep slate cheeks flanking a
// paired flat-headed dormer. The break and the depth of the return behind
// it are estimates from the exposed pitch between the taller neighbours.
function bassettRoof(model,f,h,w){
  const slate='#555963',lead='#797c79',r=w/2,b=1.018,y=h+1.81
  const faces=[[[-r,y,-.807],[r,y,-.807],[r,h+2.48,-5.975],[-r,h+2.48,-5.975]]]
  for(const k of sides){
    const l=k<0?-r:b,u=k<0?-b:r
    faces.push([[l,h+.09,.012],[u,h+.09,.012],[u,y,-.807],[l,y,-.807]])
    f.box(k*.996,h+.936,-.443,.103,1.733,.874,lead)
    f.beam(k*(r-.035),h+.089,.014,k*(r-.035),y,-.807,.108,lead)
  }
  roofPlanes(f,{faces,colour:slate,thickness:.086})
  f.box(0,y+.046,-.428,2.144,.086,.911,lead)
  f.box(0,h+.91,-.394,1.966,1.807,.582,'#e3ded1')
  const attic=model.elevation('dormer-1',face(f,0,-.087),{width:2.033,base:h,top:y})
  for(const k of sides)attic.opening({id:k<0?'left':'right',kind:'sash',x:k*.466,y:h+.93,width:.839,
    height:1.437,lights:2,rows:2})
  crown(f,0,y-.078,.009,2.151)
}
