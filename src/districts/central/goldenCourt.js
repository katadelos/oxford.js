// Taunt HT10410 and the reverse POX0103683, 1907. Wire-trained
// runners cross from the dining room to the gables. Keep the two
// high hooded chairs out of the line of the carriage entrance.
// Crates, handle cleats and stacked lids after POX0103694.
import {wickerChairs} from './goldenWicker.js'
import {site} from '../../core/site.js'
import {placed} from '../../core/placement.js'
import {face,pi,sides} from '../../architecture/range.js'
import {gradeTerrain} from '../../landscape/terrain.js'
import {grid} from '../../survey/southRoads.js'
import {groundLine} from '../../survey/goldenSouth.js'
import {crossLocal} from '../../survey/goldenCross.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {samples,loft} from '../../architecture/geometry/surfaces.js'
import {trainedPlant} from '../../architecture/trainedPlants.js'
import {gasLantern} from '../../architecture/lampStandards.js'
import {pipe,turned,old,black,nut,elm} from '../north/lambCabinet.js'

const flag=material('ashlar','#b6aa98'),grey=material('ashlar','#999383')
const washed=material('ashlar','#807565'),reed=material('wood','#795630')
const soil=material('rubble','#493626')
const deal=material('wood','#bd935f'),strap=material('iron','#524839')
const clay=material('tile','#ac6847'),green=material('paint','#244337')

// Leave an open trough between each pair of kerbs. Cast the bars
// inside the frame with a central web, over the dark water in the sump.
function drain(s,x,z,w){
  s.box(x,.061,z,w,.013,.409,black)
  for(const k of sides){
    s.box(x+k*(w/2-.011),.074,z,.022,.019,.411,strap)
    s.box(x,.074,z+k*.194,w-.042,.019,.023,strap)
    s.box(x+k*(w/2-.018),.07,z,.03,.006,.37,strap)
    for(const j of sides){
      s.cyl(x+k*(w/2-.012),.084,z+j*.194,.007,.007,.004,black,8)
      s.box(x+k*(w/2-.012),.086,z+j*.194,.009,.002,.002,grey,.41)
    }
  }
  s.box(x,.072,z,.016,.013,.369,strap)
  for(let i=-5;i<=5;i++){
    const b=z+i*.0335
    const section=[[.069,.008],[.079,.008],[.082,.006]]
    loft(s,reliefColour(strap),section.map(([y,r])=>[[x-w/2+.02,y,b-r],[x+w/2-.02,y,b-r],
      [x+w/2-.02,y,b+r],[x-w/2+.02,y,b+r]]),{caps:true,smooth:false,range:90})
  }
}
function flagstone(s,l,r,a,b,col,y=.084,v=y){
  const sign=Math.sign(b-a)
  const ring=(d,h)=>[[l+d,y+h,a+sign*d],[r-d,y+h,a+sign*d],[r-d,v+h,b-sign*d],[l+d,v+h,b-sign*d]]
  loft(s,reliefColour(col),[ring(.002,-.053),ring(.002,-.004),ring(.006,0)],{caps:true,smooth:false,range:185})
}
function gutter(s,a,b,z,x){
  const w=.354
  drain(s,x,z,w-.004)
  for(const [l,r] of [[a,x-w/2],[x+w/2,b]]){
    const n=Math.ceil((r-l)/.271)
    for(let i=0;i<n;i++){
      const u=l+i*(r-l)/n,v=u+(r-l)/n
      for(const k of sides)flagstone(s,u,v,z+k*.069,z+k*.206,grey,.074,.083)
      flagstone(s,u,v,z-.069,z+.069,i%4?washed:grey,.073)
    }
  }
}
function stonework(s){
  for(const k of sides){
    for(let i=0;i<12;i++){
      const x=.398+i*.791,z=k*.738
      flagstone(s,x-.395,x+.395,z-.184,z+.184,i%3===0?flag:grey,.073)
      for(const j of sides)s.box(x,.065,z+j*.189,.781,.012,.017,grey)
    }
    for(let i=0;i<25;i++)s.box(.182+i*.364,.019,k*1.257,.36,.093,.145,grey)
  }
  // Split the paving at the returns. Stagger north/south joints in the
  // wider bays, keeping whole stones against the dropped gutter kerbs.
  for(const [a,b,z,wall,grate] of [[9.1,19.4,-3.205,-5.61,18.956],[19.4,27.75,-3.139,-4.31,25.17],
    [27.75,31.5,-2.412,-3.363,30.582],[14.1,18.08,.459,1.56,17.79],[18.08,19.61,.459,1.20],
    [19.61,23.43,.459,1.79,23.154],[23.43,26.61,.459,1.24,26.331],[26.61,31.5,1.296,2.521,31.219]]){
    const edge=z+Math.sign(wall-z)*.206
    const n=Math.ceil((b-a)/.897),m=Math.ceil(Math.abs(wall-edge)/.625)
    for(let j=0;j<m;j++){
      const start=edge+(wall-edge)*j/m,end=start+(wall-edge)/m
      for(let i=0;i<n+j%2;i++){
        const u=Math.max(a,a+(i-(j%2)*.5)*(b-a)/n),v=Math.min(b,a+(i+1-(j%2)*.5)*(b-a)/n)
        if(u<15.276&&v>15.276&&start< -5&&end< -5.5){
          // At the stool the layer has stopped his flag short of the
          // wall, with just enough earth left for the buttress roots.
          flagstone(s,u,15.095,start,end,grey)
          s.box((15.095+v)/2,.055,(start+end)/2,v-15.095,.043,start-end,soil)
          for(const edge of [15.11,v-.015])s.box(edge,.083,(start+end)/2,.029,.023,start-end,grey)
        }else flagstone(s,u,v,start,end,(i+2*j)%5?flag:grey)
      }
    }
    if(grate)gutter(s,a,b===18.08?19.61:b,z,grate)
  }
  for(const [a,b,x] of [[14.1,21.79,19.96],[21.79,26,23.43],[26,31.5,28.419]])gutter(s,a,b,7.053,x)
  // The two triangular infills against the splayed window.
  for(const k of sides){
    const x=25.02+k*.69
    const ring=y=>[[x,y,1.244],[x+k*.899,y,1.244],[x+k*.899,y,2.064]]
    loft(s,reliefColour(flag),[ring(.03),ring(.084)],{caps:true,smooth:false})
  }
  for(const x of [14.377,24.55]){
    const q=face(s,x,-3.89)
    q.box(0,.091,0,1.18,.023,.786,strap)
    for(let i=-4;i<=4;i++)q.box(i*.124,.104,0,.121,.016,.706,grey)
    for(const k of sides){
      q.box(k*.557,.107,0,.027,.023,.759,black)
      for(const j of sides){
        q.box(j*.294,.111,k*.239,.54,.022,.063,strap)
        for(let i=0;i<4;i++)q.ball(j*(.062+i*.143),.122,k*.239,.009,.005,.009,old)
      }
      q.box(k*.059,.113,0,.064,.016,.108,black)
      pipe(q,samples(18,t=>[k*.059+.028*Math.cos(2*pi*t),.123,.039*Math.sin(2*pi*t)]),.004,strap)
      q.box(k*.059,.127,-.038,.022,.016,.016,old)
    }
  }
}

function chest(p,w,d,h,lid){
  const n=Math.ceil(w/.176),m=Math.ceil(d/.169)
  p.box(0,.03,0,w,.059,d,reed)
  for(const k of sides){
    for(let i=0;i<n;i++)p.box(w*((i+.5)/n-.5),h/2,k*(d/2-.016),w/n-.003,h,.032,deal)
    for(let i=0;i<m;i++)p.box(k*(w/2-.018),h/2,(d-.064)*((i+.5)/m-.5),.033,h,(d-.064)/m-.002,deal)
    const end=face(p,k*w/2,0,k*pi/2)
    for(const y of [.062,h-.062]){
      end.box(0,y,.021,d,.088,.042,elm)
      for(let i=0;i<m;i++)end.cyl((d-.064)*((i+.5)/m-.5),y,.043,.005,.005,.006,black,8,0,pi/2)
    }
    end.box(0,h-.136,.029,d*.51,.053,.058,nut)
    for(const j of sides)end.cyl(j*d*.184,h-.136,.058,.007,.007,.007,strap,8,0,pi/2)
    for(const j of sides){
      const side=face(p,j*(w/2-.089),k*d/2,k>0?0:pi)
      side.box(0,h/2,.014,.086,h,.03,elm)
      side.box(0,h/2,.031,.032,h,.005,strap)
      for(const y of [.039,h-.051])side.cyl(0,y,.036,.009,.009,.006,black,8,0,pi/2)
      side.box(0,h+.004,-.042,.032,.008,.141,strap)
    }
  }
  if(lid)for(let i=0;i<n;i++)p.box(w*((i+.5)/n-.5),h-.013,0,w/n-.003,.029,d-.043,elm)
}
// Strapped leather travelling rolls. Return the skin round the end
// hoops and take the handle down to riveted tabs.
function roll(g,w,h){
  const leather=Object.assign(reliefColour('#603422'),{finishId:23})
  const belt=Object.assign(reliefColour('#946039'),{finishId:23})
  const ring=(x,r)=>samples(40,t=>[x,h+.181+r*Math.sin(2*pi*t),r*Math.cos(2*pi*t)],true)
  const l=w*.455
  loft(g,leather,[ring(-l,.147),ring(-l+.011,.168),ring(-l+.057,.172),ring(l-.057,.172),
    ring(l-.011,.168),ring(l,.147)],{caps:true,range:90})
  for(const k of sides){
    const x=k*w*.303
    for(const [u,width] of [[k*(l-.027),.014],[x,.036]]){
      loft(g,belt,[ring(u-width/2,.165),ring(u-width/2,.179),ring(u+width/2,.179),ring(u+width/2,.165)],
        {range:90})
    }
    g.box(x,h+.362,0,.047,.009,.061,old)
    g.box(x,h+.368,0,.031,.006,.044,nut)
    g.cyl(x,h+.373,-.007,.005,.005,.006,old,8)
    g.box(.137*k,h+.354,0,.071,.012,.042,nut)
    g.cyl(.155*k,h+.361,0,.006,.006,.005,old,10)
  }
  pipe(g,[[-.132,h+.354,0],[-.091,h+.412,0],[.091,h+.412,0],[.132,h+.354,0]],.017,nut)
}
function luggage(p){
  for(const [x,z,a,w,d,h,stack] of [[9.78,-2.44,.093,.889,.62,.61,1],[10.14,-3.417,-.121,1.022,.736,.583,2],
    [10.03,-4.298,.034,1.367,.782,.548,2],[11.41,-4.368,.076,.993,.653,.596,1],[11.85,-3.47,.068,.749,.794,.521,0]]){
    const g=placed(p,x,z,a,x===9.78?-.018:0)
    chest(g,w,d,h,stack>0)
    if(stack===2)chest(placed(g,-.056,.031,-.062,h+.011),w*.8,d*.78,h*.76,true)
    g.obstacle(0,0,w+.064,d+.045)
    if(x===9.78||x===11.41)roll(g,w,h)
  }
}

function bench(p){
  p.obstacle(0,0,1.872,.591)
  for(const k of sides){
    const x=k*.757
    for(const j of sides){
      p.beam(x,.019,j*.291,x,.426,j*.169,.054,green)
      p.box(x,.012,j*.291,.067,.024,.071,strap)
    }
    p.box(x,.277,0,.048,.047,.447,green)
    p.box(x,.396,0,.066,.068,.599,green)
    p.beam(x,.311,-.197,x,.977,-.331,.056,green)
    p.beam(x,.419,.224,x,.709,.224,.045,green)
    p.box(x,.708,-.023,.092,.049,.646,nut)
    for(const j of sides)p.cyl(x+j*.035,.405,.215,.012,.012,.014,old,8,pi/2)
  }
  p.box(0,.277,0,1.525,.058,.06,green)
  for(let i=0;i<6;i++){
    p.box(0,.448,.234-i*.092,1.874,.037,.083,nut)
    p.box(0,.531+i*.083,-.207-i*.017,1.874,.073,.026,nut,0,0,-.2)
    for(const k of sides){
      p.cyl(k*.757,.466,.234-i*.092,.007,.007,.004,old,8)
      p.cyl(k*.757,.531+i*.083,-.193-i*.017,.007,.007,.005,old,8,0,pi/2-.2)
    }
  }
}

// Flower colours and cultivars are conjectural. Spread the shoots from
// a crown in the soil and carry each rosette on its own short stalk.
function flowers(f,n,h,base,r){
  const {branch,blade,flower}=trainedPlant(f)
  for(let i=0;i<12;i++){
    const a=i*2.4+n,x=r*Math.sin(a),z=r*Math.cos(a)
    const dy=(h-base)*(1-.049*i)
    const point=branch([[.12*x,base,.12*z],[.24*x,base+dy*.38,.31*z],
      [.68*x-.041*z,base+dy*.76,.73*z+.051*x],[x,base+dy,z]],.006,.002)
    for(let j=0;j<9;j++)blade(point(.168+.092*j),a+2.4*j,i+j+n)
    if(i%2)continue
    const tip=point(1)
    for(let j=0;j<5;j++){
      const t=j*2.4,d=j?.044:.003
      const p=[x+d*Math.sin(t),tip[1]+(j?.034:.062),z+d*Math.cos(t)]
      branch([tip,p],.002)
      flower(p,t,n%3?'#c4624a':'#ffdfaf')
    }
  }
}
function bayPots(s){
  for(const [i,x] of [9.87,11.76].entries()){
    const q=placed(s,x,-4.91,0,3.204)
    turned(q,0,0,0,clay,[[0,.111],[.021,.116],[.029,.109],[.227,.151],[.237,.168],
      [.274,.168],[.282,.158],[.282,.141],[.239,.137]],32)
    q.cyl(0,.238,0,.139,.136,.034,soil,32)
    flowers(q,i,.896-.18*i,.25,.229)
  }
}
function pot(p,n,h){
  turned(p,0,0,0,clay,[[0,.138],[.011,.152],[.028,.152],[.043,.139],[.319,.213],
    [.327,.212],[.331,.228],[.343,.237],[.391,.237],[.401,.241],[.409,.234],[.409,.214],[.337,.195]],36)
  p.cyl(0,.361,0,.206,.198,.039,soil,32)
  flowers(p,n,h,.369,.241)
}
// A nursery bed behind the hotel. Tie the taller flowering stems
// to crossed hazel stakes. The two inner rows run low along the path.
export function bedPlant(p,n,h){
  if(h>1){
    p.beam(-.127,0,-.082,.073,h+.12,.03,.026,nut)
    p.beam(.169,0,.09,-.078,h+.062,-.05,.022,elm)
    for(const y of [.41,.445,.782]){
      const t=y/(h+.12),u=y/(h+.062)
      const x1=-.127+.2*t,x2=.169-.247*u
      pipe(p,samples(24,v=>[(x1+x2)/2+(.021+Math.abs(x2-x1)/2)*Math.cos(4*pi*v),
        y+.016*v,.041*Math.sin(4*pi*v)]),.004,reed)
    }
  }
  flowers(p,n,h,0,.322)
}

function eye(p,x,y,z,k){
  const q=face(p,x,z,k>0?0:pi)
  q.box(0,y,.007,.074,.154,.016,strap)
  for(const j of sides)q.cyl(0,y+j*.057,.016,.009,.009,.011,black,6,0,pi/2)
  q.cyl(0,y,.034,.013,.013,.056,black,10,0,pi/2)
  pipe(q,samples(24,t=>[0,y+.033*Math.sin(2*pi*t),.088+.033*Math.cos(2*pi*t)]),.007,black,[1,0,0])
  pipe(q,samples(18,t=>[.022*Math.sin(pi*2*t),y,.124+.036*Math.cos(pi*2*t)]),.004,strap)
  pipe(q,samples(32,t=>[.007*Math.sin(8*pi*t),y+.007*Math.cos(8*pi*t),.152+t*.064]),.003,strap)
}

// A spray grows from a particular node. Some end bare, especially the
// leaders reaching beyond the last tie. Older wood has side branches.
function spray(v,[x,y,z],a,d,rise,seed){
  const c=Math.cos(a),s=Math.sin(a)
  const line=v.branch([[x,y,z],[x+s*d*.32,y+rise*.48+.044,z+c*d*.32],
    [x+s*d*.68+c*.033,y+rise*.85+.046,z+c*d*.68-s*.033],[x+s*d,y+rise,z+c*d]],.0045)
  const n=Math.ceil((d+Math.abs(rise))/.064)
  for(let j=1;j<=n;j++){
    if(seed%7||j<.56*n)v.blade(line(j/n),a+(j%2?1.21:-1.32)+.24*Math.sin(j),seed+j)
    if(j%4!==2)continue
    const b=a+(j%8===2?1:-1),p=line(j/n),l=.087+.038*Math.sin(seed)
    const tip=[p[0]+Math.sin(b)*l,p[1]+.071,p[2]+Math.cos(b)*l]
    v.branch([p,tip],.0026)
    if(seed%5)v.blade(tip,b,j+seed+2)
  }
}

function canopy(s){
  const vine=trainedPlant(s)
  // POX0103672. The densest growth hides the end of the dining room
  // bay. Keep a broken edge over it, and much more sky to the east.
  const root=[15.276,.064,-5.248],fork=[15.129,2.63,-4.491],crown=[15.368,4.766,-4.147]
  s.obstacle(root[0],root[2],.22,.21)
  for(const k of sides)vine.branch([[15.276+k*.124,.068,-5.112],[15.276+k*.068,.099,-5.222],
    [15.214,.341,-5.174]],.033,.017)
  const trunk=vine.branch([root,[15.214,.341,-5.174],[15.318,1.074,-5.093],[15.26,1.57,-4.862],
    fork,[15.321,3.08,-4.168],[15.266,3.767,-4.132],crown],.081,.037)
  for(const [start,mid,end] of [
    [fork,[14.68,3.352,-4.227],[12.78,3.731,-4.141]],
    [fork,[15.84,3.101,-4.048],[17.71,3.472,-4.211]],
    [trunk(.825),[15.18,4.38,-3.89],[14.66,5.322,-3.17]],
    [trunk(.934),[14.43,5.007,-4.06],[13.27,5.461,-3.548]],
    [crown,[16.247,5.497,-4.211],[17.63,5.729,-4.205]],
    [crown,[15.092,5.778,-4.358],[15.75,6.532,-4.198]],
    [crown,[15.974,5.12,-3.82],[16.148,5.377,-2.471]]
  ]){
    const wood=vine.branch([start,mid,end],.031,.006)
    for(let j=1;j<=26;j++)spray(vine,wood(j/26),j*2.4,.231+.221*Math.sin(j)**2,.42*Math.cos(j*2.1),j)
  }
  for(let j=1;j<=31;j++){
    const node=trunk(.258+.68*j/31),a=2.41*j
    const tip=[node[0]+.61*Math.sin(a),node[1]+.55,node[2]+.32*Math.cos(a)]
    const bough=vine.branch([node,[node[0]+.23*Math.sin(a),node[1]+.29,node[2]],tip],.012,.003)
    for(let i=0;i<6;i++)spray(vine,bough(.15+i*.17),a+2.39*i,.33,.21*Math.sin(j+i),i+j)
  }
  // An older cane winds up from the same stool to the first
  // wire. Turn the leaders just clear of the upper oriels.
  const knot=[[14.365,5.741,-4.296],[17.6,5.72,-4.299],[20.2,5.735,-4.264],[22.96,5.733,-4.28]]
  const trellis=vine.branch([crown,[15.017,5.26,-4.154],knot[0],
    [14.683,5.791,-4.401],[16.944,5.833,-4.419],knot[1],
    [18.91,5.69,-4.183],knot[2],knot[3]],.029,.009)
  for(let j=0;j<57;j++)spray(vine,trellis(j/57),j*2.4,.214,.38*Math.cos(j),j)
  const anchors=[14.35,17.6,20.2,22.96,26.4,28.3,31.2]
  for(const [i,x] of anchors.entries()){
    const z=x<24?2.37:2.87
    const point=t=>[x,5.83-(.74+.131*Math.sin(2*i))*Math.sin(t*pi)**2,(z-.156)*t-4.984*(1-t)]
    eye(s,x,5.83,-5.14,1)
    eye(s,x,5.83,z,-1)
    pipe(s,samples(36,point),.004,black)
    const t0=(4.984-4.28)/(z+4.828),t1=.946
    const line=vine.branch(samples(54,t=>{
      const u=t0+(t1-t0)*t,[a,b,d]=point(u)
      return [a+.018*Math.sin(12*pi*t),b+.021*Math.cos(12*pi*t),d]
    }),i<2?.022:.011,.004)
    if(i<4)vine.branch([knot[i],line(0)],.013,.009)
    if(i<2){
      for(const k of sides){
        const [u,h,d]=line(.018)
        const side=vine.branch([line(.018),[u+k*.379,h-.126,d+.693],[u+k*.656,h+.042,d+1.082],
          [u+k*.694,h-.114,d+(i?1.918:2.43)]],.015,.003)
        for(let j=1;j<=18;j++)spray(vine,side(j/18),j*2.4,.321+.133*Math.cos(j),.293*Math.cos(2*j),j)
      }
    }
    for(const t of [.11,.39,.71,.865]){
      const [a,y,b]=point(t)
      pipe(s,samples(20,u=>[a+.036*Math.sin(4*pi*u),y+.036*Math.cos(4*pi*u),b+.032*u]),.003,reed)
    }
    const shoots=[66,53,34,38,26,24,17][i]
    for(let j=0;j<shoots;j++){
      const t=(j+.3)/shoots
      const spread=.08+(.41*(1-t)+.31*(i<2?1:.2))*(.52+.48*Math.sin(j*.32+i))
      spray(vine,line(t),i+j*2.41,spread,.57*spread*Math.cos(j*2.2),i+j)
    }
    // Most wires also take growth rooted at the projecting
    // south wall. Return round the pentice before climbing to the wire.
    if(i===2)continue
    const low=groundLine(x)-.112,high=z-.114
    const stem=vine.branch([[x,.065,low],[x+.024,1.4,low-.02],[x,2.693,low],[x,2.87,low-.171],
      [x,3.062,low-.171],[x,3.361,high],[x+.033,4.384,high],[x,5.616,high],line(1)],.024,.008)
    for(const t of [.117,.377,.61,.883]){
      const [a,y,b]=stem(t)
      s.beam(a,y,b-.022,a,y,y<2.8?low+.121:z+.011,.009,black)
      s.cyl(a,y,b,.026,.026,.019,black,12)
    }
    for(let j=1;j<=38;j++)spray(vine,stem(j/38),j%2?1.89:-1.76,.12+.117*Math.sin(j)**2,.133*Math.cos(j),j+i)
    if(i===4){
      const [u,h,d]=line(0)
      const leader=vine.branch([line(0),[u+.89,h-.075,d+.074],[28.3,5.762,-4.28]],.011,.006)
      for(let j=1;j<=12;j++)spray(vine,leader(j/12),j*2.4,.233,.151*Math.sin(j),j)
    }
    if(i>3){
      const [a,y,b]=line(0)
      spray(vine,[a,y,b],-.53,.412,.281,19)
    }
  }
}
function lantern(p){
  p.box(0,3.878,.064,.161,.961,.111,black)
  p.box(0,3.95,.712,.043,.061,1.394,black)
  for(const k of sides){
    for(const y of [3.53,3.885,4.258])p.ball(k*.053,y,.126,.013,.013,.012,old)
    pipe(p,samples(34,t=>{
      const a=pi*2.1*t,r=.292-.231*t
      return [.021*k,3.657+r*Math.cos(a),.519+r*Math.sin(a)]
    }),.013,black,[1,0,0])
    p.beam(k*.041,4.284,.121,k*.019,3.968,1.306,.022,black)
  }
  gasLantern(face(p,0,1.286,pi/4),{y:3.304,h:.535,r:.318,base:.211,tint:'#ffdda6'})
}

export function goldenCourt(s=site(0,0,327,278.5,-.3)){
  gradeTerrain(314,243,389,299,(x,z,h)=>{
    const [u,v]=crossLocal(...grid(x,z))
    const margin=Math.max(0,-u-2,u-53,-v-Math.min(17,7+Math.max(0,u-1)),v-(u>30?13:8))
    return s.height+(h-s.height)*Math.min(1,margin/4)
  })
  stonework(s)
  const p=placed(s,0,0,0,.084)
  luggage(p)
  bench(face(p,14.15,-4.763))
  wickerChairs(s,[
    {x:12.878,z:-4.231,y:.084,yaw:.53,hood:false},
    {x:16.197,z:-3.931,y:.084,yaw:.286,hood:true},
    {x:17.711,z:-3.944,y:.084,yaw:-.14,hood:true},
    {x:15.619,z:1.073,y:.084,yaw:pi-.249,hood:false},
    {x:22.551,z:1.286,y:.084,yaw:pi+.124,hood:false},
    {x:29.614,z:2.049,y:.084,yaw:pi-.186,hood:false}
  ])
  for(const [i,[x,z,h]] of [
    [12.908,-5.168,1.168],[15.328,-4.259,1.474],[18.479,-4.102,1.161],[18.965,-4.374,1.49],
    [19.13,-3.825,1.116],[22.357,-3.91,1.43],[25.751,-3.847,1.047],[28.281,-2.979,1.269],
    [30.744,-3.067,1.472],[14.773,1.144,1.019],[16.815,1.134,1.269],[17.391,1.097,.914],
    [19.992,1.303,1.245],[21.812,1.392,1.02],[23.899,.958,1.341],[26.354,1.16,1.497],
    [28.841,2.105,1.133],[30.466,2.137,1.392]
  ].entries()){
    const q=placed(s,x,z,0,.084)
    q.obstacle(0,0,.387,.387)
    pot(q,i,h)
  }
  bayPots(s)
  canopy(s)
  lantern(face(s,20.10,2.37,pi))
}
