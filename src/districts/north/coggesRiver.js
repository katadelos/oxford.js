import {coggesMill} from './coggesMill.js'
import {material} from '../../architecture/materials.js'
import {fieldFlora} from './coggesFlora.js'
import {rail} from './coggesWalls.js'
import {site} from '../../core/site.js'
import {heightAt} from '../../landscape/terrain.js'
import {world} from '../../survey/southRoads.js'
import {windrushLevel,upperLevel} from '../../survey/windrush.js'
import {tree,willow} from '../../landscape/trees.js'
import {path,parcel,lawn,pasture,gravel} from '../../landscape/cover.js'
import {run,pitch,opening,door,shell,sides,wall,slate} from '../../architecture/range.js'
import {villageHedge as hedge} from './duckHedges.js'

const wood='#715338',oak='#534433',stone='#bdab89',tile='#867562'
// OS SP3509. Crown Lane crosses the common on two separate footbridges.
// Two smaller FBs upstream by the gas works and the mill meadows.
// Span ends outside the incised banks. Timber details are inferred.
const spans=[
  // SP3411, footbridges either side of the New Mill sluice.
  [-16802,-4528,-16784,-4540,1.48],
  [-16816,-4474,-16799,-4489,1.51],
  // SP3410. The two F.B.s north of Apley Barn. Short timber
  // spans above water at 16.6 m, graded to the EA bank heights.
  [-16413.9,-4158.5,-16430.6,-4156.8,1.86,17.55],
  [-16512.1,-4164.2,-16527.7,-4166.9,1.86,17.99],
  // Mount Pleasant F.B., SP3411. The spring-fed drain is at
  // 19.04 here, well above the main river. EA banks 18.35–18.82.
  [-15856,-4362.6,-15844,-4359.2,1.91,19.57],
  [-15913,-4170,-15907,-4184,1.61],
  [-16152,-4162,-16145,-4149,1.52],
  // SP3510. Low plank spans over the mill meadows. EA landings
  // 16.71 and 16.58 here. Crown and headroom are inferred.
  [-15478,-3944,-15499,-3928,1.54,17.09],
  [-15098,-3145,-15068,-3152,2.21],
  [-15022,-3162,-14994,-3167,1.91],
  [-15175,-3267,-15149,-3263,1.54],
  // The two island crossings in 87 and the F.B. to the north.
  // Decks clear water by 0.75–0.84 m at midspan, allowing for
  // 0.33 m of timber below the walking surface. Grade to each bank.
  [-15427,-3844,-15413,-3864,1.53,16.99],
  [-15417,-3797,-15411,-3811,1.54,16.94],
  [-15356,-3777,-15364,-3765,1.52,16.80],
  [-15584.6,-3867.3,-15579.7,-3876.5,1.42],
  [-14734,-3315,-14718,-3300.5,1.42],
  [-14874,-3221,-14878,-3246,1.58]
].map(([a,b,A,B,w,deck])=>{
  const length=Math.hypot(A-a,B-b),c=(A-a)/length,s=(B-b)/length
  // Lengthen the two ramps on the common to the first bank supports.
  const ramp=a===-15022?9.35:a===-15098?7.75:5
  return {a,b,A,B,length,c,s,w,ramp,level:deck??(a< -16300?upperLevel:windrushLevel)((b+B)/2)+1.21}
})
export {spans as coggesSpans}
function height(span,x){
  const {length,level,west,east,ramp}=span
  if(x<ramp)return west+(level-west)*x/ramp
  if(x>length-ramp)return east+(level-east)*(length-x)/ramp
  return level
}
export function coggesDeck(a,b){
  if(a< -16818||a> -14717||b< -4542||b> -3140)return null
  for(const p of spans){
    const u=a-p.a,v=b-p.b,x=u*p.c+v*p.s
    if(x>=0&&x<=p.length&&Math.abs(v*p.c-u*p.s)<p.w/2)return height(p,x)
  }
  return null
}
function bridges(){
  for(const p of spans){
    const {a,b,A,B,w,length,ramp}=p
    p.west=heightAt(...world(a,b))+.054
    p.east=heightAt(...world(A,B))+.054
    const f=site(0,0,a,b,Math.atan2(B-b,A-a)),n=Math.ceil(length/.254)
    const y=x=>height(p,x)-f.height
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

// Taunt POX0116189 (1900): pollard fringe and an open grazed bank
// with rails. Exact clumps, species mix and fencing inferred along
// the marked bends. Leave the view of the Priory over the truss open.
function riverMeadows(g){
  const flora=fieldFlora()
  for(const line of [
    [[-15070,-3182],[-15057,-3194],[-15041,-3181],[-15031,-3167]],
    [[-15059,-3117],[-15056,-3099],[-15041,-3076],[-15029,-3047]],
    [[-15000,-3102],[-14980,-3091],[-14965,-3063]],
    [[-14985,-2944],[-14968,-2908],[-14967,-2856]],
    [[-15001,-2872],[-15002,-2827],[-15005,-2780]],
    [[-14995,-2743],[-14986,-2735],[-14977,-2738]]
  ]){
    path(line,2.32,{colour:'#758650',height:.33,priority:3})
    flora.margin(line,'sedge',.53,1.46,1.65)
    flora.margin(line,'rush',.77,4.89,1.12)
  }
  for(const p of [[-15066,-3171,8.5],[-15047,-3123,7.1],[-15010,-3098,9.3],
    [-14983,-3076,6.7],[-14970,-2943,7.7],[-14994,-2860,8.6],[-14992,-2783,7.2],
    [-14986,-2743,6.8],[-14952,-3063,6.4],[-14928,-3060,7.6]])willow(g,...p)
  rail([[-14997,-3171],[-14962,-3176],[-14942,-3179]])
  rail([[-15000,-3160],[-14979,-3164],[-14958,-3167]])
  rail([[-14984,-3072],[-14956,-3087],[-14941,-3088]])
  rail([[-14998,-2953],[-14996,-2908],[-14994,-2878],[-14996,-2827]])
  flora.finish()
}

// NHLE 1016269. The old manorial site and buried mill are earthworks
// by the model period. Follow the moat and orchard in parcel 123,
// leaving the low enclosure south of the graveyard unbuilt.
function oldManor(g){
  parcel([[-14966,-3083],[-14902,-3098],[-14900,-3066],[-14935,-3055],[-14961,-3061]],pasture)
  parcel([[-14956,-3050],[-14931,-3045],[-14902,-3055],[-14897,-3030],[-14934,-3016]],lawn)
  for(const [x,z] of [[-14948,-3041],[-14935,-3039],[-14921,-3041],[-14909,-3046],
    [-14902,-3039],[-14914,-3032],[-14927,-3030],[-14940,-3030],[-14934,-3022],[-14905,-3033]])tree(g,x,z,5.7+Math.cos(x),x)
  const flora=fieldFlora()
  const rim=[[-14969,-3049],[-14965,-3025],[-14944,-3009],[-14917,-3007],
    [-14901,-3017],[-14882,-3033],[-14885,-3053],[-14914,-3060],[-14950,-3058]]
  flora.margin(rim,'rush',.82,3.3,2.42)
  flora.margin(rim.slice(2,6),'sedge',.51,1.16,1.85)
  flora.finish()
  hedge([[-14892,-3094],[-14890,-3068],[-14869,-3076],[-14851,-3085]],.88)
  for(const [x,z] of [[-14887,-3082],[-14874,-3087],[-14867,-3079],[-14856,-3091],[-14842,-3077]])tree(g,x,z,6.3)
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
  parcel([[-15188,-3111],[-15158,-3122],[-15147,-3098],[-15182,-3087]],lawn)
  for(const [x,z] of [[-15186,-3107],[-15181,-3095],[-15171,-3112],[-15161,-3119],[-15156,-3108],[-15167,-3103]])tree(g,x,z,6.1,2)
  hedge([[-15194,-3108.5],[-15189,-3084],[-15147,-3098],[-15154,-3120]],1)
  hedge([[-15267,-3101],[-15231,-3109],[-15183,-3127],[-15128,-3145]],.83)
  hedge([[-15139,-3125],[-15106,-3139],[-15099,-3139]],.81)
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
  hedge([[-14865,-3281],[-14854,-3371],[-14847,-3456]],1.21)
  hedge([[-14868,-3254],[-14812,-3267],[-14767,-3298]],.87)
  for(const [a,b] of [[-14749,-3267],[-14731,-3273],[-14767,-3264],[-14715,-3291],
    [-14783,-3270],[-14856,-3416],[-14857,-3338],[-14890,-3248]])tree(g,a,b,7.8)
  riverMeadows(g)
  coggesMill()
  crownLane(g)
  oldManor(g)
  parcel([[-15149,-3293],[-15100,-3381],[-15070,-3375],[-15028,-3332],
    [-14988,-3328],[-14965,-3238],[-15011,-3242],[-15027,-3177],[-15083,-3174],[-15148,-3205]],pasture)
  parcel([[-15047,-3111],[-15026,-3086],[-15008,-2947],[-15056,-3021]],lawn)
  for(const [x,z,h] of [[-15117,-3153,8],[-15096,-3133,7],[-15072,-3166,9],[-15001,-3154,9],
    [-15021,-3183,11],[-14993,-3186,7],[-14969,-3159,10],[-14979,-3219,8],
    [-15137,-3288,9],[-15127,-3317,11],[-15087,-3371,7],[-15066,-3350,6],
    [-15023,-3102,7],[-15044,-3076,12],[-15019,-3041,7],[-15004,-2983,8],
    [-15029,-2838,8],[-15026,-2815,12],[-15032,-2786,9],[-15036,-2748,7],
    [-15044,-2703,10],[-14988,-2741,9],[-14968,-2690,7],[-14937,-2711,11]])tree(g,x,z,h)
  // South bank cart track and garden paths.
  path([[-15113,-3138],[-15104,-3101],[-15094,-3074],[-15063,-3000],[-15040,-2992]],2.15)
  path([[-15357,-3085],[-15343,-3080],[-15313,-3083],[-15291,-3088]],2.14)
}
