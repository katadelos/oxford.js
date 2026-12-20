import * as T from 'three'
import {parcel,path,lawn} from '../../landscape/cover.js'
import {broadleaf,tree} from '../../landscape/trees.js'
import {masonry} from '../../architecture/materials.js'
import {face,pitch,stack,opening,door,trim,oak,slate} from '../../architecture/range.js'
import {bay,sash,hip,green,brick,red,lime,outbuilding,belt,boundary} from './oldHeadingtonFabric.js'
import {plot,sides,pi,tile,dormer} from './marstonFabric.js'

// Pullen's Lane c.1914. OS 25-inch SP 534 071–073, eastward to SP 535.
// Oxford CC, Headington Hill Conservation Area Appraisal (2012), pp.17,
// 35–37, 43–45. Headington History, Pullen's Lane houses and Harberton
// Mead, including the 1909 occupants and 1911 sale (GA Oxon b 91).
// Earth L20 plan and three obliques, EA 1 m DSM minus DTM. Keep the OS
// garden divisions, without the schools' later blocks and parking.
// Casement spacing, garden details and elevations hidden by trees inferred.
const clay='#8e4635',heather='#905643',lead='#716860',glass='#415051'
export const hillViews=[
  ['Torbrex',2538,-646,119,7],
  ['Napier House',2462,-605,335,9],
  ['Winshields',2463,-729,39,8],
  ['St Catherine’s, Harberton Mead',2463,-691,77,8],
  ['High Wall',2463,-550,250,7],
  ['Mendip House',2437,-586,262,8],
  ['Langley Lodge',2531,-519,18,8]
]

// One level for each house including its projecting wings. The garden
// elevations are laid out from left to right on the local south face.
function shell(f,w,d,h,r,c=brick,roof=tile,hips=false){
  if(c===lime)f.box(0,h/2-.72,0,w,h+1.44,d,c)
  else masonry(f,0,h/2-.86,0,w,h+1.72,d,c,0,'brick')
  f.block(0,0,w,d)
  f.box(0,.18,0,w+.16,.48,d+.16,red)
  f.box(0,h-.12,0,w+.27,.23,d+.28,oak)
  if(hips==='flat')flatHip(f,w,d,h,r,roof)
  else if(hips)hip(face(f,0,d/2),w,d,h,r,roof)
  else pitch(f,0,h,0,w,d,r,roof,c)
  return [face(f,0,d/2),face(f,0,-d/2,pi),
    face(f,-w/2,0,-pi/2),face(f,w/2,0,pi/2)]
}
function flatHip(f,w,d,h,r,roof){
  const v=[],a=w/2+.17,b=d/2+.17
  for(const k of sides){
    const lower=[k*a,h,k*b],upper=[k*(a-3.11),h+r,k*(b-3.11)]
    f.beam(...lower,...upper,.11,roof)
    for(const j of sides){
      const l=[j*a,h,-j*b],u=[j*(a-3.11),h+r,-j*(b-3.11)]
      if(k>0)f.beam(...l,...u,.11,roof)
      v.push(...lower,...upper,...u,...lower,...l,...u)
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(v,3))
  g.computeVertexNormals()
  const slopes=new T.Mesh(g,new T.MeshLambertMaterial({color:roof,side:T.DoubleSide}))
  slopes.castShadow=slopes.receiveShadow=true
  f.add(slopes)
  f.box(0,h+r,0,2*a-6.18,.13,2*b-6.18,lead)
}
function lights(f,xs,y=4.75,w=1.21){
  for(const x of xs)for(const h of [1.69,y])sash(f,x,h,w,1.64)
}
function cross(f,x,w,h,r,c=brick,roof=tile,depth=5.46){
  const g=face(f,x,.12)
  g.gable(0,h,-depth/2,depth,r,w,c,pi/2)
  pitch(face(g,0,-depth/2,pi/2),0,h,0,depth+.15,w,r,roof,c)
  for(const k of sides)g.beam(k*w*.52,h-.1,.13,0,h+r+.09,.13,.146,trim)
  g.box(0,h,.074,w+.21,.158,.15,trim)
  return g
}
function porch(f,x,c=green){
  const p=face(f,x,0)
  door(p,0,1.19,2.46,c)
  p.box(0,.03,.72,2.61,.23,1.66,trim)
  for(const k of sides){
    p.box(k*1.06,1.44,1.26,.15,2.89,.15,oak)
    p.beam(k*1.06,2.15,1.26,k*.49,2.78,1.26,.123,oak)
  }
  p.box(0,2.83,.73,2.46,.17,1.57,oak)
  hip(face(p,0,1.61),2.6,1.69,2.9,.88,tile)
  p.obstacle(0,.64,2.24,1.31)
}
function flues(f,x,z,y,n=3){
  masonry(f,x,y-2.57,z,.388*n+.17,3.24,.736,red,0,'brick')
  stack(f,x,y,z,n,brick)
}
function gate(s,x,z,a,name,w=4.43){
  const p=plot(s,x,z,a)
  for(const k of sides){
    masonry(p,k*w/2,.87,0,.59,2.28,.59,red,0,'brick')
    p.box(k*w/2,1.81,0,.65,.098,.66,trim)
    p.box(k*w/2,2.07,0,.79,.14,.79,trim)
    p.ball(k*w/2,2.26,0,.181,.21,.181,trim)
    p.obstacle(k*w/2,0,.59,.59)
  }
  p.box(-w/2,1.32,.32,1.52,.37,.09,green)
  p.sign(name,-w/2,1.32,.375,1.46,.34,green,'#e7d6ae')
}

// Napier House, H. W. Moore, 1890–92, before Headington School's
// occupation in 1917. Two tall bays and masonry bands on the south,
// plainer north entrance. EA main ridge 10.49 m.
function napier(s){
  const f=plot(s,2452.4,-627.7,-.214)
  const [south,north,west,east]=shell(f,20.01,11.58,6.81,3.69,brick,tile,true)
  for(const h of [.71,3.25,5.93])f.box(0,h,0,20.12,.147,11.68,trim)
  for(const x of [-4.86,5.77]){
    bay(south,x,6.43,4.2)
    const g=cross(south,x,5.95,6.5,3.63,brick,tile,6.31)
    opening(g,0,7.86,1.86,1.74,2,2)
    for(const k of sides)g.box(k*1.48,7.15,.06,.24,1.08,.21,trim)
  }
  lights(south,[-8.54,-1.16,1.38,8.89],4.88)
  lights(north,[-8.26,-5.66,-2.48,4.12,7.11],4.83)
  porch(north,1.09)
  opening(north,1.09,4.92,2.49,1.84,3,2)
  dormer(face(f,0,0,pi),1.13,4.84,6.13,1.82,brick)
  for(const g of [east,west]){
    lights(g,[-3.66,-1.12,2.84])
    const t=cross(g,0,8.71,6.66,3.48,brick,tile,5.44)
    sash(t,0,7.97,1.21,1.47)
  }
  for(const x of [-8.19,-1.88,6.19])flues(f,x,-.83,10.07,4)
  const wing=face(f,-12.35,.4)
  const [a,b,c]=shell(wing,4.67,7.52,3.67,2.17,red)
  door(c,0)
  for(const g of [a,b])opening(g,0,1.79,2.23,1.74,3)
  path([[2495,-636],[2484,-640],[2475,-643],[2460,-645],[2452,-644],f.point(-1.09,-6.17)],3.45)
  path([[2452,-644],[2441,-644],[2433,-640],[2424,-636],[2412,-638],[2389,-642]],2.77)
  path([f.point(-8,8.07),f.point(9,8.07)],2.44)
  gate(s,2490.7,-637.33,1.36,'NAPIER HOUSE')
}

// Torbrex, 1883/4, the Wright-Henderson house. Oxford Chronicle
// 11 October 1884 p.7f and the Headington History 1899 extract. Bell
// in the 1909–20 directories. The name Pullen's End is from 1930.
function torbrex(s){
  const f=plot(s,2565.13,-629.47,.253)
  const [garden,entry,west,east]=shell(f,15.34,16.24,6.68,2.99,red,slate,true)
  lights(garden,[-5.71,-3.08,.11,3.11,5.28],4.92)
  lights(entry,[-5.18,-2.66,5.89],4.65)
  for(const g of [entry,garden,west]){
    const x=g===entry?3.84:-3.41
    const t=cross(g,x,5.78,6.43,3.41,red,slate,6.33)
    sash(t,0,7.49,1.21,1.55)
    for(const k of sides)t.box(k*1.93,6.79,.07,.49,.48,.15,trim)
  }
  lights(west,[-5.81,-3.29,.02,2.91],4.74)
  bay(west,5.13,5.93,2.37)
  lights(east,[-3.31,.12,3.09])
  for(const [x,z,w,d,h] of [[-1.83,-9.58,4.56,2.92,5.91],[9.57,-5.67,3.8,4.88,5.53],[9.21,4.27,3.08,5.86,5.38]]){
    const p=face(f,x,z)
    const [a,b,,g]=shell(p,w,d,h,1.96,red,slate,true)
    if(x<0){
      porch(b,0,oak)
      opening(b,0,4.57,2.19,1.54,3,2)
      b.sign('1883',0,2.79,1.68,.88,.24,red,trim)
    }else{
      opening(g,0,1.48,2.55,1.57,3,1)
      for(const t of [a,b])sash(t,0,4.11,1.14,1.5)
    }
  }
  // Cylindrical corner tower, with the conical roof rising clear of
  // the eaves. Set the narrow upper lights radially about its axis.
  const t=face(f,-7.08,7.4)
  t.cyl(0,3.71,0,1.64,1.64,10.32,red,16)
  t.obstacle(0,0,3.13,3.13)
  for(const y of [.53,3.11,6.36,8.59,8.89])t.cyl(0,y,0,1.75,1.75,.16,trim,16)
  for(let i=-4;i<=1;i++){
    const g=face(face(t,0,0,i*pi/6),0,1.64)
    for(const y of [1.83,4.84,7.52])sash(g,0,y,.52,1.25,1)
  }
  t.cyl(0,11.06,0,.068,1.99,4.32,slate,16)
  t.cyl(0,13.44,0,.041,.079,.84,oak,8)
  t.ball(0,13.81,0,.105,.14,.105,trim)
  for(const [x,z] of [[-4.6,-3.88],[4.22,.67],[.17,5.1]])flues(f,x,z,9.4)
  outbuilding(2511.6,-648.8,2519.1,-651.6,5.35,3.31,2.35,red)
  outbuilding(2517.3,-644.5,2522.62,-646.48,4.69,3.42,2.25,red)
  path([[2488,-609],[2499,-611],[2505,-615],[2512,-632],[2521,-643],[2533,-650],
    [2541,-651],[2551,-648],f.point(1.83,-11.54)],3.57)
  path([[2522,-643],[2516,-646]],2.49)
  gate(s,2493.3,-610,-1.39,'TORBREX')
}

// Harberton Mead, 1909. Haverfield's Winshields has a truncated hip.
// St Catherine's, Pickard-Cambridge's house, faces the meadow with
// paired gables. Exclude the modern flat-roofed additions at the back.
function mead(s){
  const f=plot(s,2476.89,-744.16,.127)
  const [a,b,c,d]=shell(f,14.53,12.83,5.95,2.84,lime,tile,'flat')
  for(const g of [a,b,c,d]){
    for(const x of [-4.28,0,4.28]){
      if(g===b&&!x)continue
      if(g!==a||x)opening(g,x,1.64,2.26,1.55,3,2)
      opening(g,x,4.55,1.97,1.47,3,2)
    }
  }
  porch(a,0)
  const [,rear]=shell(face(f,.53,-8.17),6.16,3.51,4.79,1.7,lime,tile,true)
  door(rear,0)
  for(const k of sides){
    flues(f,3.86*k,-1.93*k,8.95)
    dormer(face(f,0,0,k*pi/2),0,6.37,5.98,1.64,lime)
  }
  path([[2433,-717],[2455,-718.5],[2468,-721],[2478,-727],[2482,-732],f.point(0,6.84)],3.17)
  gate(s,2438.7,-717.36,-pi/2,'WINSHIELDS')
  const p=plot(s,2481.46,-693.11,.092)
  const [w,e,u,v]=shell(face(p,0,0,-pi/2),13.31,12.52,5.3,3.36,heather,slate,true)
  for(const k of sides){
    const g=cross(w,k*4.03,5.1,5.07,3.14,heather,slate,6.2)
    opening(g,0,6.14,1.46,1.38,2,2)
    bay(w,k*4.03,3.29,3.25)
    opening(w,k*4.03,4.23,1.96,1.22,3)
    dormer(face(p,0,0,pi/2),k*3.7,5.12,4.99,2,heather,slate)
  }
  lights(e,[-4.78,-2.32,2.32,4.78],4.0)
  lights(u,[-3,3,.06],4.04)
  porch(v,-2.56)
  lights(v,[1.33,3.83],4.09)
  opening(w,0,1.95,3.09,1.79,4,2)
  for(const z of [-3.42,4.39])flues(p,.52,z,8.29)
  const [,n]=shell(face(p,4.18,-9.44),4.11,5.57,3.18,1.78,red)
  door(n,0)
  path([[2481,-655],[2486,-666],[2490,-680],[2487,-684],[2484,-685]],3.12)
  path([[2487,-684],[2494,-687],[2495,-692],[2491,-696]],2.28)
  gate(s,2482.63,-658.37,.12,'ST CATHERINE’S')
}

// Walter Cave's High Wall (1910), the heather brick house for Katharine
// Feilden. Reconstruct the initial Peto terrace and rose beds, before the
// 1920s Cane alterations. Appraisal pp.17,36,55–56.
function highWall(s){
  const f=plot(s,2435.74,-539.48,.377)
  const [,,west,east]=shell(f,9.44,17.62,5.38,3.97,heather,clay,true)
  for(const g of [west,east]){
    for(const x of [-6.34,-2.06,2.04,6.27]){
      for(const y of [1.47,4.14]){
        if(g===east&&x===-2.06&&y===1.47)continue
        opening(g,x,y,2.59,1.61,4,2,trim)
      }
    }
    if(g===east)porch(g,-2.06)
  }
  for(const [side,z,w,h,d] of [[1,11.66,20.3,5.35,5.7],[-1,-11.99,17.51,5.11,6.36]]){
    const wing=face(f,4.24,z)
    const [a,b,garden,lane]=shell(wing,w,d,h,3.04,heather,clay)
    for(const g of [a,b]){
      for(let i=-2;i<=2;i++){
        const x=i*w*.19
        if(g===(side>0?b:a)&&x<1)continue
        if(i===0)door(g,x)
        else opening(g,x,1.49,2.37,1.52,4,2)
        opening(g,x,4.21,2.23,1.27,3,2)
      }
    }
    for(const g of [lane,garden]){
      for(const y of [1.52,4.01])opening(g,0,y,3.21,1.58,5,2)
      opening(g,0,6.09,1.47,1.11,2,1)
      for(const k of sides)g.beam(k*d*.52,h,.06,0,h+3.15,.06,.15,trim)
    }
    for(const x of [-5.12,4.33])flues(wing,x,0,8.92,4)
  }
  const g=cross(west,-2.06,5.15,5.46,3.41,heather,clay)
  opening(g,0,6.32,1.97,1.37,3,2)
  flues(f,.75,-4.6,9.42,4)
  flues(f,-.38,5.31,9.42,3)
  path([[2471,-541],[2461,-537],[2454,-539],f.point(6.48,2.06)],3.22)
  path([f.point(-8,-13),f.point(-8,13)],2.63)
  for(const k of sides){
    const x=-15.42
    path([f.point(x,-8.84*k),f.point(x,-2*k)],4.21,{colour:'#765637',height:.03})
    for(let j=0;j<6;j++)for(const i of sides){
      const [a,b]=f.point(x+1.01*i,(-2.05-j*1.39)*k)
      s.ball(a,.39,b,.75,.57,.69,'#47592a')
      s.ball(a+.13*i,.82,b,.23,.18,.21,j%2?'#a33d35':'#ddaa92')
    }
    path([f.point(-22,k*10.59),f.point(-7,k*10.59)],1.61)
  }
  path([f.point(-22,0),f.point(-7,0)],1.81)
  path([f.point(-21,-11),f.point(-21,11)],1.81)
  gate(s,2466.81,-539,1.35,'HIGH WALL')
}

// H. F. Fox's Mendip House, c.1900. A compact group of rendered gables
// stepping down the slope. Retain its own drive above the Napier garden.
function mendip(s){
  const f=plot(s,2409.24,-581.96,-.145)
  const [a,b,c,d]=shell(f,21.06,10.92,6.03,3.8,lime,tile)
  lights(b,[-8.46,-4.77,-1.48,2.16,5.06,8.46],4.65)
  for(const g of [c,d]){
    lights(g,[-3.22,3.21],4.55)
    sash(g,0,7.42,1.22,1.53)
  }
  porch(d,0)
  for(const x of [-7.3,.51,6.82]){
    const g=cross(a,x,5.6,5.86,3.76,lime)
    sash(g,0,7.02,1.18,1.46)
    if(x>0)bay(a,x,5.45,3.09)
    else lights(a,[x-1.1,x+1.1],4.42)
  }
  const [,rear]=shell(face(f,-3.04,-7.03),8.33,3.14,4.19,1.87,brick)
  door(rear,0)
  for(const x of [-8.14,-2.1,5.42])flues(f,x,-.5,9.99)
  path([[2481,-586],[2470,-588],[2452,-593],[2436,-590],[2429,-583],[2420,-581]],3.21)
  gate(s,2476,-587,1.35,'MENDIP HOUSE')
}

// Langley Lodge, the Gell house, occupied by Henry Balfour from 1909.
// Pevsner and Sherwood quoted in the appraisal, p.36. Tile hanging,
// jettied timber fronts and balcony on the garden side. Coach house
// and small glass range against the long eastern boundary.
function langley(s){
  const f=plot(s,2541.69,-543.63,.235)
  const [south,north,west,east]=shell(f,35.52,9.08,6.51,3.81,brick,clay)
  for(const g of [south,north]){
    g.box(0,4.89,.074,35.59,3.11,.166,'#91472e')
    for(let i=0;i<9;i++)g.box(0,3.46+.338*i,.18,35.56,.044,.055,'#763c2e')
    for(const x of [-14.7,-10.92,-7,-3.78,0,3.81,7.09,10.86,14.81]){
      if(g===north&&x>7)continue
      opening(face(g,0,.19),x,4.81,2.34,1.68,3,2)
      if(g===north&&x===0)porch(g,x)
      else opening(g,x,1.75,2.56,1.82,4,2)
    }
  }
  for(const g of [west,east]){
    opening(g,0,7.62,1.66,1.44,2,2)
    lights(g,[-2.15,1.91],4.83)
  }
  for(const [x,w] of [[-14.27,6.82],[-4.16,5.63],[6.36,6.08],[14.82,5.44]]){
    const g=cross(face(south,0,.45),x,w,6.23,3.57,lime,tile,5.96)
    g.box(0,6.09,-.19,w,.32,.83,oak)
    for(const k of sides){
      g.beam(k*w*.5,6.18,.23,0,9.84,.23,.22,oak)
      g.beam(k*w*.39,6.24,.14,k*w*.1,7.91,.14,.161,oak)
      g.box(k*.97,7.25,.14,.141,2.21,.16,oak)
    }
    g.box(0,8.8,.14,.162,2.26,.17,oak)
    opening(face(g,0,.16),0,7.26,1.52,1.39,2,2)
  }
  const balcony=face(south,1.36,0)
  balcony.box(0,3.08,.94,18.43,.24,1.94,oak)
  for(let i=-3;i<=3;i++){
    const x=2.97*i
    balcony.box(x,1.68,1.68,.17,4.87,.17,oak)
    balcony.obstacle(x,1.68,.18,.18)
    for(const k of sides)balcony.beam(x,2.14,1.68,x+.67*k,2.96,1.68,.118,oak)
  }
  for(const y of [3.29,4.07])balcony.box(0,y,1.71,18.17,.106,.135,oak)
  for(let j=-34;j<=34;j++)balcony.box(j*.26,3.71,1.71,.072,.78,.079,oak)
  const [,v,l,r]=shell(face(f,-12.58,-8.45),10.21,7.82,6.07,3.16,brick,clay)
  for(const g of [l,r,v])lights(g,[-2.14,1.96],4.55)
  porch(l,0)
  for(const x of [-14.71,-7.49,2.72,12.15])flues(f,x,-.71,11.28,4)
  flues(f,-12.63,-8.45,10.38)
  outbuilding(2558.8,-563.52,2567.93,-568.1,6.64,3.81,2.75,red)
  outbuilding(2565.25,-546.21,2570.74,-549.13,4.47,2.82,1.86,brick)
  const cold=plot(s,2583.12,-519.44,1.03)
  cold.box(0,.37,0,17.75,1.82,3.24,red)
  cold.block(0,0,17.75,3.24)
  pitch(cold,0,1.25,0,17.75,3.24,1.24,glass,glass)
  for(let i=-10;i<=10;i++)for(const k of sides)cold.beam(i*.88,1.26,k*1.76,i*.88,2.63,0,.074,lime)
  path([[2474,-546],[2484,-556],[2494,-574],[2511,-581],[2529,-583],[2546,-581],
    [2554,-578],[2562,-571]],3.5)
  path([[2494,-574],[2507,-572],[2515,-566],[2514,-558],[2521,-551],[2526,-551],[2531,-556]],3.09)
  path([[2531,-556],[2540,-554],f.point(0,-5.39)],2.46)
  path([[2484,-556],[2481,-540],[2480,-521],[2499,-521],[2508,-529],[2501,-539],[2493,-535],[2490,-524]],2.27)
  gate(s,2479,-551,-1.77,'LANGLEY LODGE')
}

function gardens(s){
  for(const area of [
    [[2438,-771],[2504,-795],[2516,-761],[2493,-660],[2434,-662]],
    [[2393,-640],[2484,-632],[2476,-596],[2395,-596]],
    [[2390,-594],[2474,-592],[2458,-505],[2394,-496]],
    [[2505,-651],[2563,-673],[2580,-595],[2493,-605]],
    [[2493,-602],[2581,-592],[2594,-518],[2518,-508],[2469,-510]]
  ])parcel(area,lawn)
  boundary([[2528,-806],[2516,-756],[2507,-718],[2495,-662]],1.16)
  boundary([[2504,-653],[2518,-660],[2563,-677],[2579,-600]],1.44)
  boundary([[2503,-653],[2494,-613]],1.32)
  boundary([[2492,-607],[2492,-604],[2579,-595]],1.31)
  boundary([[2492,-604],[2480,-555]],1.44)
  boundary([[2478,-547],[2467,-506]],1.45)
  boundary([[2489,-633],[2480,-594],[2392,-597]],1.52)
  boundary([[2477,-584],[2468,-542]],1.66)
  boundary([[2466,-536],[2457,-502],[2401,-497]],2.07)
  for(const band of [
    [[2461,-875],[2496,-849],[2520,-814],[2439,-779]],
    [[2513,-758],[2505,-725],[2493,-665]],[[2440,-760],[2439,-724]],
    [[2435,-710],[2434,-670],[2475,-666]],
    [[2394,-647],[2424,-649],[2474,-648],[2489,-645]],
    [[2486,-632],[2480,-607],[2442,-599],[2402,-601]],
    [[2508,-650],[2545,-665],[2560,-668],[2573,-646]],
    [[2500,-621],[2504,-638]],[[2507,-600],[2546,-598],[2574,-594]],
    [[2473,-580],[2468,-546]],[[2459,-519],[2452,-507],[2410,-502]],
    [[2489,-545],[2496,-550],[2507,-559]],[[2546,-586],[2569,-581]]
  ])belt(s,band,12.3,9.4)
  for(const [x,z,h] of [[2410,-614,16],[2467,-618,12],[2446,-686,15],
    [2454,-751,17],[2505,-740,13],[2477,-675,14],[2561,-613,11],
    [2520,-614,17],[2514,-595,12],[2535,-580,13],[2498,-514,12],
    [2446,-567,15],[2407,-563,11],[2436,-566,11],[2429,-613,15]]){
    broadleaf(s,x,z,h,true)
  }
  for(let i=0;i<4;i++)for(let j=0;j<3;j++){
    tree(s,2394+i*6.22,-636+j*6.08,4.94+.56*Math.sin(i+3*j))
    tree(s,2455+i*5.18,-765+j*4.95,5.36+.74*Math.sin(i-j))
  }
}

export function marstonHill(s){
  gardens(s)
  mead(s)
  napier(s)
  torbrex(s)
  highWall(s)
  mendip(s)
  langley(s)
}
