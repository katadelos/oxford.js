import {placed} from '../../core/placement.js'
import {tree} from '../../landscape/trees.js'
import {masonry} from '../../architecture/materials.js'
import {face,pitch,stack,sash,opening,door,pediment,trim,ash,slate,iron,oak,brick,sides,pi} from '../../architecture/range.js'

// OS north sheet; compare the 1876 plan, 1874 OS detail, EPW038403
// (1932) and photographs of the lost northern range in Stanton Williams,
// 32–42 Wellington Square (2025), pp. 2.15–2.18. Earth roof plans and
// obliques, EA 1m DSM minus DTM: west and east ridges c.17 m, southern
// houses 14–15 m. Rear wings and the colour of the stock brick vary.
const stock='#b39a73',buff='#c4a981',red='#9b503f',tile='#75483b',green='#324939'

function range(s,[a,b],[A,B]){
  const x=(a+A)/2,z=(b+B)/2
  const f=placed(s.level(x,z),x,z,Math.atan2(b-B,A-a),0)
  f.w=Math.hypot(A-a,B-b)
  return f
}

function shell(f,w,d,h,r,c,roof=slate){
  masonry(f,0,h/2-.53,-d/2,w,h+1.06,d,c,0,'brick')
  f.block(0,-d/2,w,d)
  pitch(f,0,h,-d/2,w,d,r,roof,c)
  f.box(0,h-.1,0,w,.21,.42,'#595149')
  return face(f,0,-d,pi)
}

function railing(f,w,y,z,height){
  for(const j of [.1,.91])f.box(0,y+j*height,z,w,.057,.067,iron)
  const count=Math.ceil(w/.217)
  for(let i=0;i<count;i++){
    const t=i%8?.032:.063
    f.box(w*(i/count-.5),y+height/2,z,t,height,t,iron)
  }
}

function partition(f,x,z,d,h=1.68){
  f.box(x,h/2-.44,z,.219,h+.88,d,'#967057')
  f.box(x,h,z,.31,.103,d,ash)
  f.obstacle(x,z,.219,d,0)
}

function cross(f,w,d,h,r,c,roof=slate){
  pitch(face(f,0,-d/2,pi/2),0,h,0,d,w,r,roof,c)
  for(const k of sides)f.beam(k*w/2,h,.079,0,h+r,.079,.141,trim)
}

function terrace(f,n,d,garden,c,balcony){
  const w=f.w/n,h=12.67,r=4.16
  shell(f,f.w,d,h,r,c)
  for(const y of [1.05,4.89,8.51,9.23,12.24])f.box(0,y,.057,f.w,.156,.23,buff)
  if(!balcony){
    const gable=face(f,f.w/2,-d/2,pi/2)
    for(const y of [2.9,6.64,10.71])sash(gable,0,y,1.21,1.97,2)
    opening(gable,0,13.82,.84,1.21,1)
    gable.sign('WELLINGTON SQUARE',-3.46,4.19,.12,2.32,.38,trim,iron)
  }
  for(let i=0;i<n;i++){
    const a=face(f,(i+.5-n/2)*w,0)
    const x=w*.21
    for(const j of sides){
      sash(a,x*j,6.64,1.36,2.42,2)
      sash(a,x*j,10.71,1.33,1.89,2)
      for(const y of [7.99,11.8])a.box(x*j,y,.083,1.69,.198,.188,'#98785b')
    }
    const bay=face(a,x*.81,1.04)
    a.box(x*.81,2.2,.48,3.33,5.13,1.12,c)
    a.block(x*.81,.52,3.33,1.04)
    a.box(x*.81,4.68,.54,3.58,.28,1.27,trim)
    opening(bay,0,2.91,2.81,2.37,3,1)
    for(const k of sides)opening(face(a,x*.81+k*1.665,.53,k*pi/2),0,2.91,.64,2.37,1)
    const entry=face(a,-x-.32,0)
    door(placed(entry,0,0,0,1.03),0,1.27,2.81,i%3?oak:green)
    opening(entry,0,4.21,1.24,.477,3,0)
    for(let j=0;j<6;j++)entry.box(0,.91-j*.155,.28+j*.29,1.78,.224,.56,ash)
    if(balcony){
      a.box(0,4.81,.59,w,.14,1.34,'#766e63')
      railing(a,w,4.86,1.17,1.04)
    }
    a.box(-w/2,6.34,.122,.097,12.64,.111,iron)
    const attic=face(a,0,-.92)
    attic.box(0,h+1.34,-1.61,2.93,2.78,3.22,c)
    cross(attic,3.19,3.46,h+2.73,1.06,c)
    opening(attic,0,h+1.868,2.23,1.57,2)
    stack(a,w/2,h+r-.08,-d/2,4,c)
    const rear=face(a,0,-d,pi)
    for(const k of sides)for(let j=0;j<3;j++){
      if(j<2&&k===1)continue
      sash(rear,k*x,2.81+3.83*j,1.14,1.85,2)
    }
    const wing=face(rear,w/2-1.44,0)
    const depth=balcony?3.8:2.67
    const end=shell(face(wing,0,0,pi),2.88,depth,7.43,1.06,stock)
    sash(end,0,5.93,1.16,1.62,2)
    door(end,0,1.1,2.34)
    const length=typeof garden==='function'?garden(i):garden
    partition(rear,-w/2,length/2,length)
  }
}

// On the south, four smaller gabled houses and the taller St Anne's
// Rewley School (1873, Oxford Lifelong Learning, "Rosa Stromeyer").
// Return wings use the earlier footprint rather than the modern quad.
function south(s){
  const houses=range(s,[40.5,-280.7],[17.54,-269.53])
  shell(houses,houses.w,10.49,10.39,4.18,buff)
  const streetEnd=face(houses,houses.w/2,-5.245,pi/2)
  for(const y of [2.12,5.86,9.11])sash(streetEnd,.14,y,1.22,1.75,2)
  streetEnd.sign('WELLINGTON SQUARE',-3.28,3.66,.12,2.36,.39,trim,iron)
  const w=houses.w/4
  for(let j=0;j<4;j++){
    const a=face(houses,(j-1.5)*w,0)
    const bay=face(a,-.68,.74)
    a.box(-.68,4.99,.34,3.84,10.8,.8,buff)
    cross(bay,4.16,4.56,10.39,2.87,buff)
    opening(bay,0,11.02,1.64,1.41,j%2?2:1)
    for(const y of [2.38,6.17]){
      opening(bay,0,y,2.41,2.18,2)
      bay.box(0,y+1.43,.18,2.94,.21,.46,ash)
      pediment(bay,0,y+1.52,2.63,.46,'#857260')
    }
    door(a,1.96,1.13,2.69)
    for(const y of [5.76,9.41])sash(a,1.96,y,.75,1.3,1)
    stack(a,w/2,14.18,-5.25,3,buff)
    partition(a,w/2,-15.73,10.54)
    for(const y of [2,5.62,9.07])sash(face(a,0,-10.49,pi),0,y,1.31,1.67,2)
  }
  const f=range(s,[60,-290.35],[42,-281.28])
  shell(f,f.w,7.28,12.19,3.89,stock)
  for(const x of [-8.32,-4,1.46,6.95]){
    const w=x===1.46?3.04:4.53
    const a=face(f,x,.58)
    if(x!==-8.32){
      f.box(x,5.92,.25,w,12.54,.66,stock)
      cross(a,w+.18,4.3,12.21,w*.69,stock)
      opening(a,0,12.78,w*.44,1.14,w<4?1:2)
    }
    for(let j=0;j<3;j++){
      const n=x===1.46||x===-8.32?1:2
      for(let i=0;i<n;i++)sash(x===-8.32?f:a,(x===-8.32?x:0)+(i-(n-1)/2)*1.78,2.57+3.7*j,1.11,j===1?2.37:1.84,2)
    }
  }
  door(f,3.49,1.55,3.01,'#282c32')
  pediment(f,3.49,3.36,2.89,.91)
  for(let x of [-6.59,.22,8.79])stack(f,x,15.71,-3.82,3,buff)
  const side=face(f,6.69,-12.01,pi/2)
  shell(side,13.81,6.91,10.26,3.5,stock)
  const back=face(f,-.61,-20.77,pi)
  shell(back,18.86,7.18,8.85,4.09,red,tile)
  for(let j=-2;j<=2;j++){
    for(const y of [2.2,6.39])opening(back,j*3.49,y,1.64,2.4,2)
    if(j===-1||j===1)cross(face(back,j*3.49,.18),3.21,2.91,8.8,2.53,red,tile)
    for(const y of [2.17,5.46,8.53])sash(side,j*2.75,y,1.23,1.78,2)
  }
}

// Oxfordshire Gardens Trust, Wellington Square (2023), pp. 3–5:
// the two original gates and perimeter beds. Follow the north plate's
// loop walk and tree symbols. Plant heights and ironwork are estimates.
function gardens(s){
  const rim=[[-11,-301],[-13,-309],[-12.7,-313],[-11,-317],[-8,-320.2],
    [5.5,-329.3],[9,-330.8],[14,-330.24],[19,-328.83],[22.5,-326.4],
    [25,-323],[29.2,-315.3],[30.6,-312.75],[37.6,-300.15],[38.6,-296],
    [37.9,-292],[35.6,-289.4],[32.55,-287.35],[11.9,-278.32],[7.52,-278],
    [3.26,-279.3],[-.81,-282.02],[-2.38,-284.5],[-9.96,-298.1]]
  for(let i=0;i<rim.length;i++){
    if(i===11||i===23)continue
    const f=range(s,rim[i],rim[i+1])
    f.box(0,-.29,0,f.w+.1,1.24,.31,stock)
    f.box(0,.34,0,f.w+.14,.091,.37,'#7f7362')
    f.block(0,0,f.w,.31,false)
    railing(f,f.w,.38,0,1.32)
    for(let j=2;j<f.w-1;j+=1.51){
      const [x,z]=f.point(j-f.w/2,1.61)
      tree(s,x,z,1.41+.64*Math.sin(i+j))
    }
  }
  for(const i of [0,11,12,23]){
    const [x,z]=rim[i]
    s.box(x,.71,z,.19,2.11,.19,iron)
    s.ball(x,1.86,z,.141,.17,.141,iron)
  }
  for(const [x,z,h] of [[-6.1,-318.33,8.94],[.82,-324.2,10.27],[10.4,-327.12,10.6],
    [21.46,-325.48,12.67],[31.66,-304.1,8.72],[31.74,-296.36,9.64],[22.13,-288.5,8.11],
    [14.7,-283.85,10.87],[5.04,-286.37,7.52],[-4.1,-298.07,9.45]])tree(s,x,z,h)
  function walk([a,b],[A,B]){
    const d=Math.hypot(A-a,B-b)
    s.box((a+A)/2,-.05,(b+B)/2,d+.29,.19,1.48,'#c1ac87',Math.atan2(b-B,A-a))
  }
  const arc=t=>[11.76+14.5*Math.cos(t)+6.67*Math.sin(t),-304.53-6.17*Math.cos(t)+15.97*Math.sin(t)]
  for(let i=0;i<36;i++)walk(arc(i*pi/18),arc((i+1)*pi/18))
  walk([-11.1,-299.5],arc(pi))
  walk([30.61,-314.32],arc(-.2))
  for(const [x,z] of [[-11,-301],[29.2,-315.3],[6.51,-277.4],[11.68,-331.5],[37.65,-289.8]]){
    s.cyl(x,1.97,z,.055,.118,4.44,iron)
    s.cyl(x,.26,z,.131,.217,1.22,iron)
    s.cyl(x,4.24,z,.113,.341,.18,iron,6)
    s.cyl(x,4.67,z,.351,.208,.72,{gas:'#dcc99d'},6)
    s.cyl(x,5.14,z,.079,.413,.29,iron,6)
    s.ball(x,5.33,z,.082,.111,.082,iron)
  }
  // Letter box on the OS just outside the southern bend.
  s.cyl(6.93,.54,-276.22,.258,.258,1.42,'#932f27',16)
  s.cyl(6.93,1.31,-276.22,.237,.345,.15,'#902a1f',16)
  s.box(6.93,1.12,-275.97,.24,.057,.048,iron)
}

// Oxford West Area Planning Committee, 14 March 2017, pp.60–65:
// 120–121 Walton's red brick and shops, the school, red brick
// three-storey ranges at 25–31 Little Clarendon and their back wings.
// Individual shop fittings and lost eastern ranges are interpretive.
// The street division does not attempt a directory of trades.
function display(f,w,paint){
  const u=w-2.07,x=.82
  f.box(0,1.48,.016,w,3.58,.142,paint)
  door(face(f,0,.06),-w/2+.91,1.13,2.69,paint)
  f.box(x,1.51,.133,u,2.21,.088,'#283131')
  for(let j=0;j<2;j++){
    const y=.56+j*.7
    f.box(x,y,.34,u,.062,.32,oak)
    const n=Math.floor(u/.451)
    for(let i=0;i<n;i++){
      const c=[ash,red,'#b69254','#6c7047'][(j+i)%4]
      const a=x+u*((i+.5)/n-.5)
      if(paint===green){
        f.cyl(a,y+.21,.341,.11,.149,.36,c,8)
        f.cyl(a,y+.423,.341,.077,.077,.083,ash,8)
      }else f.box(a,y+.194,.31,.39,.34,.23,c)
    }
  }
  for(let i=0;i<4;i++)f.box(x+u*(i/3-.5),1.57,.53,.094,2.21,.123,paint)
  f.box(x,2.17,.53,u,.071,.1,paint)
  for(const y of [.47,2.65,3.26])f.box(x,y,.3,u+.26,.137,.69,paint)
  f.box(0,2.96,.296,w,.53,.452,paint)
  f.box(0,3.28,.324,w,.145,.708,paint)
}

function clarendon(s){
  function line(a,b,h=1.72){
    const f=range(s,a,b)
    f.box(0,h/2-.59,0,f.w,h+1.18,.295,stock)
    f.box(0,h,0,f.w,.138,.39,ash)
    f.block(0,0,f.w,.295,false)
  }
  function row(a,b,n,d,h,r,c,shops='',peaks='',wings=[],roof=slate){
    const f=range(s,a,b),w=f.w/n
    shell(f,f.w,d,h,r,c,roof)
    const floors=h>8?3:2
    for(let i=0;i<n;i++){
      const p=face(f,(i+.5-n/2)*w,0)
      const back=face(p,0,-d,pi)
      const col={g:green,b:'#413c4d',o:oak,r:'#702e28'}[shops[i]]
      if(col)display(p,w,col)
      else{
        door(p,-w*.241,1.14,2.47,i%2?oak:green)
        opening(p,w*.167,1.8,Math.min(w*.416,2.42),1.81,2)
      }
      for(let j=1;j<floors;j++){
        for(const k of sides){
          const x=k*w*.205,y=h*(j+.532)/floors
          sash(p,x,y,1.14,1.67,2)
          if(c===red)p.box(x,y+.97,.087,1.51,.214,.22,trim)
        }
        sash(back,0,h*(j+.48)/floors,1.18,1.64,2)
        p.box(0,h*j/floors,.083,w,.144,.204,c===red?buff:ash)
      }
      if(peaks[i]==='g'){
        cross(face(p,0,.22),w-.05,d/2+.39,h,r,c,roof)
        p.box(0,h+.82,.32,.57,.359,.13,trim)
      }
      if(peaks[i]==='d'){
        const attic=face(p,0,-.67)
        attic.box(0,h+.786,-1.24,1.78,1.61,2.48,c)
        cross(attic,2,2.5,h+1.53,.81,c,roof)
        sash(attic,0,h+.92,1.17,1.12,2)
      }
      stack(p,w/2-.31,h+r-.34,-d/2,3,c)
      if(wings[i]){
        const wing=face(back,(i%2?1:-1)*(w-3.56)/2,0)
        const end=shell(face(wing,0,0,pi),3.56,wings[i],5.97,1.31,stock)
        sash(end,0,4.67,1.09,1.44,2)
        door(end,0,1.17,2.43)
        const side=face(wing,1.78,wings[i]/2,pi/2)
        for(let j=0;j<Math.floor(wings[i]/3);j++)sash(side,j*3-wings[i]/2+1.84,4.62,1.18,1.54,2)
      }
    }
    return f
  }
  // Oxford History, Bedford House School photograph and Jackson’s
  // Oxford Journal, 16 Oct 1875: Tollit's new school north of No.123.
  row([-70.1,-347.6],[-73.16,-364.21],4,9.46,9.16,2.89,red,'ogbr','',[0,4,7,3])
  const school=range(s,[-70.23,-365.52],[-73.18,-373.76])
  const hall=face(school,0,-9.8,pi/2)
  shell(face(hall,0,school.w/2),19.6,school.w,4.87,4.24,buff,tile)
  for(const x of [-2.79,-1.72,-.36,.72]){
    opening(school,x,3.03,.724,2.21,2,3)
    school.gable(x,4.1,.109,.185,.714,1.263,red,pi/2)
    school.gable(x,4.1,.184,.129,.532,.761,'#363e42',pi/2)
  }
  for(const k of sides)school.beam(k*school.w/2,4.91,.17,0,9.22,.17,.18,ash)
  for(const [x,y,r] of [[0,6.61,.61],[3.08,2.19,.81]]){
    school.cyl(x,y,.11,r,r,.21,red,22,0,pi/2)
    school.cyl(x,y,.22,r-.23,r-.23,.12,'#3d352b',22,0,pi/2)
  }
  school.box(3.08,1,.17,1.14,2.46,.29,'#3d352b')
  school.box(3.08,3.58,.11,.99,.57,.27,ash)
  for(const k of sides){
    const flank=face(hall,0,k*school.w/2,k===1?0:pi)
    for(let j=-2;j<=2;j++)opening(flank,j*3.57,3.09,1.24,2.2,2,3)
  }
  school.box(0,1.34,.07,school.w,.16,.14,red)
  row([-76.01,-373.88],[-80.62,-385.1],2,10.19,9.49,2.74,red,'or','',[3,5])
  row([-81.14,-385.9],[-85.57,-393.27],2,9.36,8.54,2.89,stock,'o')
  // Oxford Archaeology OXSCW17 §§1.3.20–21 and Oxford History,
  // Woodstock Road number changes: 28 cottages in 1891, ten by 1899.
  // The 1897 extent of clearance along Radcliffe Row is uncertain.
  row([-75.9,-397.72],[-45.65,-416.08],8,5.93,5.15,2.06,stock)
  row([-11.08,-435.54],[27.82,-458.44],10,5.61,5.04,1.94,brick)
  for(const [a,b] of [[[-85,-394],[24,-454]],[[24,-454],[91,-479.16]]]){
    const x=(a[0]+b[0])/2,z=(a[1]+b[1])/2
    s.box(x,-.067,z,Math.hypot(b[0]-a[0],b[1]-a[1]),.22,1.78,'#baaa8f',Math.atan2(a[1]-b[1],b[0]-a[0]))
  }
  // The long range facing Little Clarendon, including the surviving
  // paired gable ends and recessed centre opposite the square's NW corner.
  const corner=row([-68.77,-341.7],[-58.2,-347.12],2,6.15,8.75,2.41,red,'go')
  const west=face(corner,-corner.w/2,-3,-pi/2)
  for(const y of [1.82,4.53,7.48])for(const k of sides)sash(west,k*1.29,y,1.13,1.62,2)
  row([-58.2,-347.12],[-37.37,-359.05],4,7.14,9.76,2.92,red,'brgo','',[6,3,0,6],tile)
  row([-36.65,-359.36],[-19.81,-369.22],3,10.17,10.08,3.13,red,'org','g g',[11,4,12],tile)
  row([-19.18,-369.59],[-3.19,-379.95],3,7.16,8.69,2.89,stock,'b r','',[0,4,3])
  row([-3.19,-379.95],[4.13,-383.92],1,4.01,5.75,1.83,buff,'o')
  row([8.48,-386.69],[24.21,-396.53],3,8.59,9.19,2.78,red,'ogr','',[3.41,0,5.49])
  row([24.21,-396.53],[31.38,-400.85],1,7.19,6.33,2.36,buff,'','d')
  row([32.61,-401.34],[49.65,-412.4],3,10.79,9.38,3.39,stock,'og','',[8.19,12.15,15.67])
  row([52.04,-413.59],[69.87,-424.85],3,10.01,9.55,2.87,red,'bgo','g g',[5,4,3])
  row([69.87,-424.85],[83.71,-433.95],2,12.09,9.26,2.73,stock,' g','',[0,5])
  // Oxford History, Woodstock Road numbering, 1876 and 1891, odd
  // numbers 1–23. The through passage is between 17 and 19.
  // The 1935 college chapel and 1927 Penrose do not belong here.
  const end=row([98.58,-444.82],[95.36,-456.79],3,15.19,9.61,3.12,red,'og ')
  const returnFace=face(end,-end.w/2,-7.59,-pi/2)
  for(let i=-2;i<=2;i++)for(const y of [1.73,5.09,8.12])sash(returnFace,i*2.86,y,1.31,1.84,2)
  row([95.36,-456.79],[90.53,-476.78],6,9.88,9.14,2.72,stock,'ogg rb','',[5,0,4])
  row([89.42,-481.41],[84.13,-502.51],3,9.51,9.51,3.19,red,'ob','',[7,5,9])
  // South row ends against the rear of 31 St Giles. Across the arm of
  // Wellington Square the long garden walls replace the shop windows.
  row([90.91,-427.66],[74.14,-416.2],3,7.34,8.98,2.36,red,'o g','',[0,4,0])
  row([72.12,-414.64],[52.1,-401.89],3,10.64,9.15,2.64,stock,'bgr',' d ',[0,8,0])
  row([52.1,-401.89],[32.71,-389.76],4,6.63,6.67,2.27,buff,'g ro','d  d',[12,5,0,4])
  const turn=row([32.71,-389.76],[11.19,-376.36],4,10.66,9.64,3.07,red,'rbog','',[0,5,0,0])
  const side=face(turn,turn.w/2,-5.33,pi/2)
  for(let j=-1;j<=1;j++)for(const y of [1.97,4.89,8.05]){
    if(j===0&&y<2)door(side,0,1.26,2.56,green)
    else sash(side,j*3.08,y,1.21,1.81,2)
  }
  side.sign('LITTLE CLARENDON STREET',-3.16,3.52,.12,3.1,.41,trim,iron)
  row([17.09,-367.25],[20.11,-362.64],1,6.62,6.14,1.98,stock)
  row([-41.34,-345.11],[-49.19,-340.56],1,9.09,7.67,2.66,stock,'o')
  for(const [a,b] of [
    [[-39.88,-346.12],[-1.59,-371.26]],[[-1.59,-371.26],[10.4,-347]],
    [[-49.19,-340.56],[-44.8,-317.5]],[[-44.8,-317.5],[-29,-251.2]],
    [[-76,-389],[-20,-418]],[[-20,-418],[39,-454]],
    [[39,-454],[45,-443]],[[45,-443],[81,-460]],
    [[-78,-388],[-60,-354]],[[-51,-350],[-67,-385]],
    [[-22,-381],[-33,-411]],[[-8,-391],[-20,-418]],
    [[5,-385],[-12,-423]],[[26,-402],[10,-436]],
    [[51,-414],[37,-452]],[[77,-442],[72,-456]],
    [[49,-377],[91.5,-310]]
  ])line(a,b)
  for(const [x,z,h] of [[-54,-378,6],[-50,-371,5],[-32,-397,8],[-25,-401,5],[-10,-403,7],
    [-2,-409,8],[8,-414,6],[18,-419,5],[38,-441,8],[52,-462,6],[65,-475,9],
    [-36,-310,5],[-37.5,-299,7],[-31,-292,5],[-35.5,-286,5],[-33.5,-274,6],[-28.7,-257,5],
    [43,-365,5],[54,-357,7],[55,-349,5],[61,-337,5],[68,-330,5],[82,-313,5],[85,-316,5],
    [-25,-342,4],[-12,-353,5],[-8,-359,4],[32,-255,4],[39,-259,5],[46,-261,4],
    [-35,-303,6],[-31,-282,5],[-28,-268,6],[61,-344,5],[73,-326,7],[78,-319,4]])tree(s,x,z,h)
}

export function wellington(s){
  terrace(range(s,[-7.79,-262.12],[-28.18,-322.16]),12,10.72,i=>12.49+i*.92,stock,true)
  terrace(range(s,[-29.07,-322.9],[10.44,-346.79]),8,10.81,13.41,stock,true)
  terrace(range(s,[19.94,-358.71],[59.94,-292.02]),15,10.37,24.19,buff,false)
  south(s)
  gardens(s)
  clarendon(s)
}
