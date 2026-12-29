import {face,sides,pi} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {stoneTrace} from '../../architecture/stoneTrace.js'
import {mouldings,repeatRelief} from '../../architecture/nearby.js'
import {clearPane} from '../../architecture/plateGlass.js'
import {revolve} from '../../architecture/geometry/surfaces.js'
import {placed,retain} from '../../core/placement.js'

// Taunt POX0089686 (1897), the deep hood, light frames, paired notices
// and wide opening. POX0106620 and POX0203172 show the board and trim
// sections at the other end of their life. The return of the leaves,
// panel divisions, colours and furniture here are a reconstruction.
const dark=material('paint','#513629'),brown=material('paint','#744831')
const cream=material('paint','#ede0bc'),buff=material('paint','#c5ab7e')
const oak=material('wood','#966442'),walnut=material('wood','#654130')
const brass=material('brass','#cea054'),bronze=material('brass','#906934')
const iron=material('iron','#483e32'),inset=material('paint','#372b24')
export const floor=.77

// Mitre the bead in the plane of the leaf. Front edge, step, quirk,
// roll and sloping fillet all finish on the same recessed plane.
const bead=[[0,0],[.003,.002],[.006,.009],[.011,.009],[.014,.007],
  [.017,.002],[.019,.002],[.02,-.003],[.025,-.007],[.028,-.023]]
const putty=[[0,0],[.003,.003],[.009,.003],[.011,-.001],[.011,-.007],[.018,-.015]]
function surround(f,x,y,z,w,h,paint,section=bead){
  const edge=stoneTrace(mouldings(f,90))
  function ring(d){
    const a=w/2-d,b=h/2-d
    return [[x-a,y-b],[x+a,y-b],[x+a,y+b],[x-a,y+b]]
  }
  let prev=ring(0),depth=z
  for(const [d,p] of section.slice(1)){
    const next=ring(d)
    edge.bevel(paint,prev,depth,next,z+p)
    prev=next;depth=z+p
  }
}

function screw(f,x,y,z,r=.004){
  f.cyl(x,y,z,r,r*1.13,.003,bronze,9,0,pi/2)
  f.box(x,y,z+.00156,r*1.52,.0013,.0007,inset,0,.36)
}

function pull(f,x){
  // Neck through the backplate, two shoulders, turned ends on the
  // handgrip. The two feet bear on the stile, clear of the glazing.
  for(const y of [.942,1.194]){
    f.cyl(x,y,.041,.037,.041,.009,bronze,24,0,pi/2)
    f.cyl(x,y,.048,.03,.034,.006,brass,24,0,pi/2)
    f.cyl(x,y,.078,.013,.02,.056,brass,14,0,pi/2)
    for(const j of sides)screw(f,x,y+j*.025,.052)
  }
  revolve(f,brass,[[.906,.004],[.91,.014],[.92,.02],[.929,.018],[.934,.021],
    [.951,.021],[.957,.017],[.961,.019],[.967,.015],[1.169,.015],[1.175,.019],
    [1.179,.017],[1.184,.021],[1.202,.021],[1.211,.016],[1.22,.02],[1.231,.004]],
    {x,z:.111,steps:16,range:90,caps:true})
}

function openLeaf(f,k){
  const w=1.283,stile=.115,rail=.083,span=(w-2*stile-rail)/2
  for(const j of sides)f.box(j*(w-stile)/2,1.255,0,stile,2.496,.074,dark)
  for(const [base,top] of [[.007,.193],[.832,.993],[2.389,2.503]])
    f.box(0,(base+top)/2,0,w-2*stile,top-base,.074,dark)
  for(const [lo,hi,lit] of [[.193,.832,false],[.993,2.389,true]]){
    const y=(lo+hi)/2,h=hi-lo
    f.box(0,y,0,rail,h,.074,dark)
    for(const j of sides){
      const x=j*(span+rail)/2
      if(lit){
        clearPane(face(f,0,.13),x,y,span-.05,h-.05)
        clearPane(face(f,0,-.13,pi),-x,y,span-.05,h-.05)
      }else f.box(x,y,0,span,h,.027,brown)
      for(const side of sides){
        const g=side<0?face(f,0,0,pi):f
        surround(g,x,y,.037,span,h,dark)
        if(lit)surround(g,x,y,.014,span-.056,h-.056,buff,putty)
        else surround(g,x,y,.0136,span-.061,h-.061,brown,[[0,0],[.012,0],[.042,.014],[.044,.013]])
      }
      if(!lit)f.box(x,y,0,span-.146,h-.146,.053,brown)
    }
  }
  pull(f,-k*.581)
  const x=k*.632
  for(const y of [.272,1.214,2.248]){
    f.box(x-k*.023,y,.04,.065,.123,.006,bronze)
    for(const h of [-.039,0,.039])screw(f,x-k*.04,y+h,.044)
    for(let j=-2;j<=2;j++)f.cyl(x,y+j*.0246,.048,.011,.011,.0239,j%2?brass:bronze,12)
    f.ball(x,y+.064,.048,.012,.006,.012,brass)
  }
  f.box(0,.081,.039,w-.022,.128,.004,bronze)
  for(const y of [.027,.134])for(let i=-2;i<=2;i++)screw(f,i*.289,y,.042,.003)
}

export function portal(f,x){
  const w=2.86
  f.aperture({x,width:w,base:floor,top:floor+3.11,part:'entrance'})
  f.part('entrance',{kind:'entrance',x,y:floor+1.555,z:0,width:w,height:3.11,depth:1.38})
  const g=retain(placed(f,x,0,0,floor),'entrance')
  for(const k of sides){
    g.box(k*1.37,1.555,-.066,.123,3.11,.23,dark)
    g.box(k*1.479,1.555,.019,.1,3.11,.131,brown)
    g.box(k*1.421,1.554,.077,.026,3.108,.043,cream)
    g.box(k*1.309,1.244,.024,.029,2.488,.043,brown)
    g.box(k*1.48,.127,.043,.118,.254,.139,dark)
    g.box(k*1.48,.261,.043,.126,.014,.147,brown)
    openLeaf(face(g,k*1.27,-.713,-k*pi/2),k)
  }
  for(const y of [2.55,3.076])g.box(0,y,-.027,w,.089,.19,dark)
  const pitch=2.622/6
  for(let i=-2;i<=2;i++)g.box(i*pitch,2.813,-.042,.044,.437,.087,cream)
  for(let i=0;i<6;i++){
    const u=(i-2.5)*pitch
    surround(g,u,2.813,.002,pitch-.044,.437,cream,putty)
    clearPane(face(g,0,.117),u,2.813,pitch-.07,.414)
  }
  for(const [y,z,b,h,d,c] of [[3.151,.018,3.066,.091,.202,brown],[3.204,.044,3.135,.025,.242,cream],
    [3.231,.044,3.182,.029,.247,buff],[3.258,.069,3.222,.025,.305,cream]])
    g.box(0,y,z,b,h,d,c)
  // Flush threshold, worn ribs perpendicular to the trampling feet.
  g.box(0,.012,-.057,2.587,.018,.231,bronze)
  for(let i=-4;i<=4;i++)g.box(0,.022,-.057+i*.021,2.584,.004,.006,brass)
}

// The narrow light and dark lines on the sheets are columns of type,
// without supplying fictitious train times or personal notices.
export function noticeCase(f,x,y=2.46){
  const g=retain(placed(f,x,.031,0,y),'notice')
  const w=.911,h=1.603
  g.box(0,0,.027,w,.093+h,.061,walnut)
  g.box(0,0,.062,w-.079,h-.089,.008,inset)
  for(const k of sides){
    g.box(k*(w/2-.026),0,.089,.052,h,.076,brown)
    g.box(0,k*(h/2-.029),.089,w-.104,.058,.076,brown)
    g.cyl(-w/2,k*.513,.114,.009,.009,.102,bronze,8)
  }
  g.box(0,h/2+.029,.079,w+.047,.052,.176,dark)
  g.box(0,-h/2-.023,.029,w+.013,.044,.099,dark)
  const paper=material('paint','#e2ce9d')
  g.box(0,.002,.069,w-.148,h-.173,.004,paper)
  g.sign('GREAT WESTERN RAILWAY',0,.629,.0715,w-.187,.06,'#e2ce9d','#392d25')
  const print=mouldings(g,48)
  const line=(x,y,b,a,tint)=>print(tint,[x,y,.072],[x+b,y,.072],[x+b,y+a,.072],[x,y+a,.072])
  for(const y of [-.653,.547,.566])line(-.349,y,.698,.004,dark)
  for(let j=0;j<4;j++){
    const a=-.344+j*.174
    for(let i=0;i<5;i++)line(a+.077+i*.022,-.641,.0012,1.148,oak)
    for(let i=0;i<40;i++){
      const v=.49-i*.0286,group=i%10===0
      line(a,v,group?.155:.061-(i%5)*.005,group?.011:.005,group?dark:walnut)
      if(!group)for(let z=0;z<4;z++)if((i+z)%5)
        line(a+.082+z*.022,v,.013,.006,brown)
    }
  }
  surround(g,0,0,.127,w-.104,h-.116,brown)
  clearPane(face(g,0,.225),0,0,w-.157,h-.17)
  for(const i of sides)for(const j of sides){
    const u=i*(w/2-.107),v=j*.687
    g.cyl(u,v,.073,.006,.007,.004,brass,8,0,pi/2)
  }
  g.box(w/2-.022,.012,.129,.029,.081,.006,bronze)
  g.cyl(w/2-.022,.012,.135,.008,.008,.009,brass,10,0,pi/2)
}

// Clerk's side. The counter with a partition above it and drawers below
// follows the surviving Old Ticket Office at Culham. The green cylinder
// press is a type study after Science Museum Group 2003-7943. Neither
// the location of the presses nor the ticket stocks are known at Oxford.
function ticketPress(f,x){
  const g=placed(f,x,-.278,pi,.0)
  const body=material('iron','#324638')
  g.box(0,1.869,0,.17,.032,.219,body)
  g.box(0,1.889,-.058,.148,.015,.091,iron)
  for(const k of sides){
    g.box(k*.054,1.969,-.047,.028,.158,.103,body)
    g.cyl(k*.054,2.05,-.047,.054,.054,.028,body,20,pi/2)
    g.cyl(k*.072,2.05,-.047,.018,.018,.012,bronze,12,pi/2)
    g.cyl(k*.063,1.894,.068,.008,.012,.018,bronze,6)
  }
  g.cyl(0,2.05,-.047,.04,.04,.084,iron,18,pi/2)
  g.box(0,1.916,.008,.082,.017,.129,bronze)
  g.box(0,1.95,.01,.073,.036,.073,body)
  g.beam(0,2.078,-.053,0,2.169,.113,.022,iron)
  g.cyl(0,2.169,.113,.016,.016,.136,walnut,12,pi/2)
}

function ticketRack(f){
  const g=retain(placed(f,0,-1.146,0,1.883),'ticket-rack')
  g.box(0,.468,-.061,1.39,1.013,.04,walnut)
  g.box(0,.981,.029,1.461,.034,.219,oak)
  const cards=['#d7b884','#ece0b9','#bb9476','#beb991'].map(c=>material('paint',c))
  // Individual bundles run in the grooves behind the narrow retaining lips.
  for(let i=0;i<=16;i++){
    const x=(i-8)*.085
    g.box(x,.478,.015,.013,.972,.134,oak)
    if(i===16)break
    for(let j=0;j<4;j++){
      const u=x+.0425,v=j*.241
      g.box(u,v,.018,.072,.013,.14,oak)
      g.box(u,v+.022,.092,.071,.031,.009,bronze)
      g.box(u,v+.023,.097,.051,.016,.002,cards[1])
      if((i*7+j)%19===3)continue
      const h=.077+.012*((i*11+j*7)%11)
      g.box(u,v+.007+h/2,.054,.059,h,.034,cards[(i+j)%4])
      for(let k=1;k<6;k++)
        g.box(u,v+.013+k*.012,.072,.058,.001,.002,walnut)
    }
  }
}

function grille(g){
  for(const k of sides){
    g.box(0,2.155+k*.018,.018,1.259,.012,.053,bronze)
    g.box(k*.215,2.003,.016,.021,.277,.052,brass)
    g.box(k*.215,1.864,.016,.038,.021,.059,bronze)
  }
  g.box(0,2.155,.018,1.298,.031,.043,brass)
  g.box(0,2.994,.018,1.298,.027,.034,brass)
  const centres=[]
  for(let j=-4;j<=4;j++){
    const low=Math.abs(j)<2?2.177:1.854,x=j*.143
    g.cyl(x,(low+3.138)/2,.017,.01,.01,3.138-low,brass,12)
    centres.push({x,y:low,z:.017},{x,y:2.968,z:.017})
  }
  repeatRelief(g,centres,p=>revolve(p,brass,[[0,.019],[.006,.019],[.009,.016],[.018,.016],
    [.021,.019],[.024,.019],[.031,.013],[.041,.01]],{steps:12,range:90}))
}

export function ticketWindow(f,x,i){
  const id='wicket-'+i
  f.aperture({x,width:1.32,base:1.81,top:3.165,part:id})
  f.part(id,{kind:'counter',x,y:2.48,z:-.432,width:1.32,height:1.35,depth:1.52})
  const g=retain(face(f,x,0),id)
  g.box(0,1.794,-.102,1.567,.118,.836,walnut)
  // A worn bullnose and a 5 mm brass strip where the coin changes hands.
  g.cyl(0,1.82,.311,.033,.033,1.568,oak,18,pi/2)
  g.box(0,1.854,.231,1.543,.004,.018,brass)
  g.box(0,1.75,.319,1.572,.021,.026,oak)
  g.box(0,3.19,-.113,1.503,.111,.627,dark)
  g.box(0,3.252,.011,1.555,.024,.39,oak)
  for(const j of sides){
    g.box(j*.654,2.493,-.123,.093,1.281,.465,dark)
    g.box(j*.681,2.481,.119,.088,1.257,.038,oak)
    g.box(j*.633,2.494,.14,.017,1.279,.017,brown)
    g.box(j*.748,2.483,-.731,.038,1.373,.851,buff)
    g.beam(j*.536,1.482,.071,j*.536,1.735,.306,.06,dark)
    g.box(j*.536,1.578,.091,.09,.31,.061,walnut)
  }
  surround(g,0,2.495,.111,1.261,1.29,walnut)
  grille(g)
  g.box(0,2.485,-1.267,1.519,1.42,.079,buff)
  g.box(0,3.14,-.739,1.495,.04,.954,buff)
  g.box(0,1.826,-.874,1.5,.051,.725,oak)
  ticketRack(g)
  ticketPress(g,-.393)
  // A leather-bound returns book, with a blotter and a pencil.
  g.box(.347,1.857,-.207,.26,.007,.34,brown)
  g.box(.347,1.872,-.207,.252,.023,.329,'#dbbf96')
  g.box(.347,1.886,-.207,.26,.006,.34,'#684a34')
  g.box(.347,1.89,-.207,.108,.002,.071,'#dbc49e')
  g.cyl(.323,1.894,-.093,.004,.004,.166,bronze,6,pi/2)
}

// The lining returns inside the entrance casing. Run the joints of the
// deal boards lengthwise, across the joists. Keep the landing flush.
export function hallLining(hall,width,depth){
  const n=Math.ceil(width/.158),pitch=width/n
  const floorboard=['#9d7857','#937055','#977052'].map(c=>material('floorboard',c))
  hall.box(0,floor-.069,0,width,.14,depth,walnut)
  for(let i=0;i<n;i++){
    const x=(i+.5)*pitch-width/2
    hall.box(x,floor+.008,0,pitch-.002,.016,depth-.32,floorboard[i%3])
    hall.box(x,4.693,0,pitch-.002,.025,depth-.32,cream)
  }
  const spans=Math.ceil((depth-.46)/1.317)
  for(let i=0;i<=spans;i++)
    hall.box(0,4.631,(depth-.46)*(i/spans-.5),width,.101,.091,buff)
}

export function dado(f,w){
  const g=retain(f,'hall-lining'),n=Math.round(w/.617),pitch=w/n
  g.box(0,1.23,.024,w,.92,.068,walnut)
  g.box(0,.842,.073,w,.116,.052,dark)
  g.box(0,.908,.081,w,.018,.047,brown)
  g.box(0,1.681,.059,w,.087,.133,dark)
  g.cyl(0,1.718,.126,.016,.016,w,oak,12,pi/2)
  for(let i=0;i<n;i++){
    const x=(i+.5)*pitch-w/2
    g.box(x,1.281,.069,pitch-.05,.646,.02,brown)
    surround(g,x,1.281,.088,pitch-.072,.642,oak)
    g.box(x,1.281,.083,pitch-.16,.558,.012,walnut)
  }
  g.box(0,4.502,.031,w,.11,.084,cream)
  g.box(0,4.567,.057,w,.032,.128,buff)
  g.box(0,4.592,.074,w,.018,.152,cream)
}

// POX0203172, the short horns stand below the meeting rail, the upper
// sash outside the lower. Keep the two planes separate all the way to
// the parting bead. The back light is the opposing station window.
export function stationLight(f,x,id,width=1.34,n=2){
  const sill=floor+.8,height=1.98
  f.opening({id,x,y:sill+height/2,width,height,lights:n,rows:2,kind:'sash',trim:dark,sill:brown},()=>{
    const g=retain(placed(f,x,0,0,sill),id),w=width-.138
    for(const k of sides){
      const edge=k*(width/2-.035)
      g.box(edge,.988,-.062,.07,1.972,.203,brown)
      g.box(edge+k*.064,.989,.033,.063,1.986,.059,brown)
      g.box(edge+k*.041,.986,.067,.013,1.979,.015,buff)
      g.box(edge-k*.035,.995,-.05,.021,1.962,.009,cream)
      g.box(edge-k*.035,.995,.009,.026,1.962,.015,dark)
      g.box(edge-k*.032,.992,-.109,.034,1.957,.014,brown)
      g.box(edge,.992,-.178,.121,1.998,.034,walnut)
    }
    g.box(0,1.953,-.069,width,.054,.202,brown)
    g.box(0,.031,-.072,width,.062,.209,brown)
    // Back of the oak sill rises under the bottom rail. The groove in
    // the projecting underside is behind the arris, clear of the boards.
    g.box(0,-.034,.016,width+.144,.059,.351,oak)
    g.box(0,.009,.091,width+.144,.043,.208,brown,0,0,.156)
    g.box(0,-.069,.168,width+.144,.018,.037,brown)
    g.box(0,-.067,.081,width+.144,.014,.108,walnut)
    g.box(0,2.04,.032,width+.22,.118,.17,brown)
    g.box(0,2.111,.06,width+.267,.024,.207,buff)
    g.box(0,2.141,.072,width+.303,.038,.246,cream,0,0,.094)
    const bar=.033,pitch=(w-.121+bar)/n
    for(const top of [true,false]){
      const z=top?-.022:-.078,bottom=top?.954:.062,upper=top?1.927:1.027
      const low=bottom+(top?.065:.097),high=upper-(top?.062:.056)
      const mid=(high+low)/2,h=high-low
      for(const k of sides)g.box(k*(w/2-.03),(upper+bottom)/2-(top?.024:0),z,.06,
        upper-bottom+(top?.048:0),.044,dark)
      g.box(0,(bottom+low)/2,z,w-.12,low-bottom,.044,dark)
      g.box(0,(high+upper)/2,z,w-.12,upper-high,.044,dark)
      for(let i=0;i<n;i++){
        const u=(i-(n-1)/2)*pitch
        if(i)g.box(u-pitch/2,mid,z,.033,h,.043,brown)
        clearPane(face(g,0,z+.135),u,mid,pitch-bar,h)
        surround(g,u,mid,z+.022,pitch-bar,h,brown,putty)
        surround(g,u,mid,z+.007,pitch-bar-.036,h-.036,buff,[[0,0],[.006,-.002]])
      }
    }
    g.box(0,.96,.007,w-.114,.017,.015,cream)
    // Keeper above the meeting rail, and two lifts on the inner stile.
    g.box(0,1.032,-.069,.083,.01,.043,bronze)
    g.cyl(0,1.049,-.061,.008,.012,.032,brass,10)
    g.box(.022,1.061,-.061,.058,.007,.013,brass)
    for(const k of sides){
      const u=k*(w/2-.118)
      g.box(u,.109,-.104,.067,.028,.008,bronze)
      g.box(u,.124,-.117,.064,.007,.023,brass)
    }
  })
}

// Each bracket bears on a cast shoe fixed back through the sheathing.
// Taunt shows a small projecting end on each bearer below the fascia.
export function canopyJoinery(f,positions,y,x,w){
  const g=retain(f,'verandah')
  for(const u of positions){
    g.box(u,y-.576,.025,.183,.944,.032,iron)
    for(const a of [y-.986,y-.479,y-.199]){
      for(const k of sides){
        const b=u+k*.073
        g.cyl(b,a,.049,.016,.016,.011,bronze,14,0,pi/2)
        g.cyl(b,a,.062,.011,.011,.016,iron,6,0,pi/2)
      }
    }
    for(const k of sides){
      g.box(u,y-.089+k*.049,1.445,.144,.013,2.89,brown)
      g.box(u+k*.043,y+.015,2.868,.011,.15,.251,iron)
      g.cyl(u+k*.051,y-.002,2.932,.016,.016,.014,bronze,8,0,pi/2)
    }
    g.box(u,y-.041,2.912,.12,.142,.143,cream)
    g.box(u,y-.046,2.989,.105,.118,.014,buff)
  }
  // Narrow lining boards run parallel with the eave. Give the tongue
  // a surface so it never opens a line of sky through the lead above.
  const step=2.841/23
  for(let i=0;i<23;i++){
    const z=(i+.5)*step
    g.box(x,y+.212-.056*z,z,w,.024,step-.003,cream,0,0,.056)
    g.box(x,y+.222-.056*z,z+step/2,w,.013,.009,buff,0,0,.056)
  }
  g.box(x,y+.012,2.97,w+.016,.031,.024,brown)
  g.box(x,y+.041,2.967,w+.016,.023,.018,buff)
}

// Keep the bays behind the sliding lights separate from the hall.
// The room lengths come from the door groups. The partitions, bench
// backs and the return of the dado behind the sashes are inferred.
export function privateRooms(g,width,depth,door,divisions,waiting){
  const h=4.43,span=width-.34
  g.box(0,h,-depth/2,span,.04,depth-.28,buff)
  for(const x of divisions)g.box(x,(h+floor)/2,-depth/2,.123,h-floor,depth-.31,buff)
  for(const j of sides){
    const seat=placed(g,waiting,j>0?.27-depth:-.27,j>0?0:pi,floor+.015)
    for(let i=0;i<5;i++)seat.box(0,.429,.069+i*.092,4.83,.037,.087,oak)
    for(let i=0;i<4;i++)seat.box(0,.573+i*.104,.065-i*.015,4.83,.099,.032,walnut,0,0,-.14)
    for(const u of [-2.31,-.77,.77,2.31]){
      seat.box(u,.367,.251,.068,.088,.485,dark)
      seat.beam(u,.025,.073,u,.934,-.024,.063,dark)
      seat.beam(u,.025,.423,u,.369,.409,.063,dark)
      seat.box(u,.09,.244,.049,.06,.332,dark)
      seat.box(u,.641,.419,.045,.387,.049,walnut)
      seat.box(u,.826,.25,.071,.039,.461,oak)
      for(const v of [.074,.424])seat.box(u,.024,v,.081,.048,.086,dark)
    }
    const l=j<0?-span/2:door+2.4,r=j<0?door-2.4:span/2
    const x=(l+r)/2,w=r-l
    g.box(x,floor+.007,-depth/2,w,.016,depth-.33,walnut)
    for(const z of [-.19,.19-depth]){
      g.box(x,floor+.357,z,w,.707,.06,oak)
      g.box(x,floor+.715,z,w,.035,.097,walnut)
      g.box(x,4.083,z,w,.064,.082,cream)
    }
  }
}
