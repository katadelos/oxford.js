import {magdalenRiverside} from './magdalenRiverside.js'
import {magdalenStreet} from './magdalenStreet.js'
import {magdalenEastGate} from './magdalenEastGate.js'
import {Color} from 'three'
import {mouldings} from '../architecture/nearby.js'
import {hip} from '../architecture/hipped.js'
import {building} from '../architecture/building.js'
import {material,masonry} from '../architecture/materials.js'
import {magdalenCloister,arcade} from './magdalenCloister.js'
import {range} from './collegeGothic.js'
import {magdalenLodgings} from './magdalenLodgings.js'
import {court} from '../survey/eastSurvey.js'
import {ivy} from '../landscape/shoots.js'
import {ironwork} from '../architecture/railings.js'
import {gardenTree,shrub} from '../landscape/trees.js'
import {landmarkTree} from '../landscape/v2/trees.js'
import {world} from '../survey/southRoads.js'
import {run,face,surface,pitch,sash,passage,stack,
  ash,trim,stone,lead,iron,pi,sides} from '../architecture/range.js'

export {magdalenRiverside}

const buff='#d1bc97'
const span=range.bind(null,court)
function garden(g){
  // North of the kitchen, keep the link to the cloister free.
  surface(g,...court(72.19,-63.95),9.08,27.7,court.bearing,.045,'#728445')
  // Taunt, 1880s (Insall 2.29). Leave the diagonal to the river open.
  for(const [x,z,h] of [[71,-37,4.2],[75,-44,4.6],[71,-59,5.6],[71,-73,4.9]])
    gardenTree(g,...world(...court(x,z)),h)
  for(let i=0;i<30;i++){
    const z=-78+i*1.38
    if(Math.abs(z+48.43)<2.93)continue
    shrub(g,...world(...court(69.04+.27*Math.cos(i*1.31),z)),1.39+.31*Math.cos(i))
  }
}

// The dark glazing bars have a separate stone architrave. Only the
// piano nobile over the open walk has bracketed sills and projecting hoods.
function newBuildingSash(f,id,x,y,hood=false){
  const height=hood?2.86:2.68
  f.opening({id,x,y,kind:'sash',width:1.43,height,lights:3,rows:6,
    trim:material('paint','#392e29'),sill:material('ashlar',stone)})
  const top=y+height/2,bottom=y-height/2
  for(const k of sides){
    f.box(x+k*.79,y,.028,.15,height,.09,buff)
    f.box(x+k*.861,y,.084,.049,height,.053,trim)
    if(hood){
      f.box(x+k*.729,bottom-.269,.115,.23,.25,.24,stone)
      f.box(x+k*.729,bottom-.191,.162,.275,.096,.336,buff)
    }
  }
  f.box(x,top+.074,.033,1.77,.15,.11,buff)
  f.box(x,top+.153,.087,1.8,.061,.093,trim)
  f.box(x,bottom-.076,.088,hood?2.02:1.81,.153,hood?.48:.34,stone)
  if(hood){
    f.box(x,bottom-.012,.151,2.08,.049,.435,lead)
    f.box(x,top+.301,.077,1.76,.256,.175,stone)
    f.box(x,top+.444,.112,1.91,.121,.304,buff)
    f.box(x,top+.579,.174,2.094,.17,.52,trim)
    f.box(x,top+.681,.213,2.154,.061,.539,lead)
  }
}

function newBuildingCornice(f,pediment=false){
  for(const [y,h,d,c] of [[5.29,.312,.38,buff],[5.488,.096,.48,trim],
    [13.68,.098,.26,trim],[13.85,.24,.375,buff],[14.18,.46,.54,stone],
    [14.47,.135,.79,buff],[14.68,.29,1.078,trim],[14.84,.062,1.14,lead]])
    f.box(0,y,0,f.w+d,h,d,c)
  if(!pediment){
    f.box(0,15.28,-.164,f.w,.88,.36,buff)
    f.box(0,15.771,-.164,f.w+.095,.113,.49,stone)
  }
}

function newBuildingPediment(f){
  f.gable(0,14.84,-.291,.602,3.69,18.28,buff,pi/2)
  for(const k of sides){
    for(const [z,y,g,c] of [[.082,14.805,.198,stone],[.244,14.945,.248,trim],[.361,15.112,.118,lead]])
      f.beam(k*9.31,y,z,0,y+3.755,z,g,c)
  }
  // Blind roundel set in the tympanum.
  f.cyl(0,16.19,.083,.795,.795,.146,trim,28,0,pi/2)
  f.cyl(0,16.19,.158,.628,.628,.02,stone,28,0,pi/2)
  f.cyl(0,16.19,.171,.566,.566,.02,buff,28,0,pi/2)
}

// Two stepped orders over each round opening. Match the 24 divisions
// of the arcade soffit so the inside edge meets it without notches.
function loggiaOrders(f,x){
  const emit=mouldings(f),dress=new Color(trim),bed=new Color(buff)
  const profile=[[1.18,0],[1.18,.07],[1.306,.07],[1.306,.138],[1.429,.138],[1.429,0]]
  let previous
  for(let j=0;j<=24;j++){
    const a=j*pi/24
    const ring=profile.map(([r,z])=>[x+r*Math.cos(a),3.19+r*Math.sin(a),z])
    if(j)for(let i=1;i<ring.length;i++)
      emit(i===4?dress:bed,previous[i-1],previous[i],ring[i],ring[i-1])
    previous=ring
  }
}

// Historic England 1199727 / Oxford UAD MOX15418. Harrison's end
// pavilions before the 1925 refacing. Retain the survey frame and
// roof layout from Earth 26:9 and 206:12 at 1150,200.
export function magdalenNewBuilding(){
  const n=span(28.66,-141.07,97.2),step=3.6
  const wall=material('ashlar','#c6b18f'),wing=material('ashlar','#d2ae80')
  const model=building(n,{id:'magdalen/new-building',width:n.w,depth:14.59,base:-1.25,eaves:14.91,wall,
    outline:[[-48.6,1.07],[-37.8,1.07],[-37.8,0],[-9,0],[-9,1.17],[9,1.17],[9,0],[37.8,0],
      [37.8,1.07],[48.6,1.07],[48.6,-13.42],[-48.6,-13.42]].map(p=>n.survey(...p)),
    period:1900,source:'HE 1199727, Oxford UAD MOX15418. Google Street View July 2015 sm6T_mplDMjDwjV9Mb4UOA, JHcliqqEa-u97Pffzpw7uw, K78GylhAmG_JSJPOoPDpjg (court), Cp1tQZWyN-Sf5HoEp5LXzg (Grove)',
    inferred:'Pre-refacing stone colours and details, stair entrances, gate pattern, rear and end lights, dormers and chimney grouping.'})
  const dark=material('paint','#3f352d')
  function plain(f,id,x,y,height=2.66){
    f.opening({id,kind:'sash',x,y,width:1.43,height,lights:3,rows:6,trim:dark})
  }

  // Ground-floor rooms flank the gated passage. Keep the covered walk
  // continuous from one pavilion to the other.
  const vault=face(n,0,-4.1)
  vault.w=step
  vault.box(0,-.098,-4.66,2.58,.34,9.32,stone)
  passage(vault,9.32,5.11,1.286,3.13,1.286,buff)
  for(const k of sides){
    ironwork(n,{x:k<0?-1.29:0,z:-13.25,width:1.29,height:3.18,spacing:.14,rails:[.19,.69,2.74,3.04]})
    for(let j=1;j<=8;j++){
      const x=k*j*.14,h=Math.sqrt(1.286**2-x*x)
      n.box(x,3.13+h/2,-13.25,.027,h,.031,{ornament:iron})
    }
    const x=k*25.2,side=k<0?'west':'east'
    n.box(x-k*.08,1.93,-8.76,46.64,6.36,9,wall)
    n.block(x,-8.76,46.8,9.32)
    const walk=model.elevation('walk-'+side,face(n,k*19.8,-4.1),{width:36,top:5.11,skin:true})
    const rear=model.elevation('ground-'+side,face(n,x,-13.42,pi),{width:46.8,top:5.11,skin:true})
    for(let i=1;i<=13;i++){
      const u=k*(i*step-19.8)
      if(i<=10){
        if(i%4===0)walk.door({id:'stair-'+i,x:u,width:1.49,height:2.73,fanlight:'square',fanHeight:.52,paired:true})
        else plain(walk,'room-'+i,u,2.39,2.52)
      }
      plain(rear,'room-'+i,k*(25.2-i*step),2.47,2.51)
    }
  }
  // The retained end descends below the millstream waterline.
  masonry(n,n.w/2-5.4,-2.45,-6.18,10.8,2.57,14.49,'#a89370',0,'ashlar')
  n.box(0,10.01,-8.68,96.88,9.8,9.16,wall)
  for(const [id,x,count,z] of [['front',0,5,1.17],['west-walk',-23.4,8,0],['east-walk',23.4,8,0],
    ['west-wing',-43.2,3,1.07],['east-wing',43.2,3,1.07]]){
    const w=count*step,pavilion=count===3,centre=count===5,k=Math.sign(x)
    const f=model.elevation(id,face(n,x,z),{width:w,skin:true,base:pavilion?-1.25:5.11,wall:pavilion?wing:wall})
    if(pavilion){
      f.box(-k*.08,6.83,-2.745,w-.16,16.16,5.17,wing)
      f.block(0,-2.585,w,5.17)
      f.box(0,.344,.035,w,.98,.218,stone)
      f.box(0,.863,.08,w,.15,.302,trim)
      f.cyl(-k*w/2,7.07,.169,.098,.098,14.48,lead,8)
      for(const y of [.48,3.43,5.86,9.41,13.82])f.cyl(-k*w/2,y,.169,.129,.129,.145,lead,8)
    }else{
      f.box(0,10.01,-2.13-z/2,w,9.8,3.94+z,wall)
      arcade(f,w,count,2.36,3.19,1.18,1.22,5.11,true)
      f.box(0,4.99,-2.66-z/2,w,.24,2.88+z,buff)
      f.box(0,-.098,-1.86-z/2,w,.34,4.48+z,stone)
      f.box(0,-.163,.467,w,.26,.224,buff)
      for(let j=0;j<=count;j++){
        const u=(j-count/2)*step
        // At a setback the projecting pier carries the end of both arches.
        if(!centre&&j===(k<0?count:0))continue
        const d=centre&&(j===0||j===count)?2.39:1.22
        f.box(u,1.54,-d/2,1.24,3.32,d,wall)
        f.obstacle(u,-d/2,1.36,d+.14)
        f.box(u,.428,-d/2,1.39,.776,d+.15,stone)
        f.box(u,3.119,-d/2,1.48,.322,d+.24,trim)
        f.box(u,2.941,-d/2,1.326,.091,d+.101,buff)
      }
      for(const u of centre?[-9,9]:[k*5.4])
        ivy(f,[[u,2.7,.18,.53,4.8],[u,5.12,.29,3.95,.5]])
    }
    for(let j=0;j<count;j++){
      const u=step*(j-(count-1)/2)
      newBuildingSash(f,'principal-'+j,u,7.495,!pavilion)
      newBuildingSash(f,'upper-'+j,u,11.82)
      if(pavilion){
        f.box(u,2.56,.031,1.49,2.54,.077,stone)
        for(const k of sides)f.box(u+k*.781,2.56,.067,.138,2.54,.167,buff)
        f.box(u,3.89,.071,1.72,.149,.202,buff)
      }else loggiaOrders(f,u)
    }
    newBuildingCornice(f,centre)
    if(centre){
      f.part('arch',{x:0,y:3,width:3.6,height:4.9})
      f.part('bay',{x:0,y:8,width:5,height:16})
      newBuildingPediment(f)
    }
  }

  const grove=model.elevation('grove',face(n,0,-13.42,pi),{base:5.11,skin:true})
  newBuildingPediment(grove)
  grove.box(0,5.24,.056,n.w,.266,.367,buff)
  grove.box(0,14.736,.067,n.w,.342,.597,trim)
  hip(face(n,0,-6.125),96.98,14.37,14.91,3.08,lead)
  for(let j=-13;j<=13;j++){
    const x=j*step
    plain(grove,'principal-'+(13+j),x,7.495,2.86)
    plain(grove,'upper-'+(13+j),x,11.82)
    if(j%4===0)for(const k of sides)stack(n,x,17.61,-6.125+k*3.07,2,stone)
    if(Math.abs(j)<=2)continue
    const dormer=face(grove,x,-1.02)
    dormer.box(0,15.51,-.677,1.38,1.52,1.69,lead)
    sash(dormer,0,15.57,.902,.911,2)
    pitch(face(dormer,0,-1.09,pi/2),0,16.148,0,2.34,1.49,.559,lead)
  }
  for(const k of sides){
    const end=model.elevation(k<0?'west':'east',face(n,k*n.w/2,-6.175,k*pi/2),{width:14.17,skin:true,wall:wing})
    newBuildingCornice(end)
    for(const i of [-1,0,1]){
      plain(end,'ground-'+(i+1),i*4.1,2.47,2.51)
      newBuildingSash(end,'principal-'+(i+1),i*4.1,7.495)
      newBuildingSash(end,'upper-'+(i+1),i*4.1,11.82)
    }
  }
}

// sm6T_mplDMjDwjV9Mb4UOA (2015). The clipped turf stands just proud
// of the three gravel walks. Keep the centre view to the arcade open.
function newBuildingLawn(g){
  for(const [x,w] of [[-5.87,17.48],[16.694,21.11],[43.32,22.34],[66.21,17.16]])
    surface(g,...court(x,-114.57),w,41.18,court.bearing,.061,'#788b46')
  gardenTree(g,...world(...court(-10.56,-123.58)),10.36)
  // OXMAGW09, Design and Access Statement. The 1801 plane stands
  // between the Lodgings and New Building. Station and 1900 spread inferred.
  landmarkTree(g,...court(-16.75,-106.3),13.45,'plane',{worldSpace:true})
  gardenTree(g,...world(...court(69.27,-129.85)),9.36)
}

export function magdalenCollege(g){
  magdalenStreet(g)
  magdalenEastGate()
  magdalenCloister(g)
  magdalenLodgings()
  // St John's lawn, clear of the cross walk between the two gates.
  // The tree is visible from both ends in the July 2015 panoramas.
  surface(g,...court(-9.824,-41.486),16.49,14.624,court.bearing,.056,'#798743')
  gardenTree(g,...world(...court(-10.283,-41.636)),7.45)
  magdalenRiverside()
  garden(g)
  magdalenNewBuilding()
  newBuildingLawn(g)
  // Oxford History c.1900 and P322.P27.2 show an iron screen and hedge
  // on the approach to the lodge. Use the lower, saddle-capped wall
  // surviving along St Swithun’s farther west (XT9F2zoAjmDaXp8LtuUjGw).
  const line=[[991.38,278.98],[1018.45,292.15],[1036.81,305.45]]
  for(let j=0;j<2;j++){
    const f=run(...line[j],...line[j+1]),n=j?5:8
    f.box(0,.19,0,f.w,1.19,.52,stone)
    f.box(0,.82,0,f.w,.15,.67,trim)
    f.box(0,.927,0,f.w,.129,.57,buff)
    f.obstacle(0,-.33,f.w,1.15)
    for(let i=j;i<=n;i++){
      const x=f.w*(i/n-.5),top=j&&i===n?2.971:j?1.69:1.186
      f.box(x,(top-.441)/2,0,.617,top+.441,.733,buff)
      f.box(x,top,0,.724,.165,.843,trim)
      f.gable(x,top+.079,0,.719,.313,.83,ash)
    }
    if(j){
      ironwork(f,{x:-f.w/2,width:f.w,height:1.633,rails:[1.118,1.491],spacing:.157})
      f.box(0,1.21,-.721,f.w-.526,1.719,.594,'#354223')
      const sprays=[]
      for(let i=0;i<n;i++)sprays.push([f.w*((i+.5)/n-.5),1.657,.065,f.w/(2*n)-.117,.586+.081*Math.sin(i)])
      ivy(face(f,0,-.601),sprays)
    }
  }
}
