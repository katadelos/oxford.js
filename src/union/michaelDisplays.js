import {retain} from '../core/placement.js'
import {material} from '../architecture/materials.js'
import {carving,rosette,blade} from '../architecture/ornament/relief.js'
import {mouldings,repeatRelief} from '../architecture/nearby.js'
import {samples,revolve,loft} from '../architecture/geometry/surfaces.js'
import {archPath,section} from '../architecture/profiles.js'
import {face,sides,pi} from '../architecture/range.js'
import {coat,hat,parcels} from '../architecture/drapery.js'
import {tradePrint} from '../architecture/tradePrint.js'
import {bicycle} from '../districts/central/highMagpie.js'

const gilt=material('brass','#c29951'),oak=material('wood','#704830'),umbra=material('wood','#392a26')
const gesso=material('paint','#d8bc86'),black=material('iron','#1d2326')
const paper=material('paint','#f3deb2'),ink=material('paint','#4b3931')

// Adapt the three door lights to their trades. Keep the centre clear
// of paint. The fan is recessed behind the projecting console ends.
export function storefront(f,entry,tint,style,monogram){
  const half=f.w/2,x=entry*(half-.777),g=face(f,x,0),colour=material('wood',tint)
  const c=carving(g,{colour:gilt,range:95}),draw=mouldings(g,185)
  const arc=(y,r,h,z,d)=>section(archPath(0,y,r,h,false,18),
    [[-d,z],[-d,z+.017],[0,z+.031],[d,z+.017],[d,z]],(...p)=>draw(gilt,...p))
  for(const k of sides){
    const u=k*.455
    g.box(u,1.255,.114,.043,2.303,.051,colour)
    g.box(u,1.255,.14,.009,2.26,.014,gilt)
    const y=style==='tailor'?2.09:2.141
    c.tube([[k*.266,1.473,.126],[k*.266,y,.126]],.007)
    const corner=c.child(k*.211,2.116,.129,.101,k*.406)
    blade(corner,{width:.556,lobes:2})
    for(const n of [-1,1])c.oval(k*.243,1.821+n*.308,.128,.018,.019,.009)
    const X=k*(half-.135)
    for(const j of [0,1])rosette(f,{x:X,y:j?2.689:.586,z:.724,size:.121,colour:gilt,petals:6})
  }
  for(const y of [1.474,2.14])c.tube([[-.268,y,.125],[.268,y,.125]],.007)
  // A long pull on a curved mounting, a kick plate, and a roller
  // blind with its ends let into catches behind the fascia.
  for(const y of [1.176,1.549])c.oval(.371,y,.126,.038,.057,.016)
  c.tube([[.371,1.176,.137],[.371,1.191,.198],[.371,1.533,.198],[.371,1.549,.137]],.018)
  c.block(0,.19,.104,.876,.089,.021,.005)
  for(let i=0;i<7;i++)c.tint(umbra).oval((i-3)*.129,.19,.125,.007,.007,.004)
  g.box(0,2.676,.137,.951,.363,.038,material('paint','#324341'))
  for(let i=-3;i<=3;i++){
    const u=i*.124
    const path=samples(16,t=>[u+.058*Math.cos(2*pi*t),2.676+.152*Math.sin(2*pi*t),.166],true)
    c.tube(path,.009,{loop:true})
    c.oval(u,2.676,.164,.039,.045,.014)
  }
  if(style==='agent'){
    const stamp=c.child(0,1.804,.128)
    for(const r of [.12,.138])stamp.tube(samples(28,t=>[r*Math.cos(t*2*pi),r*Math.sin(t*2*pi),0],true),.006,{loop:true})
    if(monogram==='F'){
      stamp.tube([[-.042,-.072,0],[-.042,.068,0],[.043,.068,0]],.009)
      stamp.tube([[-.042,.004,0],[.026,.004,0]],.009)
    }else stamp.tube([[-.08,.043,0],[-.047,-.061,0],[0,.039,0],[.047,-.061,0],[.08,.043,0]],.009)
  }else if(style==='cycles'){
    c.tube(samples(28,t=>[.156*Math.cos(t*2*pi),1.783+.156*Math.sin(t*2*pi),.131],true),.015,{loop:true})
    for(let j=0;j<12;j++)c.tube([[0,1.783,.132],[.147*Math.cos(j*pi/6),1.783+.147*Math.sin(j*pi/6),.132]],.004)
  }else{
    arc(1.856,.226,.237,.117,.009)
    for(const k of sides)c.tube([[k*.226,1.488,.134],[k*.226,1.856,.134]],.009)
  }
  const blind=retain(f,'shop-roller',185),length=f.w-.586
  blind.cyl(0,2.956,.794,.064,.064,length,colour,14,pi/2)
  for(const k of sides){
    const u=k*length/2
    blind.cyl(u,2.956,.794,.077,.077,.034,gilt,12,pi/2)
    blind.box(u,2.955,.754,.023,.176,.136,black)
    blind.box(u,3.044,.818,.027,.04,.164,gilt)
  }
  for(let j=0,n=Math.floor(length/.157);j<n;j++){
    const x=length*((j+.5)/n-.5)
    blind.box(x,3.561,.847,.069,.084,.098,colour)
  }
}

// A mixture of mounted views, measured plans and particulars on the
// auctioneer's rails. The sheets are hypothetical. No specific sale
// or location is ascribed to the firm.
function drawing(f,x,y,width,height,j){
  const g=carving(f,{x,y,z:.426,colour:paper,range:95}),w=width/2,h=height/2
  g.tint(umbra).block(0,0,-.029,width+.028,height+.028,.041,.007)
  g.block(0,0,.011,width,height,.008)
  const p=g.tint(ink),stroke=(x,y,u,v,d=.005)=>p.tube([[x*w,y*h,.021],[u*w,v*h,.021]],d,{steps:4})
  if(j%3===0){
    for(const k of sides)for(let i=0;i<3;i++)stroke(-.74,k*(.9-i*.094),.74,k*(.9-i*.094),i?.003:.006)
    for(let i=0;i<7;i++)stroke((i/3-1)*.77,-.51,(i/3-1)*.77,.51)
    for(const k of sides)stroke(-.77,k*.51,.77,k*.51)
    stroke(-.25,.13,.26,.13);stroke(-.77,-.21,-.25,-.21)
    stroke(.26,-.14,.77,-.14)
    const plot=p.tint(material('paint','#b06647'))
    plot.block(-.385*w,.15*h,.024,.205*w,.43*h,.003)
  }else if(j%3===1){
    tradePrint(f,'landscape',x,y+.018,.45,width-.039,height*.715,j%4)
    stroke(-.622,-.804,.622,-.804,.007)
  }else{
    for(let i=0;i<9;i++){
      const a=i===0?.649:i===1?.747:i===7?.443:.844
      stroke(-a,.811-i*.209,a,.811-i*.209,i===1?.015:i===0?.009:.004)
    }
    g.tint(material('paint','#9c3728')).oval(.029,-.044,.025,.053,.043,.004)
  }
  const pin=g.tint(gilt)
  for(const k of sides)pin.oval(w*.854*k,h*.892,.026,.011,.011,.008)
}

export function particulars(f,entry,tint,monogram='W'){
  storefront(f,entry,tint,'agent',monogram)
  const width=f.w-1.654-(entry===1?.18:0),x=-entry*(.592+(entry===1?.09:0))
  const g=face(f,x,0),c=retain(g,'sale-cards',185)
  g.box(0,1.591,.154,width-.083,1.923,.037,material('paint','#8e7050'))
  const step=width/3
  for(const i of [-1,0,1]){
    const u=i*step
    for(const k of sides){
      const a=u+k*step*.311
      c.cyl(a,1.581,.382,.012,.012,1.932,gilt,8)
      for(const y of [.69,1.319,2.486])c.ball(a,y,.382,.029,.031,.03,gilt)
    }
    if(i===entry){
      drawing(g,u,1.927,step*.758,.873,0)
    }else{
      for(let j=0;j<2;j++)for(const k of sides)
        drawing(g,u+k*step*.207,1.623+j*.579,step*.361,.489,8+i+3*k+j)
    }
    for(const k of sides)drawing(g,u+k*step*.204,.996,step*.353,.49,i===entry?2:k===i?0:1)
  }
  for(const y of [.69,1.326,2.496]){
    c.box(0,y,.382,width-.113,.034,.064,oak)
    c.box(0,y,.424,width-.113,.012,.019,gilt)
  }
}

// Two different heights of garment stand leave a sightline to hanging
// samples at the back. The selvedge follows each fold over the pitched
// rail. The cloth and door glass share neither a plane nor a shader.
export function tailors(f,tint){
  storefront(f,0,tint,'tailor')
  const r=f.w/2,w=r-1.007
  for(const k of sides){
    const g=face(f,k*(.772+w/2),0)
    g.box(0,1.581,.164,w,1.873,.04,material('paint',k<0?'#a18465':'#b09274'))
    g.cyl(0,2.208,.257,.026,.026,w-.124,gilt,12,pi/2)
    g.box(0,.683,.351,w-.137,.074,.391,oak)
    g.box(0,.689,.563,w-.128,.021,.024,gilt)
    for(const j of [-2,-1,0,1,2]){
      const u=j*w*.186,pick=(3+k*j)%4
      const colour=['#2e393b','#876255','#546050','#463544'][pick]
      const fabric=material('paint',colour)
      const drop=pick===3?1.042:.778
      const fold=(d,p)=>samples(22,t=>[u+(t-.5)*.444,2.21-d+.019*Math.cos(t*7*pi),p+.015*Math.sin(t*8*pi)])
      loft(g,fabric,[fold(drop-.164,.216),fold(.04,.215),fold(-.032,.224),
        fold(-.043,.252),fold(-.019,.295),fold(drop,.297)],{closed:false,range:95})
      const trim=carving(g,{x:u,y:2.211-drop,z:.323,colour:gesso})
      for(const y of [.034,.058])trim.tube(samples(14,t=>[.437*(t-.5),y+.018*Math.cos(t*7*pi),0]),.004)
    }
    for(const j of [-2,-1,0,1,2]){
      const u=j*w*.184
      if(j===k||j===-2*k){
        const h=j===k?.983:.811
        g.box(u,(h+.716)/2,.375,.506,h-.716,.305,umbra)
        g.box(u,h-.011,.381,.538,.031,.324,oak)
        coat(face(g,u,.036),0,h,Math.abs(2+2*k+j))
      }else if(j){
        g.box(u,.856,.361,.431,.29,.368,umbra)
        g.box(u,1.004,.368,.45,.022,.38,gilt)
        hat(g,u,1.015,k<0?1:0)
      }else{
        parcels(g,u,.724,2+j,false,.232,.411)
      }
    }
  }
}

function wheel(g,x,r){
  const c=carving(g,{x,y:2.469-r,z:.347,colour:black,range:95})
  c.tube(samples(36,t=>[r*Math.cos(2*pi*t),r*Math.sin(2*pi*t),0],true),.024,{loop:true})
  const metal=c.tint(gilt)
  for(let i=0;i<12;i++){
    const x=r*Math.cos(pi*i/12),y=r*Math.sin(pi*i/12)
    metal.tube([[x,y,.012],[-x,-y,.012]],.004,{steps:3})
  }
  metal.oval(0,0,.008,.034,.034,.033)
  c.tube([[0,r-.032,.006],[0,r-.032,.057],[0,r+.094,.057],[0,r+.094,-.126]],.009)
}

export function cycles(f,tint){
  storefront(f,0,tint,'cycles')
  const d=2.119
  for(const k of sides){
    const g=face(f,k*d,0)
    g.box(0,1.588,.18,2.476,1.88,.048,material('paint','#d5c099'))
    g.box(0,.68,.339,2.417,.062,.398,oak)
    g.box(0,.688,.549,2.42,.02,.019,gilt)
    for(const x of [-.597,.597])g.box(x,.725,.446,.179,.066,.109,umbra)
    if(k<0){
      wheel(g,-.717,.31);wheel(g,.057,.269)
      g.box(.804,2.442,.265,.527,.049,.162,oak)
      for(let i=0;i<5;i++){
        const p=face(g,.615+.094*i,.327)
        p.cyl(0,2.148,0,.027,.027,.541,black,9)
        for(const y of [1.893,2.408])p.cyl(0,y,0,.031,.031,.036,gilt,10)
        p.cyl(0,2.464,0,.023,.023,.096,oak,10,pi/2)
      }
    }else{
      for(let j=-2;j<3;j++){
        const c=face(g,j*.412,.351)
        c.box(0,1.979,0,.415,.039,.231,oak)
        revolve(c,j%2?black:gilt,[[2,.063],[2.02,.106],[2.064,.098],[2.152,.071],
          [2.211,.137],[2.229,.12],[2.279,.063],[2.333,.056],[2.356,.076]],{steps:12,caps:true})
        c.cyl(0,2.128,.089,.061,.078,.058,paper,14,0,pi/2)
      }
    }
  }
  repeatRelief(f,[{x:-d,y:-.086},{x:d,y:-.086}],bicycle)
}
