import {placed,retain} from '../core/placement.js'
import {building} from '../architecture/building.js'
import {material} from '../architecture/materials.js'
import {mouldings} from '../architecture/nearby.js'
import {course} from '../architecture/geometry/moulding.js'
import {revolve,cap} from '../architecture/geometry/surfaces.js'
import {roofPlanes} from '../architecture/roofs/roofPlanes.js'
import {leaf,bed,eaves,gardenWindow,red,blue,pale,bath,slate,lead} from './woodward.js'
import {frewinEntry} from './frewinEntry.js'
import * as T from 'three'

const source='Oxford Union Library, History of the Writing Room, figs 1–2 and plan 4. '+
  'Art UK, Oxford Union Society collection exterior. R Stone, The Oxford Union Library, garden bay. '+
  'Wikimedia Commons, Oxford Union 20040228 and 26955496945.'
const plaster=material('render','#ddcba9'),oak=material('wood','#734329'),dark=material('wood','#442a1e')
const walnut=material('wood','#613922'),trim=material('paint','#ecdbb8'),brass=material('brass','#b68c49')
const garden=[[-2.19,1.87],[-2.19,5.03],[-.08,7.09],[14,7.09],[14,-.19],[-.08,-.19]]
const D=[-1,1],pi=Math.PI

// The narrow pier continues above its set-off between the two pointed
// labels. A pair of copings fall away from the cross of blue headers.
function spur(m,x,z,a){
  const f=retain(placed(m,x,z,a,0),'spur')
  f.box(0,2.39,.023,.48,5.85,.61,red)
  f.block(0,.09,.47,.45,false)
  for(const y of [.58,3.36,5.46])bed(placed(f,0,.299,0,0),.568,y)
  f.box(0,6.69,.004,.338,2.69,.39,red)
  const draw=mouldings(f,640)
  for(const d of D){
    draw(red,[0,9.76,.199],[0,7.98,.199],[d*.169,7.98,.199])
    draw(red,[0,9.76,.199],[0,9.76,-.25],[d*.169,7.98,-.25],[d*.169,7.98,.199])
    f.beam(d*.202,7.93,-.014,d*.02,9.77,-.014,.085,pale)
    draw(bath,[d*.254,7.91,.251],[d*.055,9.78,.251],[d*.055,9.78,-.21],[d*.254,7.91,-.21])
    draw(pale,[d*.254,7.91,.251],[d*.055,9.78,.251],[0,9.78,.251],[d*.166,7.91,.251])
    f.box(d*.208,7.92,.109,.144,.123,.41,bath)
  }
  f.box(0,7.52,.203,.081,1.162,.029,blue)
  f.box(0,7.89,.204,.286,.085,.03,blue)
}

function roof(m){
  const e=[[-2.42,1.76],[-2.42,5.14],[-.18,7.32],[14.12,7.32],[14.12,-.42],[-.18,-.42]].map(([x,z])=>[x,10.28,z])
  const A=[1.42,14.31,3.45],B=[10.78,14.31,3.45]
  roofPlanes(m,{colour:slate,thickness:.145,faces:[[e[0],e[1],A],[e[1],e[2],A],
    [e[2],e[3],B,A],[e[3],e[4],B],[e[4],e[5],A,B],[e[5],e[0],A]]})
  // A triangular louvre sits astride the centre slates of the clipped end.
  const f=placed(m,-.766,3.45,-pi/2,0)
  const draw=mouldings(f,640)
  draw(dark,[-.475,12,0],[.475,12,0],[0,12.61,0])
  for(let j=0;j<5;j++)f.box(0,12.05+j*.093,.025,.784-j*.135,.042,.09,lead,0,0,-.33)
  for(const k of D){
    draw(slate,[0,12.61,.077],[k*.52,11.98,.077],[0,12.61,-.624])
    f.beam(0,12.61,.071,k*.52,11.98,.071,.073,lead)
  }
  // One stack for the chimney breast and the flue in the room above.
  m.box(6.91,12.49,.54,1.51,4.8,.79,red)
  for(const y of [14.28,14.65,14.81])m.box(6.91,y,.54,1.67,.117,.94,y===14.28?blue:red)
  for(const x of [6.46,6.91,7.36]){
    revolve(m,red,[[14.87,.17],[15.09,.158],[15.51,.128],[15.54,.152],[15.6,.152],[15.6,.107],[15.41,.107]],{x,z:.54,steps:12,creases:[3,4,5]})
    m.cyl(x,15.412,.54,.112,.115,.016,dark)
  }
}

function room(m){
  const model=building(m,{id:'union/writing-room',width:16.19,depth:7.28,eaves:10.28,wall:red,
    period:1909,source,outline:garden.map(p=>m.survey(...p)),roof:{rise:4.03},
    inferred:'Long wall repeats the surviving end lights. Hidden chimney plan, furnishings, paint and joinery interpreted. Before the 1911 north wing.'})
  const bays=[garden[5],...garden.slice(0,4)]
  for(let i=0;i<4;i++){
    const f=leaf(m,model,i===3?'garden':'cant-'+i,bays[i],bays[i+1],10.32,plaster)
    const n=i===3?4:1,w=Math.min(2.35,f.w/n-.74)
    for(let j=0;j<n;j++){
      const x=f.w*((j+.5)/n-.5)
      gardenWindow(f.light('writing-'+j,x,w,.77,4.02),w,false)
      gardenWindow(f.light('smoking-'+j,x,w,5.57,9.5),w,true)
      for(const d of D){
        // Narrow linen drapes clear of the carved centre shaft.
        for(let k=0;k<4;k++)f.cyl(x+d*(w/2-.068*k),2.16,-.485-.044*(k%2),.054,.066,2.76,trim,8)
        f.box(x+d*(w/2+.045),2.18,-.43,.09,2.86,.096,walnut)
      }
      for(const d of D){
        const u=x+d*(w/2-.097)
        f.box(u,6.754,-.481,.191,2.401,.071,trim)
        f.box(u+d*.071,6.756,-.534,.074,2.403,.064,trim)
      }
      if(j)spur(f,x-f.w/(2*n),0,0)
    }
    bed(f,f.w+.018,.52)
    bed(f,f.w+.023,5.43)
    f.box(0,.55,.016,f.w,.075,.061,blue)
    f.box(0,5.263,.013,f.w,.086,.061,blue)
    eaves(f,10.28)
    f.finish()
    if(i===3)for(const x of [-6.89,6.89]){
      f.cyl(x,5.151,.141,.078,.078,10.217,lead,10)
      for(const y of [.49,3.433,5.19,7.473,9.745])f.cyl(x,y,.141,.102,.108,.094,lead,10)
    }
  }
  for(const [i,a] of [-7*pi/8,-5*pi/8,-3*pi/8,-pi/8].entries()){
    const [x,z]=bays[i]
    spur(m,x,z,a)
  }
  const end=leaf(m,model,'vestibule',garden[3],garden[4],10.33,plaster)
  end.passage('passage',0,2.4,3.21)
  end.finish()
  const long=leaf(m,model,'partition',garden[4],garden[5],10.33,plaster)
  long.finish()
  roof(m)
  const draw=mouldings(m,800)
  for(const [y,col] of [[.005,oak],[4.83,plaster],[5.015,oak],[10.17,plaster]])
    cap(draw,col,garden.map(([x,z])=>[x,y,z]))
  for(const d of D){
    const leaf=placed(m,13.94,3.45+d*1.19,d<0?0:pi,0)
    leaf.box(0,1.61,0,.52,3.22,.162,walnut)
    leaf.box(-d*.413,1.58,.037,1.014,3.11,.081,oak)
    for(const y of [.68,2.23]){
      leaf.box(-d*.443,y,.082,.746,1.18,.036,dark)
      leaf.box(-d*.443,y,.109,.643,1.08,.039,walnut)
    }
    leaf.ball(-d*.846,1.31,.173,.056,.056,.071,brass)
  }
  m.box(13.94,3.22,3.45,.54,.29,2.78,oak)
}

export function writingRoom(s){
  const m=placed(s.level(222.5,220.4),230.4,196.2,.335-Math.PI/2,.12)
  room(m)
  frewinEntry(m)
  const joinery=retain(m,'writing-desk')
  const b=joinery.box
  const light=new T.MeshBasicMaterial({color:'#ffefc5'}),globe=new T.SphereGeometry(.106,10,8)
  for(const y of [.13,.695,4.51])course(m,walnut,[[14,-.19],garden[5],...garden.slice(0,4)].map(([x,z])=>[x,y,z]),
    [[-.39,-.058],[-.49,-.058],[-.49,.027],[-.477,.053],[-.39,.053]])
  for(let j=0;j<=6;j++){
    const x=.13+j*2.246
    course(m,trim,[[x,4.82,.23],[x,4.82,6.67]],[[-.14,0],[-.14,-.075],[-.091,-.133],[-.091,-.217],
      [-.06,-.253],[.06,-.253],[.091,-.217],[.091,-.133],[.14,-.075],[.14,0]])
  }
  for(const z of [.32,2.4,4.5,6.58])b(6.98,4.69,z,13.56,.262,.147,trim)
  for(const d of D)b(-.04,4.69,3.45+d*.87,3.46,.26,.141,trim,pi/2-d*.58)
  b(6.59,.019,3.45,14.76,.026,2.36,'#883f32')
  for(const d of D)b(6.59,.038,3.45+d*1.07,14.76,.021,.07,brass)
  // Desk groups, bent chair rails, blotters and inkwells.
  for(const u of [2.26,6.77,11.07])for(const v of [1.677,5.223]){
    b(u,.81,v,2.51,.105,1.18,oak)
    b(u,.69,v,2.28,.16,1.04,walnut)
    for(let d of D){
      for(const k of D)revolve(m,walnut,[[.002,.062],[.061,.07],[.093,.047],[.27,.039],[.357,.059],
        [.406,.043],[.496,.074],[.532,.048],[.641,.054],[.669,.072]],{x:u+1.04*d,z:v+k*.43,steps:9,creases:[2,4,6,7]})
      const x=u+.65*d,z=v+(v<3?-.84:.84),back=z+(v<3?-.26:.26)
      b(x,.49,z,.55,.099,.54,dark)
      for(let j of D){
        joinery.cyl(x+j*.22,.26,z,.035,.046,.51,walnut)
        joinery.cyl(x+j*.22,.56,back,.03,.042,1.11,oak)
      }
      const sign=v<3?-1:1
      for(let i=-2;i<3;i++)joinery.cyl(x+i*.076,.782,back+.045*sign,.018,.023,.417,oak,7)
      for(const y of [.579,1.022])course(m,walnut,Array.from({length:9},(_,i)=>[x+(i-4)*.062,y,back+sign*.061*Math.sin(i*pi/8)]),
        [[-.033,-.049],[.024,-.049],[.046,.023],[.029,.047],[-.033,.047]])
      b(x,.691,v-.531*sign,.943,.149,.076,dark)
      b(x,.69,v-.569*sign,.837,.101,.05,oak)
      joinery.ball(x,.686,v-.629*sign,.032,.034,.051,brass)
      joinery.beam(x-.3,.905,v-.16,x-.249,.905,v+.12,.014,walnut)
      b(x,.872,v,.79,.03,.61,'#435042')
      b(x,.894,v,.38,.015,.49,'#f5eccf',d*.16)
      joinery.cyl(x+.31,.934,v+.17,.05,.068,.11,dark)
    }
    m.block(u,v,2.48,1.17,false)
  }
  for(const u of [3.2,9.75]){
    revolve(m,brass,[[3.429,.039],[3.535,.117],[3.61,.117],[3.743,.044],[3.854,.031],[4.526,.025],[4.691,.168]],
      {x:u,z:3.45,steps:12,creases:[1,2,4]})
    for(let j=0;j<6;j++){
      const a=j*pi/3,x=u+Math.sin(a)*.67,z=3.45+Math.cos(a)*.67
      const arm=placed(m,u,3.45,a,0)
      course(arm,brass,Array.from({length:13},(_,i)=>[0,3.565-.209*Math.sin(i*pi/14),.67*i/12]),
        [[-.021,-.021],[.021,-.021],[.021,.021],[-.021,.021]])
      joinery.cyl(x,3.451,z,.053,.112,.087,brass,10)
      const lamp=new T.Mesh(globe,light);lamp.position.set(x,3.36,z);m.add(lamp)
    }
  }
  const iron=material('iron','#312924')
  b(6.91,2.347,.377,2.114,4.69,.382,plaster)
  b(6.91,.819,.58,1.39,1.643,.069,iron)
  course(m,bath,[[5.715,1.949,.277],[5.715,1.949,.793],[8.105,1.949,.793],[8.105,1.949,.277]],
    [[-.117,-.256],[.042,-.256],[.055,-.201],[.047,-.17],[.131,-.074],[.171,-.074],[.171,0],[-.117,0]])
  for(const d of D){
    const x=6.91+d*.868
    b(x,.891,.682,.372,1.764,.379,bath)
    b(x,.897,.893,.196,1.385,.082,trim)
    b(x,.147,.722,.451,.274,.491,pale)
    for(const y of [1.481,1.656])b(x,y,.733,.419,.098,.498,pale)
  }
  for(let j=-4;j<=4;j++)joinery.beam(6.91+j*.119,.098,.672,6.91+j*.119,.461,.819,.026,iron)
  for(const y of [.167,.295,.433])b(6.91,y,.718+y*.21,1.183,.041,.079,iron)
  b(6.91,.069,.721,1.836,.127,.534,bath)
  b(6.91,1.658,.697,1.418,.186,.324,bath)
  for(let i=0;i<4;i++){
    const u=[1.37,4.31,9.71,12.6][i]
    const y=i>1?3.391:2.696
    b(u,y,.35,1.31,1.69,.11,walnut)
    b(u,y,.413,1.16,1.53,.05,brass)
    b(u,y,.45,1.03,1.4,.05,'#8e775c')
    // Small tonal studies inside the frames. Sitter identities unknown.
    joinery.ball(u,y-.193,.462,.41,.363,.057,'#4a392d')
    joinery.ball(u,y+.163,.479,.177,.211,.052,'#422b21')
    joinery.ball(u+.039,y+.132,.501,.129,.166,.042,'#ae7752')
    joinery.ball(u+.019,y-.08,.509,.132,.06,.033,trim)
  }
  b(11.18,1.17,.5,3.66,2.33,.52,walnut)
  for(let j=0;j<5;j++){
    b(11.18,.32+j*.414,.64,3.69,.064,.43,oak)
    for(let i=0;i<23;i++)b(9.57+i*.146,.507+j*.414,.75,.136,.296+.02*(i%3),.2,[dark,'#733b32','#425044',bath][(i+j)%4])
  }
}
