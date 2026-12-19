import {tree} from '../../landscape/trees.js'
import {path,parcel,lawn,gravel} from '../../landscape/cover.js'
import {run,face,shell,opening,door,stack,arch,pi,trim,slate,sash,wall} from '../central/highSouthStone.js'

// OS 25-inch SP 448 148–149, from the PO to the Wesleyan chapel.
// EA 1 m DSM minus DTM: ridges 6.5, 8.1, 8.4 m on the west side
// south of the estate cottages. Plot breaks follow the partitions.
// Unlisted houses are provisional. Openings, chimney positions,
// yard uses, roof coverings and sign designs are interpretations.
const rubble='#b9a98d',tile='#81776a',green='#304941',cream='#d7caaa'
function house(a,b,A,B,d,h,r,bays,roof=tile,stone=rubble){
  const f=run(a,b,A,B)
  const back=shell(f,d,h,r,stone,roof)
  for(let i=0;i<bays.length;i++){
    const x=f.w*((i+.5)/bays.length-.5)
    const style=bays[i]
    if(style==='d')door(f,x,.96,2.12,green)
    else if(style==='s')sash(f,x,1.62,1.2,1.55)
    else opening(f,x,1.5,style==='w'?1.54:1.03,1.22,style==='w'?3:2,2,cream)
    if(h>4.3&&style!=='d'){
      if(style==='s')sash(f,x,h-1.13,1.09,1.33)
      else opening(f,x,h-1.02,1.15,1.08,2,1)
    }
    if(i%2===0)opening(back,-x,1.48,1.01,1.17,2,1)
  }
  for(const x of f.w>10?[.73-f.w/2,f.w/2-.73]:[f.w/2-.78])stack(f,x,h+r-.33,-d/2,2)
  return f
}

function postOffice(g){
  const po=house(-6116,-8480,-6120,-8473,6.5,5.67,2.59,'ds',slate)
  po.sign('POST OFFICE',0,2.94,.14,5.02,.57,green,'#f2dd9c')
  po.box(-.75,1.12,.13,.53,.84,.24,'#882d20')
  po.box(-.75,1.36,.26,.39,.074,.04,'#221e1a')
  po.box(-.75,1.09,.26,.28,.28,.02,cream)
  path([[-6136,-8489],[-6126,-8482],[-6118,-8476]],2.5)
  house(-6133,-8450,-6141,-8436,6.9,5.71,2.79,'sdds',slate,'#c8b89a')
  for(const [x,y,w,n] of [[-6102,-8499,10,2],[-6089,-8523,12,1],[-6076,-8543,11,3],
    [-6057,-8557,9,2],[-6041,-8574,12,1]]){
    house(x,y,x-w*.53,y+w*.84,6+n*.41,4.67+n*.31,2.58,['','wdw','dww','sds'][n],n===3?tile:slate)
    const X=x-w*.26,Y=y+w*.42
    path([[X-21,Y-13],[X,Y]],1.52)
    tree(g,X+19,Y+15,n+6,Math.abs(x))
  }
  // Dotted fence along the rear garden boundaries. Leave the open
  // frontages and the footpath from the school to the Post Office.
  function fence(a,b,A,B){
    const f=run(a,b,A,B)
    const n=Math.ceil(f.w/2.2)
    for(let j=0;j<=n;j++)f.box(f.w*(j/n-.5),.26,0,.105,1.76,.105,'#64523c')
    for(const y of [.39,.88])f.box(0,y,0,f.w,.109,.08,'#78634b')
    f.obstacle(0,0,f.w,.13)
  }
  const edge=[[-6124,-8417],[-6110,-8441],[-6096,-8463],[-6083,-8482],
    [-6068,-8503],[-6052,-8526],[-6037,-8546],[-6022,-8565]]
  for(let i=1;i<edge.length;i++)fence(...edge[i-1],...edge[i])
  for(const [x,y] of edge.slice(3,7)){
    fence(x,y,x-9,y-5)
    fence(x-9,y-5,x-18,y-10)
  }
  for(const [x,y] of [[-6090,-8463],[-6082,-8480],[-6069,-8501],[-6057,-8522]]){
    const f=run(x,y,x-3,y+4.7)
    shell(f,4.1,2.42,1.47,rubble,tile)
    door(f,0,1.49,2.01)
  }
}

// NHLE 1053032, 17 Park Street (Kings View), SP44856 14821.
// Lobby entry, three-light casements, slab hood, hipped dormers
// and rear return. The later brick ridge stack is omitted.
function kingsView(){
  const f=house(-6146,-8281,-6139,-8274,5.65,3.07,2.94,'wdw')
  f.box(0,2.34,.39,1.68,.17,.95,trim)
  for(const k of [-1,1]){
    const t=face(f,k*3.27,-.63)
    t.box(0,4.05,-.82,1.68,1.61,1.63,rubble)
    opening(t,0,4.03,1.13,1.05,2,1)
    for(let i=0;i<5;i++)t.box(0,4.88+i*.115,-.92,1.94-i*.32,.13,2.2-i*.29,tile)
    f.box(k*3.27,2.24,.09,1.99,.19,.16,'#61503f')
  }
  const wing=run(-6140,-8283,-6136,-8287)
  shell(wing,3.5,3.4,2.38,rubble,tile)
  opening(wing,0,1.56,1.45,1.28)
}

// King's Arms (P.H.) on the OS immediately north of the church walk.
// The long room faces the road, with a cross range at its north end.
function kingsArms(){
  parcel([[-6151,-8326],[-6144,-8325],[-6146,-8305],[-6150,-8306]],gravel)
  const f=house(-6145,-8324,-6146,-8306,6.26,4.56,2.42,'wwdww',tile,'#c9b99b')
  f.sign("KING’S ARMS",0,2.89,.13,6.47,.68,'#4a2721','#e8d6a1')
  const end=face(f,9,-3.13,-pi/2)
  for(const k of [-1,1])opening(end,k*1.45,1.52,1.3,1.33,3,2)
  opening(end,0,4.13,1.18,1.18,2)
  f.box(6.72,3.95,1.32,.11,.12,2.7,'#38322b')
  for(const k of [-1,1])f.box(6.72,3.75,1.95+k*.46,.03,.44,.04,'#38322b')
  const board=face(f,6.72,1.95,pi/2)
  for(const side of [board,face(board,0,-.08,pi)])side.sign('KING’S ARMS',0,3.15,.02,1.39,.75,green,'#e5c47c')
  house(-6133,-8304,-6126,-8303,8.74,4.93,2.49,'dw')
  house(-6119,-8306,-6110,-8304,8.26,5.31,2.51,'sds',slate)
  wall(-6139,-8305,-6134,-8304,1.03)
  wall(-6125,-8303,-6121,-8303,1.03)
}

// Oxfordshire Historic Churches Trust, Bladon Methodist Church:
// 1843 meeting house retained as schoolroom beside the 1870s chapel.
// The two unequal blocks on the OS precede the vestry and kitchen.
// Gable tracery and details of the stone surrounds are conjectural.
function chapel(){
  const f=run(-6204,-8243,-6192,-8237)
  const rear=shell(f,7.32,5.78,2.73,'#cbbb9f',slate)
  const front=face(f,f.w/2,-3.66,pi/2)
  function light(s,x,y,w,h){
    opening(s,x,y,w,h,2,3)
    arch(s,x,y+h/2,w/2+.06,w*.44,.12,.17)
    s.cyl(x,y+h/2+.12,.05,w*.28,w*.28,.1,'#374347',16,0,pi/2)
  }
  for(const side of [f,rear])for(const x of [-5.12,-1.71,1.71,5.12])light(side,x,2.89,1.27,3.26)
  for(const k of [-1,1]){
    light(front,k*2.44,2.76,1.07,3.21)
    front.box(k*3.82,2.62,.13,.53,5.93,.51,trim)
    front.beam(0,8.56,.09,k*4.27,5.77,.09,.2,trim)
  }
  door(front,0,1.67,2.43,green)
  arch(front,0,2.56,.97,.84,.14,.25)
  light(front,0,5.41,1.73,1.81)
  const school=run(-6198,-8226,-6207,-8230.4)
  shell(school,4.6,3.49,1.61,rubble,tile)
  for(const x of [-3.3,0,3.3])opening(school,x,1.75,1.33,1.78,3,2)
  door(face(school,-school.w/2,-2.3,-pi/2),0,1.12,2.29)
  path([[-6184,-8240],[-6191,-8240]],2.57)
}

export function bladonCentre(g){
  postOffice(g)
  kingsArms()
  kingsView()
  chapel()
  house(-6171,-8375,-6170,-8390,6.26,4.37,2.16,'wdwdw',slate)
  house(-6170,-8352,-6170,-8368,6.61,5.12,2.79,'sdsds')
  house(-6167,-8324,-6168,-8336,8.37,5.41,2.91,'dwdwdw',slate)
  house(-6171,-8285,-6173,-8299,7.49,4.55,2.59,'wwdw')
  house(-6181,-8255,-6178,-8261,14.4,4.54,2.67,'dw')
  house(-6148,-8304,-6147,-8301,4.12,2.62,1.61,'w')
  house(-6130,-8294,-6134,-8294,4.38,4.81,2.42,'wd')
  house(-6134,-8280,-6130,-8283,3.4,3.81,1.77,'dw')
  house(-6115,-8294,-6127,-8294,5.84,5.02,2.63,'sdws',slate)
  house(-6125,-8288,-6129,-8288,4.39,4.05,2.18,'wd')
  house(-6158,-8265,-6165,-8260,6.4,4.89,2.53,'dw',slate)
  house(-6149,-8272,-6157,-8266,6.54,4.11,2.25,'dw')
  house(-6122,-8276,-6129,-8264,4.97,4.86,2.11,'wdwd')
  house(-6176,-8235,-6182,-8224,5.84,4.8,2.39,'wdw')
  house(-6140,-8232,-6148,-8236,8.56,4.47,2.43,'dw')
  for(const [a,b,A,B,d] of [[-6193,-8390,-6194,-8382,5],[-6195,-8372,-6206,-8373,4],
    [-6196,-8364,-6207,-8365,3],[-6189,-8328,-6190,-8338,4],[-6187,-8294,-6186,-8286,3],
    [-6183,-8266,-6190,-8266,2],[-6195,-8250,-6201,-8253,2],[-6158,-8247,-6152,-8244,4]]){
    const f=run(a,b,A,B)
    shell(f,d,2.36,1.34,rubble,slate)
    door(f,0,1.36,2)
  }
  for(const [a,b,A,B] of [[-6167,-8390,-6167,-8372],[-6167,-8369,-6166,-8350],
    [-6166,-8350,-6165,-8340],[-6165,-8338,-6164,-8325],[-6164,-8325,-6189,-8323],
    [-6164,-8321,-6163,-8306],[-6163,-8306,-6170,-8282],[-6171,-8279,-6179,-8264],
    [-6151,-8339,-6123,-8335],[-6123,-8335,-6129,-8315],[-6142,-8294,-6147,-8289],
    [-6138,-8266,-6130,-8240],[-6123,-8234,-6119,-8252],[-6172,-8249,-6155,-8238]])wall(a,b,A,B,.89)
  parcel([[-6123,-8335],[-6151,-8339],[-6148,-8368],[-6116,-8361]],lawn)
  for(const [x,z] of [[-6139,-8351],[-6147,-8364],[-6121,-8349],[-6185,-8340],[-6182,-8315],
    [-6189,-8303],[-6196,-8378],[-6165,-8243],[-6128,-8230]])tree(g,x,z,8+Math.abs(z%5),-z)
}
