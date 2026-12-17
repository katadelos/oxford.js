import {flags,lamp,pendant} from '../districts/central/pavement.js'
import {world} from '../survey/southRoads.js'
import {tree} from '../landscape/trees.js'
import {wykeham as at} from '../survey/eastSurvey.js'
import {range,crest,lancet,tip} from './collegeGothic.js'
import {face,wall,passage,shell,opening,door,surface,ash,trim,shadow,slate,iron,oak,pi,sides} from '../districts/central/highSouthStone.js'

// Holywell, c.1914. Oxford History, Holywell south 70–74, 75–86, 86–87,
// 87–89 and 90–95. Compare the 1876 OS extract showing the cottages
// east of Scott, the 25-inch inset and Champneys' elevation and plan,
// Building News, 16 June 1899. Heights from EA 1 m DSM minus DTM and
// oblique Earth views centred on 796,3. Court openings and lost yard
// details are inferred. Coordinates follow the gate axis in eastSurvey.
const span=range.bind(null,at),milton='#c9b68e',clipsham='#d6c49e',stone='#b49b76'
const depth=12.46,court=-101.87

function string(s,w,y){
  s.box(0,y,.083,w,.126,.27,trim)
  s.box(0,y-.108,.049,w,.09,.214,shadow)
}
function stack(s,x,y){
  s.box(x,y-1.14,-depth/2,1.91,3.84,.83,stone)
  for(const dy of [.31,.76])s.box(x,y+dy,-depth/2,2.09,.148,1.01,trim)
  for(const u of [-.68,-.226,.226,.68])s.cyl(x+u,y+1.08,-depth/2,.132,.17,.52,'#8c5f47',8)
}
function gable(f,x,w,h,r,d,c){
  f.gable(x,h-.04,-d/2+.09,d,r,w,c,pi/2)
  for(const k of sides){
    f.box(x+k*w/4,h+r/2,-d/2+.09,Math.hypot(w/2,r)+.16,.15,d+.07,slate,0,-k*Math.atan2(2*r,w))
    f.beam(x+k*w/2,h,.163,x,h+r,.163,.175,trim)
  }
}
function light(f,x,y,w,h,n=2,bars=1){
  opening(f,x,y,w,h,n,bars,milton)
  const top=y+h/2
  for(const k of sides)f.box(x+k*(w/2+.146),top-.04,.185,.077,.415,.132,trim)
  for(let i=0;i<n;i++){
    const a=x+w*(i/n-.5)
    for(const k of sides)f.beam(a+(k+1)*w/(2*n),top-.29,.187,a+w/(2*n),top,.187,.05,trim)
  }
}

// One octagonal stair at the north-west corner and one at the south-west.
// The projecting two-storey window on the court side differs from the
// single one above the arch on the street. Statuary is simplified.
function robinson(){
  const s=span(97,-101.43,9.26),d=13.23
  passage(s,d,22.91,2.07,2.94,1.82,clipsham)
  s.box(0,22.88,-d/2,s.w+.06,.115,d,slate)
  for(const f of [s,face(s,0,-d,pi)]){
    crest(f,s.w,22.74,7)
    const east=face(f,s.w/2,-d/2,pi/2)
    crest(east,d,22.74,9)
    for(const h of [11.8,16.23,20.83,22.21])string(east,d,h)
    for(const x of [-2.95,0,2.95]){
      for(const y of [14.02,18.77])light(east,x,y,1.12,1.93)
      east.box(x,17.01,.044,.155,11.34,.257,stone)
    }
    const direction=f===s?1:-1,x=-4.07*direction
    f.cyl(x,11.78,.21,1.53,1.53,25.96,milton,8,0,0,pi/8)
    f.obstacle(x,.42,2.74,2.32)
    for(const y of [.56,5.63,10.41,15.12,19.88,24.42])f.cyl(x,y,.21,1.66,1.7,.211,trim,8,0,0,pi/8)
    for(let j=0;j<8;j++){
      const t=face(f,x,.21,j*pi/4)
      t.box(0,25.18,1.36,.71,1.02,.34,clipsham)
      t.box(0,25.69,1.36,.78,.129,.431,trim)
      if(j===0||j===4)for(const y of [3.25,8.05,12.73,17.33,22.13]){
        t.box(0,y,1.44,.35,1.33,.091,iron)
        t.box(0,y+.711,1.46,.553,.123,.158,trim)
      }
    }
    for(const [y,w,z] of [[0,1.39,.98],[5.74,1.24,.75],[11.54,1.09,.596],[16.87,.82,.48]]){
      f.box(direction*3.93,y+2.28,z/2,w,6.5,z,milton)
      f.box(direction*3.93,y+5.53,z/2,w+.122,.184,z+.12,trim)
    }
    tip(f,direction*3.93,20.72,.19,1.87,.418)
    for(const y of [5.34,14.83,21.57,22.24])string(f,7.63,y)
    for(const k of sides){
      for(let j=0;j<8;j++){
        const a=j/8,b=(j+1)/8
        f.beam(k*2.2*(1-a*a),2.91+2.08*a,.28,k*2.2*(1-b*b),2.91+2.08*b,.28,.19,trim)
      }
      f.cyl(k*1.93,4.54,.208,.314,.314,.223,stone,8,0,pi/2)
    }
    const bottom=5.71,rows=f===s?2:1
    for(let i=0;i<rows;i++){
      const y=bottom+2.19+i*4.27
      for(const j of [-1,0,1]){
        const bay=face(f,j*1.403,j===0?.811:.548,j*.36)
        bay.box(0,y,-.472,1.53,4.36,.948,milton)
        light(bay,0,y,1.224,3.56)
        for(const h of [-2.102,2.07])bay.box(0,y+h,.038,1.633,.218,.389,trim)
      }
    }
    if(f!==s)light(f,0,12.42,3.63,2.69,4)
    for(const k of sides)for(const y of [16.94,20.23])light(f,k*1.25,y,1.413,y<19?2.34:1.53)
    f.box(0,17.02,.141,.593,3.27,.517,trim)
    f.gable(0,18.59,.125,.62,.52,.83,milton,pi/2)
    f.ball(0,17.76,.459,.159,.212,.138,stone)
    f.cyl(0,16.871,.448,.173,.285,1.449,stone,7)
  }
  for(const z of [-2,-6.61,-11.23])pendant(s,0,4.76,z)
}

// Scott's 1870s blocks. The stair windows rise between the floors on
// Holywell Street, with the entrances on the other side of the range.
function scott(left,right,n,stairs){
  const f=span((left+right)/2,court,right-left),w=f.w/n,h=15.12
  const street=shell(f,depth,h,4.33,milton)
  for(const b of [f,street]){
    for(const y of [.48,.84,4.13,8.42,12.69])string(b,f.w,y)
    for(let i=0;i<n;i++){
      const x=(i+.5-n/2)*w*(b===f?1:-1),stair=stairs.includes(i)
      const t=face(b,x,stair?.83:.025)
      if(stair)t.box(0,7.14,-.436,w*.939,16.01,.879,milton)
      gable(t,0,stair?w*.96:w*.832,h,stair?3.51:2.91,4.86,milton)
      if(stair){
        for(const k of sides){
          t.box(k*(w*.456-.177),7.138,.067,.423,16.08,.35,ash)
          for(const y of [.94,4.09,8.48,12.74,15.18])t.box(k*(w*.456-.177),y,.068,.498,.156,.47,trim)
        }
        if(b===f)door(t,0,1.54,2.74)
        else light(t,0,.63,1.61,1.32,2,0)
        for(const y of [3.53,7.78,12.03])lancet(t,0,y,1.78,3.49,2,.93)
      }else{
        for(const y of [2.12,6.27,10.55,14.69])light(t,0,y,w*.476,y>13?2.31:2.67,w>4.65?3:2)
        t.box(0,16.091,.084,w*.613,.154,.263,trim)
      }
      const u=x+w/2*(b===f?1:-1)
      if(i<n-1){
        b.cyl(u,7.24,.215,.058,.078,15.68,iron,7)
        for(const y of [1,5.81,10.57,14.72])b.cyl(u,y,.216,.096,.096,.106,iron,7)
      }
    }
  }
  for(const i of stairs)stack(f,(i+.5-n/2)*w,19.14)
}

function scottTower(){
  const f=span(46.52,-96.54,9.19),d=17.82
  shell(f,d,20.39,.43,milton,slate)
  for(const b of [f,face(f,0,-d,pi)]){
    crest(b,f.w,20.28,8)
    crest(face(b,f.w/2,-d/2,pi/2),d,20.28,14)
    const cheek=face(b,f.w/2,-d/2,pi/2)
    for(const x of (b===f?[-7.68,-5.79]:[5.79,7.68]))for(const y of [3.17,7.33,11.41,15.61,18.88])
      light(cheek,x,y,.851,2.07,1)
    for(const y of [4.18,8.36,12.74,16.69,19.86])string(cheek,d,y)
    for(const k of sides){
      b.box(k*4.211,9.87,.217,.78,21.34,.811,ash)
      for(const y of [.63,4.18,8.36,12.74,16.69,19.86])b.box(k*4.211,y,.237,.92,.211,.956,trim)
    }
    for(const y of [2.27,6.27,10.54,14.65,18.74]){
      const bay=b===f?y<16:y>4&&y<13
      if(bay){
        b.box(0,y,-.046,3.79,4.06,1.69,clipsham)
        const t=face(b,0,.793)
        light(t,0,y,3.09,2.91,4)
        string(t,3.97,y+1.963)
        for(const k of sides){
          const v=face(t,k*2.203,-.44,k*.92)
          v.box(0,y,-.443,1.18,4.1,.907,milton)
          light(v,0,y,.72,2.88,1)
          string(v,1.33,y+1.963)
        }
      }else{
        for(const k of sides)light(b,k*1.66,y,2.24,2.62,3)
      }
    }
    string(b,8.31,16.65)
  }
}

function pandy(){
  const s=span(119.47,court,35.68),h=9.68
  const street=shell(s,depth,h,3.74,clipsham)
  for(const b of [s,street]){
    for(const y of [.52,.84,7.436])string(b,s.w,y)
    for(let i=-4;i<=4;i++){
      const x=i*3.93
      if(i%3===0){
        gable(b,x,4.13,h,3.17,5.48,clipsham)
        tip(b,x,12.73,.095,.792,.09)
        const t=face(b,x,0)
        t.cyl(0,4.23,0,1.717,1.717,9.87,milton,8,0,0,pi/8)
        t.obstacle(0,.53,2.91,1.97)
        for(const y of [.64,4.53,8.82])t.cyl(0,y,0,1.83,1.88,.224,trim,8,0,0,pi/8)
        for(const j of [-1,0,1]){
          const bay=face(face(t,0,0,j*pi/4),0,1.595)
          for(const y of [2.65,6.66])light(bay,0,y,.722,2.61,1,0)
          for(const k of sides)bay.box(k*.458,9.27,0,.429,.496,.278,trim)
        }
        b.box(x,11.177,.15,.412,.676,.11,iron)
      }else{
        if(Math.abs(i)<3)gable(b,x,2.89,h,1.79,3.77,milton)
        if(b===s&&[1,-2,4].includes(i))door(b,x)
        else light(b,x,1.935,1.37,1.71,2,0)
        const t=face(b,x,[-2,-1,4].includes(i)?.542:0)
        if([-2,-1,4].includes(i)){
          t.box(0,5.26,-.297,2.25,3.44,.64,milton)
          string(t,2.43,7)
          t.cyl(0,3.297,-.14,1.049,.427,.498,trim,4,0,0,pi/4)
        }
        light(t,0,5.27,1.651,2.421,2)
        light(b,x,8.73,1.374,1.59,2,0)
      }
    }
  }
  for(const x of [-12,0,12])stack(s,x,13.17)
}

// Recessed tutor's house (1887) and the 1894 link at the end of Pandy.
function tutor(g){
  const f=span(144.02,-105.56,13.57,pi),d=14.11
  const rear=shell(f,d,11.54,4.11,ash)
  for(const b of [f,rear]){
    for(const x of [-3.29,3.29]){
      gable(b,x,6.18,11.54,3.43,5.91,ash)
      for(const y of [2.71,6.81,10.91])light(b,x,y,2.83,2.715,4)
    }
    b.box(0,5.66,.43,3.18,12.24,.95,milton)
    const t=face(b,0,.883)
    gable(t,0,3.45,11.54,2.24,3.77,milton)
    door(t,0,1.43,3.32,oak)
    light(t,0,7.08,2.063,2.05,3)
    light(t,0,11.12,.92,1.41,2,0)
    for(const y of [.71,4.71,9.39])string(t,3.31,y)
    for(const k of sides){
      t.box(k*1.476,4.34,.11,.319,10.32,.39,stone)
      for(let j=0;j<4;j++)t.box(k*1.24,.156+j*.183,1.639-j*.255,.29,.33,.39,trim)
    }
  }
  for(const k of sides)stack(f,k*5.47,15.46)
  const link=span(138.62,-113.71,3.05,pi)
  shell(link,9.78,9.78,3.48,milton)
  for(const y of [1.97,5.24,8.54])light(link,0,y,1.158,1.64)
  surface(g,...at(145.37,-109.93),10.44,7.91,at.bearing,.044,'#878b54')
  wall(...at(140.09,-114.07),...at(150.91,-114.07),.51,ash)
  for(const x of [140.2,144.88,150.72]){
    f.box(144.02-x,.38,8.51,.39,1.75,.419,ash)
    f.box(144.02-x,1.279,8.51,.531,.116,.526,trim)
  }
  for(const y of [.78,1.054])f.box(-1.53,y,8.51,10.56,.042,.042,iron)
}

// Paths and rectangular lawns north of the Slype on the 25-inch OS.
// Keep the route from Robinson Tower to the opening in the city wall.
function courts(g){
  const gravel='#beac90'
  const bed=(x,z,w,d,h,c)=>surface(g,...at(x,z),w,d,at.bearing,h,c)
  bed(75.91,-86.28,129.67,32.33,.03,gravel)
  bed(97,-91,5.54,47,.042,'#ad9b82')
  for(const [x,z,w,d] of [[29.79,-83.41,36.87,19.86],[72.58,-84.67,38.18,22.36],
    [116.32,-84.68,25.64,22.32],[139.32,-82.44,12.54,17.86]]){
    bed(x,z,w+.38,d+.38,.054,'#a89373')
    bed(x,z,w,d,.084,'#7c8a48')
  }
  // The western path leads to the projecting staircase.
  bed(29.98,-97.19,37.09,1.67,.044,'#ab997d')
  bed(16.81,-96.97,11.04,8.78,.088,'#818c4c')
  for(const [x,z,h] of [[13,-78,9.7],[23,-75,7.2],[55,-76,8.5],[90,-80,8.2],
    [124,-78,6.7],[136,-85,8.3],[12.48,-116.15,10.8]])tree(g,...world(...at(x,z)),h)
  for(const x of [21,36,61,81,109,120,132]){
    const b=span(x,-97.62,2)
    for(let j=-2;j<=2;j++)b.ball(j*.53,.499,.13*Math.cos(j),.55,.56+.081*j,.634,'#56633c')
  }
  flags(g,at(11.02,-115.38),at(151.17,-115.38),2.23)
  for(const x of [23,55,82,119,148])lamp(at(x,-116.24))
  for(const x of [50.95,93.72,101.32,131.6])lamp(at(x,-95.31))
}

export function holywellBuildings(g){
  courts(g)
  scott(11.42,42.09,7,[1,4])
  scottTower()
  scott(50.94,92.44,10,[3,7])
  robinson()
  pandy()
  tutor(g)
}
