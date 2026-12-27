import {parcel,oval,lawn,gravel} from '../../landscape/cover.js'
import {estatePlanting} from './blenheimWoods.js'
import {prospectPlaceFields} from './hanboroughLandscape.js'
import {freelandRoads} from '../../survey/freeland.js'
import {eynshamParkRoads} from '../../survey/eynshamPark.js'
import {longHanboroughRoads} from '../../survey/longHanborough.js'
import {farmlandV2} from '../../landscape/v2/parcels.js'
import {house,barn,boundary,rubble,brick,tile,thatch,lime} from './wolvercotHouses.js'
import {run,face,shell,stack,opening,door,trim,pi,pane,slate} from '../../architecture/range.js'

function lancet(s,x,y,w,h,glass=pane){
  s.box(x,y+h/2,.025,w,h,.073,glass)
  s.gable(x,y+h,.025,.075,w*.8,w,glass,pi/2)
  for(const k of [-1,1]){
    s.box(x+k*(w/2+.065),y+h/2,.06,.13,h,.16,trim)
    s.beam(x+k*(w/2+.065),y+h,.06,x,y+h+w*.8+.08,.06,.14,trim)
  }
  s.box(x,y-.08,.074,w+.38,.16,.23,trim)
}

// Historic England 1367941, SP4139212714. Pearson's St Mary (1869),
// saddleback NE tower, paired nave lights, graduated west triplet and
// two-storey south porch. Tower height and tracery are estimated.
function stMary(){
  const nave=run(-9615,-6206,-9600,-6216)
  const north=shell(nave,8.4,6.45,5.33,rubble,tile)
  for(const s of [nave,north]){
    for(const x of [-6,-2,2,6]){
      if(s===nave&&x===-6)continue
      for(const k of [-1,1])lancet(s,x+.43*k,2.22,.65,2.2)
      s.cyl(x,5.51,.064,.31,.31,.12,pane,12,0,0,pi/2)
    }
    for(const x of [-8,-4,0,4,8])s.box(x,2.37,.29,.57,5.47,.61,rubble)
  }
  const west=face(nave,-nave.w/2,-4.2,-pi/2)
  for(const k of [-1,0,1])lancet(west,k*1.42,2.32,1.01,k?3.78:5.23)
  const porch=face(nave,-6,4.01)
  porch.w=4.1
  shell(porch,4.04,5.84,2.23,rubble,tile)
  lancet(porch,0,.04,1.74,2.26,'#50352a')
  for(const k of [-1,1])lancet(porch,k*.97,4,.46,1.01)
  const choir=face(nave,nave.w/2+3,-.99)
  choir.w=6
  const rear=shell(choir,6.42,6.01,4.43,rubble,tile)
  for(const s of [choir,rear])for(const x of [-1.5,1.5])lancet(s,x,2.18,.78,2.4)
  // Polygonal approximation to the apse.
  choir.cyl(3,2.51,-3.21,3.2,3.2,7,rubble,8)
  choir.cyl(3,8.21,-3.21,.09,3.45,4.46,tile,8)
  for(const a of [pi/4,pi/2,3*pi/4]){
    lancet(face(choir,3+3.17*Math.sin(a),-3.21+3.17*Math.cos(a),a),0,2.18,.78,2.4)
  }
  const tower=face(nave,8,-8.44)
  tower.w=4.9
  shell(tower,4.91,15.36,3.38,rubble,tile)
  for(let i=0;i<4;i++){
    const a=i*pi/2,s=face(tower,2.46*Math.sin(a),2.46*(Math.cos(a)-1),a)
    for(const x of [-.65,.65]){
      lancet(s,x,11.83,.89,1.97,'#302824')
      for(let j=0;j<6;j++)s.box(x,12+j*.31,.11,.87,.087,.13,'#64564a')
    }
    s.box(0,10.73,.035,5.09,.18,.23,trim)
    lancet(s,0,8,.33,1)
  }
  boundary([[-9624,-6197],[-9575,-6229]])
  boundary([[-9576,-6228],[-9590,-6241],[-9617,-6222]])
  // School, vicarage and their linking ranges, plot 640a.
  const school=run(-9647,-6231,-9631,-6246)
  shell(school,8,4.25,4.2,rubble,tile)
  for(const x of [-7,-3,1,5,9])opening(school,x,2.4,2.4,2.57)
  house(-9620,-6211,-9639,-6226,9,1,6.3,rubble,tile)
  barn(-9645,-6240,-9654,-6233,4,3.1)
}

export function freeland(g){
  const p=estatePlanting(g,[freelandRoads,eynshamParkRoads,longHanboroughRoads])
  stMary()
  lodge(p)
  // NLS 25-inch SP4112. Plot divisions and yard wings interpreted.
  // Cottage materials, storeys, doors and windows are provisional.
  // Upper Farm and the letter-box junction.
  barn(-9669,-6304,-9655,-6313,7,4.5)
  house(-9633,-6318,-9625,-6303,6,2)
  barn(-9625,-6303,-9615,-6309,5)
  barn(-9613,-6313,-9605,-6297,5)
  house(-9567,-6280,-9554,-6290,7,2,4.7,lime,thatch)
  house(-9544,-6299,-9538,-6305,8,1,5,brick,slate)
  house(-9548,-6269,-9566,-6255,6,3)
  house(-9516,-6321,-9501,-6332,5.7,2,4.3,lime,tile)
  house(-9436,-6371,-9423,-6378,6,2)
  barn(-9411,-6390,-9404,-6378,7)
  // New Inn and its long attached row on plot 633.
  house(-9550,-6180,-9579,-6164,6.1,4)
  house(-9544,-6170,-9550,-6182,9,1,5.72,rubble,tile)
  house(-9538,-6156,-9554,-6148,6.4,2)
  barn(-9554,-6148,-9566,-6143,4)
  barn(-9531,-6131,-9535,-6139,6)
  // Wesleyan chapel on the east corner.
  const chapel=run(-9515,-6140,-9511,-6131)
  shell(chapel,10.1,4.8,3.47,brick,slate)
  door(chapel,0)
  for(const k of [-1,1])lancet(chapel,k*2.86,1.2,.9,2.11)
  barn(-9499,-6134,-9505,-6147,5.6)
  barn(-9479,-6161,-9471,-6165,4)
  // Park edge and enclosed farmyards.
  house(-9590,-6101,-9571,-6101,10,1,6,rubble,slate)
  house(-9584,-6111,-9584,-6123,7)
  barn(-9586,-6096,-9574,-6096,4)
  house(-9541,-6081,-9579,-6063,6.9,6,5,brick,slate)
  barn(-9647,-5968,-9655,-5988,18,4.6)
  barn(-9639,-5978,-9611,-5990,6)
  barn(-9632,-5963,-9639,-5978,5)
  house(-9613,-5970,-9619,-5986,8,2)
  house(-9575,-5991,-9579,-6002,10)
  house(-9399,-5878,-9402,-5886,8)
  // Eastern hamlet, plots 93–95.
  house(-9330,-6214,-9343,-6209,6,2,4.1,lime,thatch)
  house(-9309,-6224,-9324,-6220,6,2)
  barn(-9330,-6282,-9310,-6291,7)
  house(-9307,-6247,-9316,-6267,6,3)
  house(-9248,-6226,-9262,-6226,8,1,5.3)
  barn(-9217,-6226,-9242,-6226,6)
  barn(-9229,-6207,-9241,-6207,5)
  prospectPlace()
  prospectPlaceFields(g,p)
  planting(g,p)
  p.finish()
}

// OS SP4113, plots 168–170 and 694 south of the turnpike.
function prospectPlace(){
  house(-10199,-7404,-10192,-7390,9,2,5.64,brick,slate)
  house(-10186,-7373,-10175,-7340,9,5,5.18,rubble,tile)
  barn(-10220,-7357,-10203,-7364,5)
  house(-10129,-7261,-10114,-7268,5,2,4.1,lime,thatch)
  barn(-10108,-7213,-10111,-7225,4)
  house(-10099,-7186,-10103,-7196,6.1)
}

function planting(g,p){
  for(const line of [
    [[-10186,-7429],[-10151,-7342],[-10134,-7276]],
    [[-10239,-7393],[-10224,-7363],[-10255,-7350],[-10239,-7314],[-10174,-7338]],
    [[-10155,-7281],[-10139,-7231],[-10125,-7196],[-10102,-7107],[-10077,-7009],[-10026,-6936],[-9978,-6849]],
    [[-10102,-7182],[-10074,-7074],[-10065,-7031],[-10004,-7036],[-9880,-7048]],
    [[-10062,-7032],[-10054,-7010],[-10010,-6941],[-9921,-6780]],
    [[-9964,-6824],[-10023,-6796],[-10052,-6781],[-10068,-6808]],
    [[-10056,-6829],[-9985,-6861]],
    [[-9868,-6681],[-9823,-6605],[-9804,-6567],[-9722,-6466]],
    [[-9742,-6460],[-9692,-6398],[-9665,-6335],[-9689,-6321]],
    [[-9683,-6288],[-9700,-6274],[-9686,-6265]],
    [[-9672,-6255],[-9651,-6240]],
    [[-9623,-6283],[-9607,-6268],[-9530,-6322],[-9481,-6350]],
    [[-9580,-6257],[-9558,-6228],[-9536,-6182],[-9518,-6149],[-9489,-6158]],
    [[-9526,-6118],[-9557,-6106],[-9568,-6102]],
    [[-9593,-6090],[-9629,-6076],[-9650,-6056]],
    [[-9523,-6105],[-9482,-6059],[-9467,-6034],[-9566,-5989]],
    [[-9581,-6053],[-9566,-6019],[-9513,-6042],[-9530,-6083]],
    [[-9430,-6025],[-9403,-5957],[-9386,-5900],[-9355,-5786]],
    [[-9417,-5925],[-9490,-5896],[-9510,-5943]],
    [[-9502,-6113],[-9410,-6172],[-9348,-6205]],
    [[-9338,-6230],[-9298,-6239],[-9182,-6235],[-9053,-6270]],
    [[-9285,-6202],[-9277,-6184],[-9233,-6113],[-9201,-6125]],
    [[-9453,-6343],[-9410,-6354],[-9376,-6299]],
    [[-9590,-6161],[-9563,-6117],[-9524,-6136]]
  ])p.hedge(line,1.19,1.04,'trimmed')

  // Individual standards along the west verge and in the churchyard.
  for(const [a,b,h] of [
    [-9958,-6807,13],[-9949,-6793,11],[-9939,-6773,14],[-9926,-6753,14],
    [-9917,-6733,12],[-9905,-6712,15],[-9882,-6667,12],[-9867,-6647,13],
    [-9853,-6625,16],[-9840,-6606,12],[-9829,-6583,13],[-9817,-6555,15],
    [-9798,-6533,13],[-9784,-6516,16],[-9762,-6491,13],[-9742,-6463,11],
    [-9720,-6436,14],[-9696,-6405,12],[-9670,-6342,14],[-9668,-6262,8],
    [-9591,-6233,8],[-9577,-6229,7],[-9616,-6200,9],[-9589,-6161,11],
    [-9579,-6147,10],[-9563,-6111,12],[-9550,-6106,9],[-9599,-6099,11],
    [-9583,-6118,9],[-9630,-6041,10],[-9465,-6027,9],[-9456,-6018,13],
    [-9434,-5969,11],[-9419,-5923,13],[-9479,-5897,9],[-9340,-6258,11],
    [-9309,-6275,8],[-9294,-6260,9],[-9268,-6265,8],[-9254,-6277,10]
  ])p.stand(a,b,h)

  // SP4112. The fruit symbols are on 92, behind the cottages on
  // 93. Plot 627 has a clear yard between the row and the orchard.
  // Follow the symbol groups where the plots taper, without treating
  // them as a count or claiming individual surviving trees.
  farmlandV2(g,{paths:[],boundaries:[],cropAngle:0,parcels:[
    {id:'636',use:'orchard',points:[[-9740,-6189],[-9709,-6212],[-9663,-6163],[-9702,-6131]]},
    {id:'627',use:'orchard',points:[[-9577,-6010],[-9482,-6059],[-9467,-6034],[-9566,-5989]]},
    {id:'92',use:'orchard',points:[[-9285,-6202],[-9217,-6207],[-9201,-6125],[-9233,-6113],[-9277,-6184]]}
  ]})
  for(const [a,b] of [
    [-9731,-6188],[-9715,-6193],[-9712,-6203],[-9701,-6194],
    [-9724,-6179],[-9692,-6181],[-9719,-6164],[-9687,-6169],
    [-9710,-6152],[-9693,-6156],[-9675,-6162],[-9700,-6144],
    [-9561,-6006],[-9543,-6016],[-9528,-6022],[-9507,-6032],[-9492,-6044],
    [-9557,-5997],[-9538,-6005],[-9519,-6013],[-9500,-6022],[-9486,-6027],
    [-9262,-6193],[-9241,-6193],[-9221,-6193],[-9263,-6173],[-9243,-6173],
    [-9222,-6173],[-9239,-6152],[-9223,-6152],[-9234,-6135],[-9215,-6134]
  ])p.stand(a,b,5.3+Math.cos(a+b),false,4,true,'orchard')
}

// NLS 25-inch SP4112, 469 and The Plantation 472. JCH01356, Land
// at Wroslyn Road (May 2021), §3.37: Howell's 1885–87 house with
// Wood's 1903 additions. The outline is taken together. Division of
// phases, bay spacing, tower position, roof heights and finishes inferred.
function lodge(p){
  const s=run(-9638,-5802,-9606,-5813),stone='#b7a98d'
  const back=shell(s,16.9,9.68,5.29,stone,slate)
  for(const f of [s,back])for(const x of [-14,-10,-6,-2,2,6,10,14]){
    opening(f,x,2.54,2.46,2.97,4,2)
    opening(f,x,7.06,2.41,2.84,4,2)
  }
  for(const x of [-13,-4,5,13])stack(s,x,15,-8,5,stone)
  for(const x of [-11,0,11]){
    const bay=face(back,x,1.8)
    bay.w=7.22
    shell(bay,3.2,9.87,3.24,stone,slate)
    bay.gable(0,9.87,.01,.22,3.44,7.43,stone,pi/2)
    opening(bay,0,7,4,2.86,5,2)
    opening(bay,0,10.51,1.46,1.36,2)
    if(x)opening(bay,0,2.37,4,2.86,5,2)
    else door(bay,0,2,3.58)
  }
  back.box(0,4.31,3.14,5.2,.66,3.65,trim)
  for(const k of [-1,1]){
    back.cyl(k*1.94,2,4.52,.24,.31,4,trim,10)
    back.box(k*1.94,3.8,4.52,.75,.4,.75,trim)
  }
  // Four garden arches beneath a continuous parapet.
  s.box(-8,4.63,1.5,16.62,.8,3.25,trim)
  for(let i=0;i<=4;i++)s.box(-16+i*4,1.63,2.76,.6,4.63,.64,stone)
  for(const x of [-14,-10,-6,-2])for(let j=0;j<10;j++){
    const at=j=>[x+1.79*Math.cos(j*pi/10),2.53+1.62*Math.sin(j*pi/10),2.76]
    s.beam(...at(j),...at(j+1),.52,trim)
  }
  const oriel=face(s,6,1.6)
  s.box(6,7,.75,4.14,4.73,1.64,trim)
  opening(oriel,0,7,3.56,3.03,5,2)
  s.cyl(16,6.46,0,1.73,1.73,15,stone,8)
  s.cyl(16,16.33,0,.07,2,4.84,slate,8)
  const t=face(s,14,-10)
  t.box(0,8.54,0,7,20,7,stone)
  t.block(0,0,7,7)
  for(let i=0;i<4;i++){
    const a=i*pi/2,f=face(t,3.51*Math.sin(a),3.51*Math.cos(a),a)
    f.box(0,17.4,0,7.37,.32,.49,trim)
    for(let j=-2;j<=2;j++)f.box(j*1.6,18.99,0,.8,.94,.49,stone)
    opening(f,0,15.69,3.59,2.42,4,2)
  }
  t.cyl(3.37,9.83,-3.4,1.71,1.71,23,stone,8)
  t.cyl(3.37,21.38,-3.4,1.91,1.91,.43,trim,8)

  p.walk([[-9630,-5948],[-9624,-5892],[-9631,-5848],[-9625,-5829]],3.57)
  p.walk([[-9624,-5892],[-9610,-5851],[-9607,-5835],[-9625,-5829]],3.1)
  parcel([[-9641,-5820],[-9645,-5830],[-9605,-5844],[-9601,-5833]],gravel)
  parcel([[-9777,-5737],[-9759,-5783],[-9650,-5817],[-9552,-5869],[-9526,-5817],
    [-9583,-5787],[-9589,-5742],[-9618,-5731],[-9647,-5769]],lawn)
  p.walk([[-9772,-5739],[-9762,-5748],[-9538,-5819],[-9556,-5877],[-9602,-5860]],2.27)
  p.walk([[-9622,-5807],[-9617,-5787]],3.4)
  oval(-9612,-5760,14,20,-.32,gravel,.85)
  const fountain=run(-9615,-5759,-9609,-5761)
  fountain.cyl(0,.2,0,3.43,3.43,.64,trim,20)
  fountain.cyl(0,.54,0,3.09,3.09,.08,'#526c69',20)
  fountain.cyl(0,1,0,.36,.71,1.36,stone,10)
  fountain.cyl(0,1.7,0,1.42,.36,.56,trim,14)
  fountain.obstacle(0,0,6.6,6.6)
  // Small gate link inferred across the open park.
  p.walk([[-9385,-5702],[-9413,-5729],[-9538,-5819]],1.24)
  p.walk([[-9840,-5832],[-9777,-5887],[-9737,-5899],[-9679,-5894],[-9645,-5841]],3.37)
  // 471 and 472. The pecked loop cuts back through mixed timber.
  // The lawn opens out south of the house and along the fountain axis.
  p.walk([[-9758,-5891],[-9762,-5868],[-9755,-5847],[-9735,-5833],
    [-9700,-5838],[-9686,-5866],[-9688,-5898]],1.58)
  p.wood([[-9793,-5832],[-9775,-5891],[-9739,-5916],[-9720,-5943],[-9695,-5959],
    [-9672,-5977],[-9652,-5964],[-9663,-5934],[-9650,-5908],[-9642,-5849],
    [-9676,-5825],[-9718,-5808],[-9761,-5793],[-9775,-5741],[-9792,-5758]],12.5,10,18,.32)
  p.wood([[-9656,-5962],[-9614,-5984],[-9590,-5979],[-9611,-5942],
    [-9606,-5910],[-9590,-5864],[-9614,-5855]],12,9,16,.17)
  p.wood([[-9601,-5886],[-9573,-5908],[-9556,-5897],[-9537,-5857],
    [-9534,-5817],[-9549,-5827],[-9556,-5877]],12,9,15,.24)
  for(const [a,b] of [[-9741,-5764],[-9704,-5771],[-9681,-5778],[-9743,-5711],
    [-9695,-5723],[-9646,-5741],[-9750,-5682],[-9665,-5674],[-9638,-5705],
    [-9588,-5670],[-9582,-5656],[-9580,-5688],[-9563,-5695],[-9530,-5714],
    [-9508,-5723],[-9518,-5741],[-9501,-5745],[-9487,-5775],[-9515,-5764],
    [-9495,-5886],[-9511,-5898],[-9537,-5887],[-9522,-5871],[-9488,-5922]
  ])p.stand(a,b,13+3*Math.sin(a+b))
}
