import {site} from '../../core/site.js'
import {broadleaf} from '../../landscape/trees.js'
import {gravel,lawn,parcel,path} from '../../landscape/cover.js'
import {face,pitch,opening,sash,door,stack,slate,brick,iron,trim,oak,pi,sides} from '../central/highSouthStone.js'
import {house,barn,boundary} from './ducklington.js'
import {range,rubble,stoneSlate,thatch} from './wolvercotHouses.js'

// Mill End c.1910. OS 25-inch SP 501 141 plots 192, 192a, 237,
// NHLE 1220335 and 1220336. J. Kennedy's c.1910 view of the Miller's
// House (Cherwell appraisal 2009 p.25) shows thatch, three upper lights
// and open ground in front. EA 1 m DSM and the surviving roof plan
// viewed from the south give ridge levels of about 8 m. The wheels
// were internal. Sluice gear, rear doors and fenestration inferred.
function mill(g){
  parcel([[-881,-7638],[-846,-7637],[-853,-7614],[-885,-7621]],gravel)
  parcel([[-889,-7618],[-856,-7607],[-857,-7591],[-899,-7603]],lawn)
  const miller=range(-871.7,-7614.1,-858.4,-7610.2,6.15,4.76,3.12,rubble,thatch)
  for(const x of [-4.71,-1.64,4.06])opening(miller,x,3.84,1.14,1.15,2,2,trim)
  for(const x of [-4.55,4.1])opening(miller,x,1.36,1.78,1.34,3,2,trim)
  door(miller,.23,1.19,2.3,'#413931')
  stack(miller,-5.92,7.65,-3.1,2,brick)
  house([-875.9,-7614.6,-871.6,-7613.4],6.4,4.46,2.48,'c','c',stoneSlate,'l')
  const granary=range(-865.9,-7630.6,-853.6,-7627.6,6.7,4.38,2.01)
  const gable=face(granary,-6.14,-3.35,-pi/2)
  for(const k of sides){
    gable.box(k*.99,2.74,.05,.24,.98,.173,oak)
    gable.box(k*.99,2.21,.111,.51,.128,.28,trim)
  }
  for(let j=-5;j<=5;j++){
    granary.box(j*.92,3.45,.056,.36,.35,.145,oak)
    granary.box(j*.92,3.26,.117,.5,.096,.36,trim)
  }
  const body=range(-853.6,-7627.6,-840.4,-7624.5,8.05,5.21,2.69)
  function gates(f,x,w){
    for(let j=0;j<12;j++)f.box(x+w*((j+.5)/12-.5),1.22,.045,w/12-.015,2.65,.12,j%2?oak:'#604931')
    for(const k of sides)f.box(x+k*w*.51,1.27,.079,.17,2.74,.23,oak)
    for(const y of [.43,2.06])f.box(x,y,.143,w,.112,.084,iron)
    f.box(x,2.68,.095,w+.67,.24,.27,'#694c36')
  }
  gates(granary,-1.38,3.63)
  for(const x of [-4.78,-1.83,5.01]){
    gates(body,x,x<0?2.48:1.64)
    opening(body,x,3.91,1.14,1.11,2,1)
  }
  const wing=range(-850.4,-7619.3,-845.4,-7618.1,6.13,4.62,2.41)
  door(wing,-1.1,1,2.24,oak)
  for(const y of [1.48,3.72])opening(wing,1.03,y,1.19,1.05,2,2)
  barn([-865,-7642,-862,-7650],4.36,3.13,1.81,stoneSlate)
  barn([-858,-7666,-866,-7670],5.37,2.9,1.7,stoneSlate)
  barn([-872,-7669,-876,-7660],5.98,3.04,1.83)
  boundary([[-889,-7611],[-889,-7605],[-857,-7595],[-855,-7610]],1.01)
  const gate=site(0,0,-838,-7645,.46)
  const y=-3.8-gate.height
  gate.box(0,y+.45,0,11,.21,1.38,'#7f6e57')
  for(const x of [-5,0,5]){
    gate.box(x,y+.44,0,.32,3.52,.36,oak)
    gate.cyl(x,y+1.99,0,.27,.27,.067,iron,10)
  }
  for(const k of sides)gate.box(0,y+1.32,k*.58,11,.106,.097,oak)
  for(const [x,z,h] of [[-887,-7613,9],[-896,-7598,12],[-863,-7590,12],[-854,-7573,14],
    [-817,-7624,10],[-810,-7651,16],[-805,-7647,13],[-844,-7671,15],[-874,-7689,14]]){
    broadleaf(g,x,z,h,true)
  }
}

// King's Arms at Gosford, NHLE 1045790. Two builds, seven unequal
// bays, mounting block and rounded stair. OS plot 12, before the
// modern rear additions. EA DSM 7.5–7.8 m. The northern half hip is
// approximated by a short gable. Board style and farm elevations inferred.
function gosford(g){
  const low=range(-749.9,-6986.4,-746.4,-6995.8,6.15,4.55,2.31)
  const inn=range(-746.4,-6995.8,-741.4,-7009.3,7,5.31,2.44)
  for(const x of [-3.33,.38]){
    opening(low,x,1.38,1.48,1.11,3,1)
    opening(low,x,3.62,1.07,1.08,2,1)
  }
  door(low,3.29,1.06,2.24,oak)
  for(const x of [-5.79,-3.05,-.44,2.62,5.62]){
    if(x===-.44)door(inn,x,1.12,2.35,'#3e5037')
    else opening(inn,x,1.47,x>2&&x<4?2.02:1.46,1.29,x===2.62?4:3,1)
    sash(inn,x,4.03,1.11,1.54)
  }
  inn.cyl(3.3,2.19,-7.05,1.42,1.42,5.62,rubble,12)
  stack(low,-4.42,6.52,-3.1,3,brick)
  stack(inn,-6.74,7.39,-3.5,3,rubble)
  for(let j=0;j<4;j++)inn.box(-5.34+.36*j,.149*j-.11,.48,.38,.23+j*.27,.96,rubble)
  inn.obstacle(-4.79,.47,1.47,.97)
  inn.sign('KING’S ARMS',.21,2.95,.23,5.6,.61,'#454931','#f3df99')
  parcel([[-749,-6983],[-733,-7015],[-740,-7019],[-760,-6985]],gravel)
  barn([-766.4,-6991,-758.1,-7010],3.66,2.59,1.42,stoneSlate)
  house([-740,-7010,-736,-7018],10.5,4.51,1.91,'ccd','cc',slate,'r')
  house([-735,-7020,-732,-7028],10.1,4.72,2.09,'cdc','ccc',stoneSlate,'l')
  barn([-747,-7031,-777,-7040],5.52,3.14,1.66)
  barn([-742,-7039,-775,-7051],3.07,2.31,1.3,stoneSlate)
  const farm=house([-711.5,-7028,-689,-7023.6],10.16,5.77,3.14,'ssdsds','ssssss',stoneSlate,'lcr')
  const end=face(farm,-farm.w/2,-5,-pi/2)
  for(const y of [1.56,4.41])for(const x of [-2.7,1.8])sash(end,x,y,1.27,1.52)
  barn([-690,-7009,-679,-7031],5.65,3.01,1.63)
  barn([-685,-7032,-675,-7041],5.17,3.53,1.74,stoneSlate)
  boundary([[-719,-7013],[-716,-7009],[-696,-7001],[-687,-6994]],1.22)
  for(const [a,b] of [[-715,-7080],[-706,-7099],[-701,-7109]])house([a-3,b+3,a,b-3],7.1,4.22,1.93,'dc','cc',slate,'l')
  for(const [a,b,h] of [[-785,-7015,13],[-769,-6974,17],[-712,-7070,12],[-722,-7114,15],
    [-692,-6999,11],[-676,-6991,16],[-696,-7055,15],[-662,-7062,18]])broadleaf(g,a,b,h,true)
}

// Park Farm and Moorlands, OS plots 165, 105a, 108a and 148.
// Farmyard openings, lost roof pitches and outbuilding use inferred.
function farms(g){
  parcel([[-2450,-7919],[-2402,-7910],[-2397,-7896],[-2450,-7889]],gravel)
  house([-2359,-7898,-2379,-7893],9.7,5.22,2.75,'scdcs','sc-cs',stoneSlate,'lr')
  barn([-2384,-7893,-2397,-7891],7.46,3.05,1.98)
  barn([-2406,-7889,-2427,-7887],6.56,3.6,2.1,stoneSlate)
  barn([-2446,-7880,-2445,-7909],6.6,3.46,2.23)
  barn([-2439,-7912,-2404,-7903],4.78,2.7,1.64)
  barn([-2446,-7914,-2445,-7920],13,3.64,2.09,stoneSlate)
  barn([-2482,-7891,-2483,-7910],4.75)
  for(const [a,b] of [[-2484,-7927],[-2457,-7939],[-2411,-7936],[-2396,-7926],
    [-2362,-7917],[-2342,-7924],[-2324,-7930]])broadleaf(g,a,b,13,true)
  house([-2302,-7967,-2308,-7977],7.2,5,2.06,'cdcd','c-cc',slate)
  house([-2275,-7920,-2280,-7928],8.3,4.87,2.05,'cdc','ccc',slate)
  path([[-2292,-7914],[-2269,-7926],[-2221,-7953]],3.2)
  parcel([[-2266,-7933],[-2257,-7938],[-2265,-7952],[-2274,-7946]],lawn)
  // House with projecting gables inside the angled drive.
  const main=house([-1854,-8180,-1837,-8174],8.69,5.74,2.76,'ssds','ssss',slate,'lr')
  for(const k of sides){
    const wing=face(main,k*5.45,2.74)
    wing.box(0,2.24,-1.35,4.37,6.16,2.7,rubble)
    wing.block(0,-1.35,4.37,2.7)
    for(const y of [1.48,4.07])sash(wing,0,y,1.39,1.66)
    pitch(face(wing,0,-3.1,pi/2),0,5.32,0,6.3,4.42,2.41,slate,rubble)
  }
  barn([-1867,-8194,-1855,-8196],6.1,3.43,2.1)
  barn([-1853,-8196,-1835,-8198],4.93,3.22,1.64)
  house([-1838,-8109,-1833,-8118],5.31,4.78,2.34,'scd','scs',slate)
  for(const [x,z,h] of [[-1866,-8175,13],[-1841,-8161,16],[-1826,-8173,12],[-1823,-8112,11],
    [-1777,-8126,11],[-1783,-8133,12],[-1555,-7463,14],[-1571,-7459,11]])broadleaf(g,x,z,h,true)
}

export function kidlington(g){
  farms(g)
  mill(g)
  gosford(g)
}
