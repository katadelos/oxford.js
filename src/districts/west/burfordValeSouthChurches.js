import {site} from '../../core/site.js'
import {arch,door,face,iron,lead,oak,opening,passage,pi,pitch,sides} from '../../architecture/range.js'
import {masonry} from '../../architecture/materials.js'
import {crest,lancet,tip} from '../../colleges/collegeGothic.js'
import {boundary,buff,shell,stone,tile} from '../east/oldHeadingtonFabric.js'
import {lawn,parcel,path} from '../../landscape/cover.js'

// NLS OS 25-inch SP2704, 2804 and 2802 c.1900, shown in 1913.
// Fit the west wall and the east gable separately in each churchyard.
// Heights, carving, tracery patterns and positions of grave stones inferred.
function range(g,x,z,w,d,h,r,cover=tile){
  const f=face(g,x,z)
  f.w=w
  const north=shell(f,d,h,r,stone,cover)
  return [f,north]
}

function tower(g,w,h,name){
  masonry(g,w/2,h/2-.58,0,w,h+1.16,w,stone)
  g.block(w/2,0,w,w)
  for(const y of (name==='stephen'?[.52,6.3]:[.56,5.81,9.27])){
    g.box(w/2,y,0,w+.31,.176,w+.31,buff)
    g.box(w/2,y-.124,0,w+.18,.083,w+.18,buff)
  }
  for(const j of [0,1,2,3]){
    const f=face(face(g,w/2,0,j*pi/2),0,w/2)
    if(name==='mary'){
      for(const [y,depth] of [[h-.37,.55],[h,.37],[h+.39,.51]])f.box(0,y,0,w+.11,.32,depth,buff)
      const y=h-3.81
      for(const k of sides){
        f.box(k*.412,y+1.11,.04,.721,2.22,.12,iron)
        for(let i=0;i<11;i++)f.box(k*.412,y+.11+i*.184,.153,.721,.121,.187,oak,0,0,.38)
        f.box(k*.846,y+1.12,.124,.144,2.32,.338,buff)
        f.box(k*.976,y+2.13,.152,.132,.458,.38,buff)
      }
      f.box(0,y+1.11,.122,.136,2.22,.332,buff)
      f.box(0,y+2.326,.152,2.11,.14,.374,buff)
      f.box(0,y-.03,.134,1.89,.158,.336,buff)
      if(j!==1)opening(f,0,7.65,.53,.86,1)
    }else{
      crest(f,w,h,4)
      const offset=name==='stephen'&&j===0?-.65:0
      lancet(f,offset,h-4.01,1.64,2.67,2,1.01,true)
      if(j===0||j===3)lancet(f,offset,7.6,.46,1.03,1,.36)
      if(name==='stephen')tip(f,w/2-.15,h+1.17,-.15,2.29,.247)
      const buttress=face(f,-w/2+.164,-.164,-pi/4)
      for(let i=0;i<3;i++){
        const y=(i+1)*3.63,d=1.33-i*.309
        masonry(buttress,0,y-2.17,d/2,.848,4.34,d,stone)
        buttress.box(0,y-.07,d/2,.937,.21,d+.16,buff,0,0,.22)
      }
      buttress.obstacle(0,.66,.87,1.36)
    }
    if(j===3){
      if(name==='peter'){
        door(f,0,1.45,2.22)
        arch(f,0,1.93,.911,.796,.197,.174)
        lancet(f,0,3.08,2.19,2.51,3,.78)
      }else lancet(f,0,1.54,name==='mary'?1.33:2.04,3.07,name==='mary'?2:3,1.09)
    }
  }
  if(name!=='mary'){
    const x=name==='peter'?1.42:w-1.07
    const stair=face(g,x,w/2+.28)
    stair.cyl(0,h/2-.4,0,1.037,1.037,h+.8,stone,8,0,0,pi/8)
    stair.cyl(0,h+.066,0,1.19,1.19,.172,buff,8,0,0,pi/8)
    stair.obstacle(0,.21,1.96,1.54)
    for(let i=0;i<4;i++)stair.box(0,2.01+i*3.04,.961,.14,.77,.056,iron)
  }
}

// Leave the arch open to the actual door. The stone seats stop just
// inside the reveals. At Alvescot the roof rises against the transept.
function porch(g,x,z,d,lean=false){
  const p=face(g,x,z+d)
  p.w=3.72
  passage(p,.518,3.21,1.059,1.94,.934,stone)
  for(const k of sides){
    masonry(p,k*1.647,1.089,-(d+.518)/2,.43,4.24,d-.518,stone)
    p.block(k*1.647,-(d+.518)/2,.43,d-.518)
    p.box(k*1.199,.17,-(d+.518)/2,.489,.543,d-.766,buff)
    p.obstacle(k*1.199,-(d+.518)/2,.489,d-.766)
  }
  if(lean){
    // The far half of the wedge lies inside the south transept.
    p.gable(1.93,3.19,-d/2,d,1.75,7.58,stone,pi/2)
    p.box(0,4.12,-d/2,4.36,.126,d+.238,tile,0,Math.atan2(1.75,3.79))
  }else{
    pitch(face(p,0,-d/2,pi/2),0,3.193,0,d,3.72,1.79,tile,stone)
    for(const k of sides)p.beam(k*1.96,3.177,.1,0,5.091,.1,.162,buff)
    lancet(p,0,3.36,.404,.816,1,.29)
  }
  door(face(g,x,z),0,1.412,2.27,oak)
  arch(face(g,x,z),0,1.97,.798,.774,.128,.16)
  return p.survey(0,.07)
}

function graves(g,rows){
  for(const [x,z,count] of rows)for(let i=0;i<count;i++){
    const q=face(g,x,z+1.54*i,pi/2),h=.811+(i%3)*.139
    q.box(0,h/2-.134,0,.66,h+.268,.148,buff)
    q.cyl(0,h,0,.33,.33,.15,buff,16,0,pi/2)
    q.obstacle(0,0,.66,.17)
  }
}

// NHLE 1198102. The nearly square south transept has the later
// plain three-light end. The north arm preserves a single east lancet.
export function stPeter(){
  const g=site(0,0,-23627.6,1903.4,-.034)
  tower(g,4.63,14.42,'peter')
  const [nave,north]=range(g,10.61,3.12,11.96,6.24,5.08,3.02)
  lancet(nave,-3.13,1.47,2.17,3.21,3,1.16)
  opening(north,2.86,2.87,1.41,2.11,2)
  arch(north,-.22,1.86,.721,.882)
  const gate=porch(g,9.94,3.12,3.61,true)
  const [choir,back]=range(g,20.53,2.83,7.88,5.66,4.72,2.68)
  for(const x of [-1.86,1.86])lancet(choir,x,1.69,1.421,2.43,2,.862)
  lancet(back,-1.86,1.58,1.421,2.53,2,.862)
  lancet(face(g,24.47,0,pi/2),0,1.48,2.596,3.22,3,1.25)
  for(const k of sides){
    const d=k===1?4.04:3.47,w=k===1?4.76:5.16
    const f=face(g,14.25,k*(3.12+d),k===1?0:pi)
    masonry(f,0,2.051,-d/2,w,5.81,d,stone)
    f.block(0,-d/2,w,d)
    pitch(face(f,0,-d/2,pi/2),0,4.956,0,d+.41,w,2.35,tile,stone)
    opening(f,0,2.67,k===1?2.13:1.56,2.22,k===1?3:2)
    f.box(0,3.898,.127,2.61,.16,.357,buff)
    lancet(face(f,k*w/2,-1.76,k*pi/2),0,1.42,k===1?1.217:.614,2.35,k===1?2:1,.63)
  }
  range(g,18.55,-2.83,3.64,3.49,3.04,1.83)
  parcel([[-23650,1913],[-23642,1885],[-23604,1881],[-23592,1886],[-23594,1946],[-23641,1943]],lawn)
  boundary([[-23649,1918],[-23650,1909],[-23638,1884],[-23602,1882],[-23591,1886],[-23594,1942],
    [-23600,1947],[-23638,1944],[-23648,1936],[-23649,1921]],1.07)
  path([[-23649,1919.5],[-23627,1913],gate],1.72)
  graves(g,[[-9,2,4],[-3,17,5],[5,14,4],[16,13,5],[25,8,4],[29,-9,6],[7,-14,4]])
}

// NHLE 1367683. The tower occupies a bay of the nave itself.
// The north aisle continues past it. Three clerestory lights face
// south under the level parapet, only one to the north.
export function stMary(){
  const g=site(0,0,-22357.7,2271.2,-.045)
  tower(g,5.02,14.11,'mary')
  const [n,back]=range(g,12.07,2.55,14.1,5.1,7.58,.624,lead)
  for(const face of [n,back]){
    face.box(0,7.76,.018,14.23,.56,.401,stone)
    for(const y of [5.23,8.06])face.box(0,y,.031,14.32,.15,.558,buff)
  }
  for(const x of [-4.92,.03,4.76]){
    opening(n,x,6.28,1.69,1.39,3)
    n.box(x,7.09,.061,2.02,.133,.238,buff)
  }
  opening(back,-4.29,6.29,1.62,1.37,3)
  lancet(n,-5.65,1.83,.594,2.67,1,.69)
  lancet(n,.85,1.64,.656,2.81,1,.74)
  lancet(n,4.52,1.63,2.239,2.97,3,.86)
  const gate=porch(g,9.23,2.55,3.95)
  const [,aisle]=range(g,9.56,-2.55,19.12,3.41,3.79,1.56)
  for(const x of [-7.49,-3.13,.23,6.75])lancet(aisle,x,1.36,.681,1.994,1,.569)
  door(aisle,3.18,1.271,2.3)
  const [c]=range(g,24.42,2.37,10.6,4.74,4.24,2.33)
  lancet(c,2.97,1.36,.761,2.32,1,.665)
  opening(c,-3.68,2.13,1.17,1.63,2)
  door(c,-.68,1.039,2.01)
  arch(c,-.68,1.874,.792,.792,.19,.207)
  c.box(-.68,2.301,.09,.112,.391,.168,buff)
  c.box(-.68,2.35,.09,.384,.112,.168,buff)
  const east=face(g,29.72,0,pi/2)
  for(const k of sides)lancet(east,k*.588,1.45,.73,2.33,1,.697)
  east.box(0,3.94,.058,2.48,.13,.263,buff)
  opening(east,0,4.762,.501,.77,1)
  const [,chapel]=range(g,21.83,-2.37,5.42,4.06,4.11,1.91)
  opening(chapel,0,2.19,1.28,1.72,2)
  lancet(face(g,24.54,-4.4,pi/2),0,1.46,.887,2.16,1,.716)
  parcel([[-22364,2266],[-22336,2249],[-22318,2256],[-22301,2298],[-22306,2318],[-22364,2311]],lawn)
  boundary([[-22364,2275],[-22363,2267],[-22336,2249],[-22319,2256],[-22312,2291],
    [-22302,2294]],1.14)
  boundary([[-22300,2298],[-22305,2318],[-22363,2309],[-22364,2279]],1.14)
  path([[-22345,2284],gate],1.784)
  graves(g,[[2,17,5],[10,21,6],[19,13,5],[26,21.7,3],[34,4,4],[9,-15,4],[23,-16,3]])
}

// NHLE 1053402, SP2834502153. The view from Pound Lane catches
// both east windows together, and the pinnacles of the west tower
// well above them. The statue on the stair is unresolved.
export function stStephen(){
  const g=site(0,0,-22676.2,4357.2,-.309)
  tower(g,5.34,13.69,'stephen')
  const [nave]=range(g,12.72,2.82,14.76,5.64,5.16,3.26)
  for(const x of [-.82,4.37])lancet(nave,x,1.604,1.87,3.03,2,1.18)
  const gate=porch(g,8.55,2.82,3.61)
  const [,aisle]=range(g,12.72,-2.82,14.76,4.29,4.24,2.03)
  for(const x of [-5,0,5])for(const k of sides)lancet(aisle,x+k*.51,1.38,.706,2.26,1,.82)
  const [c]=range(g,25.38,2.64,10.56,5.28,4.62,2.68)
  door(c,-1.37,1.22,2.26)
  lancet(c,-3.81,1.52,1.08,2.37,1,.75)
  lancet(c,.58,1.58,.69,2.24,1,.69)
  opening(c,3.63,2.7,.84,1.67,1)
  const [,chapel]=range(g,25.38,-2.64,10.56,4.79,4.49,2.58)
  for(const x of [-2.95,.16])lancet(chapel,x,1.42,.673,2.45,1,.81)
  door(chapel,3.11,1.19,2.15)
  for(const z of [0,-5.03]){
    const f=face(g,30.66,z,pi/2)
    lancet(f,0,1.24,2.44,3.22,3,1.19)
    f.box(0,7.46,0,.147,.997,.184,buff)
    f.box(0,7.62,0,.622,.145,.184,buff)
  }
  parcel([[-22677,4345],[-22629,4337],[-22617,4387],[-22669,4393]],lawn)
  path([[-22624,4335],[-22631,4341],[-22635,4352],[-22657,4363],gate],1.61)
  graves(g,[[9,12,4],[18,8,6],[27,8,4],[33,4,3]])
}
