import {world} from '../survey/southRoads.js'

// Stations along the surveyed range, left to right from outside. Each
// column is one inferred room, sometimes shared by two or three openings.
// Limits between floors tolerate the local fall of the pavement. The
// choice of use inside each bay is illustrative. See roomArt for sources.
const parlour=0,music=1,kitchen=2,dairy=3,tap=4,dining=5,lounge=6,bed=7,guest=8,loft=9
const study=10,library=11,office=12,bank=13,stock=14,sewing=15,bench=16,stairs=17
const gillett=9.144/Math.hypot(5.26,14.88)
const buildings=[
  // Cornmarket 8–10. Taunt POX0104141. The fan and the short lights
  // on either side share their sill, although their centres differ.
  {line:[314.8,242.6,322,262.5],bays:[-9.04,-5.881,-2.404,1.2695,4.83,8.604],fans:[2,4],
    floors:[[3.58,1,[]], // The saloon has its own physical interior.
      [7.1,2,[parlour,dining,music,lounge,stairs,office]],
      [10.5,1,[guest,bed,stairs,guest,study,bed]],
      [13,0,[loft,bed,loft]]]},
  // 59–61, three banking bays. The returns of the two oriels
  // subtend 784.5 mm across the facade and project 908 mm.
  {line:[314.31,296.23,309.81,283.7],bays:[-4.438,0,4.438],oriels:true,
    floors:[[4,2,[office,stairs,bank]],[7.65,2,[office,stairs,study]],
      [10.76,1,[study,office,library]],[14,1,[stock,stairs,loft]]]},
  // 57–58, Isons. The six slender lights form two groups of three.
  {line:[308.94,281.24,306.43,274.56],bays:[-1.644,1.644],
    floors:[[7.76,2,[office,stock]],[11.25,2,[bench,stairs]]]},
  // Grimbly's adjoining pairs of pointed lights under four arches.
  {line:[306.43,274.56,301.61,261.39],bays:[-5.26,-1.754,1.754,5.26],
    floors:[[5.24,2,[stock,stairs,stock,office]],[9.1,2,[office,stock,stairs,study]],
      [12,1,[stock,office,study,stairs]],[17,1,[loft,bed,stock,loft]]]},
  // Exeter Broad Street west. Keep the two staggered landings clear
  // of domestic fittings. The gate centre is offset 1.13 m to the east.
  {line:[479.3,54.9,434.43,67.12],left:1.79,bays:[-8.42,-5.24,-2.31,2.31,5.24,8.42].map(x=>x+12.52),
    floors:[[4.45,2,[study,stairs,library,music,stairs,study]],[8.36,2,[library,stairs,study,guest,stairs,music]],
      [12,1,[bed,stairs,music,study,stairs,guest]],[14.5,0,[loft,stairs,guest,loft,stairs,bed]]]},
  // Talbot, Bampton. BCA 8128/2,8 show the projecting porch.
  {line:[-19531,3344.4,-19541.2,3355.35],bays:[-5.21,.423,5.369],projection:1,
    floors:[[2.75,0,[dining,tap,kitchen]],[5.5,0,[bed,guest,bed]]]},
  // Lamb, Burford, Walker POX0063349. The two entrance axes lead
  // to the chambers above. Leave the modelled interior to the builder.
  {line:[-26050.21,-5734.66,-26029.93,-5722.33],bays:[-8.478,-5.341,-2.826,1.299,5.369,9.288],
    floors:[[2.78,0,[dairy,stairs,tap,dining,parlour,stairs]],[5.5,0,[bed,stairs,guest,bed,sewing,guest]]]},
  // Margetts, 1908. The glazed chord of the Market Street bend and
  // the three straight sashes beneath the twin blind arches.
  {line:[311,232,313.07,237.78],bays:[-2.46,.838],
    floors:[[3.56,1,[]],[6.65,1,[stock,sewing]],[9.77,1,[office,parlour]],[12.4,0,[stairs,bed]]]},
  // Hamlet & Dulake next door, three stacked projecting windows.
  {line:[313.07,237.78,314.8,242.6],bays:[0],projection:0,
    floors:[[3.56,1,[]],[6.61,2,[office]],[9.57,1,[study]],[12.8,1,[guest]]]},
  // 54 Cornmarket c.1911. JOJ 18 Nov 1876, separate hall and stone
  // staircase. Oxford History, Cornmarket 53–54, records the Clarendon
  // Club and a clerk's two rooms over Gillett's bank. Assign the oriels
  // to the club and the two triplets above to the clerk by inference.
  {line:[301.61,261.39,301.61-5.26*gillett,261.39-14.88*gillett],
    bays:[-2.286,2.286],projection:'all',
    floors:[[4.08,2,[stairs,bank]],[7.46,1,[library,dining]],[10.56,1,[lounge,office]],
      [14.26,1,[study,bed]],[16.34,0,[guest,loft]]]}
].map(({line:[a,b,A,B],...building})=>{
  const [x,z]=world((a+A)/2,(b+B)/2)
  const [r,t]=world(A,B),radius=Math.hypot(A-a,B-b)/2
  return {...building,x,z,dx:(r-x)/radius,dz:(t-z)/radius,radius}
})

// An identified room may span multiple separately built openings.
// Profiles 18–28 offer a second arrangement for suites 0–10. Sampling
// at the common station keeps the choice stable across batches, cameras
// and phases of a streamed load.
const layouts={
  sitting:[parlour,parlour+18,music,lounge,lounge+18,sewing],
  cottage:[parlour,parlour+18,kitchen,dairy,sewing],
  kitchen:[kitchen,kitchen+18,dairy,dairy+18],
  works:[stock,bench],classroom:[office,library],
  accounts:[office],store:[stock],
  blankets:[29,30], // West End handloom, near or far side of the bay.
  tap:[tap,tap+18],dining:[dining,dining+18],lounge:[lounge,lounge+18],
  chamber:[bed,bed+18,guest,guest+18],
  landing:[stairs],loft:[loft,loft+18],college:[study,study+18,library,music]
}

// Eight bits locate the aperture on the room front. The remaining five
// select the suite. Leave key zero to unscheduled single openings.
export function chamberKey({station:[a,b],shift=0,turn=0,use},height){
  const college=Math.abs(a-625)<216&&Math.abs(b-222)<263
  const rooms=layouts[use??(college?'college':height>3?'chamber':'sitting')]
  const hash=Math.imul(Math.round(a*8),73856093)^Math.imul(Math.round(b*8),19349663)^Math.imul(1+Math.floor(height/3),83492791)
  // West End's iron jib reaches the upper doors. Assume packing and
  // storage above the handlooms, an unpapered loft under the roof.
  const profile=use==='blankets'&&height>=3?(height<6?stock:loft):rooms[((hash^(hash>>>16))>>>0)%rooms.length]
  const angle=turn===0?0:turn<.86?1:turn<1.25?2:3
  return profile*256+angle*64+Math.max(1,Math.min(63,32+Math.round(16*shift)))
}

// Sample the occupancy and lamp schedule at the same point across a
// whole bay. The original position of each aperture still casts the light.
export function roomStation(x,z,height){
  for(const b of buildings){
    const p=x-b.x,q=z-b.z
    if(Math.max(Math.abs(p),Math.abs(q))>b.radius+1.2)continue
    const u=p*b.dx+q*b.dz
    if(u<(b.left??-b.radius)||u>b.radius||Math.abs(q*b.dx-p*b.dz)>1.2)continue
    let sill=0
    for(const [head,,rooms] of b.floors){
      if(height<head){
        let i=0
        while(i+1<b.bays.length&&u>(b.bays[i]+b.bays[i+1])*.5)i++
        if(i<rooms.length)return [b.x+b.dx*b.bays[i],b.z+b.dz*b.bays[i],(head+sill)*.5]
        return
      }
      sill=head
    }
  }
}

// Both vertex shaders use these same stations and storey bands. Return
// the offset in the room and a small integer key exact even in WebGL's
// half-float pass. The two angled bank returns have negative keys.
export function roomSchedule(gpu){
  const v=gpu?'vec2f':'vec2',w=gpu?'vec3f':'vec3',scalar=gpu?'let':'float'
  const dec=x=>x.toFixed(6)
  const code=[gpu?'fn windowPlan(p:vec3f,o:vec2f,chamber:f32)->vec3f{':'vec3 windowPlan(vec3 p,vec2 o,float chamber){']
  for(const [j,b] of buildings.entries()){
    code.push(`if(all(${gpu?`abs(p.xz-${v}(${dec(b.x)},${dec(b.z)}))<${v}(${dec(b.radius+1.2)})`:
      `lessThan(abs(p.xz-${v}(${dec(b.x)},${dec(b.z)})),${v}(${dec(b.radius+1.2)}))` })){
      ${gpu?'let':v} local=p.xz-${v}(${dec(b.x)},${dec(b.z)});
      ${scalar} u=dot(local,${v}(${dec(b.dx)},${dec(b.dz)}));
      if(u>=${dec(b.left??-b.radius)}&&u<=${dec(b.radius)}&&abs(dot(local,${v}(${dec(-b.dz)},${dec(b.dx)})))<1.2){`)
    for(const [k,[head,height,rooms]] of b.floors.entries()){
      code.push(`if(p.y<${dec(head)}){`)
      for(const [i,suite] of rooms.entries()){
        const end=i+1<b.bays.length?(b.bays[i]+b.bays[i+1])*.5:b.radius
        const key=suite*48+3*((j*5+i*7+k*11)%16)+height+1
        code.push(`if(u<=${dec(end)}){
          ${scalar} dx=u-(${dec(b.bays[i])});`)
        if(b.projection==='all'||b.projection===i){
          code.push(`if(chamber>0.){return ${w}(0.,0.,${865+suite*4}.);}`)
        }
        if(b.oriels&&i!==1&&(k===1||k===2))
          code.push(`if(abs(dx)>1.05){return ${w}(dx+.654*o.x,o.y,-${key}.);}`)
        if(b.fans?.includes(i)&&k===1)
          code.push(`if(abs(dx)<.31){return ${w}(dx+o.x,o.y+.319,${key}.);}`)
        code.push(`return ${w}(dx+o.x,o.y,${key}.);}`)
      }
      code.push(`return ${w}(0.);}`)
    }
    code.push('}}')
  }
  return code.join('\n')+`return ${w}(0.);}\n`
}
