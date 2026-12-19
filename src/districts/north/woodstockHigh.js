import {parcel,gravel,clay} from '../../landscape/cover.js'
import {run,face,shell,pitch,opening,sash,door,stack,arch,pediment,pi,sides,trim,slate} from '../central/highSouthStone.js'

// Woodstock c.1905. OS 25-inch SP 445 167, including the narrow
// passages between ranges on the island. EA DSM minus DTM (1 m)
// locates the ridges and distinguishes the low workshops in the yards.
// Unidentified houses use estimated bay spacing and shop fittings.
const stone='#c0aa89',pale='#d3bc99',wash='#ddd5c0',brick='#9c5842',tile='#806e5b'
const glass='#344047',paint='#e4dfc9',oak='#523e32',green='#384739',lead='#656760'

function dormer(f,x,h,colour){
  const d=face(f,x,-.43)
  d.box(0,h+.57,-.79,1.51,1.21,1.55,colour)
  opening(d,0,h+.58,1.12,.94,2,1,paint)
  pitch(face(d,0,-.77,pi/2),0,h+1.16,0,1.86,1.64,.48,slate,colour)
}

function bay(f,x,w,frame){
  const p=face(f,x,.73)
  p.box(0,.48,-.34,w,.95,.79,frame)
  p.box(0,2.88,-.32,w+.31,.21,1.01,frame)
  opening(p,0,1.84,w-.24,1.73,3,2,frame)
  for(const k of sides){
    const side=face(p,k*(w/2+.265),-.36,k*.93)
    opening(side,0,1.84,.67,1.73,1,2,frame)
    side.box(0,.45,0,.96,.95,.18,frame)
    side.box(0,2.85,0,1.17,.21,.29,frame)
  }
}

function shop(f,x,w,colour){
  f.box(x,1.55,.06,w,2.99,.23,colour)
  f.box(x,1.73,.19,w-.38,2.01,.07,glass)
  for(let i=0;i<=5;i++)f.box(x+(i/5-.5)*(w-.32),1.71,.27,.068,2.18,.1,colour)
  for(const y of [.59,2.39,2.87,3.31])f.box(x,y,.23,w+.14,.109,.29,colour)
  f.box(x,3.11,.14,w,.34,.14,colour)
}

function house(ends,d,h,r,n,col,roof,entry,style='',attic=[]){
  const f=run(...ends),rear=shell(f,d,h,r,col,roof)
  const w=f.w/n,three=h>7
  for(let i=0;i<n;i++){
    const x=(i+.5)*w-f.w/2
    const sw=Math.min(1.29,w*.54)
    if(three)sash(f,x,h-1.17,sw,1.33,3)
    sash(f,x,three?4.58:h-1.25,sw,1.66,3)
    if(i===entry)door(f,x,1.12,2.46,style==='shop'?green:oak)
    else if(i===(entry===0?n-1:0)&&style==='bay')bay(f,x,Math.min(2.61,w*.65),paint)
    else if(style==='crown'&&i===n-1)bay(f,x,2.1,trim)
    else if(style==='shop')shop(f,x,w-.33,green)
    else sash(f,x,1.76,sw+.15,1.83,3)
    if(w>1.9)opening(rear,x,h-1.27,sw,1.31,2,1)
  }
  for(const x of attic)dormer(f,x,h,col)
  if(three)f.box(0,3.21,.072,f.w,.14,.21,trim)
  stack(f,-f.w/2+.55,h+r-.34,-d/2,3,brick)
  return f
}

// NHLE 1203650. Baptist chapel, 1827. Photo of the three bays
// beside the canted shop window, Rightmove 99059114. Door colour and
// glazing below the fanlight inferred, omitting the later door itself.
function chapel(){
  const f=run(-6480.2,-10211.84,-6470.88,-10210.01),d=15.12
  f.block(0,-d/2,f.w,d)
  f.box(0,3.12,-d/2,f.w,8.15,d,wash)
  pitch(face(f,0,-d/2,pi/2),0,7.17,0,d,f.w,2.64,slate,stone)
  pediment(f,0,7.14,f.w,2.61,wash)
  f.box(0,9.69,.24,.49,.46,.46,trim)
  for(const x of [-3,0,3]){
    const y=x===0?4.52:2.24
    f.box(x,(6.01+y)/2,.044,1.53,6.01-y,.1,glass)
    f.cyl(x,6,.049,.77,.77,.088,glass,24,0,pi/2)
    for(const k of sides)f.box(x+k*.805,(6+y)/2,.125,.107,6-y,.15,paint)
    for(let j=-1;j<=1;j++)f.box(x+.381*j,(6+y)/2,.13,.038,6-y,.044,paint)
    for(let j=0;j<=Math.round((6-y)/.73);j++)f.box(x,y+j*.73,.127,1.54,.047,.059,paint)
    for(let i=-2;i<=2;i++)f.beam(x,6,.12,x+.76*Math.sin(i*pi/6),6+.76*Math.cos(i*pi/6),.12,.041,paint)
    arch(f,x,6,.81,.81,.135,.102,paint)
    f.box(x,y-.095,.103,1.92,.154,.34,trim)
  }
  door(f,0,1.41,2.58,'#612c32')
  f.cyl(0,2.67,.113,.73,.73,.124,glass,18,0,pi/2)
  arch(f,0,2.67,.76,.74,.16,.128,trim)
  for(let i=-2;i<=2;i++)f.beam(0,2.67,.19,.7*Math.sin(i*pi/6),2.67+.7*Math.cos(i*pi/6),.19,.037,trim)
}

function high(){
  house([-6514.65,-10222.5,-6505.23,-10218.65],6.81,6.6,2.55,3,pale,tile,1,'shop',[-2.83,2.83])
  house([-6505.23,-10218.65,-6490.77,-10213.05],7.19,6.16,2.92,5,stone,tile,2,'',[-4.55,0,4.55])
  house([-6489.52,-10212.58,-6480.54,-10211.89],8.94,4.94,1.42,3,stone,slate,1)
  chapel()
  house([-6470.8,-10210,-6459.34,-10208.47],8.34,6.75,2.44,2,pale,slate,0,'bay',[-2.6,2.61])
  house([-6457.54,-10208.56,-6452.76,-10208.81],8.62,6.83,2.38,2,stone,tile,0,'shop',[.56])
  house([-6451.82,-10208.78,-6441.72,-10207.77],7.38,5.72,2.19,3,wash,tile,1,'',[-2.75,2.75])
  house([-6441.72,-10207.77,-6435,-10207.15],9.44,6.21,2.49,2,stone,slate,0,'bay')
  // Nos. 21 and 23, NHLE 1052869. Use the three upper sash bays,
  // omitting the widened C20 shop opening.
  house([-6435,-10207.15,-6425.03,-10206.24],7.66,8.11,2.04,3,pale,tile,1)
  house([-6425.03,-10206.24,-6411.75,-10205.04],8.73,8.43,2.71,4,stone,slate,2,'shop')
  house([-6411.75,-10205.04,-6404.08,-10204.56],6.1,5.09,1.88,2,wash,slate,1)
}

// NHLE 1252544, The Crown Inn. Widened late C19 end on the south,
// sash bay at the north end, two rear ranges flanking a narrow yard.
// The hood follows the surviving Oxford Street doorway photograph.
function crown(){
  const f=house([-6378.6,-10190.62,-6387.54,-10202.41],6.59,5.83,2.39,4,stone,slate,0,'crown',[-.72,4.81])
  f.box(-5.53,2.92,.5,2.07,.14,1.18,lead)
  f.sign('THE CROWN',-5.53,2.64,.193,1.58,.33,stone,oak)
  for(const k of sides)f.beam(-5.53+k*.8,3.58,.04,-5.53+k*.8,2.92,.98,.054,'#393631')
  house([-6399.42,-10182.84,-6386.06,-10186.69],5.46,5.34,2.05,4,stone,slate,2)
  const north=house([-6401.3,-10200.82,-6412.99,-10198.82],4.82,4.35,1.69,3,wash,slate,1)
  const south=house([-6413.7,-10184.06,-6400.5,-10182.84],4.53,3.44,1.62,4,stone,tile,1)
  // West return of the rear ranges. Small yard lights and timber
  // shutters inferred. Keep the narrow passage between ranges open.
  const upper=face(north,north.w/2,-2.41,pi/2)
  opening(upper,0,3.34,1.13,1.09,2,1)
  for(const k of sides){
    opening(upper,k*1.09,1.48,1.01,1.31,2,2)
    upper.box(k*1.88,1.48,.091,.49,1.37,.105,green)
  }
  const lower=face(south,-south.w/2,-2.26,-pi/2)
  opening(lower,0,1.59,1.71,1.31,3,2)
  lower.box(0,2.39,.106,2.14,.16,.24,oak)
}

// NHLE 1281434, Market Street 6 and 8: separate entrances and roof
// treatments. The OS P.H. is at 8. No later combined public-house sign.
function market(){
  house([-6502.19,-10246.36,-6514.11,-10245.37],6.91,7.22,2.71,4,pale,slate,2,'shop')
  house([-6491.22,-10246.91,-6502.19,-10246.36],6.52,5.51,2.45,3,stone,slate,1,'',[-3.52,0,3.52])
  const pub=house([-6479.92,-10247.48,-6491.22,-10246.91],8.12,5.97,2.38,5,pale,slate,2,'',[-2.71,2.71])
  pub.box(0,2.88,.44,1.89,.15,1.03,lead)
  for(const k of sides)pub.beam(k*.73,2.32,.061,k*.73,2.84,.8,.065,green)
  house([-6467.21,-10248.54,-6479.92,-10247.48],7.45,6.35,3.12,4,stone,tile,1,'shop',[-2.69,2.69])

  // NHLE 1052856, Nos.14–22, later the Feathers. The corner brick
  // return and recessed carriage doors follow the Market Street view
  // (Cotswolds.org, The Feathers Hotel); period ownership unresolved.
  const returnWing=house([-6467.04,-10259.68,-6467.04,-10246.87],9.4,9.15,2.46,4,brick,slate,1)
  for(const y of [3.34,8.91])returnWing.box(0,y,.12,returnWing.w,.23,.32,trim)
  const end=face(returnWing,-returnWing.w/2,-4.7,-pi/2)
  for(const h of [1.81,4.78,7.63])for(const x of [-2.29,2.29])sash(end,x,h,1.26,1.76,3)
  for(const y of [3.34,8.91])end.box(0,y,.12,9.41,.23,.32,trim)
  const archway=house([-6449.61,-10259.96,-6457.64,-10259.75],8.23,8.55,2.41,2,brick,slate,0)
  archway.box(0,1.58,.39,3.46,3.56,.14,oak)
  for(let i=-5;i<=5;i++)archway.box(i*.298,1.69,.49,.25,3.18,.075,'#624d39')
  arch(archway,0,3.17,1.78,.69,.53,.27,trim)
  for(const k of sides)archway.box(k*1.78,1.61,.51,.26,3.22,.34,trim)
  archway.box(0,3.87,.56,.49,.55,.33,trim)
  archway.box(0,8.81,.11,8.27,.73,.29,stone)
  house([-6437.39,-10260.78,-6449.61,-10259.96],7.33,7.65,2.25,4,wash,slate,2)
  house([-6425.51,-10263.62,-6437.37,-10260.78],7.34,7.63,2.33,4,'#e3dccd',slate,1)
}

// Oxford Street return. Depth changes retain the service courts
// behind the shop ranges rather than closing the whole block.
function oxford(){
  house([-6413.97,-10243.79,-6421.34,-10256.8],6.62,6.27,2.61,6,stone,tile,2,'',[-6.71,-1.23,4.15])
  house([-6407.23,-10231.61,-6413.97,-10243.79],10.58,6.68,2.24,4,wash,slate,1,'shop')
  house([-6399.96,-10218.01,-6407.23,-10231.61],10.85,6.19,2.11,5,pale,tile,2,'',[-4.94,1.39])
  house([-6392.81,-10207.91,-6399.96,-10218.01],5.88,4.99,1.81,4,stone,slate,2)
}

function yards(){
  // The OS dotted line continues above the Crown. Retain the open
  // hardstanding all the way to the rear gate and across the shop fronts.
  parcel([[-6515,-10224],[-6491,-10215],[-6462,-10210],[-6443,-10210],
    [-6396,-10208],[-6387,-10201],[-6408,-10196],[-6412,-10182],
    [-6421,-10184],[-6440,-10191],[-6471,-10199],[-6515,-10216]],gravel)
  parcel([[-6516,-10252],[-6468,-10263],[-6425,-10268],[-6426,-10258],
    [-6464,-10249],[-6516,-10241]],gravel)
  parcel([[-6514,-10243],[-6466,-10245],[-6463,-10257],[-6427,-10260],
    [-6397,-10209],[-6460,-10212],[-6508,-10224]],clay)
  parcel([[-6413,-10198],[-6390,-10201],[-6383,-10191],[-6402,-10184],[-6413,-10186]],gravel)
  for(const [ends,d,h,r] of [
    [[-6413.4,-10193.72,-6413.69,-10189.14],3.67,3.38,1.46],
    [[-6503.38,-10234.82,-6509.1,-10234.82],3.37,3.23,1.29],
    [[-6514.58,-10238.28,-6514.58,-10231.3],5.43,5.67,2.23],
    [[-6502.3,-10238.82,-6509,-10238.82],3.74,3.23,1.5],
    [[-6496.15,-10238.95,-6496.15,-10228.23],4.68,4.21,1.92],
    [[-6489.26,-10238.36,-6489.26,-10228.42],3.97,4.55,1.73],
    [[-6466.53,-10240.16,-6468.84,-10229.89],4.93,4.72,1.99],
    [[-6453.63,-10251.39,-6453.63,-10244.32],4.06,5.62,2.13],
    [[-6449.45,-10252.33,-6449.45,-10244.97],5.38,5.93,2.22],
    [[-6456.55,-10242.65,-6461.96,-10226.63],4.76,4.58,1.95],
    [[-6449.77,-10242.24,-6453.18,-10229.86],4.94,4.45,1.77],
    [[-6444.17,-10232.45,-6435,-10233.79],3.25,2.36,1.34],
    [[-6434.09,-10234.53,-6434.09,-10217.69],3.27,3.09,1.46],
    [[-6436.61,-10223.34,-6436.61,-10232.76],4.09,3.86,1.79],
    [[-6419.31,-10225.23,-6425.16,-10236.18],4.73,4.56,1.84],
    [[-6428.5,-10220.29,-6425.11,-10215.18],3.53,3.56,1.58]
  ]){
    const f=run(...ends)
    shell(f,d,h,r,stone,tile)
    door(f,-f.w*.24,1.06,2.17,green)
    opening(f,f.w*.19,1.37,1.21,1.03,2,1)
    if(h>4)opening(f,0,h-.82,1.12,1.16,2,1)
  }
}
export function woodstockHigh(){
  high()
  market()
  oxford()
  crown()
  yards()
}
