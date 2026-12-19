import {broadleaf} from '../../landscape/trees.js'
import {parcel,path,lawn,gravel,pasture,clay} from '../../landscape/cover.js'
import {run,face,pitch,opening,door,arch,trim,oak,iron,pi,sides} from '../central/highSouthStone.js'
import {barn,boundary,house,range,rubble,stoneSlate} from './wolvercotHouses.js'
import {hedge} from './duckWest.js'

// Water Eaton c.1907, following Bodley's restoration. NLS OS 25-inch
// SP 515 120 (Manor Farm), inset E451500 N212150. Listed grid references help distinguish
// the small buildings. Garden paths, rear lights and lost sheds inferred.
// EA 1 m last-return composite minus terrain, E451500 N212150,
// 160 m square. Surviving main ridges reach 11–12 m, chapel 8–9 m,
// guest houses 8–10 m. Keep the OS farmyard despite later clearance.
export const waterEatonViews=[
  ['Water Eaton Manor',588,-5574,250,9],
  ['Water Eaton Chapel',576,-5585,329,8],
  ['Water Eaton Avenue',354,-5491,72,2]
]

function finial(f,x,y,z){
  f.box(x,y+.12,z,.39,.24,.39,trim)
  f.cyl(x,y+.64,z,.039,.186,.81,trim,4,0,0,pi/4)
}

function light(f,x,y,n,h=1.63,transom=false){
  const w=n*.536
  opening(f,x,y,w,h,n,0,trim)
  if(transom)f.box(x,y+h*.15,.095,w,.115,.179,trim)
  f.box(x,y+h/2+.175,.11,w+.53,.103,.32,trim)
  for(const k of sides)f.box(x+k*(w/2+.208),y+h/2+.08,.11,.113,.27,.29,trim)
}

function pediment(f,x,z,w,y,r){
  f.gable(x,y,z-.16,.33,r,w,rubble,pi/2)
  for(const k of sides){
    f.beam(x+k*w/2,y,z,x,y+r,z,.23,trim)
    f.box(x+k*w/2,y-.1,z,.39,.25,.43,trim)
  }
  finial(f,x,y+r,z)
}

// OXHER MOX5212, SP51SW 6/45. Three unequal bays. The two-storey
// porch and the canted bay each carry a second, shallow pediment.
function manor(){
  const f=range(570,-5560,564,-5577,9.6,7.35,4.21)
  for(const x of [-5.92,0,5.92]){
    const w=x>0?4.08:5.08
    f.box(x,7.87,-1.86,w,1.23,3.88,rubble)
    pitch(face(f,x,-2.29,pi/2),0,8.48,0,4.56,w,2.38,stoneSlate,rubble)
    pediment(f,x,.17,w,8.48,2.38)
    light(face(f,x,.18),0,8.28,x>0?2:4,1.32)
    if(x<=0)light(f.back,-x,5.29,3)
  }
  for(const x of [-8.02,2.89,8.03]){
    f.box(x,11.54,-4.8,1.48,3.63,.88,rubble)
    for(const y of [12.94,13.27])f.box(x,y,-4.8,1.74,.171,1.13,trim)
  }
  for(const k of sides){
    const g=face(f,k*f.w/2,-4.8,k*pi/2)
    for(const y of [1.88,5.23,8.43])light(g,0,y,3)
  }
  light(f,5.92,2.18,6,2.07,true)
  light(f,5.92,5.48,2)
  light(f,5.92,.47,3,.44)
  // A four-light centre with two-light splays on each floor.
  const bay=face(f,-5.92,0)
  bay.box(0,3.05,1,3.08,7.64,2,rubble)
  bay.block(0,.95,4.5,1.9)
  for(const k of sides)bay.box(k*1.54,3.05,.76,1.74,7.64,1.75,rubble,k*pi/4)
  for(const k of [-1,0,1]){
    const b=face(bay,k*2.154,k?1.382:2.01,k*pi/4)
    for(const y of [1.96,5.31])light(b,0,y,k?2:4,2.22,true)
    for(const y of [.53,3.62,6.84])b.box(0,y,.07,k?1.88:3.16,.18,.29,trim)
  }
  pediment(bay,0,2.04,3.12,6.9,.51)
  const p=face(f,0,2.42)
  p.box(0,3,-1.22,4.06,7.78,2.44,rubble)
  p.block(0,-1.21,4.06,2.42)
  p.box(0,1.18,.042,1.97,2.89,.102,oak)
  arch(p,0,2.39,1,.38,.144,.204)
  for(const k of sides){
    p.box(k,1.12,.149,.2,2.58,.25,trim)
    p.box(k*1.52,.4,.24,.58,1.1,.58,trim)
    p.cyl(k*1.52,2.08,.26,.181,.218,2.31,trim,12)
    p.box(k*1.52,5.27,.138,.33,2.81,.32,trim)
    for(const y of [.98,3.25,3.88,6.62])p.box(k*1.52,y,.2,.59,.19,.6,trim)
  }
  for(const y of [3.53,6.84])p.box(0,y,.19,4.34,.35,.76,trim)
  light(p,0,5.29,3,1.94)
  pediment(p,0,.38,4.16,7,.61)
  const wing=range(549,-5564.6,558.8,-5568.4,8.52,7.15,4.32)
  for(const x of [-2.32,2.32])for(const y of [1.81,5.13]){
    light(wing,x,y,3)
    light(wing.back,x,y,3)
  }
  const end=face(wing,-wing.w/2,-4.26,-pi/2)
  for(const y of [1.96,5.17,8.55])light(end,0,y,3)
  wing.box(-3.45,11.83,-4.26,1.39,4.8,.86,rubble)
  wing.box(-3.45,14.14,-4.26,1.67,.19,1.14,trim)
  const service=range(537,-5551.6,559.8,-5558.5,9.86,3.84,2.44)
  door(service,-6.36,1.19,2.31)
  for(const x of [-9.24,-2.6,1.57,5.21,9.16])light(service,x,1.71,2,1.32)
}

// NHLE 1046563. Nave and lower chancel, stepped buttresses and
// bellcote. The small cusps and glazing are simplified.
function chapelWindow(f,x,n){
  const w=.535*n
  for(let j=0;j<n;j++){
    const u=x+(j-(n-1)/2)*.535,h=2.16+.58*Math.sqrt(1-(2*(u-x)/w)**2)
    const y=1.34+h/2,z=f.cut?.(u,y,.456,h)??.044
    f.box(u,y,z-.017,.456,h,.034,z<0?{inset:'#39464a'}:'#39464a')
    arch(f,u,1.25+h,.227,.16,.087,.071)
    for(let i=1;i<5;i++)f.box(u,1.34+i*.477,z+.021,.452,.029,.04,iron)
    if(j)f.box(u-.2675,y,.031,.084,h+.07,.17,trim)
  }
  arch(f,x,3.52,w/2+.071,.77,.11,.154)
  for(const k of sides)f.box(x+k*(w/2+.071),2.44,.11,.153,2.21,.18,trim)
  f.box(x,1.28,.12,w+.49,.162,.35,trim)
}

function chapel(){
  const nave=range(560,-5598.3,570.5,-5601.8,7.13,5.48,3.74)
  const choir=range(570.05,-5603.11,575.35,-5604.88,5.99,4.95,3.12)
  const west=face(nave,-nave.w/2,-3.565,-pi/2)
  const east=face(choir,choir.w/2,-2.995,pi/2)
  chapelWindow(west,0,3)
  chapelWindow(east,0,5)
  chapelWindow(choir,0,3)
  for(const x of [.08,3.75])chapelWindow(nave,x,3)
  door(nave,-3.52,1.42,2.35)
  arch(nave,-3.52,2.01,.735,.345,.25,.171)
  for(const [end,w,h,r] of [[west,7.13,5.48,3.74],[east,5.99,4.95,3.12]]){
    for(const k of sides){
      end.beam(k*w/2,h+.1,0,0,h+r+.13,0,.34,trim)
      for(let i=0;i<3;i++){
        const d=.99-i*.22
        end.box(k*(w/2-.22),.46+i*1.47,d/2,.61,i?1.47:2.38,d,rubble)
        end.box(k*(w/2-.22),1.17+i*1.47,d/2,.69,.158,d+.12,trim)
      }
    }
  }
  for(const k of sides)west.box(k*.5,9.53,0,.31,2.19,.62,trim)
  west.cyl(0,9.78,0,.146,.319,.53,'#544f42',10)
  west.gable(0,10.6,0,.72,.75,1.62,trim,pi/2)
}

// NHLE 1046565 and 1369721. Guest houses face each other across
// the gateway. Gable doors and sundial from the south pavilion.
function pavilion(a,b,A,B,south){
  const f=range(a,b,A,B,7.1,5.25,3.47)
  const g=face(f,f.w/2,-3.55,pi/2)
  for(const x of [-4,0,4]){
    light(f,x,4,3,1.43)
    light(f.back,x,4,3,1.43)
    light(f,x,1.54,2,1.26)
  }
  for(const k of sides){
    door(g,k*1.41,1.14,2.19)
    light(g,k*1.41,3.42,1,.93)
  }
  arch(g,-1.41,1.94,.567,.27,.262,.14)
  light(g,0,5.94,4,1.45)
  if(south){
    g.box(0,7.26,.085,.77,.72,.18,trim)
    g.beam(0,7.42,.21,0,7.12,.48,.04,iron)
  }
  f.box(-f.w/2+.61,8.18,-3.55,1.13,3.48,.81,rubble)
  f.box(-f.w/2+.61,9.81,-3.55,1.43,.25,1.05,trim)
}

function court(){
  pavilion(584,-5603,588,-5591,false)
  pavilion(609,-5548,605,-5560,true)
  // NHLE 1046564. The uncertain C20 iron leaves are omitted.
  const gate=run(597,-5575,595,-5581)
  for(const k of sides){
    const x=k*2.34
    gate.box(x,1.26,0,.96,4.03,.96,rubble)
    gate.box(x,1.67,0,.58,2.96,1.12,trim)
    for(const y of [.19,2.94,3.19])gate.box(x,y,0,1.26,.21,1.26,trim)
    gate.cyl(x,3.47,0,.29,.43,.36,trim,10)
    gate.ball(x,3.99,0,.444,.444,.444,trim)
    boundary([gate.point(x,0),k<0?[601.6,-5558.9]:[591.4,-5592.1]],1.97)
  }
  boundary([[605.6,-5546.9],[623,-5500],[578,-5487],[567,-5520]],2.47)
  boundary([[563,-5583],[573,-5586.35]],1.48)
  boundary([[577,-5587.68],[586,-5590.7]],1.48)
  boundary([[570,-5560],[572,-5553.5],[600,-5563]],1.43)
  parcel([[563,-5583],[586,-5590.7],[601,-5563],[572,-5553.5]],lawn)
  path([[569,-5569],[596,-5578],[604,-5581]],3.47)
  path([[575,-5587],[571,-5576],[592,-5583],[590,-5592]],1.76)
  path([[578,-5568],[589,-5566],[597,-5565],[602,-5559]],1.74)
  // Kitchen plots inside the tall southern wall, crop rows inferred.
  for(let i=0;i<5;i++){
    const plot=run(571+i*3.4,-5542+i*10,601+i*3.4,-5552+i*10)
    for(let j=0;j<4;j++)path([plot.point(-14,j*2),plot.point(14,j*2)],1.27,j%2?clay:lawn)
  }
}

// MOX5273. The isolated square east of the yard has a smaller
// pyramidal glover above the pigeon openings.
function dovecote(){
  const f=run(645,-5603,638,-5600.5)
  f.box(0,1.55,-3.72,7.44,4.97,7.44,rubble)
  f.block(0,-3.72,7.44,7.44)
  door(f,0,1.38,2.25)
  arch(f,0,1.99,.71,.29,.28,.15)
  f.cyl(0,5.72,-3.72,1.16,5.5,3.41,stoneSlate,4,0,0,pi/4)
  f.box(0,7.82,-3.72,1.64,1.01,1.64,iron)
  for(const i of sides)for(const j of sides)f.box(.8*i,7.82,-3.72+.8*j,.16,1.04,.16,trim)
  f.cyl(0,8.88,-3.72,.02,1.56,1.27,stoneSlate,4,0,0,pi/4)
}

// Yard shapes and the outlying southern holding from OS plots
// 30–32 and 46. Functions and elevations of the sheds uncertain.
function farm(){
  barn(594,-5608.6,626,-5620,6.6,3.17,stoneSlate)
  barn(626,-5620,633.6,-5622.9,6.5,2.77)
  barn(609,-5610.8,626.6,-5617.1,2.88,2.32)
  parcel([[589,-5608],[640,-5626],[646,-5605],[597,-5588]],clay)
  path([[583,-5608],[590,-5607],[598,-5593],[604,-5581],[618,-5545],
    [638,-5500],[664,-5453],[688,-5399],[681,-5388],[644,-5349],[599,-5298],[550,-5282]],3.15)
  path([[592,-5602],[617,-5610],[640,-5603]],2.45)
  path([[583,-5608],[581,-5595],[575,-5587],[538,-5575],[529,-5565],[532,-5548],[548,-5526]],3.03)
  path([[575,-5587],[566,-5584],[562,-5599]],1.48)
  barn(548.6,-5529.8,565.6,-5534,7.38,2.68,stoneSlate)
  barn(557,-5549.5,560.2,-5540.7,3.09,2.34)
  boundary([[542,-5553],[547,-5537.2],[561,-5541.3]],1.65)
  // Narrow cross-hatched glass range against the kitchen wall.
  const glass=range(566.6,-5517.2,561.7,-5532.6,3.03,1.66,1.06,'#708080','#839294')
  for(let i=-7;i<=7;i++){
    glass.box(i,1.01,.09,.076,1.96,.109,trim)
    glass.beam(i,1.75,.06,i,2.83,-1.52,.083,trim)
    glass.beam(i,2.83,-1.52,i,1.75,-3.09,.083,trim)
  }
  house(631,-5440,618,-5447,6.35,1,4.59)
  barn(632,-5432,661,-5436,5.78,3.33,stoneSlate)
  barn(662,-5435,664,-5415,4.55,2.7)
  path([[672,-5437],[663,-5444],[640,-5447],[628,-5446]],2.43)
  hedge([[623,-5500],[599,-5451],[599,-5436],[607,-5426],[631,-5381]])
  hedge([[599,-5451],[616,-5442]])
  hedge([[630,-5456],[656,-5460],[659,-5456],[662,-5448]])
  hedge([[665,-5415],[667,-5393],[631,-5381],[552,-5362],[551,-5417]])
  hedge([[550,-5417],[541,-5418],[523,-5463],[567,-5488],[578,-5487]])
  hedge([[550,-5417],[562,-5447],[567,-5488]])
  hedge([[552,-5362],[470,-5353],[346,-5337]])
  house(465,-5355,477,-5356,6.17,1,3.97)
  path([[468,-5354],[457,-5327],[430,-5300]],1.17)
}

function avenue(s){
  // The two lines of OS tree symbols end at the orchard. Continue
  // the drive alone between the two parcels of smaller fruit trees.
  const drive=run(322,-5481,532,-5548)
  path([drive.point(-drive.w/2,0),drive.point(drive.w/2,0)],4.34,gravel)
  for(const k of sides){
    for(let i=0;i<15;i++){
      const u=-drive.w/2+13+i*11.54+.83*Math.cos(i*8+k)
      broadleaf(s,...drive.point(u,k*(5.62+.47*Math.sin(i))),14.1+2.46*Math.cos(i*4+k),true)
    }
  }
  hedge([[492,-5540],[487,-5576],[526,-5591],[536,-5577]])
  hedge([[493,-5529],[506,-5478],[523,-5463]])
  hedge([[536,-5542],[567,-5488]])
  parcel([[493,-5529],[533,-5542],[565,-5489],[523,-5464],[506,-5478]],pasture)
  for(const [a,b] of [[495,-5569],[511,-5574],[527,-5582],[499,-5555],[514,-5560],
    [528,-5566],[506,-5525],[522,-5530],[536,-5535],[510,-5509],[527,-5515],
    [542,-5520],[516,-5495],[533,-5500],[550,-5506],[522,-5479],[539,-5485],[557,-5492]])
    broadleaf(s,a,b,5.63+1.06*Math.sin(a+b),true)
  for(const [a,b,h] of [[495,-5535,11],[542,-5589,9],[579,-5589,8],[634,-5639,13],
    [560,-5681,16],[610,-5401,12],[344,-5460,14],[529,-5587,7],[680,-5403,9]])
    broadleaf(s,a,b,h,true)
}

export function waterEaton(s){
  manor()
  chapel()
  court()
  dovecote()
  farm()
  avenue(s)
}
