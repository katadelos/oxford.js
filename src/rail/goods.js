import {placed} from '../core/placement.js'
import {stockLoft,stockSection} from '../architecture/geometry/stock.js'
import {inscription} from '../architecture/ornament/sculpture.js'
import {material,reliefColour} from '../architecture/materials.js'
import {steamCoal,poles,covered} from './goodsLoads.js'

// Great Western goods stock, c.1912. Placement and loads are illustrative.
// GWR Modelling, liverieswagongrey.html and nowagonbrakes.html: dark grey
// through to the underframe, bare boards inside, single-sided lever brakes
// still in service alongside the Dean-Churchward gear. Body, wheelbase in
// feet, buffer projection in inches. The coal, timber and ice van lengths
// and the detailed suspension and drawgear dimensions are estimates.
const diagrams=[
  [16,9,18,coal],[18.5,11,18,cattle],[16,9,18,mink],[16,9,18,open],
  [18,10,18,timber],[16,9,20.5,mica],[20,13,18,brake]
].map(([length,base,buffer,draw])=>({end:length*.1524,axle:base*.1524,buffer:buffer*.0254,draw}))
export function wagonLength(i){
  const {end,buffer}=diagrams[i]
  return 2*(end+buffer)
}

const sides=[-1,1],pi=Math.PI,deck=1.435
const finish=(role,tint)=>({...material(role,tint),ornament:tint})
const metal=tint=>finish('iron',tint),board=tint=>finish('wood',tint),coat=tint=>finish('paint',tint)
const iron=metal('#373531'),steel=metal('#74726c'),black=metal('#24211f'),paint=metal('#464541'),
  grey=coat('#595852'),oak=board('#92724e'),wood=board('#70553d'),letters=coat('#d9d3bc'),
  white=coat('#ded9c8'),red=coat('#a63525'),grease=metal('#201d19'),oxide=metal('#614536')
const side=(f,k)=>placed(f,0,0,k>0?0:pi,0)
const face=(f,k,x)=>placed(f,k*x,0,k*pi/2,0)

// Half a turned tyre with the deeper flange towards the gauge face.
// Eight clear spaces between the spokes. Rail top in the yard is .256.
const rim=stockLoft('goods-tyre',Array.from({length:17},(_,i)=>{
  const a=i*pi/16
  return [[.404,-.5],[.5,-.5],[.5,-.34],[.47,-.27],[.47,.44],[.462,.5],[.404,.5]]
    .map(([r,z])=>[r*Math.cos(a),r*Math.sin(a),z])
}))(metal('#524e47'))
const runningEdge=stockLoft('goods-tread',Array.from({length:17},(_,i)=>{
  const a=i*pi/16
  return [[.488,-.5],[.5,-.5],[.5,.5],[.488,.5]]
    .map(([r,z])=>[r*Math.cos(a),r*Math.sin(a),z])
}))(metal('#96958d'))
export const wagonRadius=.47625
export const axleOffset=i=>diagrams[i].axle
export function wagonAxle(f,x=0,y=.256+wagonRadius){
  const r=wagonRadius
  f.cyl(x,y,0,.079,.079,2.069,black,12,0,pi/2)
  for(const k of sides){
    for(const a of [0,pi]){
      f.box(x,y,k*.75,2*r/.94,2*r/.94,.136,rim,k>0?0:pi,a)
      f.box(x,y,k*.75,2*r+.001,2*r+.001,.047,runningEdge,0,a)
    }
    for(let i=0;i<4;i++)f.box(x,y,k*.75,.839,.045,.067,iron,0,i*pi/4)
    f.cyl(x,y,k*.75,.114,.114,.166,iron,12,0,pi/2)
    f.cyl(x,y,k*.846,.098,.108,.027,oxide,16,0,pi/2)
  }
}
function wheelset(f,x,rolling){
  const y=.256+wagonRadius
  if(!rolling)wagonAxle(f,x,y)
  for(const k of sides){
    const z=k*.974
    for(const j of sides){
      f.beam(x+.104*j,y-.158,z,x+.414*j,1.168,z,.054,black)
      f.box(x+.117*j,.861,z,.048,.591,.08,iron)
      f.box(x+j*.614,1.074,z,.055,.209,.057,black)
      f.cyl(x+j*.614,1.007,z,.045,.045,.131,steel,8,0,pi/2)
      f.cyl(x+j*.614,1.007,k*1.047,.019,.019,.023,oxide,6,0,pi/2)
      f.cyl(x+j*.119,y-.156,k*1.022,.017,.017,.039,iron,6,0,pi/2)
      f.box(x+j*.114,.877,k*1.024,.018,.171,.022,grease)
      for(const dx of [.114,.293,.394])
        f.cyl(x+j*dx,1.227,k*1.029,.017,.017,.023,grey,6,0,pi/2)
    }
    f.box(x,y-.159,z,.339,.038,.061,steel)
    f.box(x,y+.027,z,.213,.236,.182,black)
    f.box(x,y+.04,k*1.065,.203,.181,.044,iron)
    f.box(x,y+.128,k*1.088,.223,.031,.068,grey,0,0,k*.18)
    f.cyl(x,y+.021,k*1.092,.06,.06,.018,grease,16,0,pi/2)
    f.cyl(x,y+.021,k*1.106,.042,.042,.018,steel,8,0,pi/2)
    f.cyl(x,y+.124,k*1.111,.019,.019,.141,oxide,8,pi/2)
    f.box(x,y-.076,k*1.092,.062,.074,.026,grease)
    for(let i=0;i<5;i++)for(const j of sides){
      const w=.622-i*.096
      f.box(x+j*w/2,.929-i*.016+.064*w,z,w+.013,.014,.095,i%2?iron:black,0,j*.128)
    }
    f.box(x,.901,z,.115,.143,.134,grey)
  }
}

function gear(f,{end,axle,buffer,draw},rolling){
  const guard=draw===brake,fitted=draw===mica,dc=draw===open
  const length=2*end
  f.block(0,0,length+2*buffer,guard?2.66:2.46)
  f.box(0,1.309,0,length-.24,.106,1.734,black)
  const boards=Math.round(length/.166),pitch=length/boards
  const elm=['#745a41','#80654b','#705339','#876f54','#876746','#725940'].map(board)
  for(let i=0;i<boards;i++){
    const x=(i+.5)*pitch-end
    f.box(x,deck-.037,0,pitch-.003,.074,2.363,elm[i%elm.length])
    if(draw===open||draw===timber||guard&&x>1.062)for(const k of sides)
      f.cyl(x,deck,k*.965,.016,.016,.005,iron,6)
  }
  for(const k of sides){
    wheelset(f,k*axle,rolling)
    // The cut ends are protected by a painted angle, with the dark
    // recess of the channel directly underneath.
    f.box(0,deck-.053,k*1.188,length,.103,.023,draw===timber?iron:paint)
    f.box(0,deck-.096,k*1.147,length-.043,.021,.106,black)
    f.box(0,1.252,k*.961,length-.224,.218,.115,iron)
    for(const y of [1.151,1.358])f.box(0,y,k*.977,length-.225,.024,.165,grey)
    const e=face(f,k,end)
    e.box(0,1.245,-.061,2.402,.25,.122,paint)
    for(const j of sides){
      const x=j*.867
      e.box(x,1.272,.015,.304,.289,.03,iron)
      e.cyl(x,1.272,.139,.084,.121,.24,black,12,0,pi/2)
      e.cyl(x,1.272,.262,.097,.097,.038,iron,12,0,pi/2)
      e.cyl(x,1.272,(buffer+.244)/2,.059,.059,buffer-.244,steel,10,0,pi/2)
      e.cyl(x,1.272,buffer-.024,.179,.179,.04,black,20,0,pi/2)
      e.cyl(x,1.272,buffer-.004,.143,.151,.007,grease,20,0,pi/2)
      e.cyl(x,1.272,buffer-.001,.087,.122,.002,metal('#50483e'),20,0,pi/2)
      for(const a of sides)for(const b of sides)
        e.cyl(x+a*.118,1.272+b*.109,.036,.018,.018,.022,steel,6,0,pi/2)
    }
    e.box(0,1.26,.019,.265,.211,.038,black)
    e.box(0,1.258,.131,.084,.084,.227,iron)
    e.beam(0,1.234,.219,0,1.339,.266,.054,iron)
    // The three links hang in alternating planes on a loose drawhook.
    if(!rolling||k>0)for(let i=0;i<3;i++){
      const link=placed(e,0,.183,i%2*pi/2,1.154-i*.158)
      for(const j of sides){
        link.box(.05*j,0,0,.021,.16,.021,black)
        for(const a of sides)link.beam(.05*j,.077*a,0,0,.106*a,0,.021,black)
      }
    }
    if(fitted){
      const hose=[[.614,1.299,.041],[.594,1.765,.186],[.423,1.841,.231],[.29,1.783,.211],[.304,1.249,.138]]
      for(let i=1;i<hose.length;i++)e.beam(...hose[i-1],...hose[i],.057,black)
      e.box(.305,1.264,.071,.095,.092,.15,steel)
    }
    for(const j of sides){
      e.box(j*.549,1.256,.013,.213,.222,.025,iron)
      for(const dy of [-.071,.071])e.cyl(j*.549,1.256+dy,.034,.017,.017,.021,oxide,6,0,pi/2)
    }
    // Eight opposed shoes on the guard's van and the fitted refrigerator.
    // The older independent lever has just the two inboard blocks.
    if(k>0||guard||fitted){
      const z=.746*k
      f.box(0,.784,z,.068,.614,.063,iron)
      for(const j of sides){
        f.beam(.119*j,1.156,z,.013*j,.615,z,.049,iron)
        f.beam(.031*j,.622,z,(axle-.522)*j,.708,z,.039,steel)
        for(const m of guard||fitted?[-1,1]:[-1]){
          const x=(axle+m*.524)*j
          f.box(x,.717,z,.079,.252,.107,black)
          f.beam(x,.741,z,x+j*m*.101,1.236,z,.052,iron)
        }
      }
    }
    if(dc||fitted){
      const x=end-.376
      f.cyl(x,.889,k*1.067,.108,.108,.05,iron,12,0,pi/2)
      f.beam(x,.889,k*1.137,x-.542,1.061,k*1.137,.046,steel)
      f.box(x-.587,1.061,k*1.137,.157,.042,.06,black)
    }
  }
  if(dc||fitted){
    f.cyl(end-.376,.889,0,.033,.033,2.255,black,8,0,pi/2)
    f.beam(0,.729,.862,axle-.382,.611,.862,.043,iron)
    f.beam(axle-.382,.611,.862,end-.376,.889,.862,.043,iron)
    if(fitted)f.cyl(-.313,.997,0,.243,.243,.454,black,12)
  }else if(!guard){
    f.cyl(0,.767,.952,.036,.036,.414,iron,8,0,pi/2)
    f.beam(0,.767,1.154,end-.322,1.092,1.154,.046,grey)
    f.box(end-.254,1.092,1.154,.194,.033,.071,black)
    for(const z of [1.113,1.198])f.box(end-.421,.878,z,.056,.64,.027,iron)
    for(let i=0;i<6;i++)f.box(end-.421,.63+i*.076,1.152,.024,.02,.08,grey)
  }
}

// Large 1904 lettering. Draw the paint on the actual boards so the
// diagonal straps can cross it and the planking shows through the gaps.
function stencil(name,path){
  return stockLoft('goods-'+name,[-.5,.5].map(z=>path.map(([x,y])=>[x,y,z])))
}
const arc=r=>Array.from({length:23},(_,i)=>{
  const a=.747+(2*pi-1.48)*i/22
  return [r*Math.cos(a),r*Math.sin(a)]
})
const G=stencil('G',[...arc(.5),[.413,-.285],[.413,.013],[.04,.013],[.04,-.126],
  [.264,-.126],...arc(.337).reverse()])
const W=stencil('W',[[-.5,.5],[-.315,.5],[-.211,-.094],[-.086,.5],[.086,.5],
  [.211,-.094],[.315,.5],[.5,.5],[.313,-.5],[.135,-.5],[0,.098],[-.135,-.5],[-.313,-.5]])
function mark(f,x,y,z,h=.635,c=letters){
  f.box(-x,y,z,.939*h,h,.006,G(c))
  f.box(x,y,z,1.052*h,h,.006,W(c))
}

const crown=Array.from({length:17},(_,i)=>[(i-8)/16,.5-.868*((i-8)/8)**2])
const sheet=stockSection('goods-canopy',[...crown,...crown.map(([z,y])=>[z,y-.13]).reverse()])
const tympanum=stockSection('goods-arch',[...crown,[.5,-.5],[-.5,-.5]])
function roof(f,end,y,body,tint='#a8a49a'){
  f.box(0,y+.117,0,2*end+.158,.337,2.547,sheet(coat(tint)))
  for(const k of sides){
    f.box(k*(end-.042),y+.102,0,.084,.303,2.367,tympanum(body))
    f.box(k*(end+.061),y+.104,0,.038,.362,2.548,sheet(body))
    f.box(0,y-.042,k*1.221,2*end+.116,.061,.044,body)
    f.box(0,y-.078,k*1.191,2*end,.024,.034,grease)
    f.box(0,y-.042,k*1.251,2*end+.131,.032,.019,iron)
  }
  const hoops=Math.round(2*end/.822)
  for(let i=1;i<hoops;i++)f.box((2*i/hoops-1)*end,y+.065,0,.067,.363,2.293,sheet(wood))
}

function boards(f,x,z,w,y,dy,n,tint){
  const timber=tint===wood||tint===oak
  const grain=timber?board:coat
  const base=reliefColour(tint)
  // Recess the board seams. Damp and dust settle at the bottom and
  // soot catches the strip just below each overhanging roof.
  f.box(x,y+n*dy/2,z-.016,w-.009,n*dy-.012,.013,timber?wood:iron)
  for(let i=0;i<n;i++){
    const t=i/(n-1),h=y+(i+.5)*dy
    const wear=.974-.21*(1-t)**5-.12*t**8+.053*Math.sin(i*3.381+w*7.437)
    f.box(x,h,z,w,dy-.005,.052,grain(base.clone().multiplyScalar(wear)))
    f.box(x,h-dy/2+.004,z+.022,w-.006,.009,.009,
      grain(base.clone().multiplyScalar(wear*.67)),0,0,-.4)
  }
}
function rivets(f,x,z,y,count,pitch,tint=steel){
  for(let i=0;i<count;i++)f.cyl(x,y+pitch*i,z,.014,.014,.017,tint,6,0,pi/2)
}

// A. Marks' diagram O3 in gwr.org.uk/galmarks.html, 78396. The sheet
// support turns in a quadrant on each end. Leave it up over the empty bed.
function open(f,{end},variant){
  const dy=.198,top=deck+5*dy
  for(const k of sides){
    const s=side(f,k),e=face(f,k,end)
    boards(s,0,1.146,2*end-.118,deck,dy,5,oak)
    for(const j of sides){
      const w=end-.803
      boards(s,j*(.802+w/2),1.193,w-.005,deck,dy,5,grey)
      s.box(j*.787,deck+.48,1.229,.109,.985,.039,iron)
      s.box(j*.78,deck+.772,1.27,.259,.043,.047,steel)
      s.box(j*.708,deck+.731,1.287,.035,.144,.037,black)
      s.box(j*.405,deck+.593,1.231,.043,.527,.029,iron)
      s.box(j*(end-.051),deck+.484,1.229,.103,1.021,.027,paint)
      s.beam(j*.872,deck+.027,1.24,j*(end-.075),top-.019,1.24,.039,iron)
      rivets(s,j*.81,1.256,deck+.115,5,dy)
      rivets(s,j*(end-.053),1.248,deck+.116,5,dy)
      e.box(j*.615,deck+.43,.034,.095,1.113,.072,iron)
    }
    boards(s,0,1.193,1.535,deck,dy,5,paint)
    s.cyl(0,deck-.012,1.232,.034,.034,1.394,steel,8,pi/2)
    mark(s,1.563,deck+.555,1.22)
    boards(e,0,-.029,2.381,deck,dy,5,grey)
    boards(e,0,-.081,2.245,deck,dy,5,oak)
    e.box(0,top-.301,.029,.294,.42,.058,iron)
    e.cyl(0,top-.241,.092,.078,.078,.099,steel,10,0,pi/2)
    e.cyl(0,top+.265,.131,.024,.024,1.049,iron,8)
    for(const j of sides)e.beam(0,top+.382,.131,j*.101,top+.054,.131,.037,black)
    e.beam(0,top+.788,.131,0,top+.862,.067,.046,iron)
    for(let i=0;i<10;i++){
      const a=i*pi/10,b=(i+1)*pi/10
      e.beam(.269*Math.cos(a),top-.483+.274*Math.sin(a),.079,.269*Math.cos(b),
        top-.483+.274*Math.sin(b),.079,.024,steel)
    }
  }
  f.cyl(0,top+.862,0,.023,.023,2*end+.144,iron,8,pi/2)
  if(variant===1||variant===4)covered(f,end,top)
  if(variant===2)for(const k of sides)for(const x of [-1.421,0,1.421])
    casework(f,x,deck,k*.526,1.161)
}

// Raised steel sides of a loco coal wagon, N6 family. Broken lumps
// follow a pair of low heaps below the additional top plates.
function coal(f,{end},variant){
  for(const k of sides){
    const s=side(f,k),e=face(f,k,end)
    s.box(0,deck+.586,1.169,2*end,1.172,.054,paint)
    e.box(0,deck+.586,-.029,2.281,1.172,.058,paint)
    for(const y of [deck+.021,deck+.894,deck+1.157]){
      s.box(0,y,1.21,2*end,.047,.041,iron)
      e.box(0,y,.014,2.375,.047,.033,iron)
    }
    for(let i=-2;i<=2;i++){
      const x=(end-.057)*i/2
      s.box(x,deck+.555,1.212,.081,1.261,.036,iron)
      rivets(s,x,1.238,deck+.069,8,.149)
    }
    for(const j of sides)e.box(j*.674,deck+.532,.026,.109,1.289,.057,iron)
    mark(s,1.727,deck+.53,1.198,.544)
  }
  steamCoal(f,end,deck,variant)
}

// Four-wheel Macaw interpretation. Bolsters sit over the journals,
// with dogs outboard of the timber and a chain over each stack.
function timber(f,{axle},variant){
  for(const k of sides){
    const x=k*axle
    f.box(x,deck+.096,0,.274,.192,2.339,wood)
    f.box(x,deck+.191,0,.29,.015,2.36,steel)
    for(const j of sides){
      f.box(x,deck+.117,j*1.134,.31,.293,.134,iron)
      f.cyl(x,deck+.634,j*1.073,.042,.056,1.318,iron,8)
      f.box(x,deck+.288,j*1.073,.151,.082,.162,black)
      f.cyl(x,deck+.144,j*1.208,.045,.045,.066,steel,8,0,pi/2)
      for(const h of [.039,.196])for(const a of sides)
        f.cyl(x+a*.109,deck+h,j*1.211,.021,.021,.026,steel,6,0,pi/2)
    }
  }
  poles(f,axle,deck,variant)
}

// W1. Slater's cattle wagon 38217 (gwr.org.uk/liverieswagongrey.html):
// daylight below the breast rail, three low slots and a boarded ramp
// below the two little gates. Carry the divider across the inside.
function cattle(f,{end},variant){
  const y=deck+2.048
  roof(f,end,y,paint,'#91877a')
  for(const k of sides){
    const s=side(f,k),e=face(f,k,end)
    for(const j of sides){
      const x=j*(end+.703)/2,w=end-.712
      for(let i=0;i<3;i++){
        const b=deck+i*.16+.084
        s.box(x,b,1.139,w,.104,.051,oak)
        s.box(x,b,1.177,w,.104,.031,grey)
      }
      boards(s,x,1.125,w,deck+.48,.16,5,oak)
      boards(s,x,1.167,w,deck+.48,.16,5,grey)
      s.box(j*(end-.056),deck+1,1.214,.102,2.076,.091,paint)
      s.box(j*.689,deck+1,1.217,.086,2.065,.083,paint)
      s.box(x,deck+.607,1.212,.076,1.351,.052,paint)
      s.beam(j*.725,deck+.022,1.218,j*(end-.064),deck+1.264,1.218,.049,iron)
      s.cyl(x,deck+1.589,1.169,.021,.021,w,steel,8,pi/2)
      rivets(s,j*.689,1.266,deck+.064,8,.16)
      rivets(s,j*(end-.056),1.265,deck+.064,8,.16)
      e.box(j*.438,deck+.987,.024,.093,2.191,.058,paint)
      e.box(j*1.108,deck+.979,.026,.089,2.099,.061,paint)
      // Upper leaves and the hinged lower ramp, including the narrow
      // holding bars that run down the inside of the ventilation gap.
      const centre=j*.323
      for(const x of [j*.046,j*.609]){
        s.box(x,deck+1.44,1.224,.064,1.138,.052,grey)
        s.box(x,deck+.485,1.217,.047,.83,.051,iron)
      }
      for(const u of [.952,1.287,1.983])s.box(centre,deck+u,1.201,.629,.062,.077,grey)
      boards(s,centre,1.175,.57,deck+.976,.144,2,paint)
      s.box(centre,deck+1.637,1.147,.03,.688,.03,steel)
      for(const u of [1.006,1.911])s.box(j*.598,deck+u,1.263,.192,.045,.034,iron)
      s.box(j*.37,deck+.874,1.243,.471,.039,.05,black)
    }
    boards(s,0,1.138,1.296,deck,.15,6,oak)
    boards(s,0,1.178,1.296,deck,.15,6,paint)
    s.cyl(0,deck+.034,1.222,.043,.043,1.205,iron,8,pi/2)
    s.box(0,y-.069,1.177,2*end,.113,.103,paint)
    mark(s,1.19,deck+.834,1.194,.4064)
    for(const [x,text] of [[-2.112,'L'],[1.329,'S'],[2.143,'M']])
      inscription(s,{x,text,y:deck+1.129,z:1.193,height:.106,colour:letters})
    boards(e,0,-.027,2.292,deck,.157,13,grey)
    boards(e,0,-.076,2.216,deck,.157,13,wood)
    mark(e,.782,deck+1.521,.002,.505)
  }
  const divider=variant===1?1.329:variant===2?2.52:-1.96
  for(const z of [-.994,0,.994])f.box(divider,deck+.747,z,.079,1.484,.071,wood)
  for(let i=0;i<7;i++)f.box(divider+.046,deck+.11+i*.209,0,.041,.169,2.201,oak)
}

function casework(f,x,y,z,h){
  const n=Math.round(h/.163)
  for(let i=0;i<n;i++)f.box(x,y+(i+.5)*h/n,z,1.284,h/n-.004,.884,i%3?oak:wood)
  for(const j of sides){
    for(const k of sides)f.box(x+.508*j,y+h/2,z+k*.466,.091,h,.048,wood)
    f.box(x+.508*j,y+h-.013,z,.073,.032,.961,wood)
    f.beam(x-.501,y+.063,z+j*.481,x+.501,y+h-.064,z+j*.481,.048,wood)
  }
}

// GWR Modelling, V6 Iron Mink 11152. Riveted sheets wrap the corners,
// stopping at the two door pillars. Retain the earlier small lettering.
function mink(f,{end},variant){
  const y=deck+1.94
  roof(f,end,y,paint,'#c1b9a7')
  for(const k of sides){
    const s=side(f,k),e=face(f,k,end)
    const loading=variant===3&&k>0
    for(const j of sides){
      const w=end-.786
      s.box(j*(w/2+.786),deck+.962,1.147,w,1.924,.067,paint)
      for(const x of [.778,1.568,end-.061]){
        s.box(j*x,deck+.947,1.194,.086,1.966,.032,iron)
        s.box(j*x,deck+.947,1.215,.021,1.966,.04,grey)
        for(const u of [-.03,.03])rivets(s,j*x+u,1.212,deck+.052,14,.137,grey)
      }
      const leaf=loading?placed(s,j*.749,1.273,pi,0,j*.749,1.273):s
      leaf.box(j*.382,deck+.959,1.156,.753,1.868,.065,metal('#403d3d'))
      for(const x of [.044,.714])leaf.box(j*x,deck+.96,1.208,.073,1.811,.047,grey)
      for(const u of [.063,1.854])leaf.box(j*.38,deck+u,1.209,.743,.099,.046,grey)
      if(loading){
        for(const u of [.093,.974,1.841])leaf.box(j*.382,deck+u,1.103,.75,.068,.043,iron)
      }
      for(const u of [.202,.979,1.757]){
        s.box(j*.715,deck+u,1.24,.172,.068,.022,iron)
        s.cyl(j*.749,deck+u,1.265,.022,.022,.097,steel,8)
      }
      e.box(j*.431,deck+.983,.024,.083,2.127,.047,iron)
      rivets(e,j*.43,.055,deck+.052,15,.136,grey)
    }
    if(!loading){
      s.box(-.057,deck+.812,1.245,.264,.062,.044,steel)
      s.box(.019,deck+.787,1.279,.041,.161,.025,black)
    }
    inscription(s,{text:'G W R',x:1.144,y:deck+.127,z:1.181,height:.134,colour:letters})
    e.box(0,deck+.955,-.031,2.304,1.91,.062,paint)
    e.box(0,y-.203,.046,.779,.3,.095,black)
    for(let i=0;i<5;i++)e.box(0,y-.321+i*.061,.107,.764,.031,.084,grey,0,0,-.367)
    e.box(0,y-.086,.116,.832,.412,.032,paint,0,0,-.362)
  }
  if(variant===3){
    for(const x of [-1.424,.044,1.443]){
      casework(f,x,deck,-.51,.809)
      casework(f,x,deck+.809,-.51,.752)
    }
    casework(f,-1.539,deck,.487,.832)
    casework(f,.439,deck,.454,.635)
    f.box(0,deck+.026,1.164,1.483,.047,.192,iron)
    f.box(0,y-.042,1.174,1.562,.091,.099,iron)
  }
}

// X2 59712 in A. Marks' gallery (gwr.org.uk/galmarks.html). White and
// red, horizontal boarding and black transverse locking bar. The sloping
// end covers follow that example, without the later roof hatches.
function mica(f,{end},variant){
  const y=deck+2.052,dy=.171
  roof(f,end,y,white,'#d5d0c1')
  for(const k of sides){
    const s=side(f,k),e=face(f,k,end)
    for(const j of sides){
      const w=end-.732
      boards(s,j*(w/2+.731),1.171,w,deck,dy,12,white)
      boards(s,j*.364,1.179,.701,deck,dy,12,'#d9d4c2')
      for(const x of [.039,.702,end-.054])s.box(j*x,deck+1,1.212,.063,2.014,.042,white)
      for(const u of [.287,1.024,1.849]){
        s.box(j*.705,deck+u,1.237,.168,.058,.022,'#beb9a6')
        s.cyl(j*.73,deck+u,1.256,.021,.021,.082,grey,8)
      }
      s.box(j*.858,deck+1.031,1.245,.067,.135,.056,black)
      s.cyl(j*1.827,deck+1.046,1.214,.048,.048,.027,grey,12,0,pi/2)
      s.cyl(j*1.827,deck+1.046,1.229,.03,.03,.012,white,12,0,pi/2)
      for(const u of [.392,.886,1.455])rivets(s,j*(end-.054),1.239,deck+u,2,.086,steel)
      s.box(j*(end-.176),deck+1.054,1.237,.034,.236,.047,steel)
      for(const h of [.964,1.144])s.box(j*(end-.176),deck+h,1.208,.061,.036,.077,grey)
    }
    s.box(0,deck+1.036,1.275,1.802,.067,.052,black)
    s.beam(0,deck+1.032,1.292,.082,deck+1.181,1.331,.038,iron)
    s.box(0,deck+.049,1.251,.338,.077,.039,iron)
    mark(s,1.509,deck+1.519,1.199,.635,red)
    for(const [x,u,text] of [[-1.526,.877,'MICA B'],[-1.526,.704,'REFRIGERATOR'],
      [-1.526,.368,'59712'],[1.529,.704,'MEAT VAN'],[1.529,.196,'6 TONS']])
      if(!variant||text!=='59712')inscription(s,{text,x,y:deck+u,z:1.198,height:.115,colour:red})
    boards(e,0,-.024,2.335,deck,dy,12,white)
    for(let j=0;j<3;j++)e.box(0,y-.411+j*.161,.133-.051*j,2.286,.163,.058,white,0,0,-.306)
    e.box(0,y-.248,.129,.204,.153,.079,red,0,0,-.306)
    for(const [i,text] of ['59712','MEAT VAN','REFRIGERATOR','MICA B'].entries())
      if(!variant||i)inscription(e,{text,x:0,y:deck+.71+i*.164,z:.003,height:.116,colour:red})
  }
}

// Oil lamp on a bent iron, including the folded carry bail, crimped
// seams, side shutter and spun rim around the red bull's-eye.
function tailLamp(e){
  const lens=material('glass','#b31e12')
  e.box(0,deck+.427,.011,.095,.214,.057,iron)
  e.box(0,deck+.342,.068,.097,.037,.16,black)
  e.box(0,deck+.465,.144,.193,.237,.166,black)
  for(const h of [.357,.578])e.box(0,deck+h,.143,.218,.021,.19,iron)
  e.cyl(0,deck+.612,.144,.059,.094,.054,black,12)
  e.cyl(0,deck+.656,.144,.048,.048,.059,iron,12)
  e.cyl(0,deck+.693,.144,.038,.062,.026,black,12)
  e.cyl(0,deck+.465,.242,.09,.09,.041,iron,20,0,pi/2)
  e.cyl(0,deck+.465,.267,.079,.083,.014,steel,20,0,pi/2)
  e.cyl(0,deck+.465,.283,.065,.076,.024,lens,20,0,pi/2)
  e.ball(0,deck+.465,.294,.069,.069,.022,lens)
  for(const k of sides){
    e.box(k*.102,deck+.465,.136,.014,.134,.091,iron)
    e.cyl(k*.112,deck+.535,.159,.022,.022,.024,steel,8,pi/2)
    e.beam(k*.118,deck+.533,.158,k*.118,deck+.729,.171,.014,black)
    e.beam(k*.118,deck+.729,.171,k*.075,deck+.77,.171,.014,black)
  }
  e.box(0,deck+.77,.171,.161,.014,.014,black)
}

// Russ Elliott, gwr.org.uk/nobrakes.html. AA3 17539 early photograph:
// bare verandah boarding, short upper step, two-pane lights, centre
// chimney and the individual sandbox seats. Choose full lower handrails
// as fitted by 1911. Omit the unknown depot and guard's name.
function brake(f,{end}){
  const y=deck+2.048,gate=1.068,length=end+gate,centre=(gate-end)/2
  roof(f,end,y,paint)
  for(const k of sides){
    const s=side(f,k),x=k*centre
    boards(s,x,1.152,length,deck,.157,13,grey)
    for(let i=0;i<5;i++){
      const u=x+(i-2)*((length-.058)/4)
      s.box(u,deck+.981,1.187,.064,2.113,.038,iron)
      s.box(u,deck+.981,1.218,.021,2.113,.054,paint)
      rivets(s,u,1.251,deck+.134,8,.247,grey)
    }
    mark(placed(s,x,0,0,0),1.507,deck+1.553,1.18,.635)
    for(const j of sides)s.box(x+j*length*.47,deck+.959,1.272,.035,.035,.211,black)
    s.cyl(x,deck+.961,1.317,.011,.011,length,steel,8,pi/2)
    const z=k*1.103
    f.box(centre,deck+.526,z,length-.144,1.052,.042,'#54362d')
    f.box(centre,deck+1.543,z,length-.144,.982,.042,'#e8d8b5')
    f.box(centre,deck+1.061,z-k*.035,length-.156,.035,.063,wood)
    // Drop gate and an open strip over its top rail. Carry the forged
    // grab rail across the fixed boarding to the corner post.
    boards(f,gate+.291,k*1.151,.556,deck,.16,6,paint)
    boards(f,(gate+end+.594)/2,k*1.151,end-gate-.594,deck,.16,6,grey)
    f.box(gate+.574,deck+.494,k*1.181,.041,.991,.048,iron)
    f.beam(gate+.587,deck+.026,k*1.192,end-.042,deck+.903,k*1.192,.037,iron)
    for(const h of [.187,.792]){
      f.box(gate+.128,deck+h,k*1.202,.316,.042,.033,iron)
      f.cyl(gate+.008,deck+h,k*1.226,.023,.023,.116,black,10)
      for(const x of [.099,.224])f.cyl(gate+x,deck+h,k*1.227,.013,.013,.026,steel,6,0,pi/2)
    }
    f.box(gate+.55,deck+.848,k*1.229,.205,.038,.041,black)
    f.box(gate+.627,deck+.861,k*1.251,.042,.093,.036,iron)
    f.beam(gate+.474,deck+.845,k*1.242,gate+.427,deck+.927,k*1.275,.021,steel)
    f.box(end-.054,deck+1.022,k*1.126,.079,2.044,.089,paint)
    f.box((gate+end)/2,y-.061,k*1.127,end-gate,.097,.112,paint)
    f.beam(end-.056,y-.326,k*1.127,end-.314,y-.067,k*1.127,.044,iron)
    f.beam(gate+.036,y-.332,k*1.127,gate+.314,y-.067,k*1.127,.044,iron)
    f.box((gate+end)/2,deck+.983,k*1.149,end-gate,.067,.091,paint)
    for(const x of [gate+.029,gate+.577,end-.069]){
      f.cyl(x,deck+.616,k*1.26,.011,.011,.703,steel,8)
      for(const h of [.266,.967])f.box(x,deck+h,k*1.223,.027,.028,.108,steel)
    }
    f.cyl((gate+end)/2,deck+.967,k*1.26,.011,.011,end-gate,steel,8,pi/2)
    f.box(0,.682,k*1.196,2*end-.135,.055,.284,wood)
    f.box(0,.745,k*1.083,2*end-.135,.103,.042,paint)
    f.box(0,.675,k*1.333,2*end-.135,.028,.018,iron)
    f.box(gate+.292,1.104,k*1.19,.65,.045,.284,oak)
    for(const u of [.092,.492]){
      f.box(gate+u,1.058,k*1.182,.049,.054,.299,iron)
      f.beam(gate+u,1.061,k*1.282,gate+u,1.203,k*1.009,.034,iron)
      f.cyl(gate+u,1.127,k*1.219,.015,.015,.011,steel,6)
    }
    for(const u of [-2.728,-.92,.913,2.728]){
      f.cyl(u,.931,k*1.063,.023,.023,.49,iron,8)
      f.box(u,.627,k*1.16,.063,.057,.314,iron)
    }
    f.box(gate,deck+1.011,k*.408,.083,2.022,.093,paint)
    // Verandah lockers with separate hinged sandbox lids and handles.
    f.box(end-.372,deck+.199,k*.793,.538,.398,.61,paint)
    f.box(end-.374,deck+.423,k*.793,.557,.049,.624,wood)
    f.box(end-.622,deck+.342,k*.793,.047,.064,.17,steel)
    for(const j of sides){
      f.box(end-.139,deck+.449,k*.793+j*.173,.083,.012,.055,iron)
      f.cyl(end-.114,deck+.454,k*.793+j*.173,.012,.012,.069,black,8,0,pi/2)
    }
    f.box(end-.541,deck+.453,k*.793,.109,.011,.183,iron)
    f.box(end-.556,deck+.467,k*.793,.019,.024,.123,steel)
    f.beam(end-.667,deck+.024,k*.532,end-.616,deck+.637,k*.455,.024,black)
    f.cyl(end-.616,deck+.639,k*.456,.026,.026,.157,wood,9,0,pi/2)
    f.box(-end+.419,deck+.226,k*.695,.576,.452,.719,wood)
    f.box(-end+.419,deck+.468,k*.695,.606,.048,.744,oak)
    for(const u of [gate,-end+.042]){
      f.box(u,deck+.538,k*.773,.079,1.076,.714,grey)
      for(const v of [1.067,1.451,1.856,1.939])
        f.box(u,deck+v,k*.773,.087,v>1.9?.164:.051,.722,paint)
      for(const a of sides)f.box(u,deck+1.458,k*.778+a*.303,.092,.786,.105,grey)
    }
  }
  const tail=face(f,1,end)
  boards(tail,0,-.042,2.247,deck,.16,6,paint)
  tail.box(0,deck+.982,-.031,2.333,.061,.112,paint)
  for(const k of sides){
    tail.box(k*.956,deck+.447,.003,.071,1.068,.048,iron)
    rivets(tail,k*.956,.033,deck+.067,6,.16,steel)
    tail.box(k*.718,deck+.662,.061,.792,.025,.026,steel)
    for(const x of [.321,1.099])tail.box(k*x,deck+.662,.026,.025,.026,.102,iron)
  }
  tailLamp(tail)
  for(const x of [-end+.042,gate]){
    f.box(x,deck+1.01,0,.071,2.021,.807,paint)
    f.box(x,deck+1.186,0,.105,.082,.784,grey)
  }
  f.box(gate+.062,deck+1.056,.343,.041,.165,.062,black)
  f.cyl(gate+.106,deck+1.063,.343,.032,.032,.072,steel,10,pi/2)
  const door=face(f,1,gate)
  for(const h of [.121,.993,1.864])door.box(0,deck+h,.056,.668,.132,.045,grey)
  for(const j of sides){
    door.box(j*.341,deck+1.006,.058,.113,1.976,.045,grey)
    door.box(0,deck+1.001+j*.44,.036,.552,.701,.038,paint)
  }
  // Off-centre stove with a pair of bends back to the centre flue.
  f.box(-1.981,deck+.058,.407,.52,.116,.506,black)
  f.cyl(-1.981,deck+.482,.407,.199,.221,.747,iron,12)
  f.cyl(-1.981,deck+.855,.407,.229,.229,.065,black,12)
  f.box(-1.778,deck+.522,.407,.068,.285,.262,black)
  f.cyl(-1.981,deck+1.112,.407,.053,.053,.452,black,10)
  f.beam(-1.981,deck+1.324,.407,-1.981,deck+1.787,0,.101,black)
  f.cyl(-1.981,deck+2.196,0,.051,.051,.846,black,10)
  f.cyl(-1.981,y+.293,0,.136,.164,.049,iron,12)
  f.cyl(-1.981,y+.57,0,.079,.079,.048,black,12)
  // Brake standard and transverse handle.
  f.cyl(2.455,deck+.589,.146,.056,.074,1.18,iron,12)
  f.cyl(2.455,deck+1.153,.146,.101,.101,.12,paint,12)
  f.cyl(2.455,deck+1.224,.146,.024,.024,.511,steel,8,0,pi/2)
  f.cyl(2.455,deck+1.296,.391,.036,.036,.169,wood,8)
}

// X follows the track. The vehicle origin is midway between its axles.
export function wagon(f,i,variant=0,rolling=false){
  const type=diagrams[i]
  gear(f,type,rolling)
  type.draw(f,type,variant)
}
