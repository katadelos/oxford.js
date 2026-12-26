import {material} from '../../architecture/materials.js'
import {placed} from '../../core/placement.js'

// Dotted subway on the 25-inch, crossing between the main range and
// its southern return. Stair direction, tiled lining and lower ticket
// gates inferred. The public ground lookup has one level per location:
// leave the platform walk continuous above the gated cross-passage.
const tile=material('ashlar','#d6cdb2'),brick=material('brick','#844735')
const nosing='#b8ac92',iron='#33423e',sides=[-1,1]
const top=.77,steps=24,rise=.16,floor=top-steps*rise
const head=166.1,tread=.3,foot=head+steps*tread,width=2.4,centre=12.84
const inner=centre-width/2,outer=centre+width/2,end=foot+width
export function stairHeight(u,v){
  if(u>=inner&&u<=outer&&v>=head&&v<=end)
    return top-rise*Math.min(steps,1+Math.floor((v-head)/tread))
}
export function subway(p){
  const mid=(end+foot)/2
  // The apron below the rails bridges the edge of the terrain cut.
  p.box(0,-.272,171,inner*2,.541,31,brick)
  p.box(0,floor-.224,mid,outer*2,.447,width,'#756c5e')
  for(const k of sides){
    p.box(k*(outer+4.96),-.132,171,9.92,.26,31,'#9e907b')
    for(const [a,b] of [[155.5,head],[end,186.5]])
      p.box(k*centre,-.137,(a+b)/2,width,.269,b-a,brick)
    for(const [a,b] of [[-6,head],[end,212]])
      p.box(k*centre,.371,(a+b)/2,width,.798,b-a,'#948572')
    for(const [a,b] of [[7.18,inner],[outer,15.86]])
      p.box(k*(a+b)/2,.371,103,b-a,.798,218,'#948572')
    // Clear the lower turn before returning the side wall along the
    // south side of the stairwell. Corners lap the tiled dado.
    p.box(0,-1.824,mid+k*1.34,k<0?inner*2:outer*2,2.91,.28,tile)
    for(const y of [floor+.22,floor+1.31])p.box(0,y,mid+k*1.194,k<0?inner*2:outer*2,.096,.042,iron)
    for(let i=-3;i<=3;i++){
      p.box(i*3.18,-.591,mid+k*1.099,.13,.158,.19,iron)
      p.beam(i*3.18,-.89,mid+k*1.18,i*3.18,-.522,mid+k*.82,.072,iron)
    }
    const f=placed(p,k*centre,head,0,0)
    f.box(0,-1.431,-.128,width,4.4,.256,tile)
    for(const j of sides){
      const length=steps*tread+(j===k?width:0)
      f.box(j*1.31,-1.26,length/2,.22,4.012,length,tile)
      f.beam(j*1.153,top+.78,0,j*1.153,floor+.78,steps*tread,.064,iron)
      for(let i=0;i<steps;i+=4)f.box(j*1.179,top+.73-i*rise,i*tread,.12,.111,.082,iron)
      f.box(j*1.11,top+.012,8.39,.17,.135,2.38,nosing)
    }
    for(let i=0;i<steps;i++){
      const y=top-(i+1)*rise,z=i*tread
      f.box(0,y-.143,z+tread/2,width,.222,tread,brick)
      f.box(0,y-.032,z+tread/2-.012,width,.064,tread+.024,nosing)
    }
    for(let j=-7;j<=7;j++)f.box(-k*1.184,floor+1.16,8.4+j*.161,.044,2.32,.044,iron)
    for(const y of [.24,1.15,2.17])f.box(-k*1.184,floor+y,8.4,.099,.074,width,iron)
    f.block(-k*1.184,8.4,.091,width,false)
    f.block(k*1.31,8.4,.22,width,false)
    f.box(0,-1.21,9.712,width,4,.224,tile)
    f.box(k*1.155,-.78,8.4,.128,.56,.435,{gas:'#ffdda0'})
  }
  for(let j=-3;j<=3;j++){
    p.box(j*3.18,-.599,mid,.129,.145,width,iron)
    if(j%2===0)p.box(j*3.18,-.758,mid,.31,.21,.56,{gas:'#ffe4bc'})
  }
}
