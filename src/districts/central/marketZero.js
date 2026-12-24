import {building} from '../../architecture/building.js'
import {carving} from '../../architecture/ornament/relief.js'
import {samples} from '../../architecture/geometry/surfaces.js'
import {site} from '../../core/site.js'
import {grid} from '../../survey/southRoads.js'
import {marketAngle} from '../../survey/marketSurvey.js'

// Deliberate fiction. A bronze survey mark set across the channel, with
// the four sheds in miniature above the punch. The centre is world zero,
// independent of the alignment of the hall or the spacing of its tiles.
export function marketZero(){
  const s=site(0,0,...grid(0,0),marketAngle)
  const model=building(s,{id:'covered-market/zero',width:.32,depth:.32,base:.024,eaves:.056,
    wall:'#85522a',period:1909,source:'Fictional world origin marker.',
    outline:[[-.16,.16],[.16,.16],[.16,-.16],[-.16,-.16]].map(p=>s.survey(...p))})
  const f=model.elevation('front',s)
  f.part('mark',{kind:'relief',x:0,y:.04,width:.32,height:.032,depth:.32})
  // Work in millimetres on the face of the casting, north upwards.
  const metal=carving(f,{size:.001,range:16,colour:'#b57939',
    transform:([x,y,h])=>[x,.024+h,-y]})
  const bright=metal.tint('#f3c16c'),patina=metal.tint('#345043')
  const oval=(x,y,w,h,n=48)=>samples(n,t=>[x+w*Math.cos(2*Math.PI*t),y+h*Math.sin(2*Math.PI*t)],true)
  metal.slab(oval(0,0,160,160),0,18,4)
  patina.slab(oval(0,0,145,145),17,2)
  bright.tube(oval(0,0,150,150).map(([x,y])=>[x,y,18]),2.4,{loop:true})
  metal.tube(oval(0,0,132,132).map(([x,y])=>[x,y,19]),2,{loop:true})
  // The shop arches are sunk into the front edge of each pitched shed.
  for(const [i,x] of [-75,-25,25,75].entries()){
    const y=22,h=[62,71,76,63][i]
    metal.block(x,y+16,18,48,32,6,1)
    const arch=[[x-11,y],[x+11,y],...samples(8,t=>[x+11*Math.cos(Math.PI*t),y+13+11*Math.sin(Math.PI*t)])]
    patina.slab(arch,23,2)
    const eave=y+32,peak=y+h
    bright.slab([[x-24,eave],[x+24,eave],[x,peak]],18,10,1)
    for(const side of [-1,1]){
      const u=x+side*24
      metal.skin([[[u,eave,28],[x,peak,28]],[[u,eave+9,20],[x,peak+9,20]]],false,false)
      bright.tube([[u,eave,29],[x,peak,29]],2)
    }
    patina.slab(oval(x,eave+10,4,4,10),27,2)
    bright.block(x,eave,23,49,4,6)
    for(const d of [-1,1])bright.block(x+d*20,y+14,23,3,28,3)
  }
  for(const d of [-1,1]){
    bright.block(d*77,0,18,107,4,4)
    bright.block(0,d*14,18,4,10,4)
    const zeros=[oval(d*27,-64,19,29,24),oval(d*27,-64,11,21,24)]
    bright.contour([18,24].map(z=>({path:zeros[0],holes:[zeros[1]],z})))
  }
  bright.slab(oval(0,0,10,10,20),18,6,1)
  patina.slab(oval(0,0,3,3,12),23,2)
  bright.slab([[-4,-83],[1,-70],[3,-61],[-4,-61]],18,5)
}
