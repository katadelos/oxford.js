import {building} from '../../architecture/building.js'
import {material} from '../../architecture/materials.js'
import {crossGable} from '../../architecture/gable.js'
import {facetedBay,cantedPlan} from '../../architecture/masonry/facetedBay.js'
import {run,face,gradedSill,pitch,stack,slate,sides,pi} from '../../architecture/range.js'
import {retain} from '../../core/placement.js'
import {forecourt,kitchen,rain,flags,stock,common,dress} from './stClementsHouses.js'

// Headington SP5206, 25-inch. Ten garden strips, not nine equal lots.
// Street View June 2008 (1727.75,454.57), May 2022 (1713.18,439.11)
// and March 2026 (1700.75,422.05). The two lights in the first floor
// pick up the two in the face of the bay. A single attic light above.
// Each pair shares the eaves between the two pointed entrance heads.
const wall=material('brick','#b29668'),paint=material('paint','#e4decb')
const depth=6.5,eaves=5.82,rise=2.29
function lancet(f,id,x,y,width,height,rise){
  f.opening({id,x,y,width,height,kind:'pointed',lights:1,rows:2,bars:0,rise,trim:paint})
}

function gable(f,id,x,width){
  const h=2.047
  const g=crossGable(f,id,{x,width,eaves,rise:h,depth:depth/2,wall,cover:slate,coping:paint})
  lancet(g,'attic',0,6.596,.79,1.281,.448)
  const barge=retain(g,'bargeboard')
  for(const k of sides){
    // Pierced edge below the white verge, visible from the threshold.
    const tip=width/2*k
    for(let j=1;j<12;j++){
      const u=j/12,y=eaves+h*(1-u)
      barge.beam(tip*(u-.045),y+.117,.072,tip*u,y-.076,.072,.055,paint)
      barge.beam(tip*u,y-.076,.072,tip*(u+.045),y-.053,.072,.055,paint)
    }
  }
  g.cyl(0,eaves+h+.217,.05,.027,.052,.437,paint,6)
}

function parlour(model,f,id,x,width){
  const g=face(f,x,0),top=2.722,frontWidth=1.716
  const bay=facetedBay(model,g,{id,base:-.73,top,wall,plan:cantedPlan({width,frontWidth,projection:.818}),
    roof:{colour:slate,out:.103,ridge:[[-.687,3.219,0],[.687,3.219,0]],thickness:.103,
      hip:{material:'#796755',width:.066}}})
  for(const k of sides){
    lancet(bay.front,'front-'+k,k*.394,1.676,.642,1.787,.466)
    lancet(bay.leaves[1+k],'side',0,1.676,.608,1.787,.453)
    lancet(f,id+'-upper-'+k,x+k*.554,4.296,.828,1.682,.581)
    f.box(x+k*.554,3.402,.028,.956,.101,.276,dress)
  }
  bay.band(.723,dress,[[0,-.066],[.059,-.049],[.081,.046],[0,.065]])
  f.obstacle(x,.387,width-.311,.774)
}

export function glebeStreet(){
  const from=[1722.07,462.87],to=[1689.9,430.69],s=run(...from,...to)
  const model=building(s,{id:'st-clements/glebe-street',period:1905,from,to,width:s.w,depth,eaves,wall,
    source:'OS 25-inch Headington, ten plots. Glebe Street, Street View Jun 2008, May 2022, Mar 2026.',
    inferred:'Party lines under printing, barge pattern, paint, sill levels and back elevations.',
    roof:{kind:'pitched',rise,cover:slate}})
  s.box(0,(eaves-1)/2,-depth/2,s.w,eaves+1,depth-.32,wall)
  s.block(0,-depth/2,s.w,depth)
  pitch(s,0,eaves,-depth/2-.084,s.w,depth-.168,rise,slate,wall)
  const front=model.elevation('front',s,{base:-1,skin:true})
  const rear=model.elevation('rear',face(s,0,-depth,pi),{base:-1,skin:true})
  const divisions=[0,9.25,17.75,27.75,36.5,s.w],pipes=[]
  for(let j=0;j<divisions.length-1;j++){
    const w=(divisions[j+1]-divisions[j])/2,party=divisions[j]+w-s.w/2
    pipes.push(party)
    const eave=face(front,party,0)
    eave.w=2.968
    rain(eave,eaves,[0])
    stack(s,party,eaves+rise-.29,-depth/2,4,stock)
    for(const k of sides){
      const i=2*j+(k+1)/2,id='house-'+(i+1),x=party+k*w/2
      const door=party+k*.794,centre=x+k*.742,width=w-1.484
      const sill=gradedSill(front,door,1.003,.145)
      model.part(id,{kind:'house',x,y:eaves/2,width:w,height:eaves,door,window:centre})
      front.door({id:id+'-door',x:door,sill,width:1.003,height:2.063,z:-.102,paint:'#293d36'})
      lancet(front,id+'-fan',door,sill+2.454,1.135,.731,.593)
      parlour(model,front,id+'-bay',centre,Math.min(2.813,width-.113))
      gable(front,id+'-gable',centre,width)
      forecourt(front,x,w,-k,door,2.084,false)
      const step=-x-k*w*.218
      rear.door({id:id+'-yard',x:step,width:.912,height:2.037,kind:'boarded',sill:gradedSill(rear,step,.912)})
      rear.opening({id:id+'-back',x:-x,y:4.165,width:1.142,height:1.398,kind:'sash',lights:2,rows:2})
      kitchen(model,rear,id,-x,k,w,3.25,stock)
      flags(rear,step,.134,3.72,1.005)
      const end=[6,9,12,14,16,17,18,18,19,20][i],edge=-x+w/2
      rear.box(edge,.36,end/2,.164,1.985,end,common)
      rear.box(edge,1.395,end/2,.211,.103,end,dress)
      rear.obstacle(edge,end/2,.164,end)
    }
  }
  rain(rear,eaves,pipes.map(x=>-x))
}
