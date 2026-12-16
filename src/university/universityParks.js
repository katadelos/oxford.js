import * as T from 'three'
import {tree} from '../landscape/trees.js'
import {placed} from '../core/placement.js'
import {masonry} from '../districts/west/castle.js'
import {grid,world} from '../survey/southRoads.js'
import {surveyPoint} from '../landscape/terrain.js'

// Metres from SP 51000 06500. OS 25-inch walks, with the later High
// Bridge, northern lily pond, science laboratories and Rhodes Pavilion omitted.
const west=[[211,-781],[208,-766],[209,-749],[216,-724],[228,-699],[244,-674],
  [266,-643],[292,-611],[318,-586],[334,-575]]
const north=[[211,-781],[234,-799],[269,-816],[307,-835],[351,-854],[392,-874],
  [435,-898],[480,-925],[520,-950],[556,-974]]
const winter=[[556,-974],[561,-994],[575,-1011],[597,-1028],[623,-1046],
  [649,-1063],[673,-1076],[694,-1083],[708,-1086],[718,-1083],[728,-1071]]
const river=[[728,-1071],[745,-1045],[757,-1018],[771,-987],[784,-950],[795,-918],
  [807,-900],[827,-874],[858,-844],[878,-819],[901,-788],[919,-757],
  [938,-724],[953,-693],[960,-664],[960,-632],[956,-604],[945,-567]]
const elm=[[556,-974],[569,-940],[591,-900],[615,-860],[638,-818],[662,-778],
  [684,-742],[704,-704],[734,-651],[757,-613],[778,-577],[797,-542],[811,-510]]
const middle=[[556,-974],[575,-989],[592,-996],[610,-998],[628,-994],[649,-981],
  [672,-961],[693,-933],[714,-899],[730,-863],[749,-824],[773,-777],[798,-737],
  [826,-694],[852,-661],[872,-628],[876,-609],[873,-586],[863,-565],[841,-542],[811,-510]]
const pavilionWalk=[[334,-575],[376,-596],[414,-623],[463,-650],[509,-676],
  [554,-701],[592,-720],[625,-740],[643,-758],[662,-778],[692,-801],[749,-824],[786,-849],[819,-873]]
const south=[[334,-575],[375,-591],[414,-623],[472,-620],[538,-611],[580,-628],
  [619,-631],[660,-630],[691,-625],[732,-619],[757,-613],[780,-599],[797,-579],[818,-556],[841,-542],[877,-546],[909,-557],[945,-567]]
const edge=[[811,-510],[858,-531],[902,-545],[945,-567],[981,-579],[1007,-584]]
export const parksRoads=[
  [[[1020,-580],[1037,-585.18],[1070,-583.4],[1123,-579.95],[1141,-579.3]],2.36,false],
  [[[1038,-585],[1041,-591],[1046,-595],[1053,-600]],1.53,false],
  [[[1141,-579.3],[1147,-601],[1146,-607],[1141,-620],[1138,-627],[1166,-647]],1.48,false],
  [[[1141,-579.3],[1143,-572],[1144,-551],[1159,-531],[1175,-507],[1199,-478],[1207,-467]],2.18,false],
  [[[246,-640],[231,-659],[216,-679],[203,-701],[188,-731],[177,-758],[165,-778],[142.4,-778.9]],9.65,true],
  [[[155.6,-640],[154.2,-670],[152.3,-698],[150,-725],[146,-756],[142.4,-778.9]],10.2,true],
  [[[750,-462],[778,-475],[798,-486],[819,-500],[834,-508],[876,-525],[919,-540],[962,-558],[1020,-580]],6.6,false],
  [[[165,-778],[181,-784],[191,-783],[203,-772],[208,-766]],3.5,false],
  [west,3.2,false],[north,3.5,false],[winter,2.81,false],[river,3.05,false],
  [elm,3.25,false],[middle,3.16,false],[pavilionWalk,3.3,false],[south.slice(2),2.74,false],[edge,2.54,false],
  [[[323,-563],[334,-575]],2.82,false],
  [[[181,-784],[200,-781],[211,-781]],2.94,false],
  [[[575,-1011],[602,-1002],[637,-1012],[659,-1026],[681,-1048],[714,-1070],[728,-1071]],2.4,false],
  [[[672,-961],[674,-984],[671,-1007],[674,-1027],[681,-1048]],2.6,false],
  [[[662,-778],[654,-792],[645,-808]],1.6,false],
  [[[819,-873],[807,-900]],2.5,false],
  [[[872,-628],[900,-605],[924,-586],[945,-567]],2.41,false],
  [[[580,-628],[611,-624],[644,-617],[649,-600],[643,-585]],2.25,false],
  [[[811,-510],[819,-500]],3.46,false],
  [[[538,-611],[516,-584],[502,-560],[481,-532]],2.47,false],
  [[[556,-974],[566,-1001],[571,-1012],[569,-1021],[566,-1026]],2.4,false],
  [[[554,-701],[577,-716],[596,-728]],2.21,false]
]
const D=[-1,1],pi=Math.PI,cream='#e5dcc2',stone='#bdad8b',tile='#92452f',brick='#a6573f',
  dark='#403731',glass='#37494b',iron='#353a37',green='#385347',gold='#c79f58',slate='#555659'

// The field uses the terrain's own grid and triangle diagonals. The alpha
// openings expose the surveyed gravel paths, including their rounded joins.
function playingFields(s,random){
  const canvas=document.createElement('canvas')
  canvas.width=1792;canvas.height=1472
  const g=canvas.getContext('2d')
  g.setTransform(2,0,0,2,-320,2320)
  function trace(points){
    g.beginPath()
    for(const [x,z] of points)g.lineTo(x,z)
  }
  const outline=new Path2D()
  for(const [x,z] of [[181,-787],[183,-798],[270,-841],[382,-898],[462,-943],[566,-1026],
    [657,-1092],[734,-1141],[778,-1150],[788,-1098],[782,-1030],[783,-976],
    [798,-922],[821,-880],[857,-844],[891,-792],[928,-738],[956,-697],
    [981,-643],[993,-589],[946,-570],[809,-516],[745,-478],[663,-444],
    [564,-511],[558,-639],[282,-639],[254,-673],[212,-721]])
    outline.lineTo(x,z)
  g.fillStyle='#819255';g.fillRect(160,-1160,896,736)
  for(let i=0;i<4700;i++){
    g.beginPath()
    g.ellipse(160+random()*896,-1160+random()*672,4+22*random(),2+13*random(),random()*pi,0,pi*2)
    g.fillStyle=i%3?'#364b2112':'#dad07a22';g.fill()
  }
  g.save();g.translate(542,-815);g.rotate(-.542)
  g.beginPath();g.ellipse(0,0,76,78,0,0,2*pi);g.clip()
  for(let j=-14;j<14;j++){
    g.fillStyle=j%2?'#83994e':'#7d934a'
    g.fillRect(6*j,-78,6.04,156)
  }
  g.fillStyle='#a6aa61';g.fillRect(-10,-13,20,26)
  g.fillStyle='#b8ad70';g.fillRect(-1.65,-11.3,3.3,22.6)
  g.restore()
  g.lineCap=g.lineJoin='round';g.globalCompositeOperation='destination-out'
  for(const [line,width] of parksRoads){
    trace(line);g.lineWidth=width+.37;g.stroke()
  }
  g.globalCompositeOperation='destination-in'
  g.fillStyle='black';g.fill(outline)
  const pixels=g.getImageData(0,0,canvas.width,canvas.height)
  for(let j=0;j<pixels.data.length;j+=4){
    const v=(random()-.5)*27
    for(let c=0;c<3;c++)pixels.data[j+c]+=v
  }
  g.putImageData(pixels,0,0)
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=4
  const geometry=new T.PlaneGeometry(1,1,254,230)
  const {position,uv}=geometry.attributes
  for(let j=0;j<=230;j++)for(let i=0;i<=254;i++){
    const k=j*255+i,[x,z]=grid(-136+4*i,-1480+4*j)
    position.setXYZ(k,x,.027,z)
    uv.setXY(k,(x-160)/896,1-(z+1160)/736)
  }
  geometry.computeVertexNormals()
  const turf=new T.Mesh(geometry,new T.MeshLambertMaterial({map,alphaTest:.49}))
  turf.receiveShadow=true
  s.add(turf)
  const wicket=placed(s,542,-815,.542,0)
  for(const k of D){
    for(const i of [-1,0,1])wicket.cyl(i*.096,.367,k*10.058,.017,.02,.729,cream,7)
    for(const i of D)wicket.box(i*.048,.741,k*10.058,.094,.019,.022,cream)
    for(const [z,w] of [[10.058,2.64],[8.84,3.77]])wicket.box(0,.045,k*z,w,.021,.061,cream)
    for(const i of D)wicket.box(i*1.32,.045,k*10.32,.058,.021,2.95,cream)
  }
}

function pitched(f,w,d,h,r,col,cap=tile){
  for(const k of D){
    f.gable(k*(w/2-.087),h,0,.176,r,d,col)
    f.box(0,h+r/2,k*d/4,w+.35,.162,Math.hypot(d/2,r)+.36,cap,0,0,k*Math.atan2(r,d/2))
  }
  f.box(0,h+r,0,w+.44,.188,.216,cap)
}
function opening(f,u,y,z,w,h,n,trim=cream){
  f.box(u,y,z,w+.21,h+.17,.171,trim)
  f.box(u,y,z+.106,w,h,.083,glass)
  for(let j=1;j<n;j++)f.box(u+w*(j/n-.5),y,z+.169,.056,h,.06,trim)
  for(const j of D)f.box(u,y+j*h*.182,z+.181,w,.047,.067,trim)
  f.box(u,y-h*.5-.116,z+.065,w+.39,.139,.41,trim)
}
function stack(f,x,z,y,col){
  f.box(x,y,z,1.22,4.91,.86,col)
  for(const dy of [1.81,2.27,2.51])f.box(x,y+dy,z,1.49,.19,1.13,col)
  for(const i of [-1,0,1])f.cyl(x+i*.373,y+2.97,z,.145,.177,.83,'#9d5133',9)
}

// Jackson's 1881 pavilion. Historic England 1047099 records the original
// five bays, white timber gables, tile hanging and balustraded lantern.
function pavilion(s){
  const p=placed(s.level(587.8,-739.7),587.8,-739.7,pi+.561,0)
  const {box:B,beam,cyl}=p
  masonry(p,0,1.58,0,19.27,4.92,8.53,brick,0,'brick')
  p.block(0,0,19.27,8.53)
  pitched(p,19.27,8.53,4.03,3.77,tile)
  for(const k of D){
    const end=placed(p,k*9.635,0,k*pi/2,0)
    for(let j=0;j<13;j++)end.box(0,4.21+j*.257,.117,7.97-j*.536,.279,.174,j%2?tile:'#9b533b')
    for(const i of D){
      end.beam(i*4.49,3.95,.26,0,7.97,.26,.204,cream)
      opening(end,i*2.09,2.14,.068,1.52,2.16,3)
    }
    opening(end,0,5.63,.249,1.49,1.44,2)
    stack(p,k*8.14,-1.56,6.92,brick)
  }
  B(0,.21,5.77,19.8,.64,3.34,stone)
  B(0,.56,5.77,19.9,.11,3.42,'#a88765')
  B(0,3.79,5.94,20.12,.16,3.97,tile,0,0,.295)
  for(let j=0;j<6;j++){
    const x=(j-2.5)*3.77
    B(x,1.97,7.18,.183,2.92,.183,cream)
    B(x,.94,7.18,.276,1.06,.276,green)
    B(x,3.15,7.18,.382,.23,.36,cream)
    for(const k of D){
      if((j===0&&k===-1)||(j===5&&k===1))continue
      beam(x,2.47,7.18,x+k*.85,3.10,7.18,.123,cream)
      beam(x,2.79,7.18,x+k*.57,3.11,7.18,.093,cream)
    }
    if(j<5){
      const u=x+1.885
      opening(p,u,2.02,4.329,2.31,2.58,4)
      B(u,2.04,4.546,.116,2.54,.09,cream)
      for(const k of D)B(u+k*.581,.98,4.541,1.09,.491,.095,green)
      if(j!==2){
        for(const y of [.76,1.49])B(u,y,7.18,3.78,.093,.109,cream)
        for(let i=-6;i<=6;i++)B(u+i*.264,1.11,7.18,.067,.66,.067,cream)
      }
    }
  }
  B(0,3.23,7.59,20.11,.237,.19,cream)
  for(let i=0;i<4;i++)B(0,.074+i*.131,8.57-.32*i,3.44,.16,.45,stone)
  for(const u of [-6.79,0,6.79]){
    B(u,5.05,1.91,3.55,2.41,4.67,cream)
    p.gable(u,6.18,1.91,4.68,1.88,3.58,cream,pi/2)
    opening(p,u,5.29,4.31,2.32,1.64,2)
    B(u,6.25,4.42,3.78,.159,.155,dark)
    for(const k of D){
      B(u+k*.94,7.15,1.99,5.33,.173,2.95,tile,pi/2,0,k*pi/4)
      B(u+k*1.71,5.15,4.36,.147,2.29,.143,dark)
      beam(u+k*1.97,6.11,4.61,u,8.16,4.61,.164,cream)
      beam(u+k*1.46,6.27,4.33,u,7.92,4.33,.11,dark)
    }
    B(u,7.11,4.31,.122,1.85,.189,dark)
    cyl(u,8.44,4.51,.032,.102,.83,cream,8)
  }
  const back=placed(p,0,-4.273,pi,0)
  for(let j=-3;j<=3;j++)opening(back,j*2.61,2.05,.01,1.51,1.93,3)
  B(0,7.89,0,2.91,.35,2.91,cream)
  for(let j=0;j<4;j++){
    const side=placed(p,0,0,j*pi/2,0)
    for(const y of [8.16,8.88])side.box(0,y,1.28,2.74,.11,.11,cream)
    for(let i=-4;i<=4;i++)side.box(.298*i,8.5,1.28,.068,.71,.073,cream)
    side.box(1.27,8.59,1.27,.156,1.22,.156,cream)
  }
  cyl(0,8.36,0,.82,.86,.93,green,8)
  for(let i=0;i<8;i++)cyl(.74*Math.cos(i*pi/4),9.53,.74*Math.sin(i*pi/4),.064,.091,1.63,cream,8)
  cyl(0,10.41,0,1.01,1.01,.187,cream,8)
  for(const [y,r,R,h] of [[10.62,.67,1.11,.32],[10.98,.56,.67,.4],[11.37,.29,.56,.38],[11.68,.071,.29,.25]])cyl(0,y,0,r,R,h,'#637871',8)
  cyl(0,12.28,0,.023,.037,1.27,iron,8)
  B(0,12.59,0,1.32,.065,.066,gold)
  B(-.46,12.61,0,.32,.29,.063,gold)
}

function lodge(s,x,z,bearing,north){
  const f=placed(s.level(x,z),x,z,bearing,0)
  const w=north?8.92:10.83,d=north?9.33:5.62,h=north?5.63:5.88
  const col=north?stone:brick
  function shell(g,W,D,H){
    masonry(g,0,H/2-.46,0,W,H+.92,D,col,0,north?'ashlar':'brick')
    g.block(0,0,W,D)
    pitched(g,W,D,H,north?3.27:2.6,col,north?slate:tile)
  }
  shell(f,w,d,h)
  const wing=placed(f,-w*.255,d/2-.9,-pi/2,0)
  shell(wing,5.11,4.69,h+.24)
  stack(f,north?.58:3.18,0,h+2.52,col)
  for(const k of D){
    const end=placed(f,k*w/2,0,k*pi/2,0)
    for(const y of [1.61,4.31])opening(end,.37,y,.081,1.71,1.61,3,north?stone:cream)
    end.box(0,h-.19,.03,d+.25,.19,.33,stone)
    if(north)for(const t of D)end.beam(t*d/2,h,.08,0,h+3.39,.08,.23,cream)
    else for(let j=0;j<12;j++)end.box(0,h+.1+j*.2,.098,d*(1-j/12),.224,.173,j%2?tile:brick)
    const outer=placed(f,0,k*d/2,k<0?pi:0,0)
    outer.box(0,.28,0,w,.6,.22,stone)
    for(const y of [1.73,4.34])opening(outer,w*.305,y,.056,1.32,1.54,2)
    outer.box(.16,1.31,.19,1.31,2.69,.2,green)
    outer.box(.16,2.11,.33,1.11,.58,.09,glass)
    outer.box(.16,2.81,.46,2.19,.17,1.23,north?slate:tile,0,0,.26)
    outer.box(.16,.06,.38,1.71,.22,1.13,stone)
  }
  const g=placed(wing,2.55,0,pi/2,0)
  for(const y of [1.79,4.32])opening(g,0,y,.081,2.03,1.54,3)
  for(const k of D)g.beam(k*2.51,h+.22,.14,0,h+(north?3.62:2.95),.14,.21,cream)
}

// The University Observatory was distinct from the Radcliffe Observatory.
// The small domes and shutter details are interpreted from the plan and
// the description of Pritchard's instruments in his memoirs.
function observatory(s){
  function house(x,z,w,d,h,n){
    const f=placed(s.level(x,z),x,z,.009,0)
    masonry(f,0,h/2-.42,0,w,h+.84,d,'#a4684f',0,'brick')
    f.block(0,0,w,d)
    f.box(0,h+.11,0,w+.41,.22,d+.44,slate)
    for(const k of D){
      const g=placed(f,0,k*d/2,k<0?pi:0,0)
      g.box(0,h-.12,.071,w+.4,.153,.341,stone)
      for(let j=0;j<n;j++){
        const u=w*((j+.5)/n-.5)
        if(j===0)g.box(u,1.26,.075,1.34,2.61,.181,green)
        else opening(g,u,1.85,.09,1.45,1.83,3)
      }
    }
    return f
  }
  function dome(f,x,z,h,r){
    f.cyl(x,h+.62,z,r,r,1.34,'#7e7165',28)
    f.cyl(x,h+1.32,z,r+.13,r+.13,.19,dark,32)
    for(let i=0;i<12;i++){
      const t=i*pi/24,T=t+pi/24
      const y=h+1.41+r*Math.sin(t),Y=h+1.41+r*Math.sin(T)
      f.cyl(x,(y+Y)/2,z,r*Math.cos(T),r*Math.cos(t),Y-y+.012,'#75827e',32)
      for(const k of D)f.beam(x+k*.28,y,z+r*Math.cos(t),x+k*.28,Y,z+r*Math.cos(T),.096,dark)
    }
  }
  const principal=house(611.95,-565.62,14.64,12.08,5.56,4)
  dome(principal,-1.04,0,5.64,4.21)
  const northRoom=house(615.61,-572.44,12.67,5.98,4.91,3)
  pitched(northRoom,12.67,5.98,5.11,1.31,brick,slate)
  const long=house(623.34,-554.63,22.97,6.87,3.91,7)
  pitched(long,22.97,6.87,4.12,1.22,brick,slate)
  dome(house(630.85,-565.91,5.83,5.69,3.78,1),0,0,3.91,2.63)
}

export function universityParks(s){
  let seed=1881
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  playingFields(s,random)
  pavilion(s)
  lodge(s,184.41,-790.08,0,true)
  lodge(s,822.55,-515.89,-1.112,false)
  observatory(s)
  parsonsPleasure(s)

  function lines(points,fn){
    for(let i=1;i<points.length;i++){
      const [x,z]=points[i-1],[X,Z]=points[i],d=Math.hypot(X-x,Z-z)
      fn(x,z,(X-x)/d,(Z-z)/d,d)
    }
  }
  function fence(points){
    lines(points,(x,z,c,t,d)=>{
      const n=Math.ceil(d/2.78),yaw=Math.atan2(-t,c)
      for(let j=0;j<n;j++){
        const u=d*j/n
        s.box(x+c*u,.52,z+t*u,.087,1.68,.087,iron,yaw)
      }
      for(const y of [.31,.75,1.19])s.box(x+c*d/2,y,z+t*d/2,d,.049,.053,iron,yaw)
      s.obstacle(x+c*d/2,z+t*d/2,d,.072,yaw)
    })
  }
  fence([[323,-568],[297,-591],[271,-616],[249,-643],[221,-679],[198,-719],[185,-752],[181,-779]])
  fence([[180,-800],[208,-818],[252,-841],[312,-860],[375,-893],[420,-919],[467,-945],[504,-972],[563,-1023.7]])
  fence([[569,-1028.3],[584,-1037],[632,-1074],[689,-1111],[731,-1138],[772,-1155]])
  fence([[679,-440],[716,-458],[760,-481],[799,-501],[808,-506]])
  fence([[827,-511],[850,-521],[877,-531],[905,-540],[938,-554]])
  for(const [x,z,a] of [[181,-783.91,.025],[812.34,-510.69,-1.98],[566,-1026,-.925]]){
    for(const k of D){
      const p=placed(s.level(x,z),x,z,a,0)
      p.box(0,1.13,k*3.57,.67,3.18,.67,stone)
      p.box(0,2.71,k*3.57,.82,.214,.82,cream)
      p.ball(0,3.01,k*3.57,.34,.36,.34,stone)
      p.block(0,k*3.57,.65,.65)
    }
  }
  // The station spacing follows the 25-inch symbols. Planting density
  // varies between the double avenue, winter garden and open river edge.
  const occupied=[]
  function specimen(x,z,h){
    if(occupied.some(([u,v])=>(x-u)**2+(z-v)**2<24))return
    for(const [line,width] of parksRoads){
      for(let i=1;i<line.length;i++){
        const [a,b]=line[i-1],dx=line[i][0]-a,dz=line[i][1]-b
        const t=Math.min(1,Math.max(0,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)))
        if((x-a-dx*t)**2+(z-b-dz*t)**2<(width/2+1.28)**2)return
      }
    }
    if(!s.free(x,z))return
    occupied.push([x,z])
    tree(s,x,z,h)
  }
  for(const [x,z] of [[931,-739],[948,-718],[959,-705],[971,-689],[976,-671],[981,-663],
    [968,-646],[977,-626],[965,-607],[963,-589],[994,-606],[1017,-660],[1040,-617],[1045,-607],
    [1061,-589],[1075,-588],[1083,-587],[1094,-586],[1110,-585],[1118,-586]])
    specimen(x,z,9+3*Math.sin(x))
  function belt(points,spacing,offset,base,spread){
    let next=spacing*.46
    lines(points,(x,z,c,t,d)=>{
      for(;next<d;next+=spacing*(.81+.36*random())){
        const v=offset+(random()-.5)*spread
        specimen(x+c*next-t*v,z+t*next+c*v,base+random()*5)
      }
      next-=d
    })
  }
  for(const k of D){
    belt(elm,12,k*5.4,10.3,1.65)
    belt(west,14.6,k*5.9,9.4,4.16)
  }
  belt(north,15,-7,9.1,6.5)
  belt(north,17.1,-17,10.2,6.93)
  belt(winter,11.6,-7.7,9.4,7.9)
  belt(winter,14.3,8.4,8.8,8.1)
  belt(middle.slice(0,8),13.4,-5,8.5,5.61)
  belt(middle.slice(7),23.4,8.41,9.4,10.7)
  belt(river.slice(2),17,7.78,8.34,7.42)
  belt(river.slice(7,14),17.8,-5.1,7.95,3.65)
  belt(south.slice(5),13.8,-5.51,9.75,4.35)
  belt(edge,14.1,-6.72,9.32,3.21)
  belt([[693,-452],[749,-478],[802,-505]],12.94,0,9.8,3.13)
  belt([[585,-630],[618,-637],[656,-637],[692,-630],[725,-626],[754,-622]],12.31,0,10.12,3.28)
  belt([[670,-555],[707,-577],[755,-599]],13.2,-6.5,9.97,3.6)
  for(const [x,z] of [[318,-787],[327,-788],[333,-778],[312,-780],[447,-765],[458,-773],[470,-768],[462,-759],
    [413,-659],[427,-651],[435,-663],[551,-717],[565,-712],[582,-717],[606,-729],[616,-738],[628,-752],
    [569,-908],[563,-889],[572,-898],[699,-952],[727,-938],[767,-916],[772,-897],[727,-874],[701,-846],
    [857,-794],[873,-788],[860,-761],[871,-769],[889,-776],[747,-710],[759,-692],[773,-683],
    [644,-624],[646,-614],[635,-600],[636,-612],[828,-547],[852,-558],[876,-570],[917,-588]]){
    specimen(x,z,7.31+random()*5.51)
  }
}

// South Parks and Mesopotamia footbridges and the weir. The timber superstructure
// of the weir is conjectural. Deck levels are in the terrain datum.
function bridge(x,z,X,Z,w,rise){
  const surface=(a,b)=>surveyPoint(...world(a,b))[2]+.08
  return [x,z,X,Z,w,surface(x,z),surface(X,Z),rise]
}
const decks=[
  bridge(1128,-243.35,1156,-250.3,2.62,.54), // Napper’s Bridge, Manor Road
  bridge(1262,-498,1274,-466,1.86,.53),
  bridge(1656,-165.8,1680,-166,2.37,.52),
  [1020,-580,1037,-585.18,2.42,-7.04,-7.62,.46],
  [1123,-579.95,1141,-579.3,2.36,-7.94,-8.02,.48],
  [1138,-627,1166,-647,1.77,-7.95,-7.93,.13]
].map(([x,z,X,Z,w,y,Y,rise])=>{
  const d=Math.hypot(X-x,Z-z)
  return {x,z,d,w,c:(X-x)/d,t:(Z-z)/d,top:u=>y+(Y-y)*u/d+4*rise*u*(d-u)/(d*d)}
})

export function parksBridgeHeight(a,b){
  for(const {x,z,d,w,c,t,top} of decks){
    const u=c*(a-x)+t*(b-z)
    if(u>=0&&u<=d&&Math.abs(c*(b-z)-t*(a-x))<=w/2)return top(u)
  }
  return null
}

function parsonsPleasure(s){
  const oak='#66513c',rail='#978265'
  for(const {x,z,d,w,c,t,top} of decks){
    const base=s.level(x,z),p=placed(base,x,z,Math.atan2(-t,c),-base.height)
    const spans=Math.ceil(d/2.4),n=spans*10
    for(let i=0;i<n;i++){
      const a=d*(i+.5)/n
      p.box(a,top(a)-.064,0,d/n-.006,.128,w,i%3?rail:'#8c775e')
    }
    for(const k of D){
      const v=k*(w/2-.09)
      p.obstacle(d/2,v,d,.1)
      for(let i=0;i<=spans;i++){
        const u=i*d/spans,h=top(u),a=(i+1)*d/spans,H=top(a)
        p.box(u,h-.48,v,.155,3.16,.155,oak)
        if(k===1)p.box(u,h-.34,0,.22,.19,w+.22,oak)
        if(i===spans)continue
        for(const l of [-.18,.51,1.03])p.beam(u,h+l,v,a,H+l,v,l<0?.21:.085,l<0?oak:rail)
        p.beam(u,h+.05,v,a,H+.98,v,.059,oak)
        if(w<2)p.box((u+a)/2,h-1.02,v*.65,a-u,1.72,.18,'#473d32')
      }
    }
  }
  // Screened banks, with a break beside the attendant's hut.
  for(const line of [[[1062,-605],[1066,-595],[1088,-595],[1089,-593],[1125,-592]],
    [[1182,-646],[1188,-613],[1191,-587]]]){
    for(let i=1;i<line.length;i++){
      const [x,z]=line[i-1],[X,Z]=line[i],d=Math.hypot(X-x,Z-z)
      const p=placed(s,x,z,Math.atan2(z-Z,X-x),0),n=Math.ceil(d/2)
      p.obstacle(d/2,0,d,.13)
      p.box(d/2,.87,0,d,2.49,.089,'#796a50')
      p.box(d/2,2.13,0,d,.096,.177,rail)
      for(let j=0;j<=n;j++)p.box(j*d/n,.94,0,.12,2.53,.15,oak)
      for(const y of [.32,1.76])p.box(d/2,y,.074,d,.115,.06,oak)
    }
  }
  const hut=placed(s.level(1055,-603),1055,-603,.98,0)
  hut.block(0,0,5.7,3.3)
  hut.box(0,1,0,5.7,3.02,3.3,oak)
  pitched(hut,5.7,3.3,2.51,.98,oak,slate)
  for(const k of D)opening(hut,k*1.65,1.49,1.68,1.12,.84,3)
  hut.box(0,1.08,1.7,1,2.16,.12,green)
  // Boat rollers on the narrow bank beside the overflow.
  const way=placed(s.level(1147,-607),1147,-607,-1.32,0)
  for(const k of D)way.box(0,-.028,k*1.21,10,.44,.18,oak)
  for(let j=-9;j<=9;j++)way.cyl(j*.52,.102,0,.139,.139,2.32,iron,12,0,pi/2)
}
