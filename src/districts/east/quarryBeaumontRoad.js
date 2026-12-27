import {tree} from '../../landscape/trees.js'
import {parcel,path,gravel} from '../../landscape/cover.js'
import {run,gradedSill,groundLevel,pi,slate,iron,trim,oak} from '../../architecture/range.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {stone,outbuilding,reed,belt,green,sign} from './oldHeadingtonFabric.js'
import {cottages,gardenWall,windowLight,entrance,drain,hearth,rubble,clay,wash} from './quarryCottages.js'

// Beaumont Road, c.1906. Taunt POX0146867, POX0087099 (1899)
// and POX0112370. Three pairs above two triples, under the sills a
// gate-width gable, the lettering on boards between the bargeboards.
// Headington History, Chequers Inn. The schoolroom at right stood
// until 1930. Omit the licensee's name as John Cooper died in 1901.
function chequers(){
  const s=run(4479.54,-528.49,4468.04,-525.67),h=5.184,d=6.28,r=2.77
  const {front,rear}=streetRange({id:'quarry/beaumont/chequers',depth:d,eaves:h,period:1906,
    wall:rubble,roof:{rise:r,cover:slate},gableEnds:[],
    source:'OS SP54/07. Taunt POX0146867, 1899, POX0087099. Headington History, Chequers Inn.',
    inferred:'Roof pitch, rear openings, depth of porch, finish on lettering.'},s)
  const y=gradedSill(front,0,1.32,.1),head=y+2.134
  for(const k of [-1,0,1]){
    windowLight(front,'room-'+k,k*3.613,4.12,1.251,1.14,false,2,4)
    if(k){
      windowLight(front,'bar-'+k,k*3.613,y+1.337,1.797,1.34,false,3)
      windowLight(rear,'garden-'+k,k*3.653,1.532,1.28,1.21)
      windowLight(rear,'bedroom-'+k,k*3.653,4.019,1.14,1.12)
    }
  }
  drain(front,h,5.352,.181)
  drain(rear,h,5.374,.181)
  hearth(s,-5.264,h+r,d,2)
  hearth(s,3.31,h+r,d,2)
  front.door({id:'bar',x:0,sill:y,width:1.139,height:2.021,paint:green,trim,kind:'panelled'})
  entrance(rear,'yard',0,gradedSill(rear,0,.93),false,true)
  const board='#b7a78d',rise=1.064,half=1.043,z=1.14
  front.gable(0,head,z,.131,rise,half*2,board,pi/2)
  front.box(0,head,z,2.264,.145,.184,trim)
  for(const k of [-1,1]){
    const x=k*.909,foot=groundLevel(s,x,z)
    front.box(x,(head+foot)/2,z,.14,head-foot,.144,trim)
    front.box(x,foot+.122,z,.197,.32,.212,stone)
    front.obstacle(x,z,.182,.194)
    front.box(x,head-.046,z/2,.143,.125,z,trim)
    front.box(k*half/2,head+rise/2,z*.547,Math.hypot(rise,half)+.157,.103,z*1.23,slate,0,-k*Math.atan2(rise,half))
    front.beam(k*(half+.052),head-.018,z+.134,0,head+rise+.077,z+.134,.103,trim)
    gardenWall([s.survey(k*5.72,.034),s.survey(k*5.72,2.758),s.survey(k*3.317,2.758)],.844)
  }
  front.sign('THE',0,head+.673,z+.073,.423,.166,board,oak)
  front.sign('CHEQUERS',0,head+.428,z+.073,1.097,.202,board,oak)
  front.box(0,head+.242,z+.069,1.39,.029,.022,oak)
  path([s.survey(0,0),s.survey(0,7.165)],2.451)
  const club=run(4467.02,-525.41,4460.22,-523.73)
  const room=streetRange({id:'quarry/beaumont/club',depth:6.18,eaves:3.1,period:1906,
    wall:rubble,roof:{rise:2.289,cover:reed},gableEnds:[1],
    source:'OS SP54/07. Headington History, Chequers Inn and Free School.',
    inferred:'Separation from bar, pitch and glazing.'},club)
  entrance(room.front,'entry',-2.156,gradedSill(club,-2.156,.99))
  windowLight(room.front,'club-light',.817,1.678,2.063,1.257,false,3)
  windowLight(room.ends[1],'end',0,1.698,1.981,1.31,false,3)
  hearth(club,2.71,5.389,6.18,2)
}

// The post office moved to 20 Beaumont Road in 1892. Headington
// History, Post Office history and the 1911 census. Retain a domestic
// scale for the side entrance and divided shop window. Fit conjectural.
function postOffice(){
  const f=run(4557.56,-554.23,4565.27,-556.59)
  const {front,rear,ends}=streetRange({id:'quarry/beaumont/post-office',depth:6.21,
    eaves:5.277,wall:clay,period:1906,roof:{rise:2.37,cover:slate},gableEnds:[1],
    source:'OS 25-inch P.O., SP55/07. Headington History, Post Office history.',
    inferred:'Glazing, board, paint and position of letter box.'},f)
  const x=2.41,y=gradedSill(f,x,1,.134)
  front.door({id:'shop',x,sill:y,width:1.044,height:1.994,kind:'glazed',paint:green,
    trim:green,fanlight:'square',fanHeight:.324,z:-.08})
  front.box(x,y-.102,.232,1.34,.181,.37,stone)
  front.opening({id:'counter',kind:'fixed',x:-.563,y:1.632,width:3.775,height:1.697,
    lights:5,rows:2,trim:green,sill:trim})
  front.box(-.563,.638,.062,3.846,.167,.261,green)
  front.box(-.563,.329,.031,3.812,.472,.183,green)
  for(const u of [-2.49,1.369,3.052]){
    front.box(u,1.351,.084,.141,2.58,.21,green)
    front.box(u,2.527,.136,.219,.144,.233,trim)
  }
  sign(front,'POST OFFICE',5.472,2.878,.272)
  front.box(-3.094,1.33,.139,.432,.681,.292,'#8a3024')
  front.box(-3.094,1.51,.296,.338,.047,.028,iron)
  front.box(-3.094,1.289,.289,.221,.183,.021,trim)
  for(const u of [-2.32,.124,2.51]){
    windowLight(front,'room-'+u,u,4.11,1.041,1.232,true)
    windowLight(rear,'bed-'+u,-u,4.096,.961,1.116)
  }
  windowLight(ends[1],'return',.812,4.069,.984,1.231,true)
  windowLight(rear,'kitchen',1.628,1.391,1.436,1.134)
  entrance(rear,'garden',-2.126,gradedSill(rear,-2.126,.991),false,true)
  drain(front,5.277,3.668,.181)
  hearth(f,3.342,7.647,6.21,3)
  path([f.survey(x,0),f.survey(x,3.13)],1.49)
}

export function quarryBeaumontRoad(s){
  chequers()
  cottages('beaumont/inn-yard',[4476.14,-515.44],[4468.68,-513.79],1,7.84,3.906,2.72,
    {wall:wash,central:true})
  cottages('beaumont/inn-back',[4466.51,-498.67],[4447.16,-489.28],3,3.84,4.17,2.38,
    {ends:[-1],hand:-1})
  outbuilding(4440.4,-478.36,4423.9,-492.06,5.1)
  cottages('beaumont/thatched',[4464.64,-532.44],[4446.79,-541.34],3,3.53,4.09,2.42,
    {cover:reed,ends:[1]})
  parcel([[4445,-535],[4476,-525],[4485,-510],[4465,-496],[4440,-512]],gravel)
  // OS well and pit lip. Keep the narrow turn round the inn and
  // take the footpath around the well head on the eastern side.
  gardenWall([[4409,-563.53],[4424,-563],[4459,-550],[4479,-540]],.86)
  gardenWall([[4434,-548],[4440,-530],[4448,-515],[4454,-518]],1.16)
  gardenWall([[4477,-483],[4462,-482],[4441,-472]],1.04)
  const well=run(4480,-516,4482,-516)
  well.cyl(0,.08,0,.91,1.02,1.06,stone,14)
  well.cyl(0,.66,0,1.04,1.04,.17,trim,14)
  well.cyl(0,.76,0,.73,.73,.04,iron,14)
  well.obstacle(0,0,1.86,1.86)
  path([[4482.67,-530.75],[4482.11,-524.94],[4483.67,-516.16],[4489,-511]],2.18)
  belt(s,[[4430,-584],[4447,-569],[4475,-553]],7.6,10)
  for(const p of [[4406,-540,9.4],[4422,-537,7.3],[4487,-548,8.5],[4497,-513,7.9],[4484,-494,6.4]])tree(s,...p)

  postOffice()
  cottages('beaumont/crossing',[4515.31,-535.27],[4514.74,-547.52],2,4.61,4.79,2.23,
    {upperPair:true})
  cottages('beaumont/crossing-rear',[4527.68,-542.34],[4525.28,-555.41],2,4.3,4.18,2.93,
    {cover:reed})
  cottages('beaumont/side-lane',[4520.72,-515.81],[4532.93,-496.33],4,4.72,4.89,2.25,
    {hand:-1,ends:[-1]})
  cottages('beaumont/close',[4538.58,-499.24],[4556.59,-504.71],3,5.34,4.63,2.61,
    {ends:[1],wings:[0,2.61]})
  gardenWall([[4520,-527],[4557,-542],[4579,-546]],.82)
  // POX0101975 (1900) and POX0136690 (1914) show the open ground
  // by the Six Bells. The gabled villa behind the dancers cannot be
  // identified securely with the inn. Keep the courtyards on SP55/07.
  const {front}=cottages('beaumont/six-bells',[4605.06,-513.69],[4605.02,-525.25],1,5.14,4.94,2.57,
    {wall:wash,central:true,ends:[-1]})
  sign(front,'SIX BELLS',3.5,2.781)
  outbuilding(4605.15,-498.06,4605.06,-512.98,3.35,2.91,1.81)
  cottages('beaumont/bells-yard',[4597.83,-525.09],[4580.39,-524.99],3,4.51,4.41,2.46,
    {hand:-1})
  outbuilding(4593.04,-510.47,4593.53,-520.28,4.04)
  outbuilding(4588.49,-506.37,4563.93,-503.78,3.38)
  cottages('beaumont/pit-east',[4643.76,-494.16],[4620.97,-481.14],4,4.56,4.32,2.25,
    {ends:[-1],hand:-1})
  cottages('beaumont/pit-west',[4605.16,-476.27],[4585.14,-462.52],3,4.28,4.21,2.47,
    {wall:wash,ends:[1]})
  gardenWall([[4611,-522],[4615,-530],[4630,-551],[4644,-555]],1.13)
  for(const [x,z] of [[4431,-516],[4458,-513],[4545,-573],[4632,-536],[4661,-537],[4499,-572],[4470,-558]])tree(s,x,z,8.6)
}
