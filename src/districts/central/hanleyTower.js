// Hanley's City Brewery, St Ebbe's, 1914. Kinder's west elevation
// (CEDBP 754, 25 May 1882) and Barnard's view from Queen Street,
// Woolley, Oxoniensia 75 (2010), figs 11–12. Keep the unequal upper
// lights, the little boarded opening below the sill line, and the
// narrow flat-topped bay above the later square room. The two lower
// storeys are blank on the drawing. Their working doors and windows,
// the returns, stair, floor construction and fittings are inferred.
import {placed,retain} from '../../core/placement.js'
import {building} from '../../architecture/building.js'
import {face,pi,sides} from '../../architecture/range.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {stockLoft,stockSection} from '../../architecture/geometry/stock.js'
import {loft,sweep,samples,revolve} from '../../architecture/geometry/surfaces.js'
import {course,profile} from '../../architecture/geometry/moulding.js'
import {lineWall,wallPiers} from '../../architecture/masonry/lining.js'
import {gaugedHead} from '../../architecture/masonry/gaugedHead.js'
import {upperBoards,loadingSill} from '../../architecture/millFloor.js'
import {clearPane,bottleGlass} from '../../architecture/plateGlass.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {downpipe,flashing,gutter} from '../../architecture/roofs/rainwater.js'
import {towerWidth as width,towerDepth as depth,towerBearing,towerPoint,
  floors,loading,stair,turn,slots} from '../../survey/hanleyTower.js'

const red=material('brick','#a7543c'),rubber=material('brick','#883e2e'),plum=material('brick','#653b35')
const stone=material('ashlar','#c9b38e'),wash=material('render','#eadcc0'),lead=material('lead','#726e66')
const iron=material('iron','#363733'),green=material('paint','#3e5148'),brass=material('brass','#ac884c')
const oak=material('wood','#5f412f'),deal=material('wood','#a67b51'),slate=material('slate','#535964')
const tin=material('iron','#969789'),enamel=material('paint','#f3e4c9'),bronze=material('brass','#775437')
const rope=material('wood','#ab8858'),blue=material('tile','#214643'),fireclay=material('tile','#ddcdab')
const circle=2*pi
const eaves=16.74,base=-.88,wall=.35,a=width/2
const drip=stockSection('hanley-sill',[[-.5,-.5],[.28,-.5],[.3,-.37],[.33,-.37],
  [.35,-.5],[.477,-.5],[.5,-.403],[.5,.24],[.07,.5],[-.5,.5]])(stone)
const key=stockLoft('hanley-key',[-.5,.432,.5].map((z,i)=>{
  const r=i===2?.033:0
  return [[-.32+r,-.5+r,z],[.32-r,-.5+r,z],[.5-r,.5-r,z],[-.5+r,.5-r,z]]
}))(stone)

function wire(f,c,r,path,up=[0,0,1],loop=false){
  sweep(f,reliefColour(c),path,samples(8,t=>[r*Math.cos(t*circle),r*Math.sin(t*circle)],true),
    {up,closed:true,smooth:true,caps:!loop,loop,range:90})
}
function stud(f,x,y,z,r,c=iron){
  f.cyl(x,y,z,r*1.38,r*1.38,r*.39,c,12,0,pi/2)
  f.cyl(x,y,z+r*.47,r,r,r*.72,c,6,0,pi/2)
  f.cyl(x,y,z+r*.89,r*.471,r*.511,r*.296,tin,10,0,pi/2)
}
function ring(f,x,y,z,w,h,r,c=iron){
  wire(f,c,r,samples(18,t=>[x+w*Math.cos(circle*t),y+h*Math.sin(circle*t),z],true),[0,0,1],true)
}

// One camber sets the iron head, the soffit behind the rubbers and
// every radiating joint. The projecting key only occurs in the top row.
function head(f,x,top,w,rise,keyed){
  const span=w+.31,h=rise+.286,n=2*Math.round(span/.186)+1,r=w/(2*span)
  const band=gaugedHead('hanley-head/'+w+'/'+rise,n,t=>[
    [r*t,-.5+(1-t*t)*rise/h],[.5*t,.5-t*t*rise/h]
  ])(rubber)
  f.box(x,top-rise+h/2,-.017,span,h,.21,band)
  if(keyed){
    f.box(x,top+.161,.042,.26,.49,.225,key)
    f.box(x,top+.4,.066,.346,.057,.253,stone)
  }
  // Cut the haunches right back to the limewash on the room side.
  for(const k of sides){
    const shape=stockLoft('hanley-spandrel/'+k,Array.from({length:13},(_,i)=>{
      const t=i/12,u=k*(t-.5),v=.5-t*t
      return [[u,v,-.5],[u,.51,-.5],[u,.51,.5],[u,v,.5]]
    }))(wash)
    f.box(x+k*w/4,top-rise/2,-.185,w/2,rise,.33,shape)
  }
}

function light(f,id,x,sill,top,w,lights,rise=.18,keyed=false){
  const h=top-sill,y=(sill+top)/2
  f.opening({id,x,y,width:w,height:h,kind:rise?'segmental':'fixed',rise,lights,rows:2,
    trim:green,sill:stone},()=>{
    const q=retain(face(f,x,0),'tower-iron-lights')
    const crown=u=>top-rise*(2*u/w)**2,rail=sill+h*(keyed?.648:.498)
    clearPane(f,x,y,w,h)
    clearPane(face(f,x,-.265,pi),0,y,w,h)
    q.box(0,sill-.059,-.098,w+.194,.132,.532,drip)
    // Inner bed and the return of the putty behind each iron T.
    q.box(0,sill-.014,-.302,w+.069,.041,.17,green)
    for(const k of sides){
      const u=k*(w/2-.024)
      q.box(u,(sill+crown(u))/2,-.242,.052,crown(u)-sill,.131,green)
      q.box(u-k*.021,(sill+crown(u))/2,-.31,.015,crown(u)-sill,.022,iron)
      for(const v of [sill+.117,rail-.053,crown(u)-.121])q.cyl(u,v,-.311,.009,.01,.014,brass,10,0,pi/2)
    }
    for(const v of [sill+.036,rail]){
      q.box(0,v,-.145,w,.077,.117,green)
      q.box(0,v+.031,-.082,w,.018,.031,iron)
      q.box(0,v-.038,-.19,w,.018,.037,iron)
    }
    for(let i=0;i<=lights;i++){
      const u=(i/lights-.5)*(w-.058),b=crown(u),bar=i>0&&i<lights?.06:.072
      q.box(u,(sill+b)/2,-.143,bar,b-sill,.091,green)
      for(const k of sides)q.box(u,(sill+b)/2,-.143+k*.05,bar*.54,b-sill,.017,iron)
    }
    const n=rise?16:1
    for(let i=0;i<n;i++){
      const u=w*(i/n-.5),v=u+w/n
      q.beam(u,crown(u)-.023,-.138,v,crown(v)-.023,-.138,.057,green)
    }
    // A pivot and quadrant behind the transom. Leave the pin visible
    // in the arc, and turn the chain through the eye on the handle.
    const u=w/2-.073
    for(const k of sides){
      q.box(k*u,rail+.037,-.196,.062,.155,.019,iron)
      q.cyl(k*u,rail+.059,-.207,.023,.023,.042,brass,10,0,pi/2)
      q.cyl(k*u,rail+.059,-.233,.011,.009,.016,bronze,6,0,pi/2)
      for(const v of [-.018,.097])q.cyl(k*u,rail+v,-.21,.006,.006,.012,brass,10,0,pi/2)
    }
    const arm=placed(f,x+u,-.244,0,rail+.059)
    wire(arm,bronze,.008,samples(12,t=>[-.147*Math.cos(t*1.07),.147*Math.sin(t*1.07),.009]))
    for(const t of [.093,.31,.527,.744,.961])
      arm.cyl(-.147*Math.cos(t),.147*Math.sin(t),-.005,.005,.005,.017,iron,8,0,pi/2)
    arm.beam(0,0,.009,-.154,.092,-.016,.017,brass)
    ring(arm,-.156,.084,-.017,.012,.018,.004,brass)
    const drop=Math.min(.73,rail-sill-.113)
    arm.cyl(-.156,.07-drop/2,-.018,.003,.003,drop,bronze,7)
    for(let j=0;j<drop/.037;j++)arm.ball(-.156,.065-j*.037,-.018,.005,.009,.005,brass)
    ring(arm,-.156,.038-drop,-.018,.027,.038,.004,brass)
    if(rise)head(q,0,top,w,rise,keyed)
  })
}

function yard(f){
  const {centre,head:top,leaf}=loading
  for(const k of sides){
    const x=k*centre,sill=floors[0],w=loading.width
    f.door({id:k<0?'north-doors':'south-doors',x,z:-.147,width:w,height:top-sill,
      sill,paired:true,walkThrough:'both',kind:'boarded',paint:oak,trim:green})
    f.box(x,sill-.054,-.113,w+.19,.108,.48,loadingSill)
    f.box(x,top+.186,-.101,w+.397,.285,.397,stone)
    for(const j of sides){
      const u=x+j*w/2
      f.obstacle(u,-.15-leaf/2,.109,leaf)
      f.box(u+j*.135,.454,.066,.224,.884,.257,plum)
      f.box(u+j*.135,.91,.071,.247,.118,.27,stone)
      // Pintles lie on the hinge axis, clear of the quoin. Folded
      // leaves leave the drayman's line down the middle of each bay.
      const stile=face(f,u,-.147,-j*pi/2)
      for(const y of [sill+.511,top-.511]){
        f.cyl(u,y,-.139,.032,.032,.276,iron,10)
        f.box(u+.098*j,y-.113,-.127,.21,.063,.062,iron)
        f.cyl(u,y+.139,-.139,.043,.044,.028,iron,10)
        f.box(u+.115*j,y,-.104,.123,.41,.039,green)
        for(const v of [-.162,0,.162])stud(f,u+.115*j,y+v,-.081,.019)
        for(const v of [-.103,.103])stile.cyl(0,y+v,0,.039,.039,.018,bronze,12)
      }
      // Drawbolt on the free edge and shoe in the paving. With both
      // leaves folded in, the bolt drops behind the passing load.
      const t=-j*(leaf-.126)
      stile.box(t,.49,.035,.122,.628,.021,iron)
      stile.cyl(t,.538,.076,.021,.021,.757,tin,12)
      stile.beam(t,.776,.078,t,.776,.126,.024,bronze)
      stile.beam(t,.776,.126,t-j*.129,.776,.126,.024,bronze)
      stile.box(t,.169,.079,.092,.024,.096,iron)
      for(const v of [.295,.644]){
        stile.box(t,v,.067,.122,.056,.071,green)
        for(const k of sides)stud(stile,t+k*.045,v,.102,.008)
      }
    }
    light(f,'works-'+k,x,4.59,6.174,2.24,4,.21)
  }
  // The small off-axis shutter overlaps the second floor line.
  // Close the back and leave the two ledges visible from the yard.
  const x=-1.52,w=.82,low=6.51,high=8.47
  f.aperture({x,width:w,base:low,top:high,part:'shutter'})
  f.box(x,(low+high)/2,-.292,w,high-low,.116,wash)
  for(let i=-3;i<=3;i++)f.box(x+i*w/7,(low+high)/2,-.124,w/7-.004,high-low,.053,oak)
  for(const y of [low+.18,7.49,high-.25]){
    f.box(x,y,-.076,w,.136,.058,deal)
    for(const k of sides)f.cyl(x+k*.304,y,-.043,.014,.016,.017,iron,8,0,pi/2)
  }
  head(f,x,high,w,.123,false)
  f.box(x,low-.061,-.091,w+.146,.116,.469,drip)
  for(const y of [.28,.57])f.course({y,z:.016,height:y<.4?.51:.107,depth:.103,material:y<.4?plum:stone})
}

function strings(f,span,piers,low=true){
  const q=retain(f,'hanley-string')
  for(const [y,h,z,d,c] of [[10.62,.138,.045,.252,rubber],[11.78,.127,.067,.224,rubber],
    [11.902,.153,.072,.296,stone],[16.006,.107,.061,.247,rubber],[16.13,.159,.091,.323,stone],
    [16.227,.047,.096,.351,plum]]){
    if(low||y>12)q.box(0,y,z,span+d*.61,h,d,c)
  }
  if(span>3)for(const k of sides){
    q.box(k*(span/4+.67),16.661,.074,span/2-1.228,.149,.286,stone)
    q.box(k*(span/4+.608),16.835,-.218,span/2-1.556,.211,.306,oak)
  }
  const start=low?10.25:13.99
  for(const x of piers){
    q.box(x,(start+16.64)/2,.049,.243,16.64-start,.168,red)
    for(const [y,w,h,c] of [[15.02,.291,.081,rubber],[15.108,.362,.098,stone],[15.174,.419,.052,stone]])
      q.box(x,y,.083,w,h,.235,c)
    if(low)q.box(x,10.276,.053,.254,.096,.178,rubber)
  }
}

function ground(f){
  const q=retain(f,'hanley-flags'),y=floors[0]
  q.box(0,(base+y-.09)/2,-depth/2,width-.41,y-.09-base,depth-.41,plum)
  const w=width-2*wall,d=depth-2*wall
  for(let i=0;i<18;i++){
    const z=-wall-(i+.5)*d/18
    for(let j=0;j<12+i%2;j++){
      const u=Math.max(0,j-i%2/2),v=Math.min(12,j+1-i%2/2)
      q.box(w*((v+u)/24-.5),y-.049,z,w*(v-u)/12-.006,.098,d/18-.005,
        [stone,'#c2aa89','#baa78b'][(j+i)%3])
    }
  }
}

function boards(f,x,X,d,D,y){
  const count=Math.ceil((D-d)/.204),pitch=(D-d)/count
  for(let j=0;j<count;j++){
    const z=-d-(j+.5)*pitch,middle=(j%3-1)*1.17
    const ends=X-x>5?[x,middle,X]:[x,X]
    for(let i=1;i<ends.length;i++){
      const u=ends[i-1],v=ends[i]
      f.box((u+v)/2,y-.079,z,v-u-.003,.158,pitch-.002,upperBoards[(j+i)%3])
    }
  }
}

// Trim the floor and its bearers at the grist chute, the service pipes
// and the dog-leg stair. The north half landing is carried independently.
function deck(f,n){
  const y=floors[n],edge=stair.axis+stair.flight,left=.23-a,right=a-.23
  const q=retain(f,'hanley-floor')
  const holes=slots[n].map(({x,d,w})=>[x-w/2,x+w/2,d-w/2,d+w/2])
  const stops=[.23,depth-.23,stair.start,...holes.flatMap(h=>h.slice(2))].sort((a,b)=>a-b)
  for(let i=1;i<stops.length;i++){
    const d=stops[i-1],D=stops[i]
    let x=d>=stair.start?edge:left
    for(const [u,v,front,back] of holes)if(front<=d&&D<=back){
      boards(f,x,u,d,D,y)
      x=v
    }
    boards(f,x,right,d,D,y)
  }
  function girder(x,d,D){
    const z=-(d+D)/2
    q.box(x,y-.264,z,.025,.21,D-d,green)
    for(const v of [.168,.36])q.box(x,y-v,z,.146,.025,D-d,green)
    for(const t of [d+.244,D-.244]){
      q.box(x,y-.26,-t,.139,.183,.027,green)
      const seat=placed(q,x,-t,t< -z?pi:0,y)
      seat.box(0,-.382,-.032,.18,.025,.213,iron)
      for(const k of sides){
        seat.box(k*.051,-.301,.021,.034,.105,.023,iron)
        for(const v of [-.329,-.268])stud(seat,k*.051,v,.034,.012,green)
        seat.cyl(k*.054,-.402,.021,.014,.014,.022,tin,6)
      }
    }
    // A pair of splice plates straddles the web. Keep the rivet
    // tails on the opposite cheek, including above the stair head.
    for(const k of sides){
      const p=placed(q,x+k*.017,z,k*pi/2,y)
      p.box(0,-.266,0,.479,.158,.018,green)
      for(const u of [-.197,-.102,.102,.197])for(const v of [-.302,-.229])
        p.ball(u,v,.012,.015,.015,.013,green)
    }
  }
  for(const x of [edge+.069,-1.17,0,1.17,3.02,4.12])girder(x,.195,depth-.195)
  for(const x of [-3.67,-2.93])girder(x,.195,stair.start-.07)
  q.box((edge+left)/2,y-.268,.079-stair.start,edge-left,.237,.158,oak)
  for(const [u,v,front,back] of holes){
    const x=(u+v)/2,d=(front+back)/2
    for(const k of sides){
      q.box(x,y-.229,-d+k*(back-front+.096)/2,v-u+.193,.158,.096,oak)
      q.box(x+k*(v-u+.048)/2,y+.022,-d,.048,.086,back-front+.098,iron)
      q.box(x,y+.022,-d+k*(back-front+.048)/2,v-u,.086,.048,iron)
      for(const j of sides){
        const X=x+k*((v-u)/2+.023),Z=-d+j*((back-front)/2+.018)
        q.box(X,y+.073,Z,.066,.016,.062,iron)
        q.cyl(X,y+.09,Z,.012,.012,.024,brass,6)
      }
    }
  }
}

const tread=stockSection('hanley-tread',[[-.5,-.5],[.424,-.5],[.48,-.339],[.5,0],
  [.488,.304],[.468,.446],[.435,.5],[-.5,.5]])(deal)
function stairs(f){
  const {axis,flight,start,going,count,back}=stair
  const q=retain(f,'hanley-stair')
  function guard(x,d,X,D,y){
    for(const h of [.47,.943])q.beam(x,y+h,-d,X,y+h,-D,h>.5?.057:.032,h>.5?oak:green)
    const posts=Math.ceil(Math.hypot(X-x,D-d)/1.16)
    for(let j=0;j<=posts;j++){
      const u=x+(X-x)*j/posts,v=d+(D-d)*j/posts
      q.cyl(u,y+.462,-v,.026,.031,.975,green,10)
      q.cyl(u,y+.064,-v,.046,.051,.13,iron,10)
      q.ball(u,y+.941,-v,.048,.047,.048,green)
      q.cyl(u,y+.461,-v,.035,.035,.061,iron,12)
      q.box(u,y+.013,-v,.122,.026,.128,iron)
      for(const k of sides)q.cyl(u+k*.042,y+.034,-v+k*.042,.012,.012,.014,brass,6)
    }
  }
  for(let i=1;i<floors.length;i++){
    const low=floors[i-1],high=floors[i],half=(low+high)/2
    const rise=(high-low)/(count*2)
    boards(f,axis-flight,axis+flight,turn,back,half)
    for(const d of [turn+.052,back-.052])
      q.box(axis,half-.23,-d,flight*2,.159,.104,green)
    q.box(axis+flight,half,-turn,.119,high-low,.119,green)
    q.box(axis+flight-.119,half-.32,-turn,.373,.063,.177,iron)
    q.beam(axis+flight-.031,half-.798,-turn,axis+flight-.312,half-.342,-turn,.063,green)
    const post=placed(q,axis+flight,-turn,pi/2,half)
    post.box(0,-.24,.063,.185,.301,.021,iron)
    post.box(0,-.15,.082,.216,.027,.072,green)
    for(const k of sides)for(const v of [-.346,-.24,-.131])stud(post,k*.059,v,.077,.014,green)
    const tail=placed(q,axis,-turn,0,half+.93)
    wire(tail,oak,.031,samples(12,t=>[.046*Math.cos(pi*t),0,-.057*Math.sin(pi*t)]),[0,1,0])
    guard(axis+flight+.009,start,axis+flight+.009,back,high)
    if(i===1){
      guard(axis,start,axis+flight,start,low)
      guard(axis+flight,start,axis+flight,back,low)
    }
    if(i===floors.length-1)guard(axis-flight,start,axis,start,high)
    for(const k of sides){
      const x=axis+k*flight/2,y=t=>(k<0?low:high)-k*t*rise
      for(let j=0;j<count;j++){
        const z=-start-(j+.5)*going,h=y(k<0?j+1:j)
        q.box(x,h-.032,z,flight-.054,.064,going+.024,tread,k<0?0:pi)
        q.box(x,h-rise/2-.032,z-k*(going/2-.028),flight-.054,rise,.026,oak)
        q.box(x,h-.002,z-k*(going/2-.014),flight-.138,.006,.024,iron)
        for(const side of sides){
          const X=x+side*.419
          f.cyl(X,h-.001,z,.008,.008,.006,brass,8)
          f.cyl(X,h+.003,z-k*(going/2-.014),.006,.006,.004,brass,8)
          // The timber tread rests on a bolted angle inside the
          // stringer. Leave the angle visible under the nose.
          const clip=placed(f,x+side*(flight/2-.046),z,side*pi/2,h)
          clip.box(0,-.082,-.079,going-.035,.03,.114,green)
          clip.box(0,-.131,-.068,going-.049,.081,.029,green)
          stud(clip,-k*side*.061,-.144,.065,.015)
        }
      }
      for(const side of sides){
        const u=x+side*(flight/2-.046)
        for(const off of [-.144,.458,.933])
          q.beam(u,y(0)+off,-start,u,half+off,-turn,off<0?.136:off<.5?.034:.062,off<.5?green:oak)
        for(const j of [0,3,6,9,count]){
          const z=-start-j*going,h=y(j)
          q.cyl(u,h+.404,z,.024,.027,1.09,green,10)
          q.cyl(u,h+.915,z,.041,.043,.063,brass,10)
          q.cyl(u,h-.082,z,.048,.042,.091,iron,10)
          q.cyl(u,h+.456,z,.035,.034,.067,green,12)
          for(const v of [-.036,.036])q.cyl(u,h+.456+v,z,.039,.039,.009,bronze,10)
          if(j===0){
            q.box(u,h+.916,z+.019,.087,.065,.088,green)
            q.ball(u,h+.997,z+.019,.054,.054,.054,oak)
            q.cyl(u,h+.961,z+.019,.048,.046,.019,brass,12)
          }
        }
      }
    }
  }
}

// A turned gallery, a rolled sheet-metal rim and a wire guard
// standing clear of the burner. The shades hang below the transfer
// pipes in the working aisles, high on the wall at the stair.
function lamp(f,x,y,z){
  const p=placed(f,x,z,0,y)
  const spin=(colour,section,steps=22)=>revolve(p,reliefColour(colour),section,{steps,range:185})
  spin(green,[[.009,.183],[.014,.187],[.021,.187],[.026,.181],[.032,.168],
    [.068,.111],[.093,.068],[.105,.055],[.123,.055],[.126,.048]])
  spin(enamel,[[.112,.046],[.088,.066],[.061,.11],[.024,.169],[.012,.181],[.009,.183]])
  spin(brass,[[.083,.033],[.102,.042],[.109,.041],[.112,.038],[.158,.038],[.161,.044],
    [.171,.044],[.176,.035],[.185,.029],[.2,.028],[.211,.013]],16)
  p.cyl(0,.247,0,.013,.014,.134,iron,12)
  p.cyl(0,.168,0,.028,.028,.028,bronze,8)
  for(let i=0;i<8;i++){
    const arm=face(p,0,0,i*pi/4)
    wire(arm,iron,.0035,[[.031,.076,0],[.087,.012,0],[.094,-.085,0],[.08,-.133,0],[.026,-.18,0]])
    arm.cyl(.04,.135,0,.004,.004,.032,bronze,7)
  }
  for(const [h,r] of [[.006,.088],[-.099,.09],[-.179,.028]])
    wire(p,bronze,.005,samples(24,t=>[r*Math.cos(circle*t),h,r*Math.sin(circle*t)],true),[0,1,0],true)
  bottleGlass(p,0,0,0,[[-.17,.013],[-.141,.054],[-.101,.073],[-.049,.077],[.017,.066],[.077,.034]],20)
  p.ball(0,-.062,0,.057,.092,.057,{gas:'#ffebbc',burner:3})
  p.cyl(0,-.174,0,.031,.019,.032,brass,10)
  p.cyl(0,-.195,0,.016,.011,.017,iron,6)
  p.beam(0,.236,0,.093,.236,0,.012,brass)
  ring(p,.096,.236,0,.026,.026,.005,brass)
}

// Wall brackets on the landing leave the central shaft line free.
function lamps(f){
  const q=retain(f,'hanley-brackets')
  for(const [n,level] of floors.entries()){
    const y=level+2.369,x=level===floors.at(-1)?-2.36:-3.86
    if(level===floors.at(-1)){
      const roof=eaves+(peak-eaves)*(a+over+x)/(a+over-flat)-.118
      q.beam(x,y+.22,-3.527,x,roof,-3.527,.029,iron)
      q.cyl(x,roof-.042,-3.527,.059,.044,.083,green,12)
    }
    else{
      q.box(.333-a,y+.211,-3.527,.119,.363,.171,green)
      q.beam(.343-a,y+.302,-3.527,x,y+.302,-3.527,.031,iron)
      q.beam(.343-a,y+.065,-3.527,x-.097,y+.302,-3.527,.019,iron)
      const plate=placed(f,.396-a,-3.527,pi/2,y)
      for(const k of sides)for(const v of [.076,.346])stud(plate,.049*k,v,0,.014)
      const rail=floors[n+1]-.438
      // A joint at the wall feeds the low lamp by the turn. From
      // the return joist, continue to the lamp over the rear aisle.
      wire(f,iron,.014,[[.406-a,y+.3,-3.527],[.406-a,rail,-3.527],
        [.406-a,rail,-2.061],[-1.17,rail,-2.061],[-1.17,rail,-7.99]],[1,0,1])
      for(const d of [2.061,3.566,5.174,6.697,7.99]){
        q.box(-1.17,rail+.039,-d,.044,.108,.046,iron)
        q.box(-1.17,rail+.055,-d,.159,.026,.061,green)
        q.cyl(-1.17,rail,-d,.024,.024,.06,bronze,10,0,pi/2)
      }
      for(const d of [2.061,7.99]){
        const h=level+(d<3?2.538:2.736)
        q.cyl(-1.17,(h+.291+rail)/2,-d,.015,.015,rail-h-.291,iron,12)
        q.cyl(-1.17,rail-.035,-d,.034,.031,.104,green,10)
        q.cyl(-1.17,rail-.102,-d,.027,.024,.028,brass,8)
        lamp(f,-1.17,h,-d)
      }
    }
    lamp(f,x,y,-3.527)
  }
}

const quarries=stockLoft('hanley-glazed-brick',[-.5,.31,.5].map(z=>{
  const w=z===.5?.479:.5,h=z===.5?.47:.5
  return [[-w,-h,z],[w,-h,z],[w,h,z],[-w,h,z]]
}))
const quoin=quarries(blue),pale=quarries(fireclay),white=quarries(material('tile','#e5d8b6'))
// Infer a glazed lining where the lower floors are washed down.
// The rail ends at the stair. In the dry rooms a deal rubbing strip
// takes the corners of sacks and leaves the plaster exposed above.
function lining(f){
  const span=width-2*wall,side=depth-2*wall
  function panel(p,n,w,rows){
    const y=floors[n],wet=n<3,foot=wet?.137:.159
    const end=w/2
    const path=h=>[[-end,y+h,0],[end,y+h,0]]
    course(p,reliefColour(wet?blue:oak),path(0),profile(0,0).projection(.061)
      .fillet(.016).cavetto(-.031,.043).fillet(foot-.074).ovolo(-.013,.015).points)
    if(wet){
      const h=rows*.151,cols=Math.ceil(w/.302),pitch=w/cols
      p.box(0,y+foot+h/2,.004,w,h,.011,'#847567')
      for(let j=0;j<rows;j++){
        for(let i=0;i<cols+j%2;i++){
          const l=Math.max(0,i-j%2/2),r=Math.min(cols,i+1-j%2/2)
          const colour=j===0||j===rows-2&&rows>3?quoin:(i+j)%5?pale:white
          p.box((l+r)*pitch/2-end,y+foot+(j+.5)*.151,.017,(r-l)*pitch-.003,.148,.02,colour)
        }
      }
      course(p,reliefColour(blue),path(foot+h),profile(0,0).projection(.034).fillet(.012)
        .astragal(.012).fillet(.009).ovolo(-.021,.012).points)
    }else if(rows>3){
      const rail=n===3?.872:.734
      course(p,reliefColour(oak),path(rail),profile(0,0).projection(.03).ovolo(.015,.019)
        .fillet(.081).ovolo(-.015,.015).points)
      const bolts=Math.ceil(w/.91)
      for(let i=0;i<bolts;i++)stud(p,w*((i+.5)/bolts-.5),y+rail+.059,.046,.009)
    }
  }
  for(const n of floors.keys()){
    const sidewall=face(f,a-wall,-depth/2,-pi/2)
    panel(sidewall,n,side,n===4?1:6)
    panel(face(f,wall-a,-(wall+stair.start)/2,pi/2),n,stair.start-wall,n===4?1:6)
    const left=stair.axis+stair.flight
    panel(face(f,(a-wall+left)/2,wall-depth),n,a-wall-left,n===2||n===4?1:6)
    if(n)panel(face(f,0,-wall,pi),n,span,n===3?5:n===1?2:1)
  }
}

const copperSheet=material('brass','#ae663b')
// Tools hang in the shallow space behind the line of the folded
// doors. The shop fittings and allocation to trades are inferred.
const shelfEdge=stockSection('hanley-shelf',[[-.5,-.5],[.397,-.5],[.496,-.26],
  [.5,.278],[.48,.409],[.413,.5],[-.5,.5]])(deal)
function ledge(f,w){
  f.box(0,-.026,.113,w,.052,.201,shelfEdge)
  f.box(0,.026,.05,w,.097,.046,oak)
  f.box(0,.016,.204,w,.041,.011,oak)
  for(const k of sides){
    const u=k*(w/2-.109)
    f.box(u,-.203,.037,.063,.349,.047,green)
    f.box(u,-.065,.119,.049,.033,.177,green)
    f.beam(u,-.291,.056,u,-.069,.19,.03,green)
    for(const v of [-.123,-.341])stud(f,u,v,.059,.013)
    stud(f,u,.017,.209,.005,brass)
    f.box(k*(w/2-.01),.018,.125,.018,.036,.176,oak)
  }
}

function rail(f,y,w,pegs){
  f.box(0,y,.031,w,.128,.056,oak)
  for(const k of sides){
    f.box(k*(w/2-.046),y,.059,.055,.13,.009,green)
    for(const v of [-.043,.043])stud(f,k*(w/2-.046),y+v,.066,.008)
  }
  for(const u of pegs){
    f.cyl(u,y,.069,.027,.03,.021,iron,12,0,pi/2)
    f.cyl(u,y,.11,.009,.012,.094,tin,10,0,pi/2)
    f.cyl(u,y,.153,.015,.015,.014,bronze,10,0,pi/2)
  }
}
function oilCan(f,x){
  const p=face(f,x,.137)
  revolve(p,reliefColour(tin),[[0,.054],[.005,.061],[.012,.061],[.015,.058],
    [.104,.058],[.139,.035],[.141,.022],[.157,.019]],{steps:24,caps:true,range:90})
  p.cyl(0,.164,0,.024,.024,.022,bronze,18)
  p.cyl(0,.18,0,.014,.017,.019,brass,12)
  p.cyl(0,.196,0,.006,.007,.022,iron,10)
  p.ball(0,.211,0,.019,.009,.019,brass)
  const spout=samples(11,t=>[-.04-.157*t,.098+.04*t+.108*t*t,0])
  sweep(p,reliefColour(brass),spout,samples(9,t=>[.016*Math.cos(t*circle),.016*Math.sin(t*circle)],true),
    {up:[0,0,1],scale:t=>1-.744*t,closed:true,caps:true,smooth:true,range:90})
  wire(p,tin,.007,samples(14,t=>[.052+.054*Math.sin(t*pi),.076+.037*Math.cos(t*pi),0]))
  for(const y of [.031,.096])p.cyl(0,y,0,.06,.06,.006,brass,20)
}
function spanner(f,x,level,l){
  const p=placed(f,x,.114,0,level)
  ring(p,0,-.024,0,.027,.029,.008,tin)
  p.box(0,-l/2,0,.03,l-.088,.015,tin)
  p.box(0,-l/2,.008,.014,l-.142,.002,iron)
  p.box(0,.041-l,0,.068,.028,.019,tin)
  for(const k of sides){
    p.beam(.027*k,.046-l,0,.042*k,.018-l,0,.021,tin)
    p.beam(.042*k,.017-l,0,.036*k,-.02-l,0,.021,tin)
  }
}
function pot(f,x,h,finish){
  const p=face(f,x,.139)
  revolve(p,reliefColour(finish),[[0,.039],[.006,.049],[.021,.051],[h-.047,.051],
    [h-.038,.048],[h-.025,.036],[h-.011,.036],[h-.009,.041],[h,.041]],
    {range:90,caps:true,steps:16})
  p.cyl(0,h+.007,0,.034,.032,.019,oak,14)
  p.cyl(0,h+.018,0,.028,.032,.006,deal,14)
}
function brush(f,x,level){
  const p=placed(f,x,.106,0,level)
  ring(p,0,-.027,0,.021,.028,.004,iron)
  p.cyl(0,-.196,0,.015,.023,.304,deal,12)
  p.cyl(0,-.323,0,.026,.026,.054,brass,12)
  p.box(0,-.368,0,.233,.042,.058,oak)
  for(let i=-8;i<=8;i++)for(let j=-1;j<=1;j++)
    p.cyl(i*.012,-.416,j*.017,.004,.008,.061,rope,6)
}
function trialJar(f,x,h){
  const p=face(f,x,.139)
  p.cyl(0,.012,0,.048,.057,.024,brass,22)
  bottleGlass(p,0,0,0,[[.01,.044],[.023,.044],[.031,.035],[h-.007,.035],[h,.039],[h+.01,.039]],24)
  p.cyl(0,.091,0,.017,.021,.123,'#bea979',14)
  p.cyl(0,.044,0,.019,.014,.031,lead,14)
  p.cyl(0,h*.54+.075,0,.006,.007,h*.99-.15,enamel,12)
  for(let j=0;j<17;j++)
    p.box(0,h+.041-.011*j,.008,j%4?.006:.012,.003,.003,j%4?iron:rubber)
  for(const y of [h,.035])p.cyl(0,y,0,.04,.04,.005,tin,22)
}

// A broad perforated mash paddle, a copper dipper and the long fire
// irons have separate suspension eyes. Leave daylight through the slots.
function longTool(f,x,height,kind){
  const p=placed(f,x,.109,0,height)
  const wood=kind==='paddle',length=wood?1.22:1.058
  ring(p,0,-.03,0,.026,.03,.006,iron)
  p.cyl(0,-length/2,0,wood?.022:.015,wood?.026:.013,length-.107,wood?deal:iron,12)
  for(const y of [-.09,.077-length])p.cyl(0,y,0,wood?.026:.018,wood?.026:.018,.064,bronze,12)
  if(wood){
    for(let i=-2;i<=2;i++)p.box(i*.046,-1.383,0,.026,.471,.033,deal)
    for(const y of [-1.588,-1.18]){
      p.box(0,y,.021,.231,.052,.019,oak)
      for(const k of sides)stud(p,.093*k,y,.031,.006,brass)
    }
  }else if(kind==='hook'){
    wire(p,iron,.014,[[0,-.976,0],[0,-1.371,0],[.018,-1.437,0],[.081,-1.45,0],[.118,-1.381,0]])
  }else if(kind==='shovel'){
    loft(p,reliefColour(iron),[[-1.001,.048],[-1.135,.119],[-1.401,.127]].map(([y,w])=>
      [[-w,y,.069],[-w,y,-.029],[w,y,-.029],[w,y,.069]]),{closed:false,smooth:false,range:90})
    p.box(0,-1.02,.022,.097,.027,.098,iron)
    p.box(0,-1.394,-.024,.261,.038,.012,tin)
    p.box(0,-1.18,-.03,.069,.277,.01,green)
    for(const v of [-1.114,-1.254])stud(p,0,v,-.019,.009)
  }else{
    const y=-1.271
    revolve(p,reliefColour(copperSheet),[[y,.001],[y,.061],[y+.008,.074],[y+.199,.086],
      [y+.21,.089],[y+.215,.083],[y+.013,.07],[y+.012,.001]],{steps:20,range:90})
    p.box(0,y+.189,.016,.031,.171,.039,iron)
    p.box(0,y+.148,.061,.025,.034,.085,iron)
    stud(p,0,y+.147,.098,.008,brass)
  }
}

function toolWalls(f){
  const station=n=>placed(f,wall-a,-2.583,pi/2,floors[n])
  const engine=station(0),copper=station(1),tun=station(2),mill=station(3),loft=station(4)
  const lubricants=placed(engine,0,0,0,.948)
  ledge(lubricants,1.281)
  oilCan(lubricants,-.345)
  for(const [u,h,c] of [[.094,.153,bronze],[.249,.193,fireclay],[.382,.159,blue],[.522,.187,fireclay]])
    pot(lubricants,u,h,c)
  rail(engine,1.876,1.329,[-.491,-.323,-.151,.046,.279,.496])
  for(let j=0;j<4;j++)spanner(engine,[-.491,-.323,-.151,.046][j],1.876,.458-.054*j)
  brush(engine,.279,1.876)
  ring(engine,.496,1.79,.099,.077,.083,.01,brass)

  rail(copper,1.941,1.31,[-.465,-.121,.231,.471])
  for(const [u,kind] of [[-.465,'hook'],[-.121,'shovel'],[.231,'hook']])longTool(copper,u,1.941,kind)
  spanner(copper,.471,1.941,.331)

  rail(tun,1.969,1.363,[-.45,-.127,.249])
  longTool(tun,-.45,1.969,'paddle')
  longTool(tun,-.127,1.969,'dipper')
  brush(tun,.249,1.969)
  const trials=placed(tun,.386,0,0,.972)
  ledge(trials,.575)
  for(const [u,h] of [[-.191,.409],[-.031,.366],[.153,.441]])trialJar(trials,u,h)

  rail(mill,1.809,1.293,[-.445,-.114,.196,.445])
  for(const u of [.196,.445])brush(mill,u,1.809)
  for(const u of [-.445,-.114]){
    // Leather drive belts hung to either side of the grinding floor.
    for(const r of [.115,.121,.127])sweep(mill,reliefColour(oak),samples(32,t=>
      [u+r*Math.cos(t*circle),1.435+.365*Math.sin(t*circle),.111],true),
      [[-.003,-.037],[.003,-.037],[.003,.037],[-.003,.037]],{up:[0,0,1],closed:true,loop:true,range:90})
    mill.box(u,1.067,.113,.065,.021,.079,bronze)
  }
  ledge(placed(mill,.368,0,0,.736),.581)
  oilCan(placed(mill,.368,0,0,.736),.052)
  // Keep the brushes below the hip, with the tying cord wound on
  // two pins and the last turn hanging within reach.
  rail(loft,.728,1.221,[-.474,-.168,.139,.451])
  for(const x of [-.474,-.168])brush(loft,x,.728)
  wire(loft,rope,.01,samples(135,t=>[.295+.179*Math.cos(16*pi*t),
    .67+.135*Math.sin(16*pi*t),.079+.075*t]).concat([[.489,.591,.134],[.438,.285,.128]]))
}

// Small parts at the far end of the engine bed. Closed shallow
// drawers for brasses and packing, open boxes for washers and nuts.
function stores(f){
  const p=placed(f,1.209,wall-depth,0,floors[0]+1.113)
  ledge(p,1.832)
  p.box(0,.427,.039,1.683,.906,.059,oak)
  for(let i=-2;i<=2;i++){
    const u=i*.32
    p.box(u,.459,.088,.31,.866,.041,deal)
    for(const k of sides)stud(p,u+.128*k,.842,.112,.007)
    for(let j=0;j<(i===-2?2:3);j++){
      const v=.075+j*.139
      p.box(u,v,.153,.311,.129,.092,oak)
      p.box(u,v,.199,.296,.114,.011,deal)
      p.box(u,v,.207,.133,.064,.009,bronze)
      const pull=samples(12,t=>[u+.051*Math.cos(t*pi),v+.022*Math.sin(t*pi),.212+.021*Math.sin(t*pi)])
      wire(p,brass,.008,pull,[0,1,0])
      for(const k of sides)stud(p,u+k*.052,v,.213,.006,brass)
    }
    p.box(u-.161,.422,.13,.015,.871,.161,oak)
    const y=i===-2?.299:.436
    p.box(u,y,.133,.318,.022,.153,oak)
    if(i<0)pot(placed(p,u,0,0,y+.011),0,.163+i*.017,bronze)
    else{
      for(const k of sides)for(let j=0;j<i+3;j++){
        const x=u+.061*k,v=y+.021+j*.019
        p.cyl(x,v,.156,.043,.043,.019,k>0?brass:iron,k>0?6:20)
        p.cyl(x,v+.01,.156,.017,.017,.004,'#231e18',12)
      }
    }
    if(i!==-2){
      const t=placed(p,u,.122,0,.648)
      t.box(0,0,0,.316,.022,.161,oak)
      for(const k of sides){
        t.cyl(k*.069,.066,.019,.031,.037,.117,green,18)
        t.cyl(k*.069,.129,.019,.038,.038,.015,tin,16)
        t.cyl(k*.069,.141,.019,.023,.022,.012,brass,12)
      }
    }
  }
  p.box(.801,.422,.13,.019,.871,.161,oak)
  p.box(0,.876,.126,1.703,.048,.183,shelfEdge)
  for(const k of sides){
    const u=.822*k
    p.box(u,.471,.097,.053,.849,.025,iron)
    for(const y of [.148,.767])stud(p,u,y,.113,.011,brass)
  }
}

// The half landing is lower than the adjoining deck. Continue the
// wall handrail at the height of that landing to meet both stringers.
function landings(f){
  const {axis,flight}=stair
  for(let i=1;i<floors.length;i++){
    const h=(floors[i-1]+floors[i])/2
    const p=placed(f,axis,wall-depth,0,h)
    const far=depth-wall-turn
    p.box(0,.096,.028,flight*2,.192,.056,oak)
    p.box(0,.201,.024,flight*2,.028,.061,deal)
    const left=.046-flight,right=flight-.046
    const path=[[left,.933,far],[left,.933,.202]]
    for(const k of sides)for(let j=1;j<=8;j++){
      const t=(k<0?1-j/8:j/8)*pi/2
      path.push([k*(right-.092+.092*Math.sin(t)),.933,.202-.092*Math.cos(t)])
    }
    path.push([right,.933,far])
    wire(p,oak,.033,path,[0,1,0])
    for(const x of [-.916,0,.916]){
      p.box(x,.818,.017,.066,.184,.029,green)
      for(const y of [.752,.882])stud(p,x,y,.031,.013,green)
      wire(p,green,.016,[[x,.813,.02],[x,.813,.077],[x,.831,.105],[x,.913,.106]],[1,0,0])
      p.box(x,.91,.107,.078,.018,.056,brass)
    }
    for(const x of [left,right]){
      for(const z of [.264,far-.086])p.cyl(x,.933,z,.039,.039,.051,bronze,14,0,pi/2)
      p.cyl(x,.46,.293,.025,.032,.944,green,10)
      p.cyl(x,.045,.293,.045,.055,.093,green,12)
      p.beam(x,.452,.293,x,.452,far,.033,green)
    }
    // Bolted shoes where the ends of the half-landing bear. The
    // strips above the plate guard the limewash against boot heels.
    for(const x of [-.868,.868]){
      p.box(x,-.343,.066,.161,.265,.091,green)
      p.box(x,-.321,.102,.188,.021,.221,iron)
      p.beam(x,-.443,.11,x,-.334,.199,.04,green)
      for(const k of sides)stud(p,x+.056*k,-.389,.115,.012)
    }
    const r=placed(f,wall-a,-turn,pi/2,h)
    r.box(.708,.121,.028,1.411,.242,.056,oak)
    r.box(.708,.244,.033,1.411,.017,.063,deal)
    r.box(1.347,.118,.035,.095,.246,.038,green)
    for(const k of sides)stud(r,1.347,.12+.079*k,.056,.01)
  }
}

// Pair the loft principals either side of the grain drop. Tension
// rods tie their iron shoes together over the bins. The short vertical
// hangers take the centre of the rods up to the underside of the flat.
function loftTies(f){
  const cap=depth/2
  for(const s of sides){
    const z=-cap+s*.956
    const p=placed(f,0,z,0,19.154)
    p.cyl(0,0,0,.022,.022,5.836,iron,12,pi/2)
    p.cyl(0,1.485,0,.022,.022,3.09,iron,12)
    p.cyl(0,-.061,0,.064,.064,.024,green,16)
    p.cyl(0,-.09,0,.034,.034,.046,bronze,6)
    p.box(0,2.845,0,.221,.093,.282,iron)
    p.box(0,2.963,0,.196,.163,.264,oak)
    for(const k of sides){
      const x=2.824*k
      p.box(x,.013,0,.425,.235,.159,green)
      p.box(x,-.112,0,.474,.041,.185,iron)
      const foot=s*.682
      p.beam(x,-.044,0,k*(a-.263),-2.306,foot,.173,oak)
      p.box(k*(a-.263),-2.306,foot,.244,.071,.225,iron)
      p.beam(x,-.044,0,k*1.028,2.881,0,.171,oak)
      p.beam(x,.139,0,k*1.723,.003,0,.059,green)
      p.beam(k*.067,2.867,0,k*1.636,1.894,0,.095,oak)
      for(const side of sides){
        p.cyl(x+side*.16,.003,0,.053,.053,.063,bronze,6,pi/2)
        const cheek=face(p,x,.088*side,side<0?pi:0)
        for(const i of sides)stud(cheek,i*.121,.031,0,.021)
      }
      p.cyl(k*.361,0,0,.038,.038,.267,green,10,pi/2)
      p.cyl(k*.518,0,0,.046,.046,.054,bronze,6,pi/2)
    }
  }
}

// The roof is hipped back to a small lead flat. Run each cross gable
// into the actual slate plane, leaving the low pair of lights open
// between the cornice and the pediment above them.
const flat=1.063,peak=22.29,over=.114
const point=(f,x,y,z)=>{
  const [u,v]=f.point(x,z)
  return [u,y,v]
}
function scroll(f,x,y,z,r,k){
  const path=Array.from({length:23},(_,i)=>{
    const t=i/22,a=t*2.86*pi,d=r*(1-.847*t)
    return [x-k*d*Math.cos(a),y+d*Math.sin(a),z]
  })
  sweep(f,iron,path,[[-.017,-.015],[.017,-.015],[.017,.015],[-.017,.015]],
    {up:[0,0,1],closed:true,caps:true})
}

function dormer(q,name,model,faces){
  const low=16.229,brow=17.592,head=18.542,ridge=19.498
  const w=2.742,b=.794
  const d=model.elevation(name+'-dormer',q,{width:w,base:low,top:brow,skin:true,wall:red})
  for(const k of sides)light(d,'loft-'+k,k*.62,16.366,17.294,.528,1,0)
  lineWall(d,{base:low,top:brow,depth:.19,material:wash})
  for(const x of [-1.248,0,1.248])d.box(x,(low+brow)/2,.066,.241,brow-low,.201,red)
  d.box(0,brow-.073,.018,w+.192,.146,.342,stone)
  const upper=model.elevation(name+'-vent',q,{width:2*b,base:brow,top:head,skin:true,wall:red})
  upper.aperture({width:.962,base:brow+.119,top:head-.116,part:'vent'})
  upper.box(0,brow+.068,-.046,1.072,.109,.263,stone)
  upper.box(0,head-.062,.054,1.763,.129,.294,stone)
  for(let i=0;i<7;i++)upper.box(0,brow+.169+i*.1,-.124,.962,.033,.157,oak,0,0,-.46)
  const centre=(brow+head)/2
  for(const k of sides){
    upper.box(k*.493,centre,.014,.058,.762,.081,iron)
    upper.beam(k*.476,brow+.12,.033,-k*.476,head-.116,.033,.036,iron)
    upper.box(k*(b-.088),centre,.028,.176,head-brow,.164,rubber)
    scroll(q,k*(b+.275),brow+.208,.031,.217,k)
    upper.beam(k*b,head-.307,.031,k*(b+.45),brow+.222,.031,.034,iron)
  }
  upper.box(0,centre,.034,.044,head-brow-.212,.057,green)
  upper.box(0,centre,.034,.966,.048,.057,green)
  upper.gable(0,head,-.11,.22,ridge-head,b*2,red,pi/2)
  const rise=(peak-eaves)/((name==='east'||name==='west'?depth/2:a)+over-flat)
  function cheek(k,inside,outside,y,Y){
    // The valley trims the underside as well as the upper slates.
    // Carry each cheek through that full thickness and out to the
    // outer arris of its own little roof, closing the triangular gap.
    const dz=h=>over-(h+.142-eaves)/rise
    const lo=Math.max(eaves+over*rise-.142,y)
    const rear=dz(Y)
    const rings=[k*inside,k*outside].sort((a,b)=>a-b).map(u=>[
      [u,lo,Math.min(0,dz(lo))],[u,Y,rear],[u,Y,0]])
    if(dz(lo)<-.001)for(const ring of rings)ring.push([ring[0][0],lo,0])
    loft(q,reliefColour(red),rings,{smooth:false,caps:true})
  }
  for(const k of sides){
    cheek(k,w/2-.13,w/2+.097,low,brow)
    cheek(k,b-.131,b+.071,brow-.121,head)
    for(const v of [0,.103])q.beam(k*(b+.064),head-v,.107,0,ridge-v,.107,.102,v?rubber:stone)
    const p=(x,y,z)=>point(q,k*x,y,z)
    faces.push({points:[p(b,brow,.139),p(w/2+.097,brow,.139),
      p(w/2+.097,brow,-1.08),p(b,brow,-1.08)],colour:lead})
    const left=b+.071
    faces.push([p(0,ridge+.041,.139),p(left,head-.031,.139),p(left,head-.031,-2.42),p(0,ridge+.041,-2.42)])
  }
}

function roof(f,model,planes){
  const faces=[],cap=depth/2
  const top=(u,v)=>[u*flat,peak,-cap+v*flat]
  const edge=(u,v)=>[u*(a+over),eaves,-cap+v*(cap+over)]
  for(const k of sides){
    faces.push([edge(k,-1),edge(k,1),top(k,1),top(k,-1)])
    faces.push([edge(1,k),edge(-1,k),top(-1,k),top(1,k)])
    f.beam(k*(a-.29),eaves-.162,-cap+(cap-.29),k*(flat-.089),peak-.189,-cap+flat,.18,oak)
    f.beam(k*(a-.29),eaves-.162,-cap-(cap-.29),k*(flat-.089),peak-.189,-cap-flat,.18,oak)
  }
  faces.push({points:[top(-1,-1),top(1,-1),top(1,1),top(-1,1)],colour:lead})
  for(const [name,p] of planes){
    dormer(p,name,model,faces)
    for(const k of sides){
      gutter(p,{path:[[1.489*k,16.69,.051],[k*(a-.025),16.637,.051]]})
      const x=k*flat
      // The two prongs in the west elevation are the near and far
      // pairs in projection. One finial on each corner of the flat.
      if(name==='north'||name==='south'){
        p.cyl(x,peak+.152,-cap+flat,.025,.067,.348,iron,10)
        p.ball(x,peak+.347,-cap+flat,.058,.079,.058,brass)
        p.cyl(x,peak+.489,-cap+flat,.004,.032,.177,iron,8)
      }
      for(const u of [1.629,2.378,3.13,3.914]){
        const span=(name==='east'||name==='west'?cap:a)+over
        const t=(span-u)/(span-flat)
        const v=t>1?1:Math.max(0,t)
        const z=over-v*(span-flat)
        p.beam(k*u,eaves-.208,-.064,k*u,eaves+v*(peak-eaves)-.237,z-.046,.118,oak)
      }
    }
    p.box(0,peak-.014,-cap+flat,2*flat,.116,.148,lead)
    p.box(0,peak-.193,-cap+flat,2*flat+.21,.208,.188,oak)
  }
  roofPlanes(f,{faces,colour:slate,thickness:.118,lining:oak})
}

// The fourth light stops at a flat with a low iron crest, an extra
// bay outside the square of the hip. Its depth is conjectural. Scribe
// the flashing to the skew gable of Drinkwater's 1888 square room.
function endBay(f,model,datum){
  const span=2.031,half=span/2,d=2.124,bottom=12.527,top=16.154
  const p=face(f,a+half,0)
  const roofHeight=(x,z)=>{
    const [e,s]=p.survey(x,z)
    const u=((e-240.94)*10.98+(s-460.4)*.6)/Math.hypot(10.98,.6)
    return 13.96+datum-f.datum+4.58*u/5.498
  }
  const ring=z=>[[-half,roofHeight(-half,z)-.051,z],[half,roofHeight(half,z)-.051,z],
    [half,bottom,z],[-half,bottom,z]]
  loft(p,reliefColour(red),[ring(-d),ring(0)],{smooth:false,caps:true})
  const front=model.elevation('south-bay',p,{width:span,base:bottom,top,skin:true})
  light(front,'narrow',0,12.897,14.767,.566,1,.119,true)
  lineWall(front,{base:bottom,top,depth:.19,material:wash})
  p.box(half-.129,(bottom+top)/2,-(d+wall)/2,.258,top-bottom,d-wall,red)
  p.box(0,(bottom+top)/2,.127-d,span-.002,top-bottom,.254,red)
  strings(p,span,[half-.114])
  p.box(0,top+.058,-d/2,span+.127,.127,d+.137,lead)
  const rim=top+.122
  for(let i=-1;i<=1;i++){
    for(const k of sides)scroll(p,.606*i,k*.088+rim+.208,.061,.104,k)
    p.box(.606*i,rim+.208,.07,.026,.441,.026,iron)
    p.cyl(.606*i,rim+.463,.07,.004,.044,.121,iron,8)
  }
  for(const h of [.043,.372])p.box(0,rim+h,.067,span,.035,.036,iron)
  const frontEdge=sides.map(k=>[k*half,roofHeight(k*half,0)+.034,0])
  flashing(p,{path:frontEdge})
  const side=face(p,half,-d/2,pi/2)
  flashing(side,{path:sides.map(k=>[k*d/2,roofHeight(half,-(1+k)*d/2)+.034,0])})
}

function elevation(name,p,model){
  const front=name==='west',rear=name==='east',side=!front&&!rear
  const span=side?depth:width,w=side?span-.32:span
  const q=model.elevation(name,p,{width:w,skin:true})
  q.aperture({width:2.74,base:16.229,top:eaves,part:'dormer'})
  if(front)yard(q)
  if(!side){
    for(const i of [-1,0,1])light(q,'mash-'+i,i*3.519,8.041,9.364,i?.963:1.011,1,.14)
    light(q,'mill-centre',0,12.821,14.788,1.784,3,.248,true)
  }
  for(const k of sides){
    // The south roof buries the first bay, and the ridge meets the
    // centre of the wall. Northward only the two flanks clear the cooler.
    if(name==='south'&&k<0)continue
    light(q,'mill-'+k,k*3.512,12.821,14.788,.964,2,.179,true)
  }
  strings(q,span,[-1,1].flatMap(k=>[1.264*k,2.483*k,(span/2-.117)*k]),!side)
  lineWall(q,{base,top:eaves,depth:wall-.16,material:wash,width:side?w:span-.7})
  wallPiers(q,wall)
  if(front)for(const k of sides){
    const x=k*4.272
    downpipe(q,{path:[[x,16.346,.286],[x,15.717,.286],[x,15.521,.118],
      [x,12.314,.118],[x,12.133,.285],[x,10.409,.285],[x,10.239,.122],
      [x,.874,.122],[x,.703,.207],[x,.244,.207],[x,.125,.386]],radius:.055})
  }
}

export function hanleyTower(district){
  const origin=towerPoint(0,0)
  const f=placed(district.level(...origin),...origin,-towerBearing,0)
  const model=building(f,{id:'pembroke-street/city-brewery-tower',width,depth,wall:red,base,eaves,
    period:1914,workroom:true,source:'OS 25-inch. CEDBP 754, 1882. Woolley (2010) figs 11–12.',
    inferred:'Lower bays, returns, depth of southern extension, ironwork, dormer cheeks, stair and interior.'})
  f.footprint(0,-depth/2,width,depth)
  const planes=[['west',face(f,0,0)],['east',face(f,0,-depth,pi)],
    ['north',face(f,-a,-depth/2,-pi/2)],['south',face(f,a,-depth/2,pi/2)]]
  for(const [name,p] of planes)elevation(name,p,model)
  ground(f)
  lining(f)
  toolWalls(f)
  stores(f)
  for(let n=1;n<floors.length;n++)deck(f,n)
  stairs(f)
  landings(f)
  lamps(f)
  roof(f,model,planes)
  loftTies(f)
  endBay(f,model,district.level(236.53,440.33).datum)
  return f
}
