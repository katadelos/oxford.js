import {placed,retain} from '../core/placement.js'
import {material,reliefColour} from '../architecture/materials.js'
import {pi,sides} from '../architecture/range.js'
import {course,profile} from '../architecture/geometry/moulding.js'
import {samples,loft,revolve,sweep} from '../architecture/geometry/surfaces.js'
import {stone,trim} from './lincolnLights.js'

const grey=reliefColour('#ae9b7e','ashlar'),pale=reliefColour('#c6b290','ashlar')
const crease=reliefColour('#796852','ashlar'),shadow=material('ashlar','#564936')

function carve(f,colour,rows){
  loft(f,colour,rows.map(([y,x,z,w,d])=>samples(24,t=>
    [x+w*Math.cos(t*2*pi),y,z+d*Math.sin(t*2*pi)],true)),{caps:true,range:380})
}

function roll(f,colour,r,path,up=[0,0,1]){
  sweep(f,colour,path,samples(10,t=>[r*Math.sin(2*pi*t),r*Math.cos(2*pi*t)],true),
    {up,smooth:true,closed:true,caps:true,mitre:false,range:185})
}

// Taunt POX0089549 (1909), the carving of 1899, before its replacement
// (Lincoln, Historic Lincoln, pp.20–27). Broad head with flaring ears,
// high hunched shoulders, hands over the belly and one leg across the
// other. Hair, knuckles, toes and the undercut behind each ear interpreted.
export function imp(f,x){
  const y=6.12
  f.aperture({x,width:.87,base:y-.57,top:y+.57})
  f.part('imp',{kind:'relief',x,y,z:.04,width:.87,height:1.14,depth:.44})
  const g=retain(placed(f,x,0,0,y),'imp')
  g.box(0,0,-.142,.87,1.14,.032,shadow)
  for(const k of sides){
    for(const [a,b,w] of [[-.57,-.054,.291],[-.05,.311,.407],[.315,.572,.276]])
      g.box(k*(.429+w/2),(a+b)/2,-.026,w,b-a,.146,trim)
    g.box(k*.516,-.002,-.04,.182,1.136,.122,stone)
  }
  g.box(0,.72,-.018,1.419,.297,.164,trim)
  g.box(0,-.779,-.003,1.784,.417,.226,stone)
  course(g,pale,[[-.475,-.561,0],[.475,-.561,0]],profile(-.129,0)
    .projection(.372).drip(.017,.006).fillet(.045).weather(.209,.024).projection(-.18).points)

  carve(g,grey,[[-.398,0,-.011,.114,.092],[-.302,0,.013,.205,.138],[-.121,0,.041,.241,.174],
    [.044,0,.032,.23,.183],[.146,0,.029,.205,.154],[.202,0,.013,.131,.107]])
  carve(g,grey,[[.133,0,.046,.102,.106],[.186,0,.072,.148,.134],[.276,0,.091,.174,.152],
    [.358,0,.063,.179,.151],[.433,-.012,.034,.15,.12],[.468,-.018,.04,.096,.081],[.479,-.02,.043,.031,.038]])
  // Carve the mouth back into the cheek. Two lips share a single arc.
  for(const [h,z,r,c] of [[.215,.238,.027,pale],[.24,.241,.012,crease],[.261,.241,.018,grey]])
    roll(g,c,r,samples(15,t=>{const u=2*t-1;return [.139*u,h+.043*u*u,z-.061*u*u]}))
  for(let j=-3;j<=3;j++){
    const u=j/3
    g.box(.031*j,.244+.021*u*u,.254-.026*u*u,.021,.013,.012,pale)
  }
  g.ball(0,.31,.241,.065,.041,.048,pale)
  for(let i=-4;i<=4;i++){
    const u=i/4,s=Math.sqrt(1-.79*u*u)
    roll(g,pale,.016,[[-.018+.121*u,.467-.022*u*u,.041+.042*s],
      [.146*u,.442-.036*u*u,.089+.084*s],[.16*u,.401-.041*u*u,.074+.131*s],
      [.144*u+.024,.381-.026*u*u,.059+.143*s]])
    // The ridged front of the torso lies behind the joined hands.
    roll(g,grey,.014,[[.043*i,.155,.099+.05*s],[.046*i,.047,.064+.147*s],
      [.043*i-.009,-.056,.049+.165*s],[.044*i+.008,-.195,.038+.148*s]])
  }
  for(const k of sides){
    const ear=[[.118,.379,.087],[.181,.397,.08],[.254,.448,.067],[.279,.418,.062],
      [.291,.368,.067],[.284,.312,.083],[.252,.269,.104],[.213,.253,.117],[.142,.286,.132]]
      .map(([x,y,z])=>[x*k,y,z])
    const inside=ear.map(([x,y,z])=>[.224*k+(x-.224*k)*.66,.344+(y-.344)*.67,z-.016])
    loft(g,grey,[ear.map(([x,y,z])=>[x,y,z-.073]),ear,inside],{caps:true,range:380})
    roll(g,pale,.018,ear)
    g.ball(k*.214,.339,.063,.047,.049,.018,crease)
    g.ball(k*.078,.34,.216,.046,.034,.021,crease)
    g.ball(k*.077,.342,.232,.029,.024,.022,pale)
    g.ball(k*.071,.339,.248,.013,.014,.011,crease)
    g.ball(k*.031,.298,.276,.013,.008,.007,crease)
    roll(g,pale,.019,[[k*.016,.35,.247],[k*.052,.379,.236],[k*.108,.378,.215],[k*.153,.351,.176]])
    roll(g,grey,.026,[[k*.157,.312,.139],[k*.165,.266,.159],[k*.105,.196,.189],[k*.039,.175,.193]])
    // Roll the shoulders into elbows, then turn both wrists across the lap.
    carve(g,grey,[[.153,k*.149,.059,.051,.064],[.11,k*.19,.083,.073,.078],
      [.034,k*.229,.099,.073,.076],[-.049,k*.245,.122,.06,.061],[-.096,k*.228,.134,.04,.04]])
    roll(g,grey,.053,[[k*.247,-.058,.128],[k*.196,-.088,.181],[k*.126,-.108,.222],[k*.066,-.117,.241]])
    g.ball(k*.049,-.12,.239,.072,.055,.051,grey)
    for(let i=0;i<4;i++){
      const v=-.153+.021*i
      roll(g,pale,.01,[[k*.085,v,.261],[k*.048,v+.003,.285],[k*.006,v+.008,.278]])
    }
    roll(g,grey,.018,[[k*.073,-.083,.256],[k*.033,-.066,.279],[-k*.009,-.073,.276]])
    // The knees sit low below the hands in the 1909 plate. Turn the
    // thighs out from the belly and cross only at the shins.
    carve(g,grey,[[-.374,k*.202,.166,.062,.057],[-.341,k*.193,.167,.097,.096],
      [-.277,k*.174,.121,.11,.139],[-.211,k*.155,.093,.086,.115],[-.173,k*.133,.063,.044,.081]])
    const z=.169+k*.062
    roll(g,grey,.059,[[k*.194,-.307,.183],[k*.141,-.351,z],[k*.011,-.398,z],[-k*.134,-.461,z]])
    g.ball(-k*.171,-.458,z,.115,.056,.073,grey)
    for(let i=-1;i<=1;i++){
      const u=-k*.174+i*.047
      g.ball(u,-.457,z+.057,.028,.038,.047,pale)
      g.ball(u,-.468,z+.094,.018,.017,.014,grey)
    }
  }
}

// Clark, Lincoln (1898), p.24 and pl.VII: T, beacon and tun on
// the Grove buttress. Retain a shallow relief. No resolution for
// the heraldic charges on the neighbouring shield.
export function rebus(f,x,shield){
  const g=retain(placed(f,x,.538,0,4.472),'beckington')
  g.box(0,0,0,.483,.642,.05,trim)
  g.box(0,0,.025,.428,.564,.013,grey)
  if(shield){
    const outline=[[-.163,.19],[-.147,-.059],[-.098,-.14],[0,-.208],[.098,-.14],[.147,-.059],[.163,.19]]
    loft(g,pale,[.031,.061,.069].map((z,i)=>outline.map(([u,v])=>[u*(i===2?.89:1),v,z-.014*(u/.163)**2])),
      {smooth:false,caps:true})
    return
  }
  roll(g,pale,.017,[[-.177,.14,.053],[-.163,.177,.053],[-.056,.165,.053],[-.031,.188,.053]])
  roll(g,pale,.016,[[-.103,.161,.053],[-.117,.006,.053],[-.162,-.041,.053]])
  revolve(g,pale,[[-.22,.086],[-.2,.091],[-.191,.086],[-.129,.098],[-.069,.088],[-.055,.093],[-.038,.092]],
    {x:.078,z:.011,steps:12,caps:true,creases:[1,2,4,5]})
  for(const y of [-.186,-.078])g.cyl(.078,y,.011,.097,.097,.012,grey,16)
  g.box(.078,.012,.061,.023,.126,.048,pale)
  for(const j of [-1,0,1])roll(g,pale,.019,[[.078,.074,.076],[.077+.049*j,.139,.072],
    [.097+.046*j,.167,.066],[.067+.041*j,.227-.034*Math.abs(j),.054]])
}
