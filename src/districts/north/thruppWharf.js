import {face,run,shell,stack,opening,door,pi,sides,iron,trim} from '../../architecture/range.js'
import {thruppTrees} from './thruppMargins.js'

// Thrupp c.1900. OS 25-inch parcels 42 and 34, west of the drawbridge.
// Cherwell, Oxford Canal Conservation Area Appraisal (2012), §§7.16.3–5:
// canal stores, adjoining farm and threshing barn.
// Cherwell Community Archaeology, annie.jpg: surviving low stone range,
// tile roofs and brick cart bays. Later café glazing and yard infill omitted.
// EA 1 m DSM minus DTM, E448050–300 N215880–216010 for surviving ridges.
// Assignment of uses within the yard, door positions and farm roof finishes
// are inferred. No modern northern sheds or post-conversion dormers.
const limestone='#bfb297',slates='#756f62',wood='#584338'
const paint='#4e6057',lime='#ddd8bf',clay='#8b5b43'

function range(points,d,h,r,roof=slates,wall=limestone){
  const s=run(...points)
  const back=shell(s,d,h,r,wall,roof)
  for(const f of [s,back]){
    f.box(0,h-.06,.13,s.w+.24,.106,.13,iron)
    for(const k of sides){
      f.box(k*(s.w/2-.31),h/2,.13,.09,h,.1,iron)
      for(let j=0;j<h/.37;j++){
        const w=j%2?.43:.29
        f.box(k*(s.w-w)/2,(j+.5)*.37,.012,w,.36,.071,'#cfc1a5')
      }
    }
  }
  return {s,back}
}

function boarded(f,x,w,h,color=wood){
  const n=Math.ceil(w/.19)
  f.cut?.(x,h/2,w,h)
  for(let i=0;i<n;i++)f.box(x+w*((i+.5)/n-.5),h/2,-.038,w/n-.008,h,.105,color)
  for(const k of sides){
    f.box(x+k*(w/2+.09),h/2,.035,.18,h,.22,wood)
    for(const level of [.18,.79]){
      f.box(x+k*w*.27,h*level,.039,w*.42,.086,.043,iron)
      f.ball(x+k*w*.1,h*level,.071,.024,.024,.021,trim)
    }
    f.beam(x+k*w*.46,.17,.031,x+k*w*.05,h-.2,.031,.083,'#705747')
  }
  f.box(x,h+.114,.046,w+.53,.228,.32,wood)
  f.box(x,h/2,.016,.052,h,.1,iron)
}

function canalYard(){
  const {s,back}=range([-2780.2,-9463.45,-2754.4,-9484.8],5.2,3.85,3.04,slates,'#a57055')
  for(const x of [-14.42,-10.37,-6.32,-2.27]){
    boarded(s,x,3.41,3.04,'#433730')
    opening(back,-x,2.33,1.23,.79,3,1,wood)
  }
  boarded(s,5.24,2.18,2.81,paint)
  for(const x of [1.44,8.36]){
    opening(s,x,1.67,1.33,1.22,3,2,lime)
    opening(back,-x,1.74,1.28,1.15,3,2,lime)
  }
  stack(s,10.23,6.72,-2.6,2)

  // The return faces into the common yard. Its outer wall stops short
  // of the bridge alignment, with a narrower lean-to on the wharf.
  const store=range([-2760.9,-9478.88,-2745.48,-9461.39],5.41,3.06,2.56)
  for(const x of [-8.72,-3.36,3.61,8.54])opening(store.s,x,1.55,1.31,1.19,3,2,lime)
  boarded(store.s,0,2.74,2.56,paint)
  for(const x of [-6.1,6.2])boarded(store.s,x,1.33,2.27,paint)
  for(const x of [-9.31,-1.63,4.83,9.47])opening(store.back,x,2,.84,.67,2,0,wood)
  const shed=range([-2745.64,-9469.83,-2741.6,-9465.31],2.54,2.43,1.04,clay,'#a26e54')
  boarded(shed.s,0,2.76,2.12)
}

function farm(){
  const barn=range([-2807.24,-9447.17,-2785.51,-9465.22],6.29,4.05,3.34)
  for(const f of [barn.s,barn.back]){
    boarded(f,2.7,3.86,3.74)
    for(const x of [-12,-9,-5,-2,7,10,12]){
      for(const y of [1.73,3.14]){
        f.box(x,y,.023,.119,.62,.043,iron)
        f.box(x,y+.35,.05,.37,.102,.16,trim)
      }
    }
  }
  boarded(barn.s,-7,1.48,2.38)
  for(const k of sides){
    const end=face(barn.s,k*barn.s.w/2,-3.14,k*pi/2)
    for(const x of [-1.01,0,1.01])end.box(x,4.59,.028,.126,.81,.07,iron)
    for(const j of sides)end.beam(0,7.56,.03,j*3.28,4.09,.03,.206,trim)
  }
  const annex=range([-2807.65,-9461.22,-2810.13,-9458.94],5.24,2.72,1.47)
  boarded(annex.s,0,1.56,2.22)

  const house=range([-2803.89,-9426.73,-2819.36,-9443.53],7.05,5.54,3.7)
  for(const x of [-9.26,-5.46,-1.73,1.7,5.48,9.27]){
    opening(house.s,x,4.01,1.38,1.41,3,2,lime)
    if(x===-1.73)door(house.s,x,1.19,2.46,paint)
    else opening(house.s,x,1.59,1.51,1.58,3,2,lime)
    if(Math.abs(x)>5)opening(house.back,x,4.07,1.16,1.23,2,2,lime)
  }
  for(const x of [-10.36,2.16,10.33])stack(house.s,x,9.19,-3.53,3)
  for(const k of sides){
    const end=face(house.s,k*house.s.w/2,-3.52,k*pi/2)
    for(const y of [1.61,4.02])for(const x of sides)opening(end,1.84*x,y,1.06,1.35,2,2,lime)
    opening(end,0,6.68,.84,.93,2,1,lime)
  }
  const wing=range([-2818.85,-9420.9,-2813.65,-9425.52],10.88,3.18,1.61)
  boarded(wing.s,-1.61,1.61,2.31)
  opening(wing.s,1.51,1.46,1.39,1.15)
  const cart=range([-2785.3,-9426.17,-2777.38,-9428.17],5.94,3.13,2.83,slates,'#a7765b')
  for(const x of sides)boarded(cart.s,x*1.89,3.02,2.68)
  for(const ends of [
    [-2800.2,-9426.36,-2794.2,-9431.83],
    [-2824.22,-9416.14,-2819.72,-9420.25],
    [-2827.52,-9434.02,-2823.04,-9438.04]
  ]){
    const outbuilding=range(ends,2.48,2.23,1.19,clay)
    boarded(outbuilding.s,0,1.61,1.89)
  }
}

// §7.16.6 records the tall stone enclosure beside the lane.
// OS 42: the return ends by the yard entrance opposite the bridge.
function enclosure(a,b,A,B,h){
  const count=Math.ceil(Math.hypot(A-a,B-b)/4)
  const point=i=>[a+(A-a)*i/count,b+(B-b)*i/count]
  for(let i=0;i<count;i++){
    const f=run(...point(i),...point(i+1))
    f.box(0,h/2-.64,0,f.w+.01,h+1.28,.48,limestone)
    f.box(0,h,0,f.w+.02,.12,.55,'#988569')
    const n=Math.ceil(f.w/.34)
    for(let j=0;j<n;j++){
      f.box(f.w*((j+.5)/n-.5),h+.15,0,f.w/n-.013,.24,.49,j%3?limestone:'#ab9d83',0,.07)
    }
    f.obstacle(0,0,f.w,.48)
  }
}

export function thruppWharf(g){
  enclosure(-2796.6,-9395.8,-2772.9,-9423.6,2.08)
  enclosure(-2772.9,-9423.6,-2751.5,-9453.5,2.08)
  enclosure(-2751.5,-9453.5,-2739.4,-9454.9,1.39)
  enclosure(-2796.6,-9395.8,-2818.86,-9420.88,1.68)
  enclosure(-2772.9,-9423.6,-2777.38,-9428.17,1.44)
  enclosure(-2795.7,-9433.12,-2807.24,-9447.17,1.24)
  canalYard()
  farm()
  const field=range([-2910.87,-9458.12,-2902.69,-9469.22],5.44,3.16,2.66)
  boarded(field.s,0,2.95,2.89)
  for(const x of sides)opening(field.s,4.58*x,1.91,1.09,.84,2,0,wood)
  thruppTrees(g,[['ash',-2746.2,-9457.4,7.91],['maple',-2821.3,-9411.8,7.27]])
}
