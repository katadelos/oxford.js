import {material} from '../../architecture/materials.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {hoodMould} from '../../architecture/hood.js'
import {brick,lights,returnBlock} from './grandpontRanges.js'
import {crossGable} from '../../architecture/gable.js'
import {face,gradedSill,iron,slate,sides,trim,brickHead} from '../../architecture/range.js'
import {terraceRange,entrance,garden,partyStack,eaves,pipe,yard,lintel} from './grandpontDomestic.js'

const red='#a15a43',buff='#b5986d',dark='#814433',bath='#d4c3a0',green='#30493e',blue='#354150'

// OS Berkshire VI.3 between Newton and Edith, c.1910. Google Street View
// 521.91 1407.55 and 532.77 1436.32, Sept 2024: half-basements, steps
// to paired entries, three tiers of sashes against the splay.
function newtonFront(s){
  const line=[535.25,1470.83,510.23,1406.71],n=13,d=8.17,h=7.95,r=2.76
  const wall=brick(red),range=terraceRange(s,'abingdon-535.25',line,{
    depth:d,eaves:h,roof:{rise:r,cover:slate},wall,period:'1910',
    source:'OS Berkshire VI.3. EA 1m DSM. Street View Abingdon Road, September 2024, nos. 90 and adjoining.',
    inferred:'Pre-paint brick colours, stair rise, subdivision and extent of kitchen returns'
  })
  const {front:f,rear,ground}=range,w=f.w/n
  eaves(f,h)
  eaves(rear,h)
  for(const y of [2.19,4.52,5.21,7.04,7.48])f.course({y,height:.079,depth:.1,material:bath})
  for(let i=0;i<n;i++){
    const id='plot-'+(i+1),x=w*(i+.5-n/2),k=i%2?1:-1
    const door=x+k*(w/2-.947),u=x-k*.83
    const gate=1.91-.53*i/(n-1)
    entrance(f,id+'-entry',door,k>0?blue:green,gate,1.56,bath)
    garden(ground,x,w,door,gate,red)
    lights(f,id+'-landing-1',door,6.081,.77,1.702,1,2)
    lintel(f,door,6.932,.77,bath)
    const tiers=[{y:1.029,height:1.19},{y:3.196,height:1.769},{y:6.089,height:1.731}]
    f.bay({id:id+'-bay',x:u,width:3.037,frontWidth:1.51,projection:1.018,
      aperture:1.102,returnAperture:.626,lights:1,columns:1,base:-.83,top:7.483,tiers,surround:wall,
      compose:bay=>{
        for(const {y,height} of tiers){
          bay.band(y+height/2,bath,[[.008,0],[.069,.037],[.069,.22],[.013,.22]])
          bay.weather({y:y-height/2-.06,rise:.056,out:.095,thickness:.058,colour:bath})
        }
        bay.band(7.39,iron,[[0,-.04],[.095,-.034],[.095,.095],[0,.095]])
      }})
    f.obstacle(u,.497,2.627,1.007)
    const g=crossGable(f,id+'-attic',{x:u,width:3.2,base:7.478,eaves:h-.2,rise:2.234,
      z:1.023,depth:4.812,wall,cover:slate,coping:dark})
    lights(g,'light',0,8.371,.838,1.146,1,2)
    lintel(g,0,8.947,.682,bath)
    f.box(u,7.609,.425,3.193,.283,.88,wall)
    for(const [j,y] of [3.191,6.032].entries())lights(rear,id+'-yard-'+(j+1),-x-k*.972,y,1.149,1.659)
    yard(range,id,x,w,k,d,26,red,true)
    if(i===n-1)partyStack(f,x,h,d,r,dark)
    if(k===1){
      pipe(f,x+w/2,h)
      partyStack(f,x-w/2,h,d,r,dark)
      pipe(rear,-x+w/2,h)
    }
  }
}

// The Vellum Book plan reproduced in Woolley, Victorian Development:
// five pairs and a detached eleventh. The shared drives are easily read
// as missing plots. The blank brick returns and recessed side entrances
// survive between the later infills (Street View 503.64 1344, July 2026).
function grandpontVillas(s){
  for(const [i,a,b,A,B] of [[0,501.32,1322.31,504.86,1332.05],
    [1,507.15,1337.97,510.71,1348.32],[2,512.52,1353.24,515.78,1363.12],
    [3,516.16,1367.43,519.43,1377.23],[4,520.34,1380.32,523.86,1390.41],
    [5,524.46,1392.82,527.36,1399.99]]){
    const n=i===5?1:2,h=i<3?8.86:8.35,d=9.07,r=2.02
    const x=(a+A)/2,z=(b+B)/2,yaw=Math.atan2(b-B,A-a)
    const p=face(s.level(x,z),x,z,yaw),ground=face(s,x,z,yaw)
    const w=Math.hypot(A-a,B-b),lot=w/n
    const wall=material('render','#ded2b9')
    const range=returnBlock(p,'abingdon-'+a,w,d,h,wall,{rise:r,cover:slate},
      'OS Berkshire VI.3. Woolley, Victorian Development, Grandpont Villas. Google July 2026, Abingdon Road.',
      'Side door station, rear wings, finishes and ironwork',{1:brick(red),'-1':brick(red)})
    const {front:f,rear,ends}=range
    range.ground=ground
    roofPlanes(f,{wings:[{width:w+.32,depth:d+.32,z:-d/2,y:h,rise:r,hip:Math.min(w/2,d/2)}],
      colour:slate,thickness:.102})
    eaves(f,h)
    eaves(rear,h)
    partyStack(f,0,h,d,r,dark)
    for(const y of [h-2.49,h-.258])f.course({y,height:.097,depth:.19,material:trim})
    for(let j=0;j<n;j++){
      const id='plot-'+(j+1),k=j?1:-1,u=n===1?0:k*w*.235
      const side=ends[k],station=k*2.55
      const sill=gradedSill(side,station,1.03,.216)
      side.door({id:id+'-entry',x:station,sill,width:1.004,height:2.08,fanlight:'round',fanHeight:.533,
        paint:k>0?green:blue})
      hoodMould(side,{x:station,spring:sill+2.08,radius:.584,rise:.613,drop:2.08,colour:trim})
      side.box(station,sill-.176,.236,1.36,.301,.543,bath)
      lights(side,'stair',station,4.54,1.06,1.463,2,4)
      const edge=k*(w/2+.557)
      ground.box(edge,-.081,-1.18,1.07,.241,10.54,'#afa284')
      garden(ground,n===1?0:k*w/4,lot,k*(w/2-1.01),2.49,buff,true,-k)
      ground.box(edge-k*.99,-.093,1.82,2.38,.258,1.086,'#afa284')
      f.bay({id:id+'-bay',x:u,width:2.942,frontWidth:1.49,projection:.94,lights:1,columns:2,
        y:1.687,height:1.946,base:-.71,top:2.944,surround:wall,courses:[2.855],
        roof:{colour:slate,y:2.976,out:.097,ridge:[[-.723,3.35,0],[.723,3.35,0]]}})
      f.obstacle(u,.46,2.51,.92)
      for(const [l,y] of [[1,4.74],[2,h-1.322]]){
        const ht=l===1?1.887:1.494
        lights(f,id+'-room-'+l,u,y,1.27,ht,2,4)
        lights(rear,id+'-yard-'+l,-u-k*.886,y,1.092,ht,2,4)
      }
      const length=[18,17.5,16,13.5,12,11][i]
      yard(range,id,n===1?0:k*w/4,lot,k,d,length,red,true)
      pipe(rear,-u-k*lot*.41,h)
    }
  }
}

// Taunt 1905, POX0113164, looking north past New Hinksey Villas:
// a triple, then a single over the door, paired lights in the high
// gables. Street View 710.60 1826.58, July 2026, confirms the spring
// course and tiny corbels. The unpainted centre supplies the colour.
function lancets(f,id,x,y,n,height){
  const step=.78
  for(let i=0;i<n;i++){
    const u=x+(i-(n-1)/2)*step
    f.opening({id:id+'-'+i,x:u,y,width:.664,height,kind:'pointed',lights:1,rows:2,bars:0,rise:.412,sill:false})
    hoodMould(f,{x:u,spring:y+height/2-.41,radius:.367,rise:.459,pointed:true,thickness:.112})
    f.box(u,y-height/2-.171,.093,.122,.207,.151,bath)
  }
  f.box(x,y-height/2-.054,.064,n*step+.133,.112,.275,bath)
}
function newHinkseyVillas(s){
  const d=8.17,h=6.82,r=2.664,n=10,wall=brick('#ac9164')
  const range=terraceRange(s,'abingdon-702.45',[702.45,1848.08,681.18,1797.48],{
    depth:d,eaves:h,roof:{rise:r,cover:slate},wall,period:'1910',
    source:'OS Berkshire VI.3. Taunt 1905 POX0113164. Google Street View July 2026 at 710.60 1826.58.',
    inferred:'Northern limit of the pointed group, porch colours, stair height and rear return widths'
  })
  const {front:f,rear,ground}=range,w=f.w/n
  eaves(f,h)
  eaves(rear,h)
  for(const y of [3.223,5.493])f.course({y,height:.089,depth:.126,material:bath})
  for(let i=0;i<n;i++){
    const id='plot-'+(i+1),x=w*(i+.5-n/2),k=i%2?-1:1,u=x-k*.874,door=x+k*(w/2-.987)
    const gate=2.85
    garden(ground,x,w,door,gate,buff)
    entrance(f,id+'-entry',door,k>0?blue:green,gate,.674,bath)
    f.bay({id:id+'-bay',x:u,width:3.078,frontWidth:1.646,projection:1.041,base:-.64,top:3.337,
      y:2.043,height:1.745,lights:1,columns:1,aperture:1.186,returnAperture:.632,
      courses:[3.148,3.337],plinth:buff,surround:bath,
      compose:bay=>{
        for(const p of bay.rail(3.54,.02)){
          if(!p[2])continue
          f.box(u+p[0],3.505,p[2],.168,.301,.17,bath)
          f.gable(u+p[0],3.664,p[2],.17,.156,.169,bath)
        }
      }})
    f.obstacle(u,.5,2.64,1.032)
    lancets(f,id+'-room-1',u,4.935,3,1.936)
    lancets(f,id+'-landing-1',door,4.935,1,1.936)
    const g=crossGable(f,id+'-attic',{x:u,width:3.094,eaves:h-.15,rise:2.072,
      depth:3.67,base:6.17,z:.246,wall,cover:slate,coping:dark})
    lancets(g,'pair',0,7.074,2,1.383)
    g.cyl(0,h+2.249,.083,.039,.061,.641,iron,7)
    for(const j of sides)g.beam(j*.135,h+2.319,.083,0,h+2.319,.083,.044,iron)
    lights(rear,id+'-yard-1',-x-k*1.21,4.863,1.132,1.578)
    yard(range,id,x,w,k,d,20,buff,true)
    if(k===1){
      partyStack(f,x+w/2,h,d,r,dark)
      pipe(f,x+w/2,h)
      pipe(rear,-x-w/2,h)
    }
  }
}

// The short flats by Lake and Vicarage Roads have narrow box sashes
// and flush brickwork. At the Sunningwell turn the paired bays rise
// into steep hips. The disused garden strip stays open at their backs.
function abingdonRow(s,line,n,h,c,type,gates,length,period='1910',d=8.17){
  const wall=brick(c),r=h>7?2.68:2.36
  const range=terraceRange(s,'abingdon-'+line[0],line,{
    depth:d,eaves:h,roof:{rise:r,cover:slate},wall,period,
    source:'OS Berkshire VI.3 and EA DSM. Google Street View 512 1382 (Sept 2024), 629 1651, 694 1789 and 750 1921 (July 2026).',
    inferred:'Fronts at the redeveloped Vicarage Road end, roof breaks, door colours, plot ends and scullery heights'
  })
  const {front:f,rear,ground}=range,w=f.w/n
  const high=type==='steps',double=high||type==='hips',flat=type==='flat'
  eaves(f,h)
  eaves(rear,h)
  if(double)for(const y of [h-3.18,h-.471])f.course({y,height:.149,depth:.154,material:high?bath:dark})
  for(let i=0;i<n;i++){
    const id='plot-'+(i+1),x=w*(i+.5-n/2),k=i%2?-1:1,u=x-k*.798,door=x+k*(w/2-.989)
    const gate=gates[0]+(gates[1]-gates[0])*(i+.5)/n
    entrance(f,id+'-entry',door,k>0?green:blue,gate,high?1.346:flat?.17:.301)
    garden(ground,x,w,door,gate,c,!flat)
    if(flat){
      lights(f,id+'-room-0',u,1.514,1.224,1.577,2,2)
      brickHead(f,u,2.303,1.224,dark)
    }else{
      const tiers=[{y:high?2.977:1.69,height:1.652}]
      if(double)tiers.push({y:high?5.807:4.45,height:1.55})
      const top=high?6.979:double?5.652:2.811
      const width=Math.min(w*.56,3.034),frontWidth=width-1.232
      f.bay({id:id+'-bay',x:u,width,frontWidth,projection:.942,base:-.72,top,
        lights:1,columns:2,tiers,surround:wall,courses:[top-.136],
        compose:bay=>{
          for(const {y,height} of tiers)bay.band(y+height/2,bath,[[0,0],[.068,.014],[.068,.211],[0,.221]])
        },
        roof:{colour:slate,y:top+.05,out:.085,
          ridge:double?[[0,top+1.823,0]]:[[-frontWidth*.35,top+.433,0],[frontWidth*.35,top+.433,0]]}})
      f.obstacle(u,.464,width-.342,.93)
    }
    if(!double){
      lights(f,id+'-room-1',u,h-1.349,1.153,1.431,2,2)
      lintel(f,u,h-.632,1.153,bath)
    }
    if(double||!flat){
      lights(f,id+'-landing-1',door,high?5.76:h-1.349,.936,1.431,1,2)
      lintel(f,door,high?6.476:h-.632,.936,bath)
    }
    if(high){
      for(const [j,a] of [u,door].entries()){
        lights(f,id+'-loft-'+j,a,h-.953,.912,1.005,2,2)
        lintel(f,a,h-.447,.912)
      }
    }
    if(k===1){
      const edge=i===n-1?x:x+w/2
      partyStack(f,edge,h,d,r,dark)
      pipe(f,i===n-1?x-w/2+.13:edge,h)
      pipe(rear,-edge,h)
    }
    const back=Array.isArray(length)?length[i]:length
    if(!back)continue
    lights(rear,id+'-yard-1',-x-k*w*.235,high?5.54:4.18,1.148,1.463)
    if(high)lights(rear,id+'-yard-2',-u,7.532,.984,1.312)
    yard(range,id,x,w,k,d,back,c,high)
  }
}

export function abingdonVillas(s){
  grandpontVillas(s)
  // Western Road returns at 431.31,1103.4. Its bakehouse shares the
  // party wall with the two northern plots, eliminating their outriggers.
  abingdonRow(s,[440.58,1122.81,439.28,1103],4,6.37,buff,'bay',[3.14,2.83],[4.65,4.65,0,0],'1911',7.9791)
  abingdonRow(s,[504.4,1396.22,497.13,1375.63],4,8.61,buff,'steps',[3.11,3.32],21)
  newtonFront(s)
  abingdonRow(s,[552.82,1520.52,547.69,1505.91],3,6.18,buff,'bay',[4.9,3.98],11)
  abingdonRow(s,[621.47,1665.26,606.84,1633.42],6,5.69,buff,'flat',[2.36,1.23],7)
  abingdonRow(s,[639.02,1701.39,634.81,1690.13],2,5.73,red,'bay',[2.44,1.46],10)
  abingdonRow(s,[653.63,1733.97,640.29,1703.31],6,5.93,buff,'bay',[2.31,2.16],17)
  abingdonRow(s,[669.03,1771.61,663.42,1760.11],2,5.91,red,'flat',[2.95,3.07],19)
  newHinkseyVillas(s)
  abingdonRow(s,[731.28,1924.12,719.23,1892.15],6,5.92,red,'hips',[4.72,4.13],16,'1914')
  abingdonRow(s,[740.01,1953.63,736.07,1942.93],1,5.8,red,'bay',[6.74,6.59],14,'1914')
}
