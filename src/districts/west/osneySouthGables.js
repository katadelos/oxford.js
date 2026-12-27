import {run,face,gradedSill,groundLevel,iron,slate,pi,pitch,stack,sides} from '../../architecture/range.js'
import {building} from '../../architecture/building.js'
import {pairedTerrace} from '../../architecture/terrace.js'
import {gableFace} from '../../architecture/gable.js'
import {material} from '../../architecture/materials.js'
import {facingDepth} from '../../core/facade.js'
import {scullery} from './osneyWest.js'
import {islandRow,islandGarden} from './osneyIslandRows.js'

// OS SP 502 059. The southern plate changes revision at the school.
// Use the later street pattern, including the 1908 Doyley return.
// The garden lengths vary towards the stream. Keep the boundary
// independent of the roof, particularly behind the eastern ten.
const stone=material('ashlar','#d1c2a4'),stock=material('brick','#b8a076')
const red=material('brick','#9b4936'),trim='#e2d9c6',blue='#575353'
const paint=['#384837','#35445a']
function light(f,id,x,y,width,height,bars=1){
  f.opening({id,x,y,width,height,kind:'sash',lights:bars,rows:2,sill:stone,trim})
}

function garden(f,x,w,k,g,entry,last){
  const y=groundLevel(f,x,g),m=x-k*.747,L=w-1.494
  f.box(m,y-.104,g/2,L,.313,g,'#747849')
  f.box(entry,y-.094,g/2,1.024,.332,g,'#a76b4e')
  for(const side of sides)f.box(entry+side*.528,y+.061,g/2,.074,.047,g,'#57433c')
  f.box(m,y+.214,g,L,.96,.215,stone)
  f.box(m,y+.742,g,L+.057,.12,.315,blue)
  f.block(m,g,L,.247,false)
  const post=x+k*(w/2-1.44)
  f.box(post,y+.41,g,.269,1.21,.302,stone)
  f.box(post,y+1.044,g,.328,.118,.362,blue)
  for(const u of last?[x-w/2,x+w/2]:[x-w/2]){
    f.box(u,y+.22,g/2,.137,.885,g,red)
    f.box(u,y+.705,g/2,.187,.094,g,blue)
    f.block(u,g/2,.137,g,false)
  }
}

// Appraisal p 14 fig 27 and Street View May 2026 at South Street.
// Ten separate gables. Each pair of narrow upper sashes shares one
// head, including the uppermost pair well inside the rake. Drains in
// the valleys, not a straight gutter across the face of the terrace.
export function southGables(){
  const g=run(-753.7,534.9,-798.9,539.7),w=g.w/10,d=8.5,eaves=6.19,rise=2.65
  const model=building(g,{id:'osney/south/gables',width:g.w,depth:d,eaves,wall:stock,period:1914,storeys:3,
    source:'OS 25-inch SP 502 059. Osney Town appraisal fig 27. Street View May 2026.',
    inferred:'Back lights, kitchen heights, garden tiles and paint.',roof:{type:'transverse',rise,cover:slate}})
  g.block(0,-d/2,g.w,d)
  g.box(0,eaves/2-.47,-d/2,g.w,eaves+.94,d-2*facingDepth,stock)
  const edge=i=>g.point((i-5)*w,-15.72)
  for(let i=0;i<10;i++){
    const x=(i-4.5)*w,k=i%2?-1:1,id='house-'+(i+1)
    const plane=face(g,x,0),back=face(g,x,-d,pi)
    const spec={width:w,base:-.94,eaves,rise,wall:stock,top:eaves+rise}
    const f=model.elevation(id,gableFace(plane,spec),spec)
    const rear=model.elevation(id+'-rear',gableFace(back,spec),spec)
    pitch(face(plane,0,-d/2,pi/2),0,eaves,0,d,w,rise,slate,stock,[])
    const entry=k*(w/2-.78),sill=gradedSill(f,entry,1.08,.165)
    f.door({id:'door',x:entry,z:-.074,sill,width:.936,height:2.248-sill,fanHeight:.316,
      fanlight:'square',paint:paint[i%2],trim})
    f.box(entry,sill-.178,.081,1.094,.35,.425,stone)
    light(f,'parlour',-k*.684,1.612,1.123,1.641,2)
    f.box(-k*.684,2.537,.053,1.46,.211,.162,trim)
    f.box(entry,2.664,.053,1.287,.198,.162,trim)
    for(const y of [4.29,6.96]){
      for(const side of sides)light(f,'pair-'+y+'-'+side,side*.394,y,.661,1.407)
      f.box(0,y+.801,.037,1.813,.191,.152,trim)
    }
    for(const y of [2.86,3.436,5.365,6.013])f.course({y,height:.084,depth:.047,material:red})
    for(const side of sides){
      f.beam(side*w/2,eaves+.054,.107,0,eaves+rise+.129,.107,.145,trim)
      f.beam(side*(w/2-.135),eaves+.037,.113,0,eaves+rise-.108,.113,.055,blue)
    }
    f.cyl(-w/2,eaves/2,.115,.05,.05,eaves,iron,7)
    f.box(-w/2,eaves-.092,.111,.19,.201,.18,iron)
    if(i%2===0)stack(face(plane,w/2,-d*.56,pi/2),0,7.42,0,3,'#a35940')
    for(const y of [1.56,4.19])light(rear,'yard-'+y,k*1.096,y,.956,1.354,2)
    scullery(g,x,w,d,x+entry,{model,id,length:3.78,width:2.16,height:4.724,wall:'#a0543f'})
    garden(g,x,w,k,2.04,x+entry,i===9)
    islandGarden(g,x,w,d,x+entry,edge(i),edge(i+1),i===9,3.78)
  }
}

// Appraisal pp 17–18 fig 36. The four bay stacks at the ends rise
// above the eaves, the others end below a single upstairs sash.
// Red bands return onto the exposed ends of the buff brick rows.
export function bridgeExtension(){
  for(const [id,a,b,A,B,ends] of [
    ['osney/bridge/extension-west',-742.9,594.2,-752,564.25,[-759.5,598.7,-767.3,568.3]],
    ['osney/bridge/extension-east',-738.4,560.6,-728.4,593.5,[-723.6,556.7,-714.5,589.4]]
  ]){
    const g=run(a,b,A,B),w=g.w/8,d=7.23,eaves=5.58,rise=2.23
    const {building:model,front,rear,plots}=pairedTerrace(g,{id,period:1914,
      source:'OS 25-inch SP 502 059. Osney Town appraisal fig 36. Street View May 2026.',
      inferred:'Back rooms, original sash bars and brick colours.',width:g.w,depth:d,eaves,wall:stock,
      houses:8,doorInset:.746,windowFraction:.186,storeys:2,base:-1,roof:{type:'pitched',rise,cover:slate}})
    const edge=i=>[ends[0]+(ends[2]-ends[0])*i/8,ends[1]+(ends[3]-ends[1])*i/8]
    for(const {id:key,index:i,x,hand,door,window} of plots){
      const high=i===0||i===7,sill=gradedSill(g,door,1.07,.153)
      front.door({id:key+'-door',x:door,sill,width:.913,height:2.185-sill,fanHeight:.31,
        fanlight:'square',paint:paint[i%2],trim})
      g.box(door,sill-.181,.09,1.062,.35,.424,stone)
      g.box(door,2.596,.028,1.266,.202,.153,trim)
      const tiers=[{y:1.582,height:1.586}],top=high?5.3:2.612
      if(high)tiers.push({y:4.193,height:1.521})
      else light(front,key+'-chamber',window,4.264,1.124,1.438,2)
      front.aperture({x:window,width:2.081,base:-.23,top,part:key+'-bay'})
      front.bay({id:key+'-bay',x:window,width:2.081,frontWidth:1.249,projection:.856,base:-.23,top,
        tiers,lights:1,columns:2,trim,surround:'#d9ceaf',plinth:'#a57d52',courses:high?[2.737]:[],
        roof:{y:top+.043,out:.084,colour:slate,ridge:[[-.39,top+(high?.878:.385),0],[.39,top+(high?.878:.385),0]]}})
      g.block(window,.428,2.081,.856,false)
      for(const y of [1.597,4.216])light(rear,key+'-back-'+y,-x+hand*.966,y,.952,1.325,2)
      if(hand===1){
        stack(face(g,x+w/2,-d/2,pi/2),0,eaves+rise-.276,0,4,'#99533a')
        g.cyl(x+w/2,eaves/2,.104,.048,.048,eaves,iron,7)
      }
      const length=i<2||i>5?4.093:3.624
      scullery(g,x,w,d,door,{model,id:key,length,width:w*.49,height:2.55,wall:'#b78b62'})
      garden(g,x,w,hand,2.31,door,i===7)
      islandGarden(g,x,w,d,door,edge(i),edge(i+1),i===7,length)
    }
    for(const y of [.424,2.795,3.471,5.093]){
      front.course({y,height:.102,depth:.061,material:red})
      for(const k of sides)g.box(k*g.w/2,y,-d/2,.061,.102,d,red)
    }
    for(const f of [front,rear])f.box(0,eaves-.053,.084,g.w,.115,.15,iron)
  }
}

export function southStreetRows(){
  const build=(...args)=>{
    for(const p of islandRow(...args))islandGarden(...p)
  }
  build('osney/south/west-end',[-798.9,539.7],[-813.75,541.25],3,'#a66b4d',5.65,8.35,
    [-797.3,560,-809.3,563],[3.67,3.67,3.12],scullery,{dress:'stone',bars:2})
  // Leave the yard west of the Waterman, and the transverse end block.
  build('osney/south/north',[-744.4,521.4],[-718,518.3],6,'#9f6249',5.48,8.04,
    [-744.65,505.6,-720,502.3],[2.86,2.86,2.93,2.93,2.47,2.47],scullery,{dress:'stone',band:true,bars:2})
  build('osney/south/return',[-713.6,517.84],[-715.1,502.75],2,'#ac784e',5.34,4.48,
    null,[],scullery,{windows:2,dress:'stone'})
  const plots=islandRow('osney/south/east',[-696.8,528.6],[-743.6,533.7],10,'#a15b42',5.66,9.39,
    [-700,548,-741.1,556.2],[3.1,3.1,3.68,3.68,4.23,4.23,3.62,3.62,3.86,3.86],scullery,
    {dress:'stone',bars:2,band:true,windows:2})
  for(const p of plots){
    const [g,x,w,,entry]=p
    garden(g,x,w,Math.sign(entry-x),2.09,entry,p.at(-2))
    islandGarden(...p)
  }
}
