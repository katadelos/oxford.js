import {placed} from '../../core/placement.js'
import {masonry} from '../west/castle.js'

// Donald Insall Associates, 1–23 Museum Road, plates 2.4, 2.5, 3.3–3.7
// and section 3.3; Oxford History's numbering table. Addresses here
// use the later odd numbers for clarity. The 1873 Town Plan shows two
// racquet courts where 33–41 stand on the later OS. Their heights,
// and the lost villas' detailing, are interpreted.
export function museumStreet(s){
  const cream='#e6dcc6',buff='#cbb99c',stone='#bea783',red='#9d5c48',slate='#565c61',glass='#3d4a4e',green='#33472e',iron='#343431',oak='#634638',two=[-1,1],pi=Math.PI
  function face(A,B){
    const [x,z]=A,[X,Z]=B
    return placed(s.level((x+X)/2,(z+Z)/2),(x+X)/2,(z+Z)/2,Math.atan2(z-Z,X-x),0)
  }
  function length([x,z],[X,Z]){return Math.hypot(X-x,Z-z)}
  function roof(p,x,h,z,w,d,r,c){
    p.gable(x,h,z,w,r,d,c)
    for(let k of two)p.box(x,h+r/2,z+k*d/4,w+.105,.145,Math.hypot(r,d/2)+.289,slate,0,0,k*Math.atan2(2*r,d))
    p.box(x,h+r,z,w+.121,.143,.246,slate)
  }
  function shell(p,w,d,h,r,c){
    if(c===red)masonry(p,0,(h-.79)/2,-d/2,w,h+.79,d,c,0,'brick')
    else p.box(0,(h-.79)/2,-d/2,w,h+.79,d,c)
    p.block(0,-d/2,w,d)
    roof(p,0,h,-d/2,w,d,r,c)
    p.box(0,h-.131,0,w,.233,.494,buff)
    p.box(0,.352,0,w,.218,.31,stone)
  }
  function stack(p,x,h,z){
    p.box(x,h,z,.71,3.16,1.63,red)
    p.box(x,h+1.544,z,.83,.224,1.79,'#79493d')
    for(let k of [-1.5,-.5,.5,1.5])p.cyl(x,h+2.029,z+k*.372,.126,.154,.773,'#b67555',8)
  }
  function sash(p,x,y,w,h,arch=false){
    p.box(x,y,.024,w+.179,h+.189,.153,cream)
    p.box(x,y,.106,w,h,.094,glass)
    p.box(x,y,.169,.049,h,.054,cream)
    p.box(x,y,.169,w,.087,.066,cream)
    p.box(x,y-h/2-.108,.107,w+.283,.124,.307,buff)
    if(arch){
      p.cyl(x,y+h/2,.071,w*.5,w*.5,.163,glass,14,0,pi/2)
      for(let i=0;i<6;i++){
        const a=i*pi/6,b=a+pi/6,r=w*.5+.067
        p.beam(x+r*Math.cos(a),y+h*.5+r*Math.sin(a),.106,x+r*Math.cos(b),y+h*.5+r*Math.sin(b),.106,.154,cream)
      }
    }
  }
  function door(p,x,c,number){
    p.box(x,1.53,.018,1.354,2.823,.174,cream)
    p.box(x,2.726,.125,1.149,.298,.111,glass)
    p.box(x,1.417,.182,1.113,2.317,.111,c)
    for(let k of two)for(let y of [.94,1.873])p.box(x+k*.257,y,.252,.386,.779,.068,'#352f29')
    p.ball(x+.34,1.33,.32,.052,.049,.07,'#dbb575')
    if(number)p.sign(String(number),x,1.433,.255,.258,.164,iron,cream)
    p.box(x,.117,.419,1.438,.254,1.296,stone)
  }
  function rails(p,x,z,w){
    for(let y of [.151,.937])p.box(x,y,z,w,.059,.068,iron)
    const n=Math.ceil(w/.239)
    for(let j=0;j<=n;j++)p.box(x+(j/n-.5)*w,.554,z,.032,1.027,.042,iron)
  }
  function oriel(p,x,y){
    p.box(x,y,.349,1.41,2.589,.69,buff)
    for(let k of two)p.box(x+k*.902,y,.334,.929,2.557,.135,buff,k*.831)
    p.box(x,y-1.266,.424,2.01,.193,.92,cream)
    p.box(x,y+1.339,.424,2.11,.132,1.03,slate)
    sash(placed(p,x,.722,0,0),0,y,1.048,2.073)
    for(let k of two)sash(placed(p,x+k*.925,.376,k*.831,0),0,y,.681,2.073)
  }
  // The terrace faces north. The paired staircases of the recent rear
  // laboratory and the modern opening through 11/13 are omitted.
  function terrace(A,B,first){
    const width=length(A,B),p=face(A,B),w=width/4,d=8.18,h=first===17?8.858:first===25?9.611:9.936,r=1.936
    shell(p,width,d,h,r,first===17?'#dccfb5':first===25?'#ded6c2':'#dcd9cd')
    if(first===17){
      for(let y of [3.38,6.594])p.box(0,y,.111,width,.16,.263,cream)
      for(let i=0;i<16;i++)p.box(width*((i+.5)/16-.5),h-.328,.184,.151,.342,.483,stone)
    }
    for(let i=0;i<4;i++){
      const n=first+2*i,x=w*(i-1.5),f=placed(p,x,0,0,0),k=i%2?1:-1
      const bay=n===1||n===7||(n>=9&&n<=15)||n===31
      stack(f,w/2-.257,h+r-.039,-d/2)
      door(f,k*w*.245,[green,'#713934','#393649',oak][i],n)
      sash(f,-k*w*.228,1.851,1.198,1.887)
      rails(f,-k*w*.198,1.064,w*.581)
      rails(placed(f,k*w*.095,.514,pi/2,0),0,0,1.077)
      if(bay)oriel(f,-k*w*.13,5.089)
      else for(let j of two)sash(f,j*w*.224,5.153,1.158,1.977)
      if(n===1||n===7)for(let j of two)sash(f,-k*w*.13+j*.501,8.271,.664,1.293,true)
      else for(let j of two)sash(f,j*w*.223,h-1.364,1.148,n>=17&&n<=23?1.103:1.601)
      const back=placed(f,0,-d,pi,0)
      // OS 25-inch north plate. Narrow rear yards, with small projections
      // in the end groups. Scullery roofs and dividing wall heights inferred.
      const yard=8.46
      for(let j=0;j<(n>=19&&n<=23?2:3);j++)sash(back,k*w*.213,1.82+j*3.04,1.138,1.629)
      back.box(0,.545,yard,w+.17,2.12,.221,red)
      back.box(0,1.63,yard,w+.17,.13,.294,buff)
      back.block(0,yard,w,.221,false)
      for(const side of n===31?two:[1]){
        back.box(side*w/2,.545,yard/2,.211,2.12,yard,red)
        back.box(side*w/2,1.63,yard/2,.28,.13,yard,buff)
        back.block(side*w/2,yard/2,.211,yard,false)
      }
      if(n<=7||n>=25){
        const scullery=placed(back,-k*w*.221,1.95,0,0)
        shell(scullery,w*.471,2.01,3.04,.72,red)
        door(scullery,0,green)
      }else door(back,-k*w*.221,green)
    }
  }
  terrace([383.47,-334.15],[365.75,-325.68],1)
  terrace([365.75,-325.68],[347.91,-317.35],9)
  terrace([347.91,-317.35],[329.73,-308.25],17)
  terrace([329.73,-308.25],[311.73,-299.21],25)
  // Oxford History, Museum Road number changes, by 1899. The even
  // numbers increase westwards from Parks Road, crossing Blackhall at 14.
  for(const [pair,[x,z,X,Z,h,c]] of [
    [280.07,-312.96,293.82,-319.21,10.51,'#d2bc99'],
    [296.51,-320.31,307.54,-325.73,10.31,'#c5ac89'],
    [309.09,-326.47,321.68,-332.31,10.43,'#d8c6ab'],
    [335.34,-328.57,346.71,-333.44,9.331,buff],
    [350.35,-335.53,360.63,-340.24,9.488,red],
    [363.38,-342.62,373.52,-347.54,9.57,red]].entries()){
    // West of Blackhall the villas meet the slanting road further south.
    const shift=x<330?9.49:0
    const A=[x,z+shift],B=[X,Z+shift],p=face(A,B),w=length(A,B),d=9.38
    shell(p,w,d,h,3.014,c)
    for(let k of two){
      const a=k*w*.331
      door(p,k*w*.109,k>0?green:oak,24-pair*4-(k>0?2:0))
      stack(p,k*(w/2-.436),h+2.59,-d/2)
      oriel(p,a,1.77)
      sash(p,a,5.221,1.54,2.053,true)
      sash(p,k*w*.109,5.061,1.12,1.821)
      sash(p,a,h-1.533,1.424,1.519)
      sash(p,k*w*.109,h-1.478,1.01,1.369)
      p.box(a,6.634,.14,2.31,.159,.451,cream)
      const back=placed(p,k*w*.243,-d,pi,0)
      for(let j=0;j<3;j++)sash(back,0,1.75+j*3.068,1.387,1.616)
      rails(p,k*w*.328,2.18,w*.322)
    }
    p.box(0,h+.46,-.905,w*.39,1.14,2.231,c)
    roof(placed(p,0,-.91,pi/2,0),0,h+1.036,0,2.381,w*.39,2.185,c)
    sash(p,0,h+.924,.92,1.151,true)
  }
  // Charsley Hall at the junction with Parks Road, before the 1913
  // extension to its neighbour and the School of Rural Economy.
  const hall=face([407.98,-345.41],[391.58,-337.53])
  shell(hall,18.196,13.11,10.519,4.173,red)
  stack(hall,-5.77,14.66,-5.95)
  stack(hall,6.31,14.52,-6.736)
  for(let f of [hall,placed(hall,-9.099,-6.555,-pi/2,0)]){
    let w=f===hall?18.19:13.114
    door(f,0,oak)
    for(let j=0;j<3;j++){
      f.box(0,j*3.441+.558,.108,w,.197,.324,buff)
      for(let k of two)for(let i of [1,2])sash(f,k*i*w*.188,1.893+j*3.438,1.151,1.666,true)
    }
    for(let j=1;j<=2;j++)sash(f,0,1.894+j*3.438,1.27,1.899,true)
    if(f===hall){
      f.box(0,5.106,.493,5.352,10.814,1.048,red)
      roof(placed(f,0,-1.176,pi/2,0),0,10.512,0,4.36,5.352,4.24,red)
      const g=placed(f,0,1.041,0,0)
      door(g,0,oak)
      for(let k of two)for(let j of [1,2])sash(g,k*.872,j*3.429+1.736,1.238,1.928,true)
      sash(g,0,11.84,1.05,1.42,true)
    }
  }
  // OS north plate, lodge west of Parks Road with entrance facing east.
  const lodge=face([421.16,-314.98],[414.02,-332.26])
  shell(lodge,18.69,9.34,7.923,3.53,buff)
  door(lodge,-3.12,green)
  for(let j=0;j<2;j++)for(let i of [-2,-1,0,1,2])if(j||i!==-1)sash(lodge,i*3.119,2.079+j*3.681,1.542,2.095,true)
  stack(lodge,6.54,11.414,-4)
  // The paired indoor courts, clerestory and a lower entrance range.
  const courts=face([309.13,-297.51],[261.99,-274.57])
  for(let k of two){
    const q=placed(courts,k*11.74,-3.298,0,0)
    shell(q,23.48,10.27,8.77,2.48,red)
    q.box(0,6.4,.112,23.446,.252,.337,buff)
    for(let i=-3;i<=3;i++)sash(q,i*3.032,7.49,1.918,1.121)
  }
  shell(courts,51.97,3.3,3.48,1.27,buff)
  door(courts,0,oak)
  courts.sign('RACQUET COURTS',0,3.089,.311,3.382,.348,green,cream)
  for(let k of two)for(let i=1;i<=7;i++)sash(courts,k*i*3.421,1.855,1.349,1.432)
  function wall(points,h){
    for(let i=1;i<points.length;i++){
      const A=points[i-1],B=points[i],w=length(A,B),p=face(A,B)
      p.box(0,(h-.514)/2,0,w+.087,h+.514,.441,stone)
      p.box(0,h,0,w+.143,.173,.593,buff)
      p.block(0,0,w,.441)
    }
  }
  wall([[235,-282.21],[247,-282.64],[255,-282.27],[259,-281.59],[264,-284.13],[279,-291.92],[280,-301.85]],2.538)
  wall([[235,-276.32],[245,-278.35],[253,-278.42],[258,-276.07],[263.07,-263.67],[266.91,-254.85],[333,-282],[386,-306.77],[410,-317.69]],2.59)
  wall([[333,-282],[327.17,-296.79]],1.982)

  // Alfred Street, before Regent's Park College. The 1931 conveyance
  // lists 1, 2, 3, 3a and 4 together with the corner grocer's house.
  // Retain the lane and the walled service yards. Joinery inferred.
  const plots=[[115.48,-204.92],[120.53,-206.63],[125.91,-208.41],[131.84,-210.38],[137.38,-212.18],[144.67,-214.71]]
  for(let i=0;i<5;i++){
    const A=plots[i],B=plots[i+1],p=face(A,B),w=length(A,B),d=[8.32,8.67,6.15,8.6,8.988][i],h=[8.44,8.46,6.39,6.43,9.59][i]
    shell(p,w,d,h,2.347,[buff,buff,red,red,'#ded5c5'][i])
    const k=i%2?1:-1
    door(p,k*w*.239,i%2?oak:green)
    sash(p,-k*w*.239,1.781,1.227,1.809)
    for(let j of two){
      sash(p,j*w*.239,4.972,1.224,1.67)
      if(h>8)sash(p,j*w*.239,h-1.221,1.131,1.313)
      sash(placed(p,0,-d,pi,0),j*w*.239,4.763,1.221,1.53)
    }
    stack(p,w/2-.471,h+1.748,-d/2)
  }
  wall([[74.19,-190.41],[101.38,-199.94],[109.55,-202.79]],2.24)
  wall([[111.21,-203.38],plots[0]],2.24)
  wall([[78.31,-181.69],[115.34,-195.18]],2.32)
  wall([[142.36,-204.79],[150.51,-206.34]],2.32)
  const sheds=face([140.54,-204.08],[115.34,-195.18])
  shell(sheds,26.74,5.07,3.411,1.56,red)
  for(let i=-2;i<=2;i++){
    const x=i*5.31
    sheds.box(x,1.332,.193,4.058,2.73,.148,oak)
    for(let j of two){
      sheds.beam(x,2.61,.291,x+j*1.95,.21,.291,.126,'#785239')
      sheds.box(x+j,.485,.307,1.912,.078,.041,iron)
      sheds.box(x+j,2.212,.307,1.912,.078,.041,iron)
    }
  }
}
