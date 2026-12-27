import {coggesMill} from './coggesMill.js'
import {material} from '../../architecture/materials.js'
import {coggesBanks} from './coggesBanks.js'
import {laidHedge} from '../../landscape/v2/hedges.js'
import {site} from '../../core/site.js'
import {heightAt} from '../../landscape/terrain.js'
import {world} from '../../survey/southRoads.js'
import {coggesSpans,spanHeight} from './coggesRiverLevels.js'
import {path,gravel} from '../../landscape/cover.js'
import {run,pitch,opening,door,shell,sides,wall,slate} from '../../architecture/range.js'

const wood='#715338',oak='#534433',stone='#bdab89',tile='#867562'

function bridges(){
  for(const p of coggesSpans){
    const {a,b,A,B,w,length,ramp}=p
    p.west=heightAt(...world(a,b))+.054
    p.east=heightAt(...world(A,B))+.054
    const f=site(0,0,a,b,Math.atan2(B-b,A-a)),n=Math.ceil(length/.254)
    const y=x=>spanHeight(p,x)-f.height
    for(let i=0;i<n;i++){
      const x=length*(i+.5)/n
      f.box(x,y(x)-.061,0,length/n-.009,.122,w,i%5?'#917b5d':'#827052')
    }
    if(a===-15022&&b===-3162){
      ironBridge(f,length,w,y,ramp)
      continue
    }
    for(const k of sides){
      const z=k*(w/2-.07)
      for(const [x,X] of [[0,ramp],[ramp,length-ramp],[length-ramp,length]]){
        f.beam(x,y(x)-.21,z*.78,X,y(X)-.21,z*.78,.244,oak)
        for(const h of [.52,1.07])f.beam(x,y(x)+h,z,X,y(X)+h,z,.094,wood)
      }
      for(let j=0;j<=12;j++){
        const x=j*length/12
        f.box(x,y(x)+.389,z,.124,1.46,.121,oak)
        if(j===3||j===9){
          f.box(x,y(x)-1.87,z,.29,3.94,.28,oak)
          f.beam(x-1.52,y(x)-.2,z,x,y(x)-1.93,z,.166,wood)
          f.beam(x+1.52,y(x)-.2,z,x,y(x)-1.93,z,.166,wood)
        }
      }
      f.obstacle(length/2,z,length,.126)
    }
  }
}

// POX0560860 (1910–20): Priory left of the tower, pale paired
// diagonal trusses between darker stone cheeks. Assign this to the
// eastern bridge on SP3509. Panel count and the hidden bank seats
// are inferred. Both rails follow the same grade as the walking deck.
function ironBridge(f,length,w,y,ramp){
  const paint='#9ea99b',edge='#616e67',base=material('rubble','#a09580')
  for(const k of sides){
    const a=k<0?0:length
    f.box(a-k*1.31,y(a)-1.49,0,2.71,2.93,w+.81,base)
    f.box(a-k*1.31,y(a)-.186,0,2.81,.221,w+.98,'#cabda2')
    for(const j of sides){
      const z=j*(w/2+.18)
      f.box(a-k*1.31,y(a)-.75,z,2.81,1.67,.44,base)
      f.box(a-k*1.31,y(a)+.11,z,2.86,.129,.53,'#c4b89c')
    }
    const z=k*(w/2-.064)
    for(const [a,b,n] of [[0,ramp,6],[ramp,length-ramp,6],[length-ramp,length,6]]){
      const step=(b-a)/n
      for(const h of [-.18,.11,1.18])
        f.beam(a,y(a)+h,z,b,y(b)+h,z,h<0?.206:.098,h<0?edge:paint)
      for(let i=0;i<n;i++){
        const u=a+i*step,v=u+step,j=i%2
        f.box(u,y(u)+.475,z,.092,1.493,.101,paint)
        f.beam(u,y(u)+.11+1.055*j,z,v,y(v)+1.166-1.055*j,z,.098,paint)
        f.beam(u,y(u)+1.166-1.055*j,z+k*.034,v,y(v)+.11+1.055*j,z+k*.034,.056,paint)
        f.box(u,y(u)+.11,z+k*.052,.216,.173,.039,edge)
      }
    }
    f.box(length,y(length)+.475,z,.092,1.493,.101,paint)
    f.obstacle(length/2,z,length,.118)
  }
}

// East of the market. Long rear tenements, short stable blocks and
// orchard against Crown Lane on SP3509. No trade lettering inferred.
function crownLane(g){
  for(const [a,b,A,B,d,h] of [
    [-15359,-3090,-15330,-3093,5.82,4.62],[-15328,-3094,-15309.1,-3095.8,6.2,5.42],
    [-15349,-3126,-15348,-3102,6,4.93],[-15303,-3099,-15306,-3109,4.91,3.24],
    [-15303,-3128,-15278,-3130,6.28,4.57],[-15281,-3119,-15282,-3108,5.71,3.64],
    [-15320,-3073,-15295,-3076.7,4.2,3.47],[-15289,-3076,-15292,-3085,4.19,3.41],
    [-15102,-3087,-15086,-3094,6.3,5.81],[-15089,-3075,-15087,-3061,4.4,3.48]
  ]){
    const f=run(a,b,A,B)
    shell(f,d,h,d*.42,stone,h>4?slate:tile)
    const n=Math.ceil(f.w/5.9)
    for(let i=0;i<n;i++){
      const x=f.w*((i+.5)/n-.5)
      if(i%2===0)door(f,x,1.86,2.45,oak)
      else opening(f,x,1.7,1.37,1.48,3,2)
      if(h>4)opening(f,x,h-.87,1.08,1.09,2,1)
    }
  }
  wall(-15280,-3092,-15246,-3099,1.26)
  wall(-15237,-3102,-15199,-3113,1.07)
  laidHedge(g,[[-15194,-3108.5],[-15189,-3084],[-15147,-3098],[-15154,-3120]],1,
    {management:'trimmed',width:.79})
  laidHedge(g,[[-15267,-3101],[-15231,-3109],[-15183,-3127],[-15128,-3145]],.83,
    {management:'laid',brush:-1,width:.76})
  laidHedge(g,[[-15139,-3125],[-15106,-3139],[-15099,-3139]],.81,
    {management:'trimmed',width:.76})
  // Parcel 51. Spade-width paths, alternating planted and bare beds.
  const allot=run(-15300,-3033,-15104,-3064)
  for(let i=-9;i<=9;i++){
    const x=i*9.75
    path([allot.point(x,-6),allot.point(x,10)],.85,gravel)
    for(let j=0;j<5;j++){
      const u=x+1.24+1.64*j
      path([allot.point(u,-5),allot.point(u,9)],1.37,
        (j+i)%3?{colour:j%2?'#748448':'#687140',height:.24}:{colour:'#745b41',height:0})
    }
    if(i%4===0){
      allot.box(x+3,.66,9,3.81,2.72,2.42,wood)
      pitch(allot,x+3,2.02,9,4.05,2.65,.79,slate,wood)
      allot.obstacle(x+3,9,3.81,2.42)
    }
  }
}

export function coggesRiver(g){
  bridges()
  path([[-14824,-3183],[-14824,-3170]],3.57)
  path([[-14737,-3185],[-14748,-3180]],3.12)
  path([[-14719,-3156],[-14730,-3153]],2.96)
  path([[-14703,-3265],[-14709,-3284],[-14713,-3296],[-14718,-3300.5],[-14734,-3315],[-14756,-3349]],1.4)
  path([[-14878,-3250],[-14868,-3289],[-14857,-3370],[-14849,-3471]],1.37)
  coggesBanks(g)
  coggesMill()
  crownLane(g)
  // South bank cart track and garden paths.
  path([[-15113,-3138],[-15104,-3101],[-15094,-3074],[-15063,-3000],[-15040,-2992]],2.15)
  path([[-15357,-3085],[-15343,-3080],[-15313,-3083],[-15291,-3088]],2.14)
}
