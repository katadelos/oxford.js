import {wallBox} from '../../architecture/letterBoxes.js'
import {boundary} from './hardwickWalls.js'
import {range,store,light,door,chimney,oak,slabs,tiles,rubble,yard} from './hardwickRanges.js'
import {face,sides,slate} from '../../architecture/range.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {path,parcel} from '../../landscape/cover.js'

// The northern cottage looks over the bend in the agricultural range
// opposite. OS 48, checked against Google May 2025 at -13030 461.
// Six small panes in each lower leaf. Keep the old lintel widths and wide
// blind pier, omit replacement furniture and the glazed low west extension.
export const hardwickCottages=prefix=>{
  const {front:f,rear,ends,s}=range(prefix+'orchard',[-13036.54,457.2,-13023.6,455.77],6.66,4.89,2.65,{
    ceiling:2.49,source:'OS SP3706 plot 48, May 2025 Google 345° from -13030 461',
    inferred:'Service door, original leaves, inside, west range roof and stacks'})
  light(f,'three-light',-3.59,1.35,1.83,1.21,6)
  light(f,'east-light',4.31,1.35,1.56,1.21,6)
  light(f,'west-room',-3.65,3.94,1.11,1.02,4)
  light(f,'east-room',4.18,3.94,1.12,1.02,4)
  door(f,'house',1.67,1.09,2.06,'#d7cfb8','panelled','right')
  door(rear,'garden',-1.67)
  light(rear,'scullery',3.88,1.41)
  light(rear,'east',-4.19,3.94)
  light(rear,'loft',3.81,3.94)
  light(ends[1],'gable',-.34,1.51,1.12,1.01)
  chimney(s,-.74,7.54,-3.33)
  s.box(-.74,1.17,-4.97,1.23,2.45,1.02,rubble)
  s.obstacle(-.74,-4.97,1.23,1.02)
  s.box(-.74,1.72,-4.41,1.51,.22,.25,oak)
  millBend(prefix)
  returningYards(prefix)
  orchardEnd(prefix)
  path([f.survey(1.67,.23),[-13027.9,460.6]],1.24)
}

// Stations from each measured left end. The differently set end doors
// lead behind the range, leaving the middle of the yard free to turn.
function house(id,line,d,h,r,lower,upper,entries,stacks,options={}){
  const p=range(id,line,d,h,r,{ceiling:2.45,...options})
  for(const [row,level] of [[lower,1.35],[upper,h-.9]]){
    for(const a of row){
      const [u,n=4,w=1.19]=Array.isArray(a)?a:[a]
      light(p.front,'light-'+u+'-'+level,u-p.w/2,level,w,level===1.35?1.14:.97,n)
    }
  }
  for(const [i,u] of entries.entries()){
    const x=u-p.w/2
    door(p.front,'entrance-'+i,x,1.04,1.99,i%2?'#68513a':'#435448','boarded',x<0?'left':'right')
    door(p.rear,'back-'+i,-x,1,1.94,oak)
    if(i){
      const v=(u+entries[i-1]-p.w)/2
      p.s.box(v,1.16,-d/2,.154,2.6,d-.31,rubble)
      p.s.obstacle(v,-d/2,.154,d-.31)
    }
  }
  for(const a of upper){
    const x=p.w/2-(Array.isArray(a)?a[0]:a)
    light(p.rear,'upper-'+x,x,h-1.03,.94,.92)
    if(entries.every(u=>Math.abs(p.w/2-u-x)>1.54))light(p.rear,'rear-'+x,x,1.37,1.03,.98)
  }
  for(const u of stacks)chimney(p.s,u-p.w/2,h+r,-d/2)
  return p
}

// OS 52, 53 and 47. The Reading Room is set slightly away from the
// long line of gables. Kelly 1911 p98. Today's houses here have changed
// the old plot divisions. Glazing, seats and the stove are inferred.
function millBend(prefix){
  house(prefix+'south-pair',[-13163.6,540.3,-13181,567.6],4.61,4.37,2.18,
    [2.67,11,18.8,29.6],[2.7,10.9,19.4,29.3],[6.6,24.91],[1.04,15.89,31.16])
  store(prefix+'south-shed',[-13159.2,559.4,-13148,571.7],3.13,2.4,1.41,[[2.32,1.33],[9.3,2.36],[14.16,1.08]])
  const p=range(prefix+'reading-room',[-13137.1,501.81,-13141.7,509.1],4.48,3.23,2.21,
    {source:'OS 52 Reading Room, Kelly 1911 p98',inferred:'Rear projection, joinery, heating and interior furnishings',cover:slate})
  door(p.front,'entrance',-2.95,1.11,2.18,'#4a5045','panelled')
  for(const x of [-.53,2.43]){
    light(p.front,'reading-'+x,x,1.72,1.48,1.65,6,'casement',4)
    light(p.rear,'rear-'+x,-x,1.72,1.27,1.44,4)
    p.s.box(x,.766,-2.48,2.2,.072,.86,oak)
    for(const k of sides){
      p.s.box(x+k*.85,.36,-2.48,.12,.76,.73,oak)
      p.s.box(x,.448,-2.48+k*.71,2.05,.069,.262,'#76563c')
      for(const u of sides)p.s.box(x+u*.79,.22,-2.48+k*.71,.12,.44,.201,oak)
    }
    p.s.obstacle(x,-2.48,2.06,1.62)
    p.s.box(x,3.19,-2.24,.139,.21,4.36,oak)
  }
  light(p.ends[1],'high',0,3.54,.97,.94)
  chimney(p.s,-3.82,5.44,-2.24,1)
  p.s.cyl(-3.63,.49,-2.24,.32,.36,.91,'#3e3831',10)
  p.s.cyl(-3.63,2.67,-2.24,.097,.097,3.65,'#433a30',8)
  p.s.obstacle(-3.63,-2.24,.72,.72)
  path([p.s.survey(-2.95,.55),[-13143,500.8]],1.69)
  const row=house(prefix+'reading-row',[-13127,483.9,-13137.13,499.83],4.07,4.68,2.05,
    [2.13,7.2,11.2,16.8],[2.18,7.1,11.53,16.2],[4.56,14.18],[.71,9.33])
  light(row.ends[-1],'return',0,3.64,1.03,1.02)
  house(prefix+'corner-row',[-13110.11,462.87,-13125.77,481.71],4.66,4.21,2.43,
    [2.13,7.54,13.44,21.29],[2.31,8.21,14.23,21.17],[4.89,17.76],[.73,11.57,23.7])
  store(prefix+'corner-backs',[-13105.5,470.54,-13092.5,477.84],4.06,2.54,1.62,[[2,1.15],[6.55,1.41],[12,1.16]])
  store(prefix+'corner-east',[-13098.09,467.2,-13097.9,459],4.52,3.32,2.13,[[2.75,1.26],[6.4,1.17]])
  store(prefix+'corner-wash',[-13108.6,480.5,-13114.5,476],3.68,2.47,1.39,[[2.13,1.16],[5.38,1.14]])
  store(prefix+'corner-fold',[-13102.1,488.6,-13109.4,484],4.22,2.72,1.28,[[2.12,1.41],[5.82,1.22]])
  // Opposite, three small detached ranges below Mill Farm. The narrow
  // passage up behind the gable is the route out into 32a.
  const end=house(prefix+'mill-end',[-13131,460.3,-13142.8,454.53],5.59,4.63,2.56,
    [2.13,9.92],[2.29,6.18,10.05],[5.22],[1.04,12.12])
  light(end.ends[-1],'road',0,1.38,1.3,1.09,4)
  store(prefix+'mill-end-east',[-13124.71,456.71,-13122.34,452.6],3.08,2.39,1.25,[[1.8,1.02]])
  house(prefix+'mill-below',[-13130.1,447.8,-13120.95,452.89],5.06,4.43,2.5,[2.18,8.29],[1.96,8.19],[5.22],[.82])
  house(prefix+'mill-wall',[-13126.8,436.24,-13117.35,441.53],4.59,4.36,2.16,[1.86,8.6],[1.91,8.42],[6.04],[.82])
  parcel([[-13126,460],[-13143,452],[-13131,436],[-13112,446]],yard)
  path([[-13111,456],[-13111.8,448],[-13112,442]],3.67)
  path([[-13131,479],[-13129,483],[-13115,492],[-13107,493]],1.74)
}

function returningYards(prefix){
  const post=house(prefix+'letter-box',[-13100.4,444.5,-13092.7,446.53],7.72,4.87,2.48,
    [[2.2,6,1.64]],[2,5.71],[5.76],[.64])
  light(post.ends[-1],'bend',-1.46,1.45,1.13,1.11)
  // Kelly and LB both indicate a wall box. No assumption about its cipher.
  wallBox(post.s,-2.99,1.18,.085,.43,.702,.197,'#8e3022')
  post.s.box(-2.99,1.53,.104,.47,.043,.25,'#74271c')
  store(prefix+'box-back',[-13096.4,435.68,-13087.59,437.2],4.52,3.11,1.94,[[2.47,1.23],[6.26,1.18]])
  store(prefix+'north-fold',[-13075.39,446.2,-13065.84,448.7],4.51,2.54,1.34,[[2.27,1.26],[6.2,2.44]])
  store(prefix+'orchard-west',[-13050.8,459.05,-13036.54,457.2],6.33,3.04,2.11,[[3.02,1.26],[10.57,1.15]],{cover:slabs})
  store(prefix+'orchard-return',[-13045,435.1,-13032.4,441.1],4.08,2.51,1.51,[[3.43,1.36],[9.53,2.51]])
  store(prefix+'centre-west',[-13071.61,486.47,-13065.76,466.4],4.6,3.07,1.87,
    [[3.71,1.23],[9.5,1.3],[16.78,2.52]],{vents:[6.56,13.34]})
  store(prefix+'centre-east',[-13048.6,469.08,-13044.71,486.96],4.33,2.84,1.93,
    [[3.67,1.23],[8.51,1.16],[15.22,2.78]])
  house(prefix+'facing-yard',[-13018.1,484.57,-13014.47,467.38],8.12,4.65,2.59,
    [2.33,7.15,14.48],[2.61,7.13,14.3],[10.06],[.93,15.75])
  store(prefix+'facing-gable',[-13017.62,466.58,-13016.46,463.09],4.07,2.74,1.76,[[1.9,1.28]])
  // Plot 46. Keep the small elbow court between the field ranges
  // and the pairs facing the river. Axis breaks by nine degrees.
  house(prefix+'lane-west',[-12977.42,458.77,-12990.24,456.67],5.07,4.49,2.16,
    [2.88,10.77],[2.89,10.59],[6.25],[.73,12.1])
  house(prefix+'lane-east',[-12966.52,464.32,-12976.08,459.4],4.76,4.47,2.36,
    [2.28,8.74],[2.3,8.74],[4.91],[9.91])
  store(prefix+'elbow',[-12972.33,482.76,-12966.85,469.97],6.91,3.54,2.12,
    [[3.61,1.44],[9.94,3.05]],{vents:[6.27,13.38]})
  store(prefix+'elbow-long',[-12974.13,482.9,-13004.3,472.66],4.97,2.65,1.77,
    [[5.6,1.26],[9.15,2.58],[13.71,1.18],[19.09,1.22],[24.55,2.31],[29.94,1.14]])
  for(const line of [
    [[-13086,457],[-13086,471],[-13090,482]],
    [[-13055,464],[-13055,481],[-13051,493]],
    [[-13009,457],[-13012,472],[-13015,486]],
    [[-12993,453],[-12994,465],[-12990,475]],
    [[-13057,463],[-13059,444],[-13054,430]]])path(line,2.84,yard)
}

// Two surviving gablets above a low cottage. Each roof has a five-sided
// opening at the meeting of the valleys and a full-height timber cheek.
export function gablets(s,model,w,d,h,r,colour){
  const stations=[-4.3,4.3],openings=[],wings=[{width:w+.21,depth:d+.22,y:h,z:-d/2,rise:r}]
  const slope=2*r/(d+.22),z=-.19,y=h+(.11-z)*slope,top=y+1.04,a=.81
  for(const x of stations){
    const reach=(top-y)/slope
    openings.push({plan:[[x-a,z],[x+a,z],[x+a,z-reach],[x,z-reach-.73/slope],[x-a,z-reach]],upstand:.07})
    const f=model.elevation('dormer-'+x,face(s,x,z),{width:2*a,base:y,top,skin:true})
    f.opening({id:'light',kind:'casement',x:0,y:y+.52,width:1.27,height:.92,lights:4,rows:2})
    f.gable(0,top,-.069,.14,.73,2*a,oak,Math.PI/2)
    for(const k of sides){
      f.beam(k*(a+.079),top-.02,.12,0,top+.78,.12,.095,oak)
      for(let i=0;i<6;i++){
        const v=reach*(i+.5)/6,height=(top-y)*(1-i/6)
        f.box(k*(a-.055),top-height/2,-v,.11,height,reach/6+.017,oak)
      }
    }
  }
  roofPlanes(s,{wings,openings,colour,thickness:.1})
  // Two clipped planes per hood, ending at the original slope.
  const faces=[]
  for(const x of stations)for(const k of sides){
    const v=z-(top-y)/slope
    faces.push([[x+k*a,top,z+.16],[x+k*a,top,v],[x,top+.73,v-.73/slope],[x,top+.73,z+.16]])
  }
  roofPlanes(s,{faces,colour,thickness:.074})
}

function orchardEnd(prefix){
  // SP3806 plot 44: the long red roof is blind to the road apart from
  // its cart door. Google 2025-05, facing NW from -12934 479. Leave out
  // the later corrugated Dutch barn across the upstream end of the fold.
  const line=[-12953.4,460,-12937.93,469.64]
  // One square hip at the turn. The valley above the yard bisects
  // the inside corner and meets both ridges over the same tie.
  const d=5.38,h=3.95,r=2.41,length=14.94
  function barnRoof(s,model,w){
    const a=w/2,t=d/2,u=-a+t
    const hip=[u,h+r,-t],east=[a+.11,h+r,-t],north=[u,h+r,-length-.11]
    const outer=[-a-.11,h,.11],inner=[-a+d+.11,h,-d-.11]
    roofPlanes(s,{colour:tiles,thickness:.108,faces:[
      [outer,[a+.11,h,.11],east,hip],
      [inner,hip,east,[a+.11,h,-d-.11]],
      [outer,hip,north,[-a-.11,h,-length-.11]],
      [inner,[-a+d+.11,h,-length-.11],north,hip]
    ]})
  }
  const front=store(prefix+'river-front',line,d,h,r,[[7.59,2.46]],
    {through:7.59,roof:barnRoof,hipEnd:-1})
  const west=z=>front.s.survey(-front.w/2,z)
  store(prefix+'river-west',[...west(-length),...west(-d)],d,h,r,
    [[3.54,3.2],[7.69,1.37]],{vents:[1.14,6.05],roof:()=>{},hipEnd:1})
  store(prefix+'river-north',[-12938,445.04,-12916.12,458.68],5.62,3.42,2.32,
    [[3.2,1.13],[9,3.51],[16.49,3.37],[22.9,1.39]],{cover:slabs})
  store(prefix+'river-east',[-12925.24,476.65,-12918.03,465.39],4.71,2.61,1.69,
    [[2.3,1.04],[6.45,2.29],[11.11,1.1]])
  parcel([[-12943,446],[-12917,460],[-12929,479],[-12950,465]],yard)
  path([[-12939,476],[-12935,469],[-12939,459]],3.67,yard)
  const p=house(prefix+'gablets',[-12932.5,483.74,-12946.29,475.18],6.57,3.46,3.18,
    [[2.68,6,1.87],[11.26,6,1.87]],[],[7.02],[1.03,12.84],
    {roof:gablets,source:'OS plot 46. Google May 2025 -12934 479, SW and west',
      inferred:'Pre-renewal glazing, framing of dormers, rear and chimney positions'})
  light(p.ends[-1],'attic',0,4.33,1.08,1.12,4)
  light(p.rear,'kitchen',4.03,1.46)
  light(p.rear,'wash',-3.87,1.42)
  // Narrow through route between this yard (42) and field 34.
  const lane=house(prefix+'farm-lane',[-12884,526.97,-12901.76,516.41],4.69,4.31,2.42,
    [2.18,7.91,13.22,18.26],[2.23,7.6,13.45,18.64],[4.61,15.56],[.67,10.32,19.96])
  // The cottage itself closes this side of the fold. Start the yard
  // wall at the back arris of the gable, clear of the through lobby.
  boundary([lane.rear.survey(lane.w/2,0),[-12887.53,533.94]],1.17)
  store(prefix+'lane-fold',[-12912.55,536.6,-12903.71,520.96],4.39,2.66,1.56,
    [[2.91,1.29],[7.12,1.12],[13.35,2.43],[16.71,1.13]])
  store(prefix+'lane-return',[-12891.27,538.49,-12897.61,534.97],5.47,2.76,1.7,[[3.2,1.15]])
  house(prefix+'below-orchard',[-12841.2,535.4,-12829.9,541.84],6.01,4.42,2.31,
    [2.34,10.5],[2.27,6.66,10.64],[6.47],[.75,12.17])
  store(prefix+'orchard-back',[-12830.46,531.79,-12828.61,527.2],3.85,2.56,1.76,[[2.1,1.19]])
}
