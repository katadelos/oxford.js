import {methodist,congregational} from './witneyChapels.js'
import {retain} from '../../core/placement.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {stack,sides,trim,slate,brick,arch,oak} from '../../architecture/range.js'
import {highPlot,plot,light,entry,crossing,dormer,ash,stone,wash,lime,wood,ochre,green,tile} from './witneyShops.js'
import {northParty19} from './witneyHigh.js'
import {hippedRange} from '../../architecture/hipped.js'
import {caseMould,ledge,eavesLine} from './witneyDressings.js'
const red='#8d6047',lead='#606268',cream='#e8e0cc'

// The former Field House, No.33, NHLE 1213221. Timber porch and
// sash spacing after British Listed Buildings 101213221-103585.
// The OS Congregational chapel itself stands back in a separate yard.
function fieldHouse(){
  const {front:f,rear}=streetRange(plot('field-house',[-15381.11,-3371.07,-15374.84,-3391.23],
    8.73,5.88,3.24,stone,red,'NHLE 1213221, BLB 101213221-103585'))
  entry(rear,'back',1.46)
  for(const x of [-6.71,-2.38,2.87,7.29])light(rear,'room-'+x,x,4.42,1.26,1.51)
  for(const u of [-8.09,-4.05,-.84,4.38,8.54])light(f,'upper-'+u,u,4.43,1.25,1.59,3)
  for(const x of [-8.09,3.79,6.35])light(f,'ground-'+x,x,1.6,1.33,1.72,3)
  for(const x of [-3.55,8.68])entry(f,'front-'+x,x,1.08,2.17,green)
  for(const x of [-4.55,-2.55])f.box(x,1.27,1.01,.19,2.66,.19,cream)
  f.box(-3.55,2.76,.61,2.71,.31,1.55,cream)
  f.box(-3.55,2.99,.61,2.92,.13,1.73,lead)
  for(const x of [-9.17,-.98,9.17])stack(f,x,9.22,-4.41,2,brick)
}

// No.2. POX0560956 c.1903 shows two over two on the street,
// the signed return, stone corner and a low three-light window.
// POX0571958 gives the rhythm above the later wraparound shop.
// Omit its shutters and keep the former right-hand entrance.
function temperance(){
  const {front:f,right,rear}=hippedRange(plot('temperance',[-15406.2,-3240.9,-15407.9,-3232.3],
    8.97,9.71,2.41,stone,slate,'NHLE 1213160, POX0560956, POX0571958'))
  for(const s of [f,right]){
    ledge(s,6.177,s.w,0,0,false,cream)
    ledge(s,9.19,s.w,0,0,true,cream)
    for(const x of [-1.751,1.751]){
      for(const y of [4.866,7.903]){
        light(s,'sash-'+x+'-'+y,x,y,1.424,1.946,3)
        s.box(x,y-1.04,.076,1.649,.135,.213,trim)
      }
      s.box(x,3.829,.186,1.564,.206,.348,wood)
      for(const k of sides)s.beam(x+k*.616,3.55,.08,x+k*.616,3.794,.307,.053,lead)
    }
    for(const k of sides)s.box(k*(s.w/2-.262),4.694,.017,.523,9.42,.102,ash)
  }
  f.shop({id:'street',width:7.59,tint:wood,entry:1,style:'oak',return:'splay'})
  for(const k of sides){
    f.box(k*3.878,1.48,.292,.42,3.37,.64,ash)
    ledge(f,3.066,.609,k*3.878,.574,false,cream)
    light(right,'return-'+k,k*1.751,1.777,2.221,1.573,3,3)
    caseMould(right,k*1.751,.982,2.219,2.553)
    for(const y of [4.681,7.781])light(rear,'yard-'+k+'-'+y,k*2.214,y)
  }
  right.sign('TEMPERANCE HOTEL',0,6.349,.167,8.684,.522,cream,wood)
  entry(rear,'kitchen',-2.214)
  stack(f,-3.26,10.69,-4.67,4,brick)
}

// East of High Street. POX0571964–68 (1974), read back from the
// surviving roofs and upper windows. The two shallow segment hoods
// stop at the narrow sash above the OS cartway. Shop divisions,
// doors and earlier use of the ground floors are less certain.
function eastShops(){
  const passage=crossing(plot('hooded-shops',[-15374.39,-3342.03,-15378.2,-3329.98],
    12.9,6.876,2.62,lime,tile,'POX0571965'),4.21,3.51,3.414)
  const {front:f,lower,rear}=passage
  for(const x of [-4.039,-.024,4.21]){
    const single=x>2,w=single?1.361:3.144
    light(f,'sash-'+x,x,4.625,w,1.798,single?2:4,3)
    light(rear,'rooms-'+x,-x,4.784,1.237,1.437)
    caseMould(f,x,3.727,w,5.524)
    if(single)ledge(f,5.79,w+.618,x)
    else{
      for(const k of sides){
        f.box(x+k*.739,4.621,.04,.097,1.82,.156,trim)
        ledge(f,5.79,1.092,x+k*1.259)
      }
      arch(retain(f,'hood-'+x),x,5.834,.728,.274,.151,.127,cream)
    }
    for(const k of sides){
      const u=x+k*(w/2+.119)
      f.box(u,5.588,.101,.197,.412,.219,ash)
      f.ball(u,5.723,.215,.127,.128,.087,cream)
    }
    if(!single){
      const [shop,u]=lower(x+.128),[back,v]=lower(x+.128,true)
      shop.shop({id:'shop-'+x,x:u,width:3.986,tint:x<-1?green:wood,entry:x<-1?1:0,return:'splay'})
      entry(back,'service-'+x,v,1.031,2.12,wood,null,'boarded')
    }
  }
  for(const y of [6.262,6.829])ledge(f,y,f.w,0,0,y<6.5)
  stack(f,-5.63,9.092,-6.42,2,brick)
  const {front:row,rear:yard}=streetRange(plot('print-yard-north',[-15378.2,-3329.98,-15382.26,-3317.35],
    10.1,6.297,2.688,stone,tile,'POX0571964'))
  for(const x of [-5.27,-2.576,.019,2.661,5.209]){
    light(row,'room-'+x,x,4.886,1.212,1.687,3)
    row.box(x,5.79,.04,1.58,.185,.157,ash)
    light(yard,'loft-'+x,-x,4.682,1.18,1.349,2,2,'casement')
  }
  row.shop({id:'left',width:7.552,x:-2.528,tint:wood,entry:1,style:'oak'})
  row.shop({id:'right',width:4.99,x:3.823,tint:green,entry:-1})
  entry(yard,'back',-3.823)
  entry(yard,'yard',2.528,1.65,2.272,wood,null,'boarded')
  eavesLine(row,6.297)
  for(const k of sides)stack(row,k*5.886,8.562,-5.05,3,brick)
  const {front:pair,rear:store}=streetRange(plot('shop-pair',[-15371.14,-3352.18,-15372.72,-3347.24],
    9.87,6.738,2.577,ash,red,'POX0571966'))
  for(const k of sides){
    light(pair,'room-'+k,k*1.096,4.716,1.29,1.719)
    arch(retain(pair,'arch-'+k),k*1.096,5.583,.731,.384,.181,.133,red)
    light(store,'back-'+k,k*1.096,4.582)
  }
  pair.shop({id:'shop',width:4.899,tint:green,entry:0,awning:'striped'})
  entry(store,'service',0)
  stack(pair,-1.88,8.889,-4.94,2,brick)
  const {front:low,rear:back}=streetRange(plot('low-shop',[-15372.72,-3347.24,-15374.39,-3342.03],
    9.975,3.768,3.045,wash,tile,'POX0571966'))
  low.shop({id:'draped',width:5.093,tint:wood,entry:-1,awning:true})
  dormer(low,0,3.768,2,true)
  entry(back,'service',1.382)
  light(back,'stock',-1.252,1.547)
  eavesLine(low,3.768,[1])
}

// Street ranges stop at the yards, Gloucester Place, the chapels
// and the two inns. Datum and bearing are local to each frontage.
export function highStreet(){
  fieldHouse()
  temperance()
  eastShops()
  methodist()
  congregational()
  const west=[
    [-15385.37,-3357.06,-15383.99,-3361.11,8.89,6.13,2.59,'g',stone,tile],
    [-15411.6,-3281,-15409.1,-3288.6,7.6,6.12,2.48,'dw',wash,slate],
    [-15409.1,-3288.6,-15405.8,-3297.4,8.72,6.02,2.83,'sdb',stone,tile,[-.21,.21]],
    [-15405.8,-3297.4,-15403.4,-3304.1,7.87,6.12,2.3,'wd',stone,tile],
    [...northParty19,-15385.4,-3357,8.86,6.13,2.58,'ssd',stone,tile,[-.21,.21]],
    [-15383.9,-3361.2,-15381.78,-3368.4,11.56,6.69,3.18,'db',lime,slate],
    [-15373.6,-3395.4,-15369.2,-3406.3,8.63,6.39,3.21,'bds',wash,tile,[0]],
    [-15368.4,-3409,-15361.9,-3424.4,11.5,7.95,3.01,'ssds',stone,slate],
    [-15361.7,-3425,-15355,-3438.8,8.8,7.79,2.82,'sdss',ash,tile],
    [-15354.6,-3439.1,-15348.45,-3450.2,9.7,7.76,2.69,'dwb',wash,slate],
    [-15347.9,-3451,-15339.2,-3464.9,9.8,6.55,2.9,'ssds',stone,tile,[-.29,0,.29]],
    [-15338.9,-3465.6,-15331.3,-3478.3,8.64,6.06,2.45,'bdsw',ochre,slate],
    [-15326.1,-3483.2,-15321.8,-3490.5,9.76,5.1,2.63,'sd',lime,tile],
    [-15320.2,-3493,-15314.6,-3503.9,9.69,5.78,2.53,'sds',stone,tile],
    [-15314.5,-3504,-15308.3,-3515.8,10.42,5.48,2.35,'ssds',ash,tile,[-.31,.31]],
    [-15306.8,-3517,-15301.9,-3526.3,10.27,5.83,2.69,'dbs',stone,slate],
    [-15301.9,-3526.3,-15296,-3536.7,9.94,6.18,2.88,'swd',wash,tile],
    [-15295.7,-3537.4,-15288.4,-3549.4,12.22,7.97,2.73,'ssds',stone,slate],
    [-15287.3,-3550.4,-15281.3,-3561.8,9.21,6.32,2.43,'sds',ash,red],
    [-15280.7,-3562.2,-15276.5,-3569.1,8.4,5.56,2.48,'wds',wash,tile],
  ]
  const east=[
    [-15253.68,-3556.02,-15257.54,-3551.31,7.33,5.64,2.57,'g',stone,tile],
    [-15250.02,-3570.11,-15253.61,-3556.2,10.6,6.22,2.32,'dgs',stone,tile],
    [-15259.1,-3550.97,-15264.6,-3542.1,9.72,5.64,2.45,'dws',ash,tile],
    [-15264.6,-3542.1,-15270.9,-3532,10.05,5.77,2.14,'ssgd',wash,slate],
    [-15270.9,-3532,-15277.7,-3521.23,9.27,6.1,2.39,'sds',stone,tile,[-.26,.27]],
    [-15277.7,-3521.23,-15285.63,-3508.6,10.46,5.89,2.61,'sbdw',stone,tile],
    [-15285.63,-3508.6,-15292.7,-3497.3,10.69,6.2,2.68,'ssds',ash,slate],
    [-15292.84,-3497.07,-15299.6,-3486.36,8.16,5.28,2.29,'sds',stone,red],
    [-15302.36,-3481.1,-15308.16,-3471.75,10.6,6.82,2.99,'dw',stone,tile],
    [-15308.16,-3471.75,-15315.83,-3459.3,9.24,6.28,2.87,'ssds',wash,slate],
    [-15315.83,-3459.3,-15323.83,-3446.22,10.88,7.86,2.32,'ssds',stone,tile],
    [-15323.83,-3446.22,-15329.9,-3436.33,8.78,6.62,2.37,'gdb',ash,slate],
    [-15329.9,-3436.33,-15335.61,-3427.08,10.5,6.53,2.51,'dgs',lime,slate],
    [-15335.61,-3427.08,-15341.1,-3418.1,10.13,5.7,2.29,'ds',stone,tile],
    [-15341.18,-3417.7,-15346.5,-3408.1,8.73,5.86,2.47,'ssw',wash,tile],
    [-15359.19,-3389.29,-15362.63,-3378.74,8.06,6.14,2.54,'wd',stone,tile,[0]],
    [-15362.63,-3378.74,-15367.09,-3364.73,8.62,6.17,2.67,'wdw',wash,slate,[-.248,.248]],
    [-15367.09,-3364.73,-15371.14,-3352.18,8.31,5.45,2.17,'gsw',stone,tile],
    // Covered way into the print works court. Keep the crossing clear.
    [-15382.26,-3317.35,-15383.49,-3313.47,10.32,6.15,2.55,'g',ash,tile],
    [-15396.4,-3274.1,-15400.52,-3260.73,10.07,6.11,2.71,'sdb',wash,slate,[-.26,.26]],
    [-15400.52,-3260.73,-15403.51,-3251.27,8.53,5.95,2.29,'wd',lime,tile],
    [-15403.5,-3250.91,-15406.3,-3241.52,11.19,6.33,2.62,'sds',stone,tile],
  ]
  for(const [name,row] of [['west',west],['east',east]]){
    for(const [x,z,X,Z,...style] of row)highPlot('high-'+name+'-'+Math.round(-z),[x,z,X,Z],...style)
  }
}
