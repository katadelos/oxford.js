import * as T from 'three'
import {masonry} from '../../architecture/materials.js'
import {face,pitch,sash,door,arch,slate,iron,trim,cream,oak,pane,pi,sides} from '../../architecture/range.js'
import {tree} from '../../landscape/trees.js'

// Berkshire OS 25-inch, South Hinksey village, public houses marked at
// opposite ends of Manor Road. Compare the surviving blocks on Earth
// L20/21, checked against EA composite 1 m DSM minus DTM. The parish's
// 1870 chapel-school was across the railway (South Oxford History, Schools).
// Earlier coverings beneath modern concrete/asbestos tiles are inferred.
const rubble='#b7a68b',stone='#c8b79a',white='#ded6bf',red='#945340',timber='#584234'
const flags='#837961',tile='#88503e',reed='#8f754c',green='#304736',wine='#632e27'
function line(s,x,z,X,Z,level=true){
  const a=(x+X)/2,b=(z+Z)/2
  const p=face(level?s.level(a,b):s,a,b,Math.atan2(z-Z,X-x))
  p.w=Math.hypot(x-X,z-Z)
  return p
}

// Half hips rise above a truncated gable, with a projecting straw ridge
// and rounded eaves on the thatched ranges.
function roof(f,d,h,r,c,wall,hip){
  const a=f.w/2,b=d/2,t=c===reed,cut=hip?.47:0
  if(!hip&&!t)return pitch(f,0,h,-b,f.w,d,r,c,wall)
  const lip=t?.39:.17,x=a+lip,z=b+lip,u=z*cut,l=x-u
  const y=h-r*lip/b,H=h+r,J=H-(H-y)*cut
  function skin(col,tri){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(tri.flat(),3))
    g.computeVertexNormals()
    const o=new T.Mesh(g,new T.MeshLambertMaterial({color:col,side:T.DoubleSide}))
    o.castShadow=o.receiveShadow=true
    f.add(o)
  }
  const slopes=[],ends=[]
  for(const k of sides){
    const A=[-x,y,k*z-b],B=[x,y,k*z-b],C=[x,J,k*u-b],D=[l,H,-b],E=[-l,H,-b],F=[-x,J,k*u-b]
    slopes.push(A,B,C,A,C,D,A,D,E,A,E,F)
    const P=[k*a,h,0],Q=[k*a,h,-d],R=[k*a,J,-b-u],S=[k*a,J,-b+u]
    ends.push(P,Q,R,P,R,S)
    if(hip){
      slopes.push([k*x,J,-b-u],[k*l,H,-b],[k*x,J,-b+u])
      for(const j of sides)f.beam(k*x,J,-b+j*u,k*l,H,-b,t?.235:.124,c)
    }
    f.beam(...A,...B,t?.268:.142,c)
    if(t){
      f.cyl(0,y+.071,k*z-b,.228,.228,2*x,c,10,pi/2)
      f.beam(-l,H-.23,-b+k*.32,l,H-.23,-b+k*.32,.17,'#aa8959')
    }
  }
  skin(c,slopes)
  skin(wall,ends)
  f.cyl(0,H,-b,t?.236:.089,t?.254:.089,2*l+.261,t?'#aa8d60':c,10,pi/2)
}
function house(s,lineage,d,h,r,col=rubble,c=flags,hip=false){
  const f=line(s,...lineage)
  if(col===timber||col===white)f.box(0,h/2-.86,-d/2,f.w,h+1.72,d,col)
  else masonry(f,0,h/2-.86,-d/2,f.w,h+1.72,d,col,0,col===red?'brick':'rubble')
  f.block(0,-d/2,f.w,d)
  f.box(0,.13,-d/2,f.w+.128,.346,d+.127,col===white?stone:rubble)
  if(d>f.w*1.4)pitch(face(f,0,-d/2,pi/2),0,h,0,d,f.w,r,c,col)
  else roof(f,d,h,r,c,col,hip)
  f.d=d
  f.h=h
  f.r=r
  f.rear=face(f,0,-d,pi)
  f.rear.h=h
  f.end=k=>face(f,k*f.w/2,-d/2,k*pi/2)
  return f
}
function chimney(f,x,n=2,z=-f.d/2){
  const y=f.h+f.r,w=.37*n+.19
  masonry(f,x,y-.772,z,w,3.16,.751,rubble)
  masonry(f,x,y+.908,z,w-.075,.915,.714,red,0,'brick')
  for(const j of [1.16,1.38])f.box(x,y+j,z,w+.13,.094,.888,red)
  for(let i=0;i<n;i++)f.cyl(x+(i-(n-1)/2)*.354,y+1.68,z,.095,.139,.56,'#87492f',9)
}
function light(f,x,y,n=2,h=1.12,frame=cream){
  const w=n*.434+.079
  f.box(x,y,.053,w+.177,h+.177,.138,frame)
  f.box(x,y,.126,w,h,.052,pane)
  for(let i=1;i<n;i++)f.box(x+w*(i/n-.5),y,.177,.063,h,.094,frame)
  for(const k of sides)f.box(x,y+k*h/6,.172,w,.033,.056,frame)
  f.box(x,y+h/2+.168,.095,w+.481,.183,.246,timber)
  f.box(x,y-h/2-.089,.118,w+.33,.107,.341,stone)
}
function plank(f,x,col=green){
  f.box(x,.838,.041,1.139,2.371,.163,oak)
  for(let i=-3;i<=3;i++)f.box(x+i*.139,.874,.136,.133,2.128,.098,col)
  f.box(x,2.146,.11,1.379,.196,.277,timber)
  f.box(x,-.073,.33,1.27,.383,.663,stone)
  f.ball(x+.316,1.036,.22,.049,.061,.048,iron)
}
function dormer(f,x,c=flags,wall=stone){
  const a=face(f,x,.131)
  a.box(0,f.h+.29,-.98,1.477,1.464,2.09,wall)
  pitch(face(a,0,-1.01,pi/2),0,f.h+1.01,0,2.36,1.64,.738,c,wall)
  light(face(a,0,.087),0,f.h+.35,2,.887)
  for(const k of sides)a.beam(k*.83,f.h+1.011,.213,0,f.h+1.82,.213,.134,trim)
}
function board(f,x,y,name,col){
  const p=face(f,x,.165,pi/2)
  p.box(-1,y+.868,0,2.16,.094,.094,iron)
  p.beam(-.081,y+.26,0,-.843,y+.852,0,.073,iron)
  p.box(-1.288,y,0,1.223,1.39,.125,col)
  for(const k of sides){
    const a=face(p,-1.288,.074*k,k>0?0:pi)
    for(const [j,label] of name.split(' ').entries())a.sign(label,0,y+.376-j*.832,.014,1.14,.324,col,cream)
    if(name==='CROSS KEYS')for(const t of sides){
      a.beam(-.251*t,y-.191,.052,.231*t,y+.188,.052,.044,trim)
      a.cyl(.231*t,y+.188,.047,.084,.084,.044,trim,10,0,pi/2)
      a.box(-.187*t,y-.09,.052,.118,.081,.033,trim)
    }
    else a.ball(0,y,.06,.158,.178,.055,trim)
    p.box(-1.288+.438*k,y+.77,0,.041,.237,.044,iron)
  }
}

// CAMRA 156911. General Eliott, converted from cottages in 1854.
// The short end to the road and clay-tiled rear wing survive, with
// extensive later alterations. Both inn signs are interpretive.
function eliott(s){
  const f=house(s,[11.28,2260.59,16.41,2254.21],14.84,5.41,3.01,stone,tile)
  for(const k of sides){
    const a=f.end(k)
    for(const x of [-4.73,-1.38,2.37,5.46]){
      light(a,x,4.021,2)
      if(x!==-1.38)light(a,x,1.507,3,1.24)
    }
    plank(a,-1.38,green)
  }
  light(f,0,6.26,2,.889)
  light(f,-1.82,1.52,3,1.43)
  plank(f,1.25)
  light(f,0,4.25,3,1.32)
  f.sign('GENERAL ELIOTT',0,2.932,.226,6.11,.681,green,cream)
  chimney(f,0,3,-12.24)
  chimney(f,0,2,-2.41)
  board(f,-3.13,3.33,'GENERAL ELIOTT',green)
  const a=house(s,[.79,2246.59,16.89,2226.71],4.88,3.27,2.38,rubble,tile)
  for(let i=-2;i<=2;i++)if(i)light(a,i*4.56,1.47,2)
  plank(a,0)
  chimney(a,8.57,1)
  shed(s,[18.11,2253.93,25.01,2245.18],3.67,2.67,1.59,rubble)
}

// Lost Pubs Project, Cross Keys at 16 Manor Road. A former farmhouse,
// fronting the fork, with a short return and yard to its south.
function crossKeys(s){
  const f=house(s,[-64.17,2390.21,-78.74,2399.21],7.36,5.19,2.74,rubble,flags)
  for(const x of [-5.77,-1.98,1.86,5.74]){
    light(f,x,3.954,2,1.26)
    if(x!==-1.98)sash(f,x,1.502,1.29,1.463,3)
    light(f.rear,x,1.49,2)
  }
  plank(f,-1.98,wine)
  f.sign('THE CROSS KEYS',0,2.841,.229,8.69,.557,wine,cream)
  board(f,6.55,3.33,'CROSS KEYS',wine)
  for(const k of sides){
    chimney(f,k*6.85,2)
    for(const y of [1.44,4.1])light(f.end(k),0,y,2)
  }
  const b=house(s,[-59.48,2398.73,-70.54,2405.71],5.81,3.62,2.62,stone,slate)
  plank(b,2.718)
  light(b,-2.63,1.44,3)
}

export function hinkseyVillage(s){
  eliott(s)
  crossKeys(s)
  north(s)
  manorFarm(s)
  timberPair(s)
  westEnd(s)
  churchLane(s)
  gardens(s)
}

function shed(s,lineage,d,h,r,c=timber,cover=tile){
  const f=house(s,lineage,d,h,r,c,cover)
  const n=Math.max(1,Math.round(f.w/4.68))
  for(let i=0;i<n;i++){
    const x=f.w*((i+.5)/n-.5)
    if(i%3===1)light(f,x,h*.58,2,.74)
    else{
      const w=Math.min(2.74,f.w/n-.322)
      for(let j=-4;j<=4;j++)f.box(x+j*w/9,h*.391,.071,w/9-.016,h*.86,.17,oak)
      for(const k of sides){
        f.beam(x+k*w*.457,.19,.185,x,h*.756,.185,.087,'#806044')
        f.box(x,h*(.4+k*.27),.189,w,.112,.088,timber)
      }
    }
  }
  if(f.w>15)for(let i=0;i<n;i++){
    const u=f.w*((i+.5)/n-.5)
    for(const v of [-.234,.234])f.rear.box(u+v,h*.71,.057,.116,.687,.164,oak)
    if(i===1)plank(f.rear,u,timber)
  }
  for(const k of sides){
    const end=f.end(k)
    end.box(0,h+.376,.053,1.12,.861,.154,oak)
    for(let j=-2;j<=2;j++)end.box(0,h+.376+j*.151,.145,1.18,.072,.105,timber)
  }
  return f
}
function cottage(s,lineage,d,h,r,col,cover,hip=false){
  const f=house(s,lineage,d,h,r,col,cover,hip),w=f.w
  plank(f,w*.143)
  for(const i of [-1,1]){
    light(f,i*w*.337,1.464,2)
    light(f.rear,i*w*.261,1.49,2)
    if(h>4.31)light(f,i*w*.297,3.79,2,1.05)
    else if(w>7)dormer(f,i*w*.275,cover===reed?reed:cover,col)
    light(f.end(i),0,h+r*.195,2,.901)
  }
  chimney(f,w>8?w*.402:0)
  return f
}

// NHLE 1182537, 1048295. Nos 32 and 44 predate the village's newer
// brick villas. No.32 has an axial stack, two dormers and whitewash.
// Retain the gabled attic at 44 and omit the modern rear outshuts.
function north(s){
  const f=house(s,[-3.13,2294.93,-18.12,2305.99],6.67,3.17,3.476,white,reed,true)
  chimney(f,2.42,3)
  for(const x of [-6.13,-1.66,6.07])light(f,x,1.447,x<0?3:2,1.16)
  for(const t of [f,f.rear])for(const x of [-3.97,3.71])dormer(t,x,reed,white)
  for(const x of [-6.18,1.84,6.16])light(f.rear,x,1.371,2)
  plank(f,2.46)
  light(f.end(-1),0,3.36,2,.926)
  const a=house(s,[31.15,2258.69,42.92,2275.38],4.791,4.886,2.686,rubble,tile)
  chimney(a,-8.48)
  for(const x of [-6.69,-2.61,5.96]){
    sash(a,x,1.439,1.111,1.564,2)
    light(a,x,3.861,2,1.048)
  }
  plank(a,1.36,wine)
  dormer(a,-5.021,tile)
  light(a.end(1),0,4.42,2)
  const stair=house(s,[42.64,2276.21,53.76,2268.99],3.24,3.05,2.14,stone,tile)
  plank(stair,-3.25)
  light(stair,1.813,1.48,2)
  cottage(s,[4.95,2289.28,-3.41,2295.78],6.31,3.17,3.22,white,reed)
  cottage(s,[-13.45,2288.23,-20.79,2280.64],4.69,4.71,2.12,stone,tile)
  for(const [x,z] of [[34,2254],[21,2276],[-6,2311],[-19,2309]])pump(s,x,z)
}

// NHLE 1368609. Farmhouse, 21 and 23 Manor Road. Older cross wing,
// late C18 stone doorway and projecting service gable. The three front
// dormers are visible from the SE in the modern Earth oblique.
function manorFarm(s){
  const f=house(s,[-74.82,2327.66,-65.52,2312.54],7.27,5.87,3.47,stone,flags)
  for(const x of [-5.98,-1.11,5.95]){
    dormer(f,x,flags,stone)
    light(f,x,4.38,3)
    light(f.rear,-x,4.19,3)
    light(f.rear,-x,1.49,3)
  }
  light(f,-1.11,1.49,4,1.32)
  light(f,5.95,1.49,3)
  for(const y of [1.64,4.53])light(f.end(1),0,y,2)
  door(f,2.67,1.18,2.43,green)
  for(const k of sides)f.box(2.67+.789*k,1.18,.171,.171,2.48,.291,trim)
  f.box(2.67,2.767,.253,2.03,.188,.47,trim)
  chimney(f,-.92,3)
  const front=house(s,[-60.34,2333.19,-57.07,2327.39],14.51,5.17,2.95,stone,flags)
  light(front,0,1.552,4,1.31)
  light(front,0,4.04,3)
  light(front,0,6.265,2,.891)
  plank(front.end(1),3.91,wine)
  for(const i of [-4.49,-1.01,3.82])light(front.end(-1),i,1.451,2)
  const rear=house(s,[-95.19,2334.94,-76.15,2330.32],4.61,3.19,2.293,rubble,flags)
  for(const k of sides){
    light(rear,k*5.51,1.37,3)
    dormer(rear,k*4.72,flags)
  }
  plank(rear,1.78,wine)
  shed(s,[-111.81,2335.01,-95.32,2334.93],4.76,3.33,2.14,stone,flags)
  const g=house(s,[-78.61,2316.21,-62.52,2294.54],7.33,4.86,3.13,rubble,flags)
  for(let i=-2;i<=2;i++){
    light(g,i*5.07,3.72,2)
    if(i)light(g,i*5.07,1.38,3)
  }
  plank(g,0)
  chimney(g,-8.91)
  shed(s,[-50.39,2289.07,-34.43,2307.58],6.15,4.37,2.96,rubble,flags)
  shed(s,[-60.82,2280.94,-49.79,2272.18],6.63,3.56,2.65,stone,reed)
  shed(s,[-82.01,2289.63,-89.43,2279.74],4.84,2.71,1.85)
  pump(s,-39.61,2302.31)
}

// 18 and 20 (NHLE 1048296), c.1900 subdivision. Retain the exposed
// timber framing and rubble plinth, and the leaded light over the door.
function timberPair(s){
  const f=house(s,[-54.16,2356.98,-59.76,2367.81],6.12,3.68,3.54,white,reed)
  masonry(f,0,.318,.016,f.w,.56,.161,stone)
  masonry(f,-3.278,1.82,.023,5.774,3.65,.113,rubble)
  for(const x of [-.38,.381,2.59,4.66,5.97])f.box(x,2.01,.124,.137,3.23,.163,timber)
  for(const h of [.641,2.347,3.483])f.box(2.798,h,.176,6.494,.119,.166,timber)
  for(const k of sides){
    chimney(f,k===1?-.191:-5.36,2)
    light(f,k*1.48,1.53,2,1.01)
    plank(face(f,0,.148),k*3.61,k===1?oak:green)
    light(f.rear,k*4.68,1.471,2)
    light(f.end(k),0,4.19,2,.861)
  }
  arch(f,3.61,2.097,.56,.224,.351,.139,stone)
  light(face(f,0,.148),3.61,2.899,1,.651)
  dormer(f,-2.647,reed)
  cottage(s,[-76.49,2376.1,-74.34,2364],4.631,4.99,2.36,stone,flags)
  shed(s,[-74.43,2365.71,-92.86,2360.24],3.28,2.72,1.81,rubble)
  cottage(s,[-71.91,2360.53,-67.98,2349.11],4.41,3.89,2.21,white,tile)
  pump(s,-47,2351)
}

function pump(s,x,z){
  const f=face(s.level(x,z),x,z,.572)
  f.cyl(0,.09,0,.581,.629,.376,stone,12)
  f.cyl(0,.792,0,.122,.158,1.194,iron,10)
  f.cyl(0,1.463,0,.049,.181,.194,iron,10)
  f.beam(0,.981,.12,0,.946,.556,.083,iron)
  f.box(0,.869,.541,.099,.183,.118,iron)
  f.beam(0,1.367,-.089,0,1.017,-.67,.066,iron)
  f.block(0,0,.85,.85)
}

// The quieter western branch. The OS shows one narrow range attached to
// the back of the first house. No new villas along the later road.
function westEnd(s){
  const f=house(s,[-82.31,2400.01,-108.18,2413.07],6.84,5.21,2.22,stone,slate)
  for(const x of [-9.71,-3.24,3.24,9.71]){
    const k=x<0?1:-1
    plank(f,x+k*1.73,x>0?green:wine)
    light(f,x-k*.76,1.451,3)
    light(f,x-k*.76,3.946,2)
    light(f.rear,x,1.466,2)
    light(f.rear,x,3.941,2)
  }
  for(const k of sides)chimney(f,k*6.49,3)
  const a=house(s,[-204.97,2390.81,-207.65,2378.35],5.49,5.98,3.54,rubble,flags)
  plank(a,-1.32,wine)
  for(const x of [-4.33,1.16,4.38])for(const y of [1.73,4.49])light(a,x,y,3,1.34)
  for(const k of sides){
    chimney(a,k*5.48)
    for(const h of [1.535,4.61,6.817])light(a.end(k),0,h,2)
  }
  shed(s,[-218.29,2393.88,-206.37,2391.29],4.67,3.19,1.79)
  shed(s,[-201.03,2371.12,-189.65,2367.56],3.51,3.42,1.95,stone,flags)
  const b=house(s,[-185.38,2391.09,-175.72,2403.71],7.34,5.51,3.87,rubble,tile)
  for(const k of sides){
    chimney(b,k*6.06,2)
    sash(b,k*4.69,1.51,1.31,1.68)
    sash(b,k*4.69,4.11,1.23,1.51)
    light(b.end(k),0,6.354,2)
    light(b.rear,k*2.61,4.01,3)
  }
  door(b,0,1.21,2.317)
  sash(b,0,4.18,1.21,1.5)
  shed(s,[-176.39,2391.6,-169.74,2386.21],5.29,3.01,2.16,stone,tile)
  shed(s,[-155.94,2398.23,-144.54,2388.77],3.43,3.21,2.17,rubble)
  cottage(s,[-155.28,2422.71,-172.76,2416.95],5.16,5.23,2.86,stone,tile)
  shed(s,[-107.33,2498.42,-92.63,2486.67],6.18,3.63,2.48,rubble,flags)
  pump(s,-169,2395)
}

// The two foldyards north of St Laurence. The roof and heights of
// modern barn conversions checked in the Earth view at (8,2480). Keep
// long open-fronted sheds and the narrow cattle runs of the 25-inch OS.
function churchLane(s){
  const f=house(s,[-38.27,2377.88,-28.57,2367.67],7.41,5.54,2.73,rubble,flags)
  for(const k of sides){
    light(f,k*4.38,1.51,3)
    light(f,k*4.38,4.13,3)
    light(f.end(k),0,4.17,2)
    light(f.rear,k*3.98,1.45,2)
  }
  door(f,.591,1.11,2.34,green)
  light(f,0,4.23,2)
  chimney(f,-5.89)
  chimney(f,5.94)
  shed(s,[-29.76,2369.47,-15.11,2383.47],4.29,3.34,2.02,stone)
  shed(s,[-51.53,2391.41,-46.91,2386.92],4.691,2.71,1.86,stone)
  shed(s,[-26.99,2412.83,-19.41,2418.67],4.46,2.75,1.77,stone,flags)
  shed(s,[-5.26,2420.46,4.21,2399.17],5.52,3.92,2.94,stone)
  shed(s,[-17.75,2421.93,-10.71,2416.45],3.46,2.78,1.99,timber)
  shed(s,[-49.74,2420.67,-55.68,2411.04],5.17,3.03,2.29,rubble)
  pump(s,-32,2408)
  shed(s,[-35.83,2475.62,-28.53,2488.74],4.61,3.47,2.391,rubble,flags)
  shed(s,[-18.91,2480.84,-12.67,2474.68],4.27,3.19,1.72)
  pump(s,-23,2472)
  pump(s,-8,2477)
  shed(s,[.63,2487.32,15.42,2474.29],6.17,4.31,2.85,rubble,tile)
  shed(s,[11.89,2474.94,23.76,2482.32],4.87,3.47,2.21,stone)
  shed(s,[-.53,2487.12,11.31,2500.87],5.78,3.86,2.94,rubble)
  shed(s,[12.45,2501.22,17.24,2506.27],3.98,2.72,1.51,timber)
  const home=house(s,[35.27,2503.18,47.46,2516.04],7.25,5.29,2.76,stone,flags)
  door(home,1.16,1.28,2.29,wine)
  for(const x of [-6,-2.72,4.76])for(const y of [1.57,4.05])light(home,x,y,3)
  for(const k of sides){
    chimney(home,k*7.41,2)
    for(const y of [1.64,4.13])light(home.end(k),0,y,2)
  }
  shed(s,[34.96,2518.29,40.98,2513.97],5.64,3.38,2.371,rubble)
  shed(s,[62.93,2508.88,67.73,2521.64],4.17,2.99,1.83,stone,tile)
  shed(s,[69.96,2501.16,82.63,2502.61],2.49,2.63,1.11)
  shed(s,[24.29,2514.36,-7.11,2539.18],6.73,4.51,3.04,rubble,tile)
  shed(s,[50.81,2527.91,36.15,2540.67],4.36,2.86,2.19,timber,tile)
  shed(s,[31.35,2545.61,11.32,2563.25],3.81,2.79,1.56,stone,tile)
  for(const [x,z] of [[13,2411],[17,2404],[10,2418]]){
    const a=face(s.level(x,z),x,z)
    a.cyl(0,1.22,0,2.81,2.31,3.11,'#b19a63',12)
    a.cyl(0,3.63,0,.15,2.91,1.82,'#98804d',12)
    a.block(0,0,4.08,4.08)
  }
}

// The low frontages and long field hedges follow the parcel lines.
// Leave breaks for the two foldyards and the passage behind the inn.
function gardens(s){
  function boundary(points,type=0,h=1.16){
    for(let j=1;j<points.length;j++){
      const f=line(s,...points[j-1],...points[j],false),w=f.w
      if(type===0){
        masonry(f,0,h/2-.29,0,w+.03,h+.58,.35,rubble)
        f.box(0,h,0,w+.065,.13,.431,stone)
      }else{
        const n=Math.ceil(w/2.73)
        for(let i=0;i<=n;i++)f.box(w*(i/n-.5),h/2-.16,0,.118,h+.48,.139,timber)
        for(const y of [.49,h-.082])f.box(0,y,0,w+.05,.109,.076,'#765f44')
        if(type===2){
          for(let i=0;i<2*n;i++)f.ball(w*((i+.5)/(2*n)-.5),h*.519,0,.991,h*(.58+.112*Math.sin(i*7.15)),.61,
            ['#54602d','#616833','#686e36'][i%3])
        }
      }
      f.obstacle(0,0,w,.344)
    }
  }
  for(const a of [
    [[27,2239],[35,2229]],[[28,2240],[17,2230]],
    [[22,2217],[18,2217],[4,2235],[-20,2257],[-8,2270],[-1,2276]],
    [[-9,2285],[-21,2271],[-53,2248]],[[-44,2315],[-57,2305]],
    [[-49,2322],[-54,2330],[-58,2328]],[[-61,2342],[-72,2335]],
    [[24,2260],[36,2277],[47,2280],[63,2270]],[[19,2267],[31,2283],[46,2279]],
    [[6,2281],[18,2296],[29,2310]],[[18,2302],[3,2313],[-12,2325]],
    [[-25,2309],[-1,2337],[34,2314]],[[5,2320],[-10,2305]],
    [[-29,2312],[-4,2339]],[[-50,2340],[-43,2346],[-37,2362]],
    [[-76,2341],[-75,2351],[-70,2353]],[[-80,2378],[-92,2369],[-101,2365]],
    [[-76,2380],[-88,2392],[-96,2371]],[[-110,2416],[-101,2427],[-78,2412]],
    [[-42,2381],[-34,2374]],[[-47,2394],[-36,2405],[-27,2412]],
    [[-23,2406],[-20,2395],[-17,2387],[-13,2381]],[[1,2424],[12,2427],[22,2421]],
    [[-37,2478],[-25,2494],[-7,2482]],[[8,2471],[2,2466]],
    [[-9,2491],[-22,2500],[-17,2511]],[[15,2510],[8,2504]],
    [[-7,2530],[-2,2541]],[[4,2551],[10,2564],[32,2546]],
    [[48,2517],[57,2526]],[[31,2524],[41,2532]]
  ])boundary(a)
  for(const a of [
    [[42,2231],[60,2229],[64,2262]],[[37,2278],[62,2269],[67,2294]],
    [[-42,2256],[-25,2271],[-16,2262]],[[1,2250],[-18,2236]],[[-54,2250],[-70,2264],[-57,2277]],
    [[-94,2286],[-78,2305]],[[-106,2341],[-76,2360]],[[-89,2354],[-112,2371]],
    [[-102,2363],[-82,2341]],[[-167,2373],[-151,2365],[-136,2357]],
    [[-184,2374],[-189,2397],[-175,2406]],[[-199,2398],[-193,2398],[-187,2381]],
    [[-169,2426],[-154,2431],[-135,2426]],[[-113,2417],[-134,2426]],
    [[-84,2404],[-74,2422]],[[-70,2409],[-58,2401],[-42,2417]],
    [[-51,2422],[-36,2439],[-59,2464]],[[50,2504],[41,2495],[20,2481]],
    [[-30,2472],[-13,2456],[3,2467]],[[34,2531],[14,2550]]
  ])boundary(a,1)
  for(const a of [
    [[30,2214],[27,2204],[23,2180]],[[-15,2214],[-65,2261],[-105,2295]],
    [[61,2243],[60,2271],[66,2296]],[[31,2310],[10,2284]],
    [[-46,2344],[-20,2361],[2,2367],[41,2369],[59,2363]],
    [[-4,2372],[46,2376],[60,2369]],[[-101,2305],[-113,2310],[-115,2329]],
    [[-131,2340],[-161,2358],[-186,2366]],[[-115,2350],[-140,2369],[-163,2391]],
    [[-174,2406],[-149,2383]],[[-136,2362],[-121,2355],[-91,2375]],
    [[-152,2423],[-115,2474],[-103,2491]],[[-100,2426],[-63,2470],[-54,2482]],
    [[-57,2423],[-37,2441]],[[-108,2493],[-56,2455],[-42,2444]],
    [[-70,2495],[-50,2482],[-45,2489]],[[38,2479],[65,2491],[96,2497]],
    [[11,2568],[52,2536]],[[62,2517],[97,2507]]
  ])boundary(a,2,1.27)
  for(const [x,z,h] of [[-54,2253,7],[12,2217,7],[28,2224,6],[-17,2239,8],[-6,2252,6],[24,2283,6],
    [57,2246,7],[53,2263,8],[61,2288,6],[41,2292,5],[18,2321,7],[-6,2262,5],
    [-32,2273,6],[-54,2271,7],[-95,2295,6],[-99,2313,7],[-103,2321,5],
    [-44,2329,5],[-66,2345,5],[-88,2344,7],[-118,2353,8],[-133,2359,6],
    [-97,2375,7],[-117,2381,8],[-150,2367,9],[-166,2375,6],[-191,2383,6],
    [-221,2401,7],[-201,2408,7],[-158,2409,6],[-137,2415,7],[-109,2403,6],
    [-81,2381,7],[-102,2427,6],[-74,2427,7],[-18,2371,5],[-9,2404,5],
    [3,2383,7],[-37,2359,5],[-57,2418,6],[-21,2447,7],[-46,2469,6],[-62,2464,9],
    [-77,2482,7],[-95,2505,6],[-110,2488,7],[-31,2461,6],[4,2467,5],
    [41,2486,8],[35,2493,5],[55,2511,5],[59,2536,8],[49,2544,9],[6,2558,7]])
    tree(s,x,z,h,1897)
}
