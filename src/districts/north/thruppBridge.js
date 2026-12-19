import {site} from '../../core/site.js'
import {heightAt} from '../../landscape/terrain.js'
import {world} from '../../survey/southRoads.js'

// Aubrey's lift bridge, Oxford Canal 221. OS 25 inch SP 48274 15944
// marks the drawbridge and the turn into the wharf. Closed to boats.
// Neil Geering, Geograph 30481 (2001) and Sarah Charlesworth, 966648
// (2008), show both sides before automation. Balance beams, chains,
// rails and abutments follow those views. Period finish, span, grade
// and pivot detail inferred. Local +x points away from the towpath.
const a=-2726,b=-9444,turn=.72,c=Math.cos(turn),s=Math.sin(turn)
const top=1.23,ends=[top,top]
const tar='#292822',paint='#deddd0',iron='#333331',plank='#887761'
const brick='#634b40',stone='#978770'
function level(x){
  return top+(ends[Number(x>0)]-top)*Math.max(0,Math.abs(x)-3.2)/6
}

export function thruppDeck(A,B){
  if(Math.abs(A+2979)<24&&Math.abs(B+8917)<13){
    const x=(A+2979)*east-(B+8917)*north,z=(B+8917)*east+(A+2979)*north
    if(Math.abs(x)<=approach&&Math.abs(z)<=1.42)return Math.max(archLevel(x),heightAt(...world(A,B)))
  }
  if(Math.abs(A-a)>10||Math.abs(B-b)>10)return null
  const x=(A-a)*c+(B-b)*s,z=(B-b)*c-(A-a)*s
  if(Math.abs(x)>9.2||Math.abs(z)>1.65)return null
  return Math.max(level(x),heightAt(...world(A,B)))
}

export function thruppBridge(){
  sparrowgapBridge()
  const f=site(0,0,a,b,turn),y=top-f.height
  for(const k of [-1,1]){
    ends[Number(k>0)]=heightAt(...world(...f.point(k*9.2,0)))+.03
    // Brick cheeks narrowing the cut, with stone coping and gravel ramps.
    f.box(k*3.74,y-1.28,0,1.88,1.8,4.68,brick)
    f.box(k*3.74,y-.35,0,1.94,.15,4.74,stone)
    const rise=level(k*9.2)-top
    f.box(k*6.2,y+rise/2-.19,0,Math.hypot(6,rise)+.04,.38,3.34,'#a5937c',0,Math.atan(k*rise/6))
    for(const side of [-1,1]){
      const height=k>0?.61:.19
      for(let i=0;i<6;i++){
        const x=k*(3.7+i),base=level(x)-f.height
        f.box(x,base+height/2-.65,side*1.85,1.01,height+1.3,.32,k>0?stone:brick)
        f.box(x,base+height,side*1.85,.99,.105,.356,'#b1a28a',0,Math.atan(k*rise/6))
      }
      f.obstacle(k*6.2,side*1.85,6,.34)
    }
  }
  for(let i=0;i<32;i++)f.box((i-15.5)*.2,y-.063,0,.196,.126,3.28,i%3?plank:'#907f67')
  for(const z of [-1.51,-.53,.53,1.51])f.box(0,y-.226,z,6.4,.22,.21,tar)
  for(const k of [-1,1]){
    const z=k*1.59
    f.box(0,y+.02,z,6.47,.17,.15,tar)
    f.box(0,y+.47,z,6.42,.11,.09,paint)
    f.box(.2,y+1.03,z,6.83,.124,.104,paint)
    for(const x of [-3.13,-.27,2.24]){
      f.box(x,y+.43,z,.129,1.34,.13,tar)
      for(const h of [.47,1.03])f.cyl(x,y+h,z+k*.07,.025,.025,.024,iron,8,0,Math.PI/2)
    }
    f.obstacle(.08,z,6.62,.17)
    // Paired balance arms and black end caps. The stays pick up the
    // nose of the moving span, outside the handrails.
    const armZ=k*1.71
    f.beam(2.64,y-.18,armZ,8.45,y+3.51,armZ,.345,paint)
    f.beam(8.43,y+3.5,armZ,9.23,y+4.01,armZ,.36,tar)
    f.beam(-2.45,y-.06,armZ,8.23,y+3.45,armZ,.043,iron)
    f.cyl(2.93,y-.12,armZ,.135,.135,.46,iron,16,0,Math.PI/2)
    f.cyl(2.93,y-.12,k*1.96,.064,.064,.06,stone,12,0,Math.PI/2)
    f.sign('221',-1.42,y-.116,k*1.68,.39,.19,paint,tar,k<0?Math.PI:0)
  }
}

// Sparrowgap Bridge 223 at the Britannia, Oxfordshire HER MOX3792.
// Coursed limestone and keyed segmental arch. Rise, springing, stone
// sizes and ramps estimated from the OS 25-inch crossing and banks.
const angle=.45,east=Math.cos(angle),north=Math.sin(angle)
const banks=[0,0],approach=23
export {banks as sparrowgapBanks,ends as thruppEnds}
function archLevel(x){
  // Ease the crest and the foot of the ramp into the towpath grade.
  const t=Math.abs(x)/approach
  return 3.52+(banks[Number(x>0)]-3.52)*t*t*(3-2*t)
}
function sparrowgapBridge(){
  const f=site(0,0,-2979,-8917,-angle)
  const limestone='#ada183',ashlar='#c5b794'
  for(const k of [-1,1])banks[Number(k>0)]=heightAt(...world(...f.point(k*approach,0)))+.03
  for(const k of [-1,1]){
    f.box(k*4.42,.39-f.height,0,1.64,2.34,3.42,limestone)
    for(let i=0;i<6;i++)f.box(k*4.42,.001+i*.28-f.height,0,1.66,.271,3.49,i%2?stone:limestone)
  }
  for(let i=-approach;i<approach;i++){
    const x=i+.5,y=archLevel(x)-f.height,dy=archLevel(i+1)-archLevel(i)
    const length=Math.hypot(1,dy),slope=Math.atan(dy)
    f.box(x,y-.11,0,length+.02,.22,2.92,'#a7967b',0,slope)
    if(Math.abs(x)>4){
      const h=y+f.height+.48
      f.box(x,y-h/2-.13,0,1.01,h,3.43,limestone)
    }
    if(Math.abs(x)<12)for(const side of [-1,1]){
      f.box(x,y+.25,side*1.57,length+.03,1.04,.37,limestone,0,slope)
      f.box(x,y+.808,side*1.57,length-.008,.135,.43,ashlar,0,slope)
    }
  }
  for(const k of [-1,1])f.obstacle(0,1.57*k,24,.38)
  // Intrados from a circular segment with 7.2 m clear span.
  for(let i=-10;i<=10;i++){
    const t=i*.063,x=6.16*Math.sin(t),y=6.16*Math.cos(t)-3.14-f.height
    f.box(x,y,0,.39,i===0?.59:.45,3.58,i===0?'#d6c7aa':ashlar,0,-t)
    const h=archLevel(x)-f.height-y-.23
    if(h>0)f.box(x,y+.13+h/2,0,.4,h,3.42,limestone)
  }
}
