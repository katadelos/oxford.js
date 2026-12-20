import {profiledStreet} from '../../survey/streetProfile.js'
import {world} from '../../survey/southRoads.js'
import {path,parcel,lawn,gravel} from '../../landscape/cover.js'
import {tree} from '../../landscape/trees.js'
import {masonry} from '../../architecture/materials.js'
import {lancet} from '../../colleges/collegeGothic.js'
import {lamp} from '../central/pavement.js'
import {run,face,wall,pitch,shell,sash,door,stack,opening,arch,trim,slate,iron,oak,brick,ash,stone,pane,sides,pi} from '../../architecture/range.js'

// Summertown, February 1914. The 1876 OS town plans end south of here.
// NLS 25-inch, SP 506–509 086–094. The change of sheet near Lonsdale
// Road also changes the date. Compare the 1911 six-inch revision in
// Worlledge Associates, Summertown Villa, Heritage Impact Statement
// (Jan 2022), p.10. Use that revision for the east side north of Lonsdale.
// Kerbs estimated through the lettering, and along the narrow lanes
// where only the property lines survive. Names follow the OS plates.
export const centreRoads=[
  // Albert Road, Grove Street, Church Street, South Parade.
  profiledStreet([
    [-475,-2831,5.6,1.4,1.4],[-436,-2847.5,5.7,1.3,1.5],[-391,-2867.7,5.6,1.4,1.5],
    [-354,-2883,5.5,1.4,1.4],[-326,-2894.3,5.6,1.4,1.4],[-300.5,-2903,5.8,1.4,1.5]
  ],false),
  profiledStreet([
    [-440,-2761,5.1,1.3,1.3],[-420,-2770.3,5.1,1.3,1.4],[-387,-2784.7,5,1.3,1.4],
    [-353,-2799,5.1,1.3,1.4],[-319,-2814.4,5.2,1.3,1.4],[-279,-2834,5.5,1.4,1.4]
  ],false),
  profiledStreet([
    [-415,-2696,5.3,1.5,1.5],[-390,-2707.5,5.1,1.4,1.4],[-362,-2720.4,5,1.4,1.4],
    [-328,-2736,5,1.3,1.4],[-292,-2752,5,1.3,1.4],[-255,-2767,5.6,1.4,1.6]
  ],false),
  profiledStreet([
    [-364,-2595,6.1,1.65,1.67],[-348,-2602,6.1,1.7,1.6],[-327,-2611.2,6.2,1.6,1.8],
    [-300,-2622.5,6.3,1.65,1.6],[-269,-2635.3,6.1,1.75,1.65],[-242,-2646.2,6,1.6,1.7],
    [-226.5,-2649,6.5,1.7,1.7]
  ],false),
  // Oakthorpe and Thorncliffe. Keep the offset on Oakthorpe Place.
  profiledStreet([
    [-438,-2295,6.8,2,2],[-414,-2307,6.9,2,1.9],[-383,-2321,6.9,1.9,1.9],
    [-361,-2327,6.8,1.9,2],[-326,-2337.3,6.9,2,2],[-292,-2348,7,2,2],
    [-264,-2357,7,2,1.9],[-225,-2365.3,6.8,2,2],[-187,-2375,7,1.9,2],[-155.5,-2380,7.5,2.1,2.2]
  ],false),
  profiledStreet([
    [-400,-2218,6.6,1.9,2],[-365,-2227,6.7,1.9,1.9],[-321,-2239.8,6.9,2,1.9],
    [-271,-2254,7,1.9,1.9],[-230,-2265.2,7,1.9,2],[-176,-2280.1,6.9,2,1.9],[-134,-2290,7.2,2,2]
  ],false),
  // Beside the old houses at Summer Fields, access to Diamond Cottages.
  [[[-129.3,-2270],[-118,-2271],[-104,-2276],[-84,-2287]],2.1,false]
]
export const centreViews=[
  ['Summertown shops',-181,-2488,285,1.7,7],
  ['Twining Brothers',-218,-2644,47,1.7,8],
  ['Summertown Congregational Church',-229,-2663,72,1.7,12],
  ['South Parade',-341,-2605,67,1.7,5],
  ['St John the Baptist, Summertown',-419,-2705,34,1.7,12],
  ['Grove Street',-356,-2798,247,1.7,5],
  ['King’s Arms, Summertown',-281,-2842,233,1.7,6],
  ['Oakthorpe Road',-234,-2363.5,78,1.7,5],
  ['Thorncliffe Road',-170,-2281.5,254,1.7,6]
]

const rust='#a4533e',clay='#8a4a3e',stock='#bf966e',white='#ded4c0',grey='#83776c'
const green='#304c40',wine='#682e28',blue='#374858',gold='#e8c981',chalk='#efe2c6'
const paint=[green,wine,blue,oak]
function rail(f,l,r,z,c=iron,h=1.04){
  if(r<=l)return
  const x=(l+r)/2,w=r-l,n=Math.ceil(w/.22)
  for(const level of [.19,h-.17])f.box(x,level,z,w,.078,.087,c)
  for(let i=0;i<=n;i++)f.box(l+i*w/n,h/2,z,.043,h,.047,c)
  for(const u of [l,r]){
    f.box(u,h/2-.18,z,.137,h+.57,.14,c)
    f.ball(u,h+.125,z,.112,.129,.112,c)
  }
  f.block(x,z,w,.135,false)
}
function fence(a,b,A,B,h=1.34,c='#56623b'){
  const f=run(a,b,A,B)
  f.box(0,h*.5-.23,0,f.w,h+.46,.41,c)
  f.block(0,0,f.w,.41,false)
}
// Detached workshops and short service returns on the 25-inch. Heights,
// window patterns and which yards had cart doors are conjectural.
function yardBuildings(ranges){
  for(const [a,b,A,B,d,h,c=brick] of ranges){
    const f=run(a,b,A,B),cart=f.w>6
    shell(f,d,h,Math.min(d*.32,2.17),c)
    door(f,-f.w*.19,cart?2.59:1.13,cart?2.48:2.18,oak)
    if(f.w>3.4)opening(f,f.w*.226,1.62,Math.min(1.65,f.w*.27),1.16,2)
    if(h>4.61){
      for(const k of sides)sash(f,k*f.w*.22,h-1.36,1.08,1.33,2)
      stack(f,f.w*.348,h+Math.min(d*.28,1.95),-d*.5,2,c)
    }
  }
}
function garden(f,x,w,gate,z){
  path([f.point(gate,0),f.point(gate,z)],1.18)
  for(const k of sides){
    const l=k<0?x-w/2:gate+.76,R=k<0?gate-.76:x+w/2
    if(R-l<.15)continue
    f.box((l+R)/2,.16,z,R-l,.69,.23,brick)
    f.box((l+R)/2,.54,z,R-l,.126,.29,trim)
    f.block((l+R)/2,z,R-l,.25,false)
    const post=gate+k*.76
    f.box(post,.53,z,.34,1.49,.35,brick)
    f.box(post,1.29,z,.43,.12,.44,trim)
    if(w>5.5&&R-l>.95)f.box((l+R)/2,.82,z-.33,R-l,.79,.57,'#536139')
  }
}
function crossGable(f,x,w,y,r,c,tile,barge=trim){
  f.gable(x,y,-1.57,3.55,r,w,c,pi/2)
  for(const k of sides){
    f.box(x+k*w/4,y+r/2,-1.54,Math.hypot(w/2,r)+.17,.16,3.85,tile,0,-k*Math.atan2(2*r,w))
    f.beam(x+k*w*.52,y,.393,x,y+r+.107,.393,.126,barge)
  }
}
function bay(f,x,w,h,c){
  const b=face(f,x,.89)
  b.box(0,h*.5-.38,-.46,w+.29,h+.76,.91,c)
  for(const k of sides)b.box(k*(w/2+.31),h*.5-.38,-.47,.66,h+.76,1.07,c,k*.785)
  for(let y=1.62;y<h-.85;y+=2.98){
    opening(b,0,y,w,1.77,3)
    for(const k of sides)opening(face(b,k*(w*.5+.51),-.25,k*.875),0,y,.58,1.73,1)
  }
  b.box(0,h,-.343,w+1.55,.175,1.48,trim)
  b.box(0,h+.19,-.472,w+1.61,.17,1.48,slate,0,0,.31)
  f.block(x,.45,w+1.11,.91)
}

// Small shop windows with panelled stallrisers and a recessed entrance.
// Fascias unlettered unless the trade or premises can be placed.
function counter(f,w,c,label){
  f.box(0,1.14,.06,w,3.55,.16,c)
  door(face(f,0,.13),0,1.1,2.58,c)
  const side=(w-1.62)/2
  for(const k of sides){
    const x=k*(.77+side/2)
    f.box(x,.16,.26,side,.8,.39,c)
    f.box(x,1.56,.193,side,2.05,.046,{display:pane})
    // Tins and packets behind the glazing are interpretations, as
    // is the arrangement of the two display cases at the grocer’s.
    const count=Math.floor(side/.37)
    for(const y of label?[.67,1.26]:[.67]){
      f.box(x,y-.032,.316,side,.055,.238,oak)
      for(let i=0;i<count;i++){
        const u=x+side*((i+.5)/count-.5),h=.23+.067*(i%3)
        const colour=[stock,wine,white,green,gold][i%5]
        if(label&&k===1){
          f.cyl(u,y+h/2,.339,.113,.113,h,colour,12)
          f.cyl(u,y+h,.339,.119,.119,.037,gold,12)
        }else f.box(u,y+h/2,.333,side/count-.106,h,.19,colour)
        f.box(u,y+h*.59,.448,.15,.074,.028,colour===white?wine:chalk)
      }
    }
    for(const y of [.55,2.06,2.61])f.box(x,y,.419,side,.087,.164,trim)
    for(const u of [-1,0,1])f.box(x+u*side/2,1.56,.42,.079,2.09,.129,trim)
    for(const u of [-1,1])f.box(x+u*side/4,2.35,.423,.051,.51,.065,trim)
    f.box(k*(w/2-.148),1.28,.36,.26,3.52,.47,c)
    for(const y of [.31,2.63,3.29])f.box(k*(w/2-.148),y,.386,.37,.14,.58,trim)
  }
  f.box(0,2.973,.34,w,.63,.49,c)
  f.box(0,3.34,.331,w+.13,.136,.69,trim)
  if(label)f.sign(label,0,2.98,.603,w-.63,.446,c,gold)
}

// Survey front corners from left to right, depth, number of dwellings,
// eaves, material, distance to the front boundary, and return length.
// Individual side doors, rear uses and the obscured divisions are inferred.
function houses(rows,kind){
  const villa=kind==='villa',shop=kind==='shop',parade=kind==='parade',corner=kind==='corner'
  for(const [a,b,A,B,d,n,h,c,setback=0,extension=0] of rows){
    const f=run(a,b,A,B),w=f.w/n
    const roof=villa||shop?clay:slate,r=Math.min(d*(villa||shop?.39:.33),3.77)
    const rear=shell(f,d,h,r,c,roof)
    const seed=Math.round(-a-b)
    if(villa&&d>11.5){
      for(const k of sides){
        const side=face(f,k*f.w/2,-d/2,k*pi/2)
        sash(side,0,h+.87,.85,1.11,2)
        for(const u of [-d*.23,d*.23])for(const y of [1.65,h-1.52])sash(side,u,y,1.12,1.5,2)
      }
    }
    if(villa||shop)f.box(0,3.52,.028,f.w,.165,.184,trim)
    for(let i=0;i<n;i++){
      const x=w*(i+.5-n/2),hand=i%2?-1:1,entry=x+hand*w*.29,bow=x-hand*w*.152
      const colour=paint[(seed+i)%paint.length]
      const projecting=(shop||villa)&&w>5.2
      if(shop||parade||(corner&&i===n-1))counter(face(f,x,0),w-.08,colour)
      else{
        door(f,entry,.98,2.31,colour)
        if(villa||kind==='row')arch(f,entry,2.46,.71,.34,.229,.154,ash)
        if(projecting)bay(f,bow,Math.min(w*.334,2.32),5.96,c)
        else sash(f,bow,1.56,Math.min(w*.31,1.47),1.55,2)
        if(setback>1.4)garden(f,x,w,entry,setback)
      }
      if(shop&&projecting){
        const b=face(f,bow,.76)
        b.box(0,4.77,-.394,w*.54,2.81,.79,c)
        opening(b,0,4.76,w*.45,1.79,3)
        b.box(0,6.15,-.32,w*.56,.19,1,trim)
      }
      if(!projecting)sash(f,bow,h-1.47,Math.min(w*.285,1.37),1.36,2)
      if(w>4.84)sash(f,entry,h-1.49,1.02,1.38,2)
      // East oblique at -205,-2500: some bays finish under their own
      // short tiled pitch, others continue through the main eaves.
      if(shop&&projecting&&(seed+i)%3===1){
        f.box(bow,6.34,-.29,w*.64,.173,1.83,roof,0,0,.43)
      }else if(projecting){
        const width=Math.min(w*.68,4.5)
        crossGable(f,bow,width,h,r*.86,shop?white:c,roof,shop?oak:trim)
        const gable=face(f,bow,.232)
        if(shop){
          for(const u of [-2,-1,0,1,2]){
            const height=r*.86*(1-Math.abs(u)/3)
            gable.box(u*width/6,h+height/2,.032,.13,height,.143,oak)
          }
          gable.box(0,h+.265,.057,width*.924,.13,.17,oak)
        }
        if(r>2.84)sash(face(gable,0,.082),0,h+.93,width*.291,1.18,2)
      }else if((parade&&i%2===0)||(corner&&i===n-1)){
        const dormer=face(f,x,-.64)
        dormer.box(0,h+.43,-.64,1.62,1.17,1.46,c)
        crossGable(dormer,0,1.72,h+1,.738,c,slate)
        sash(face(dormer,0,.105),0,h+.478,1,.963,2)
      }
      sash(rear,-entry,1.62,1.07,1.37,2)
      sash(rear,-entry,h-1.59,1.11,1.27,2)
      if(extension){
        const depth=extension-(i%2)*.49
        const back=face(rear,-bow,depth,0)
        back.w=Math.min(w*.586,4.48)
        const height=h-(shop?2.84:.67)
        shell(back,depth,height,Math.min(depth*.322,1.76),c,slate)
        sash(back,0,1.56,1.05,1.28,2)
        if(height>4.72)sash(back,0,height-1.35,.944,1.2,2)
      }
      if(i%2===0)stack(f,x+(i<n-1?w/2:-w*.285),h+r-.32,-d/2,n>1?4:2,brick)
    }
  }
}

// The red-tiled, bay-fronted range on the west, with deep narrow rear
// wings. Compare H. Minn, Oxoniensia XI–XII (1946–47) pl. XVI A, May
// 1904, looking north from Moreton, and Earth plan and east oblique at
// (-205,-2500). Surviving ridges roughly 9–10 m on EA 1 m DSM-DTM.
// Summertown.info, A brief history of Summertown, “Filling in”: garden
// plots and rooms becoming shops. Which houses had converted is uncertain.
function banburyWest(){
  houses([
    [-130.7,-2206,-133.6,-2215.1,11.4,1,6.5,brick,6,4.4],
    [-136.2,-2222.4,-140,-2235,8.8,2,6.38,rust,6,3.2],
    [-139.9,-2244.9,-144,-2259.1,10.3,2,6.52,stock,5.4,3.9],
    [-144,-2259.1,-147,-2270.3,10.1,2,6.47,brick,5.5,3.65],
    [-152.4,-2297,-155.1,-2307.4,10.6,2,6.49,rust,6.3,7.8],
    [-155.9,-2311.2,-158.8,-2322.2,9.5,2,6.63,stock,6.62,5.1],
    [-158.8,-2322.2,-160.7,-2330.4,10.8,1,6.64,brick,6.6,4.5],
    [-161.6,-2331.3,-164.2,-2341.4,9.1,2,6.51,rust,5.9,5.22],
    [-164.2,-2341.4,-167,-2353.2,10,2,6.7,brick,6.1,4.5],
    [-177.7,-2397.7,-180.4,-2408.7,11.2,2,6.46,rust,5.35,6.9],
    [-180.4,-2408.7,-182,-2415.6,8.3,1,6.41,stock,5.3,6.8],
    [-183.3,-2422.3,-184.3,-2427.5,8,1,6.18,rust,5.7,7.2],
    [-185.2,-2430.9,-187,-2441.5,9,2,6.43,brick,5.51,7.6],
    [-187.5,-2444.4,-190,-2453.8,8.05,2,6.3,stock,5.21,8.28],
    [-191,-2456.5,-193.6,-2466.8,8.91,2,6.69,rust,4.4,5.42]
  ],'villa')
  houses([
    [-194.2,-2470.2,-196.7,-2479.9,8.6,2,6.33,brick,0,5.2],
    [-197.6,-2481.6,-200.3,-2493.8,9.27,2,6.57,rust,0,10.17],
    [-200.3,-2493.8,-202,-2500,9.6,1,6.57,rust,0,10.17],
    [-202,-2501.8,-204.6,-2513.9,12.47,2,6.49,brick,0,2],
    [-204.6,-2513.9,-206,-2519.2,7,1,6.41,brick,0,9.5],
    [-207.4,-2521.8,-210,-2533,10,2,6.42,stock,0,8.69],
    [-210.2,-2534.1,-211.5,-2540,9.46,1,6.52,rust,0,9.8],
    [-211.9,-2541.3,-214.3,-2550.6,9.2,2,6.22,brick,0,10.14],
    [-214.5,-2552.4,-217.6,-2563.2,9.84,2,6.66,rust,0,10.1]
  ],'shop')
  // Bank on the south corner of Oakthorpe, OS. Stone surround,
  // materials and lettering inferred. No firm assigned.
  const bank=run(-167,-2353.2,-170.3,-2367)
  shell(bank,11.52,7.29,3.46,brick,slate)
  for(const y of [.57,3.38,6.96])bank.box(0,y,.128,bank.w,.245,.355,ash)
  for(const x of [-4.82,-1.53,1.72,4.83]){
    if(x===4.83)door(bank,x,1.55,2.85)
    else opening(bank,x,1.92,1.71,2.16,2)
    arch(bank,x,2.96,.997,.384,.18,.235)
    sash(bank,x,5.22,1.42,1.88)
  }
  const end=face(bank,bank.w/2,-5.76,pi/2)
  for(const x of [-3.42,0,3.42])for(const y of [1.98,5.2])sash(end,x,y,1.56,1.96)
  bank.sign('BANK',0,3.685,.221,4.38,.571,ash,iron)
  stack(bank,-5.69,10.12,-6.24,4,brick)
  yardBuildings([
    [-207.15,-2384.38,-199.37,-2386.35,5.29,3.56,stock],
    [-167.29,-2198.31,-159.91,-2200.18,5.94,3.13],
    [-168.34,-2268.67,-148.14,-2273.73,3.69,3.25]
  ])
  houses([
    [-244,-2368,-222.4,-2373.2,8.16,4,6.31,stock,0,5.1],
    [-181.9,-2358,-222.4,-2347.85,8.7,7,6.31,rust,2.1,6.36],
    [-222.4,-2347.85,-243.7,-2342.1,8.37,4,6.47,brick,2.41,5.22],
    [-242.91,-2271.5,-222.5,-2277,8.7,4,6.31,brick,2.54,5.03],
    [-222,-2277.13,-192.35,-2285,9.1,5,6.41,rust,2.75,5.14],
    [-185.3,-2268.3,-209,-2261.6,8.83,4,6.46,stock,2.6,5.72],
    [-210.23,-2261.3,-243.41,-2252.4,8.89,6,6.32,rust,2.75,5.61]
  ],'row')
}

// H. Minn pp.153–157 identifies Diamond Terrace and the pre-villa
// cottages. Pl. XV A/B (June 1929) preserves the low eaves, six-over-six
// windows, arches and fenced gardens of 240–254 and 258–262.
function banburyEast(){
  houses([
    [-86.25,-2166.7,-83.72,-2156.8,13.46,2,6.41,stock,8.26,2.2],
    [-90.07,-2184.15,-87.42,-2171.35,12.22,2,6.53,brick,8.29,3.6],
    [-95.1,-2199.2,-92.02,-2188.47,13.8,2,6.61,rust,7.34,2.56],
    [-99.41,-2215.79,-96.54,-2206,11.95,2,6.68,stock,6.47,4.12],
    [-105.42,-2244.28,-101.37,-2228.64,14,2,6.65,rust,7.84,2.14],
    [-110.73,-2266.19,-106.8,-2251,14.56,2,6.64,brick,7.46,2.37],
    [-126.12,-2323.14,-122.85,-2309.65,10.14,2,6.62,stock,6.21,3.45],
    [-134.1,-2336.63,-131.28,-2327.47,10.17,1,6.89,brick,6.2,4.76],
    [-144.27,-2375,-135.1,-2340,9.88,6,6.53,rust,6.34,5.65],
    [-145.5,-2386.6,-143,-2377,9.44,2,6.76,brick,6.27,2.73],
    [-147.2,-2399.82,-144.7,-2390,8.1,1,6.61,stock,0,4.19],
    [-131.2,-2449,-128.56,-2440.4,11.6,1,6.49,brick,0,4.1],
    [-158.15,-2514.3,-153.85,-2501.18,14.44,1,7.19,stock,17.3,1.86],
    [-184.39,-2583.79,-181.47,-2574.56,12.12,1,6.67,brick,12.18,3.1]
  ],'villa')
  houses([
    [-125.77,-2305.63,-116.58,-2273.58,9.88,7,5.89,white,2.76,3.23],
    [-93.86,-2315.33,-84.1,-2292.26,6.32,4,5.56,stock,0,2.3],
    [-156.3,-2424.2,-149.95,-2400.87,8.55,5,5.9,brick,0,4.8],
    [-150.49,-2484.6,-145.24,-2461.12,8.7,4,5.94,'#915644'],
    [-172.39,-2557.14,-164.3,-2534.2,8.52,4,5.9,rust,0,4.24]
  ],'row')
  for(const [a,b,A,B] of [[-171,-2477,-168.7,-2469],[-168.25,-2467.28,-164.61,-2453.73],
    [-189.5,-2546.65,-187.5,-2538.7],[-188.63,-2537.2,-186.13,-2528.42]]){
    const f=run(a,b,A,B)
    rail(f,-f.w/2,f.w/2,0,oak)
  }
  const house=run(-170.25,-2527.88,-168.3,-2522.36)
  shell(house,23.15,5.63,2.12,white)
  for(const k of sides)sash(house,k*1.4,4.24,1.2,1.5)
  door(house,0)
  stack(house,0,7.38,-9,3,stock)
  // The longer cottage gardens, the buildings behind nos. 240–254
  // and the divided plots between the two rows at Diamond Cottages.
  yardBuildings([
    [-139.67,-2485.53,-136.83,-2473.11,3.66,3.89,stock],
    [-133.92,-2454.58,-129.49,-2455.86,3.23,2.83],
    [-130,-2434.4,-143,-2429.8,3.72,3.36,stock],
    [-85.78,-2288.03,-81.13,-2290.27,3.82,2.71,brick]
  ])
  for(const line of [
    [-113,-2300,-92,-2307],[-111,-2294,-89,-2301],[-109,-2288,-87,-2295],
    [-107,-2282,-85,-2289],[-116,-2311,-96,-2317],[-116,-2320,-99,-2326],
    [-117,-2337,-104,-2341],[-121,-2346,-108,-2351],[-125,-2358,-113,-2361],
    [-126,-2364,-116,-2368],[-128,-2376,-119,-2379],[-130,-2382,-121,-2385],
    [-141,-2402,-128,-2408],[-141,-2409,-131,-2414],[-144,-2415,-134,-2419],
    [-151,-2528,-141,-2532],[-162,-2543,-143,-2550],[-165,-2554,-146,-2561]
  ])fence(...line,1.05)
}

// Deep gable-fronted ranges, with the long ridge running away from
// the viewer. Trim the junctions where the lower wings meet the nave.
function gabled(f,d,h,r,c,tile,fabric='brick'){
  masonry(f,0,h/2-.67,-d/2,f.w,h+1.34,d,c,0,fabric)
  f.block(0,-d/2,f.w,d)
  pitch(face(f,0,-d/2,pi/2),0,h,0,d,f.w,r,tile,c)
  for(const k of sides){
    f.beam(k*f.w*.5,h,.168,0,h+r,.168,.19,trim)
    f.box(k*f.w*.5,h-.122,-d/2,.25,.235,d+.12,trim)
  }
}
function rose(f,y,r){
  f.cyl(0,y,.136,r+.186,r+.186,.23,trim,24,0,pi/2)
  f.cyl(0,y,.255,r,r,.13,pane,24,0,pi/2)
  for(let i=0;i<8;i++){
    const t=i*pi/4
    f.beam(0,y,.357,r*Math.cos(t),y+r*Math.sin(t),.357,.074,trim)
  }
}

// Minn pl. XVI B, southwest, undated before 1924 demolition. St John’s
// survived the 1909 transfer to St Michael’s. The west bellcote, paired
// lancets and roundel, five side lights, transept and iron fence follow
// the photograph. East end, school elevation and graves reconstructed.
function stJohn(g){
  const f=run(-410,-2729,-405.2,-2718.55)
  gabled(f,25,7.41,5.59,stone,slate,'rubble')
  for(const k of sides){
    lancet(f,k*1.22,3.42,.92,3.84,1,.93)
    const side=face(f,k*f.w/2,-11,k*pi/2)
    for(let j=-2;j<=2;j++)lancet(side,j*3.88,1.84,1.19,4.62,1,1.08)
    for(const z of [-.42,-9.08,-17.9]){
      f.box(k*f.w/2,2.59,z,1.51,6.69,.92,stone)
      f.box(k*f.w/2,5.97,z,1.63,.279,1.06,trim)
      f.box(k*f.w/2,6.51,z,1.79,.236,1.07,ash,0,k*.632)
    }
    const transept=face(f,k*8.07,-21.66,k*pi/2)
    transept.w=6.66
    gabled(transept,2.37,6.56,3.86,stone,slate,'rubble')
    for(let j=-1;j<=1;j++)lancet(transept,j*1.34,1.96,1,4.11-.63*Math.abs(j),1,1.07)
    rose(transept,7.59,.566)
    f.box(k*.77,13.91,0,.64,3.18,.8,ash)
  }
  f.gable(0,15.5,0,.88,1.35,2.31,ash,pi/2)
  f.box(0,15.39,0,2.24,.36,.91,stone)
  arch(f,0,14.57,.59,.81,.389,.331,ash)
  f.cyl(0,14.36,0,.212,.371,.56,iron,9)
  f.ball(0,13.99,0,.124,.174,.124,iron)
  rose(f,9.03,.986)
  door(f,0,1.83,2.51)
  arch(f,0,2.53,1.09,.761,.148,.239)
  const apse=face(f,0,-29.44,pi)
  apse.w=6.64
  gabled(apse,4.5,5.72,3.56,stone,slate,'rubble')
  lancet(apse,0,1.8,3.14,4.72,3,1.88)
  rail(f,-18.21,-1.49,10.14,iron,1.51)
  rail(f,1.49,14.37,10.14,iron,1.51)
  const south=face(f,14.37,10.14,pi/2)
  rail(south,0,31,0,iron,1.51)
  for(const [x,z] of [[-13,3],[-8,6],[7,5],[8,-7],[10,-16],[-9,-18],[-11,-12]]){
    tree(g,...world(...f.point(x,z)),x===-8?12.4:8.73,x,x===-13)
  }
  for(const k of sides)for(let i=0;i<8;i++){
    const x=k*(10.51+i%2*1.86),z=-i*2.39
    f.box(x,.12,z,.91,.36,1.76,grey)
    f.box(x,.62,z-.74,.71,1.06,.157,ash)
    if(i%3===0)f.box(x,1.03,z-.74,.99,.184,.184,ash)
    f.block(x,z,.89,1.73,false)
  }
  path([f.point(0,.2),f.point(0,10.3)],2.39)

  const school=run(-364.8,-2725,-356.5,-2728.72)
  gabled(school,19.1,5.19,3.85,brick,slate)
  for(const k of sides){
    const side=face(school,school.w/2*k,-9.46,k*pi/2)
    for(let i=-2;i<=2;i++)opening(side,i*3.72,2.85,1.66,2.84,2,2)
  }
  door(school,0,1.79,2.74,green)
  for(const k of sides)lancet(school,k*2.42,1.22,1.28,3.34,2,.92)
  rose(school,6.11,.78)
  const wing=run(-372.1,-2749.5,-355.24,-2757)
  shell(wing,5.89,4.23,2.58,rust)
  for(let i=-2;i<=2;i++)opening(wing,3.31*i,2.16,1.41,2.06,2)
}

// Old Oxford, Summertown postcard c.1905, looking north from the tram
// loop. Oxford History, Ghost Signs, 294 Banbury Road; Kelly’s Oxford,
// printed p.301 (Leicester p16445coll4/52009), Twining Brothers.
// Earth 72° oblique and plan at (-200,-2670) confirm parallel tile
// ridges, later rear additions and the arch above the shop’s upper lights.
function twining(){
  const f=run(-209.47,-2655.85,-206.26,-2646.89)
  gabled(f,24,6.42,4.92,rust,clay)
  counter(f,9.26,blue,'TWINING BROTHERS')
  for(const k of sides){
    for(const y of [1.84,4.29])f.box(k*4.71,y,-12,.12,.215,24,stock)
    f.box(k*4.29,3.45,.386,.46,.22,.66,ash)
    f.box(k*4.29,3.84,.296,.35,.52,.483,ash)
    for(let i=0;i<3;i++){
      const x=k*(1.48+i*.922)
      opening(f,x,4.65,.793,1.88,1,1)
      for(const j of sides)f.beam(x+j*.256,5.29,.192,x,5.017,.192,.064,trim)
    }
    f.beam(k*.82,5.51,.286,0,6.08,.286,.181,trim)
    f.box(k*4.6,6.37,.087,.35,.4,.39,ash)
  }
  lancet(f,0,3.71,1.34,2.09,1,.65)
  arch(f,0,5.68,3.91,1.58,.177,.265,brick)
  for(let i=-3;i<=3;i++){
    const x=i*.838,y=6.48-.057*x*x
    f.ball(x,y,.165,.23,.194,.09,gold)
    for(const k of sides)f.beam(x,y,.211,x+k*.283,y+.233,.21,.056,green)
  }
  f.box(0,8.64,.121,5.24,.344,.17,ash)
  f.box(0,11.44,0,.452,.89,.45,brick)
  f.ball(0,12,0,.249,.263,.239,ash)
  // Oxford History’s photograph shows crossed transom bars and a
  // fanlight above the recessed shop door. The long, nearly blind
  // return has only small high openings. Their original date is unclear.
  for(const k of sides)for(let i=0;i<4;i++){
    const x=k*(1.263+i*.952)
    for(const j of sides)f.beam(x+j*.36,2.58,.516,x-j*.36,2.13,.516,.043,trim)
  }
  arch(f,0,2.15,.608,.46,.422,.077,trim)
  for(let i=1;i<6;i++)f.beam(0,2.15,.42,.59*Math.cos(pi*i/6),2.15+.46*Math.sin(pi*i/6),.42,.05,trim)
  const flank=face(f,f.w/2,-12,pi/2)
  for(const [x,y] of [[1.44,5.61],[8.71,4.94]])opening(flank,x,y,.83,.62,1,0)
  // Congregational chapel. EA surface at the nave ridge reaches
  // 10.8–11.3 m above pavement. Retain its 1910 transept and the
  // small spirelet visible on the ridge in the c.1905 photograph.
  const church=run(-213.25,-2670.86,-210.61,-2660.41)
  gabled(church,20.39,6.02,5.27,brick,clay)
  lancet(church,0,4.49,3.61,3.89,4,1.91)
  for(const k of sides){
    const side=face(church,k*church.w/2,-8,k*pi/2)
    for(let i=-1;i<=1;i++)lancet(side,4.48*i,1.23,1.78,3.93,2,1.08)
    const branch=face(church,k*6.91,-16.14,k*pi/2)
    branch.w=5.37
    gabled(branch,2.11,5.47,3.68,rust,clay)
    lancet(branch,0,1.44,2.48,4.06,3,1.47)
    church.box(k*4.96,2.62,-.16,.47,6.26,.92,ash)
    church.box(k*4.96,5.87,-.16,.64,.211,1.1,trim)
  }
  const entrance=face(church,0,2.05)
  entrance.w=9.44
  shell(entrance,2.38,2.93,1.41,rust,slate)
  for(const k of sides)opening(entrance,k*3.09,1.77,1.66,1.22,3,0)
  const porch=face(church,0,3)
  porch.w=2.87
  gabled(porch,2.68,2.94,1.33,stone,slate,'ashlar')
  door(porch,0,1.79,2.36)
  arch(porch,0,2.43,1.06,.892,.194,.226,ash)
  church.cyl(0,11.58,-6.75,.532,.54,1.61,oak,8)
  church.cyl(0,13.47,-6.75,.039,.83,2.71,slate,8)
  church.ball(0,14.89,-6.75,.11,.169,.11,gold)
  const hall=face(church,0,-32.74,pi)
  hall.w=7.73
  gabled(hall,12.39,4.06,3.17,stock,slate)
  for(let i=-1;i<=1;i++)opening(hall,i*2.29,2.07,1.28,1.83,2)
  for(const k of sides){
    const flank=face(hall,k*hall.w*.5,-6.17,k*pi/2)
    for(const x of [-4,0,4])opening(flank,x,2.19,1.46,2.31,2,2)
    rail(church,k<0?-8.4:1.95,k<0?-1.95:7.63,7.32,iron,1.16)
  }
  path([church.point(0,3),church.point(0,8.2)],2.8)
}

// South Parade, looking west, Old Oxford c.1905. Slate, dormers,
// projecting shop cases and a break for the narrow gardens. The
// present roofs at (-355,-2615), Earth plan and oblique, include
// later extensions. The smithy and police station follow the OS.
function southParade(g){
  houses([
    [-359.3,-2603.4,-352.6,-2606.14,8.33,1,6.51,brick,0,4.8],
    [-351.5,-2606.96,-341.08,-2611.58,7.72,2,6.26,stock,0,6.28],
    [-339.9,-2611.86,-330.18,-2615.96,9.34,2,6.19,brick,0,5.65],
    [-328.9,-2617.06,-318.65,-2621.37,7.93,2,6.39,stock,0,6.74],
    [-317.9,-2621.91,-310.36,-2625.22,9.61,1,6.47,rust,0,5.24]
  ],'parade')
  houses([
    [-307.5,-2627.55,-291.5,-2634.94,10.26,3,6.39,white,0,5.62],
    [-288.72,-2635,-275.06,-2640.67,8.93,2,6.25,brick,0,2.14],
    [-307.08,-2613.02,-324.24,-2605.9,11.97,3,6.36,stock,0,3.75],
    [-383.8,-2653.52,-378.87,-2643.76,8.45,2,5.68,stock],
    [-376.54,-2639.4,-371.34,-2629.29,6.28,2,5.94,brick],
    [-369.34,-2625.65,-365.41,-2616.87,7.76,2,5.97,white],
    [-383.32,-2704.53,-405.51,-2694.12,5.83,4,6.24,brick],
    [-399.64,-2681.33,-396.77,-2675.31,6.51,1,5.66,stock]
  ],'row')
  // Projecting display, hanging boards and dormer on the left in
  // the westward photograph. The exact shop boundary is uncertain.
  houses([[-324.45,-2606.12,-336.88,-2600.62,10,2,6.12,brick,0,5.67]],'corner')
  const corner=run(-336.88,-2600.62,-332.83,-2591.48)
  for(const x of [-3.14,0,3.14]){
    sash(corner,x,4.73,1.29,1.54)
    opening(corner,x,1.62,1.73,1.92,2)
  }
  sash(corner,0,7.19,1.04,1.33)
  for(const [a,b,A,B,c] of [[-336.61,-2600.74,-330.87,-2603.27,wine],[-338.82,-2612.36,-334.41,-2614.07,green]]){
    const f=run(a,b,A,B)
    f.box(0,3.74,.86,.094,.91,1.17,c)
    for(const y of [3.3,4.19])f.box(0,y,.86,.159,.081,1.27,gold)
    f.beam(0,4.35,0,0,4.35,1.61,.094,iron)
    f.beam(0,4.82,0,0,4.35,.73,.073,iron)
    for(const z of [.38,1.33])f.beam(0,4.4,z,0,4.18,z,.055,iron)
  }
  // Former church hall and smith's yard behind the row.
  const hall=run(-392.55,-2671.34,-387.29,-2661.23)
  gabled(hall,14.92,4.91,2.74,brick,slate)
  for(const k of sides){
    lancet(hall,k*3.2,1.15,1.46,2.91,2,.6)
    const side=face(hall,k*hall.w/2,-7.48,k*pi/2)
    for(const x of [-4.67,0,4.67])opening(side,x,2.71,1.67,2.45,2,2)
  }
  door(hall,0,1.45,2.33)
  const smithy=run(-342.22,-2627.8,-335.87,-2630.54)
  gabled(smithy,31.83,3.41,1.71,brick,slate)
  const yard=face(smithy,smithy.w/2,-16,pi/2)
  door(yard,-6.4,3.26,2.81,oak)
  for(const x of [-12,-1.19,4.1,9.29])opening(yard,x,1.98,2.46,1.42,3,2)
  stack(smithy,2.08,5.21,-20,1,rust)
  yardBuildings([
    [-393.24,-2689.24,-402.36,-2685.11,4.59,5.31],
    [-386.47,-2652.42,-372.83,-2658.71,3.26,4.28,stock],
    [-370.85,-2655.68,-360.66,-2660.41,4.57,3.37],
    [-358.71,-2644.12,-368.33,-2639.78,3.56,3.17],
    [-331.29,-2639.8,-327.81,-2641.32,8.57,3.16],
    [-313.84,-2642.26,-309.2,-2644.35,6.79,3.92,stock],
    [-289.53,-2645.2,-278.82,-2649.79,11.28,4.46],
    [-330.06,-2588.58,-335.2,-2586.39,15.57,3.83,stock],
    [-319.5,-2570.31,-316.71,-2571.44,4.12,2.61]
  ])
  const police=run(-300.52,-2616.19,-306.4,-2613.61)
  shell(police,13.84,6.32,2.21,brick)
  door(police,1.46,1.21,2.34,blue)
  sash(police,-1.27,1.71,1.36,1.63)
  for(const k of sides)sash(police,k*1.35,4.71,1.18,1.42)
  police.sign('POLICE',0,3.18,.117,2.31,.4,blue,chalk)
  stack(police,-1.61,8.12,-7,3,brick)

  // The two lost houses and their settings. Summertown.info, A brief
  // history of Summertown, “Some of the large houses”, and Minn p.157.
  const vic=run(-254.39,-2610.8,-259.92,-2625.68)
  shell(vic,16.45,7.55,4.51,rust,clay)
  for(const k of sides){
    bay(vic,4.59*k,2.92,6.65,rust)
    crossGable(vic,4.59*k,6.52,7.55,3.86,rust,clay)
    sash(face(vic,0,.25),4.59*k,8.65,1.63,1.42)
    stack(vic,5.94*k,11.41,-8,4,rust)
    const side=face(vic,k*vic.w/2,-8.23,k*pi/2)
    for(const x of [-5,-1,3])for(const y of [1.96,5.41])sash(side,x,y,1.43,1.93)
  }
  door(vic,0,1.74,2.8,green)
  arch(vic,0,2.93,1.11,.93,.19,.252,trim)
  opening(vic,0,5.39,2.48,1.94,3)
  const kitchen=face(vic,5.57,-21.11,pi)
  kitchen.w=4.22
  gabled(kitchen,4.73,4.72,2.33,rust,clay)
  door(kitchen,0,1.04,2.37)
  sash(kitchen,0,3.77,1.26,1.45)
  stack(kitchen,-1.15,6.22,-3.35,2,rust)
  yardBuildings([
    [-269.16,-2627.65,-265.29,-2629.13,2.35,2.72],
    [-277.39,-2663.59,-273.24,-2665.4,6.27,3.14,stock]
  ])
  const southLawn=run(-243.69,-2668.13,-248.47,-2682.01)
  shell(southLawn,12.81,7.3,3.68,stone)
  for(let i=-2;i<=2;i++){
    sash(southLawn,2.89*i,5.47,1.45,1.89)
    if(i)sash(southLawn,2.89*i,1.89,1.52,2.07)
    else door(southLawn,0,1.42,2.74)
  }
  for(const k of sides){
    southLawn.cyl(k*1.17,1.56,1.22,.17,.216,3.3,trim,10)
    stack(southLawn,k*6.52,10.49,-6.4,3,ash)
    const side=face(southLawn,k*southLawn.w/2,-6.32,k*pi/2)
    for(const x of [-3.79,0,3.79])for(const y of [1.92,5.47])sash(side,x,y,1.44,1.88)
  }
  southLawn.box(0,3.11,.74,3.43,.29,1.98,trim)
  const lean=face(southLawn,-3.23,-15.62,pi)
  lean.w=10.66
  shell(lean,2.96,3.64,1.17,stone)
  for(const x of [-3.84,-1.32,1.32,3.84])opening(lean,x,1.96,1.39,1.97,2,2)
  // The low rear range, the wall returning towards the Parade and the
  // orchard behind Southlawn survive in plan or description. The rows of
  // fruit trees, their individual positions and the garden walk are inferred.
  wall(-253.53,-2648.58,-259.88,-2662.93,1.43,brick)
  fence(-271.45,-2641.76,-296.93,-2693.86)
  fence(-296.93,-2693.86,-246.73,-2713.56)
  for(let i=0;i<3;i++)for(let j=0;j<4;j++){
    const x=-282+i*7.34+j*3.42,b=-2688-i*3.29+j*7.02
    tree(g,...world(x,b),5.46+(3*i+j)%4*.39,106+i*11+j)
  }
  path([[-260,-2668],[-270,-2663],[-281,-2683]],1.12)
  // Kitchen gardens follow the long strip boundaries on both sides
  // of South Parade. Leave room for access around the outbuildings.
  for(const line of [
    [-328.99,-2571.91,-326.52,-2565.81],[-324,-2586,-316.31,-2566.82],
    [-317.51,-2589,-310.2,-2569.14],[-308.44,-2593,-300.4,-2572.42],
    [-299,-2597,-291.46,-2576.12],[-279.74,-2574.27,-325.11,-2558.79],
    [-328.73,-2561.55,-286.81,-2577.6],[-368.41,-2634.63,-352.56,-2641.24],
    [-360.74,-2658.82,-354.84,-2646],[-329.17,-2647.2,-340.23,-2673.42],
    [-318.6,-2652,-330,-2678.4],[-308.53,-2655,-319.86,-2682.51],
    [-300.76,-2656.83,-311.91,-2685.48],[-288.54,-2579.21,-286.32,-2573.49]
  ])fence(...line,1.04)
  path([[-225,-2611],[-242,-2609],[-249,-2613],[-256,-2618],[-251,-2630],[-245,-2635]],3.12)
  path([[-240,-2678],[-243,-2676],[-247,-2675]],2.41)
  for(const line of [
    [[-236.2,-2640],[-232.35,-2629],[-227,-2614.3]],
    [[-224.87,-2607.43],[-221.7,-2597],[-268,-2578]],
    [[-239.38,-2655.51],[-243,-2668.47]], [[-243.91,-2673.32],[-249.54,-2694]],
    [[-247.18,-2650.54],[-270.99,-2640.72]],
    [[-236.2,-2640],[-259.8,-2630.71]],
    [[-264.18,-2629.17],[-295.83,-2616.36],[-280.12,-2574.62]]
  ])for(let i=1;i<line.length;i++)wall(...line[i-1],...line[i],1.51,brick)
}

// George Street and the offset narrow lanes behind the King's Arms.
// The public house is labelled on the older plate and the 1911 revision.
// Its outbuildings, the mouldings and the painted boards are inferred.
function oldVillage(){
  houses([
    [-459.65,-2828.83,-451.15,-2811.56,9,3,5.77,brick,1.5],
    [-449.56,-2809.46,-444.38,-2798.74,8.48,2,5.68,stock],
    [-445.82,-2796.21,-436.46,-2776.22,9.49,4,5.82,rust],
    [-445.47,-2837.02,-451.62,-2834.44,7.65,1,5.61,ash],
    [-412.52,-2847.54,-422.84,-2843.17,7.84,2,5.67,stock],
    [-429.65,-2841.12,-437.67,-2837.81,7.47,2,5.89,rust],
    [-375.46,-2879.64,-350.44,-2890.51,6.37,5,5.64,rust],
    [-320.11,-2901.25,-333.46,-2934.18,6.42,7,5.71,stock,7.52,3.2],
    [-355.07,-2922.42,-339.66,-2928.77,7.91,3,5.62,brick],
    [-344.58,-2881.51,-362.07,-2874.01,6.63,3,5.61,white],
    [-316.79,-2821.7,-310.15,-2824.72,6.23,1,5.44,stock],
    [-288.81,-2758.24,-278.66,-2762.51,6,2,5.31,white],
    [-420.1,-2775.16,-404.7,-2782.34,6.79,3,5.57,stock],
    [-404.65,-2782.38,-387,-2790.17,8.84,4,5.82,rust],
    [-386.82,-2790.24,-367.04,-2798.65,7.53,4,5.72,brick,0,3.1],
    [-366.81,-2798.75,-345.21,-2808.27,8.28,4,5.68,stock,0,2.89],
    [-365.93,-2788.6,-387.53,-2779.4,8.17,4,5.76,white,0,3.9],
    [-387.63,-2779.36,-408.87,-2770.38,10.11,4,5.73,brick],
    [-320.85,-2808.41,-355.63,-2793.01,7,7,5.69,rust,0,3.8],
    [-349.43,-2731.96,-331.56,-2739.33,7.39,4,5.79,stock,0,2.7],
    [-331.24,-2739.54,-312.95,-2747.5,8.12,4,5.61,brick],
    [-312.32,-2747.72,-295.59,-2755.09,6.7,4,5.56,rust,0,3.18],
    [-312.77,-2737.84,-328.69,-2730.71,6.42,3,5.53,white],
    [-328.8,-2730.62,-353.86,-2719.24,7.58,5,5.72,stock],
    [-298,-2739.4,-299.95,-2743.8,6.82,1,5.76,stock]
  ],'row')
  houses([
    [-311.61,-2893.1,-328.68,-2886.51,5.15,3,6.28,stock],
    [-286.97,-2803.56,-290.49,-2815.32,9.12,2,6.49,brick],
    [-276.92,-2773.49,-281.82,-2785.81,14.63,2,6.48,rust,5.72],
    [-262.7,-2746.88,-266.23,-2756.49,9.13,2,6.46,stock,2.12],
    [-263.37,-2713.36,-267.52,-2723.78,12.41,1,7.08,rust,7.62]
  ],'villa')
  // The narrow transverse ranges behind Albert Road and the detached
  // buildings between the King’s Arms and the cottages on Grove Street.
  // No evidence that the runs across the yards were public lanes.
  yardBuildings([
    [-374.21,-2889.06,-354.42,-2897.65,4.8,3.64,stock],
    [-378.79,-2898.67,-374.57,-2900.47,3.26,2.76],
    [-348.54,-2903.88,-350.98,-2909.74,3.31,3.29,ash],
    [-313.74,-2886.97,-321.14,-2884.08,4.23,5.46,stock],
    [-344.02,-2874.58,-352.89,-2870.71,4.94,3.23],
    [-332.27,-2855.17,-337.84,-2866.91,5.56,4.16,stock],
    [-337.28,-2845.49,-339.74,-2851.07,4.28,3.18],
    [-306.96,-2852.18,-310.78,-2859.36,7.96,4.44],
    [-313.31,-2848.56,-318.54,-2846.3,5.31,3.26],
    [-413.4,-2838,-418.31,-2835.72,3.1,3.21],
    [-445.27,-2821.56,-441.06,-2823.58,6.64,3.33],
    [-430.87,-2771.1,-421.78,-2774.91,5.42,4.57],
    [-364.53,-2810.24,-358.84,-2812.83,9.52,4.62,stock],
    [-313.17,-2798.45,-317.53,-2807.32,2.61,4.36,stock],
    [-300.69,-2778.59,-292.13,-2782.21,6.35,3.17],
    [-298.1,-2770.01,-292.21,-2772.67,6.18,4.64,stock],
    [-380.32,-2744.84,-372.82,-2748.16,5.34,4.16],
    [-313.77,-2713.28,-319.05,-2711,4.18,2.66]
  ])
  const pub=run(-293.59,-2843.69,-297.11,-2854.03)
  shell(pub,17.09,6.46,3.4,white)
  for(const k of sides){
    opening(pub,k*3.27,1.61,2.36,1.8,3)
    stack(pub,k*4.57,9.38,-8.43,3,brick)
  }
  for(const x of [-3.31,0,3.31])sash(pub,x,4.84,1.22,1.53)
  door(pub,0,1.23,2.4,wine)
  pub.box(0,3.08,.155,pub.w,.741,.33,wine)
  pub.sign('KING’S ARMS',0,3.09,.34,8.3,.519,wine,gold)
  pub.beam(-4.5,4.32,0,-4.5,4.32,2.26,.1,iron)
  pub.beam(-4.5,3.69,.11,-4.5,4.32,.83,.09,iron)
  pub.box(-4.5,3.72,1.55,.113,1.19,1.15,wine)
  for(const k of sides){
    const side=face(pub,k*pub.w/2,-8.45,k*pi/2)
    for(const x of [-5,-1.62,1.67,5.1])for(const y of [1.69,4.87])sash(side,x,y,1.21,1.58)
    for(const [t,y] of [['KING’S',3.96],['ARMS',3.52]])pub.sign(t,-4.49+k*.093,y,1.55,1.06,.324,wine,gold,k*pi/2)
  }
  path([[-299,-2830],[-310,-2853],[-323,-2850]],2.26)
  path([[-293.72,-2861.4],[-301,-2858.64],[-318.19,-2851.8],[-331,-2847]],2.56)
  for(const [a,b,A,B] of [
    [-306,-2831,-315,-2850],[-318.56,-2824.28,-327,-2845],[-326,-2816,-338,-2840],
    [-332,-2815,-344,-2838],[-345,-2820,-352,-2836],[-371,-2801,-382,-2823],
    [-383,-2797,-393,-2817],[-398,-2798,-404,-2812],[-410,-2786,-419,-2807],
    [-427,-2812,-437,-2833],[-415,-2817,-423,-2836],[-392,-2827,-401,-2847],
    [-425,-2813,-339,-2851],[-331,-2846,-326,-2848],[-322,-2850,-296,-2861],
    [-333,-2857,-295,-2872],[-343,-2850,-358,-2869],
    [-350,-2896,-339,-2899],[-339,-2899,-350,-2923],
    [-388,-2756,-328,-2783],[-305,-2789,-291,-2796],[-319,-2790,-311,-2771],
    [-329,-2786,-321,-2767],[-341,-2781,-332,-2762],[-351,-2777,-342,-2758],
    [-346,-2756,-303,-2775],[-327,-2750,-331,-2761],[-313,-2756,-317,-2767],
    [-367,-2709,-358,-2691],[-356,-2711,-349,-2696],[-338,-2718,-331,-2703],
    [-322,-2725,-314,-2708],[-313,-2730,-305,-2712],[-295,-2737,-288,-2719]
  ])fence(a,b,A,B,1.21)
}

// The two sides of Stratfield open out into long strips with the
// garden boundary turning through the centre of the block. Gate piers
// are kept behind both curves in the pavement.
function stratfield(g){
  houses([
    [-322.38,-2558.87,-319.25,-2550.86,10.87,1,6.69,brick,1.85,4.57],
    [-318.06,-2548.87,-314.97,-2540.77,9.67,1,6.48,rust,1.94,4.08],
    [-313.85,-2538.76,-309.48,-2527.97,10.48,2,6.53,stock,1.95,4.03],
    [-307.38,-2522.51,-304.07,-2514,9,1,6.73,brick,1.88,4.23],
    [-303.06,-2511.51,-299.1,-2502.79,9.6,1,6.61,rust,2.06,4.56],
    [-297.78,-2498.77,-291.87,-2483.73,10.42,2,6.44,stock,1.94,5.26],
    [-291.51,-2481.27,-286.45,-2470.39,9.18,2,6.66,rust,0,4.82],
    [-285.99,-2469.23,-283.01,-2461.39,9.1,1,6.51,brick,0,5.13],
    [-281.42,-2457.69,-277.77,-2445.32,9.89,2,6.69,rust,0,4.48],
    [-274.98,-2442.84,-271.96,-2434.54,9.17,1,6.71,stock,2.64,5.44],
    [-270.44,-2431.76,-268.22,-2422.34,10.12,2,6.42,rust,0,4.72],
    [-267.0,-2419.48,-262.26,-2397.3,9.79,4,6.49,brick,1.68,5.29]
  ],'villa')
  fence(-267,-2565,-226.55,-2386.18,1.3)
  for(const [a,b,A,B] of [
    [-304,-2540,-270,-2552],[-293,-2511,-263,-2521],[-280,-2488,-258,-2496],
    [-272,-2464,-251,-2470],[-262,-2435,-244,-2441],[-251,-2406,-237,-2409],
    [-264,-2555,-235,-2562],[-258,-2532,-232,-2539],[-252,-2504,-225,-2512],
    [-246,-2477,-221,-2483],[-239,-2449,-212,-2457],[-232,-2426,-207,-2434]
  ]){
    fence(a,b,A,B,1.2)
    tree(g,...world(a+6,b-9),5.86+Math.abs(b%5),a)
  }
}

function upperBanbury(){
  // 278–290 Banbury Road. H. Minn, pp.156–157, pl. XV C, February
  // 1914, looking NE over the low paling. Eight whitewashed cottages
  // under one shallow roof. The OS block is already partly rebuilt on
  // the later mosaic. Retain the unbroken terrace seen in the photograph.
  houses([
    [-197.42,-2647.42,-192.39,-2618.8,7.52,8,5.34,white],
    [-193.42,-2618.3,-190.22,-2603.46,10.03,2,6.69,brick,0,3.63]
  ],'row')
  for(const [a,b,A,B] of [
    [-213.9,-2641.18,-210.65,-2630],[-209.97,-2628.19,-206.85,-2618.05]
  ]){
    const f=run(a,b,A,B)
    rail(f,-f.w/2,f.w/2,0,'#78634f')
  }
  // The c.1905 postcard shows a higher wall with brick piers and
  // overhanging trees south of the paling. Leave a gate to the pair.
  for(const [a,b,A,B] of [[-206.6,-2616.51,-204.43,-2610.2],[-203.78,-2608.3,-201.38,-2601.37]]){
    const f=wall(a,b,A,B,.94,brick)
    for(const x of [-f.w/2,0,f.w/2]){
      f.box(x,.42,0,.46,2.04,.48,brick)
      f.box(x,1.48,0,.53,.15,.55,ash)
    }
    f.box(0,1.27,-.43,f.w,.79,.71,'#405036')
  }
  path([[-204,-2609],[-193,-2613]],1.27)
  // 1911 revision. Prominent bend beside the Congregational Church.
  // Follow the cottages and projected wings south of Lonsdale,
  // continuing the more substantial paired houses towards Portland.
  houses([
    [-222.4,-2702.47,-218.98,-2689.64,9.5,2,6.64,brick,3.93,6.8],
    [-218.98,-2689.64,-215.36,-2675.8,9.44,2,6.54,rust,3.9,7.22],
    [-171.71,-2715.64,-204.3,-2709.3,9.98,5,6.61,brick,1.91,4.26],
    [-244.56,-2793.58,-241.67,-2782.18,10.92,2,6.51,stock,6.71,4.59],
    [-241.57,-2781.9,-236.78,-2766.97,11.39,2,6.47,rust,6.42,4.54],
    [-236.56,-2766.58,-232.13,-2751.62,11.38,2,6.51,brick,6.17,4.82],
    [-232,-2751.06,-228,-2736.94,11.21,2,6.45,rust,5.75,4.25],
    [-227.9,-2736.61,-224.2,-2722.54,11.36,2,6.55,brick,5.18,3.92],
    [-270.5,-2857.45,-267.4,-2846.62,12,1,7.16,stock,5.47,4.67],
    [-295.16,-2942.32,-290.96,-2931,9,1,6.44,brick,6.41,3.38],
    [-327.52,-3030.19,-323.87,-3019.32,12.62,1,6.84,rust,5.82,2.13],
    [-287.78,-2997.78,-300.06,-2993.39,10.12,1,6.58,brick,0,4.35]
  ],'villa')
}

// Plotted walls, entries and the long south lawn. Intermediate garden
// trees and lamp positions are conjectural.
function grounds(g){
  for(const points of [
    [[-327,-2561],[-225,-2588],[-172,-2387],[-257,-2365],[-280,-2461]],
    [[-423,-2743],[-388,-2759],[-373,-2721],[-409,-2704]],
    [[-303,-2614],[-238,-2640],[-223,-2596],[-278,-2576]],
    [[-388,-2672],[-267,-2725],[-246,-2655],[-355,-2606]],
    [[-289,-2843],[-256,-2856],[-216,-2725],[-232,-2720]],
    [[-207,-2599],[-193,-2604],[-180,-2611],[-200,-2657],[-215,-2649]]
  ])parcel(points,lawn)
  for(const [x,z,a,b] of [[-173,-2476,-149,-2482],[-169,-2464,-146,-2470],
    [-188,-2544,-169,-2551],[-186,-2538,-166,-2544],[-209,-2629,-194,-2633]]){
    path([[x,z],[a,b]],1.08)
  }
  // Mark broad private forecourts clear of the two public footways.
  parcel([[-207,-2658],[-213,-2676],[-223.1,-2674],[-218.5,-2656],[-215.1,-2643.5],[-205,-2648]],gravel)
  parcel([[-196,-2479],[-219,-2565],[-213,-2568],[-193,-2480]],gravel)
  parcel([[-301,-2859],[-294,-2861],[-287,-2836],[-299,-2832]],gravel)
  for(const [a,b,A,B] of [
    [-208,-2376,-215,-2404],[-201,-2290,-208,-2321],[-159,-2283,-171,-2280],
    [-386,-2681,-322,-2709],[-378,-2677,-293,-2713],[-344,-2656,-320,-2665],
    [-363,-2765,-307,-2790],[-428,-2812,-390,-2828],[-371,-2909,-350,-2917],
    [-425,-2887,-381,-2903],[-355,-2919,-404,-3024],[-357,-2591,-351,-2577],
    [-172,-2484,-153,-2491],[-171,-2463,-151,-2468],[-174,-2471,-151,-2477],
    [-166,-2496,-154,-2500],[-175,-2519,-157,-2526],[-176,-2528,-157,-2535]
  ])fence(a,b,A,B)
  for(const [a,b,h] of [
    [-119,-2255,12],[-148,-2223,13],[-159,-2253,10],[-177,-2339,12],
    [-154,-2234,9],[-158,-2216,8],[-184,-2320,7],[-191,-2337,8],
    [-103,-2305,6],[-114,-2348,8],[-121,-2373,7],[-133,-2403,8],
    [-136,-2465,7],[-147,-2542,6],[-157,-2567,7],[-210,-2643,8],
    [-108,-2276,8],[-125,-2332,8],[-145,-2400,6],[-165,-2435,11],[-166,-2461,10],
    [-163,-2499,9],[-147,-2458,8],[-163,-2473,7],[-168,-2506,11],[-181,-2534,10],[-187,-2549,9],[-192,-2573,12],[-228,-2582,13],
    [-224,-2602,15],[-232,-2619,14],[-236,-2629,10],[-199,-2606,14],[-201,-2615,12],
    [-247,-2599,10],[-265,-2596,12],[-241,-2623,13],[-250,-2636,11],[-241,-2656,13],
    [-262,-2633,8],[-286,-2612,11],[-291,-2604,9],[-284,-2584,9],[-271,-2588,7],
    [-313,-2582,7],[-326,-2574,8],[-308,-2667,8],[-326,-2654,7],[-357,-2639,8],
    [-251,-2690,13],[-285,-2651,9],[-296,-2667,8],[-328,-2682,7],[-350,-2664,9],
    [-365,-2677,10],[-370,-2688,11],[-341,-2685,9],[-315,-2691,8],[-282,-2720,11],
    [-280,-2769,10],[-289,-2800,10],[-323,-2790,9],[-303,-2839,7],[-310,-2869,13],
    [-361,-2697,9],[-400,-2751,10],[-342,-2774,7],[-367,-2766,8],[-318,-2764,7],
    [-378,-2813,7],[-401,-2803,9],[-416,-2799,8],[-408,-2828,7],[-377,-2831,8],
    [-332,-2866,10],[-351,-2851,10],[-385,-2851,11],[-399,-2838,7],[-435,-2819,8],
    [-386,-2893,8],[-432,-2869,8],[-457,-2847,10],[-335,-2955,13],[-338,-2982,10],
    [-358,-3033,10],[-290,-2961,8],[-279,-2929,11],[-240,-2826,11],[-205,-2741,12]
  ])tree(g,...world(a,b),h,a)
  for(const p of [[-355,-2601.7],[-305,-2624.37],[-279,-2636.06],[-390,-2712.03],
    [-370,-2788.78],[-336,-2895.41],[-216,-2372.94],[-201,-2277.66]])lamp(p)
}

export function summertownCentre(g){
  grounds(g)
  upperBanbury()
  stratfield(g)
  banburyWest()
  banburyEast()
  stJohn(g)
  twining()
  oldVillage()
  southParade(g)
}
