// St Ebbe's, 1914. Queen Street offices are in queenBrewery.js.
// OS 25-inch and Barnard III p.440 (Woolley 2010, fig.12) for the
// turning court, paired sheds and cask stacks. Reconstruct gate
// fittings, iron brackets, clock station and the 1914 loading routine.
import {placed,retain} from '../../core/placement.js'
import {material} from '../../architecture/materials.js'
import {building} from '../../architecture/building.js'
import {face,groundLevel,pitch,pi,sides} from '../../architecture/range.js'
import {gutter,downpipe} from '../../architecture/roofs/rainwater.js'
import {officeDoor,officeRise} from '../../survey/cityBrewery.js'
import {lineWall,wallPiers} from '../../architecture/masonry/lining.js'
import {clearPane} from '../../architecture/plateGlass.js'
import {cardRecorder} from '../west/cooperRecorder.js'
import {hanleyTower} from './hanleyTower.js'
import {hanleyPlant,pipe,valve} from './hanleyPlant.js'
import {hanleySquares,cask} from './hanleySquares.js'
import {hanleyCooler} from './hanleyCooler.js'

const brick=material('brick','#984e38'),red=material('brick','#773932'),iron=material('iron','#323434')
const stone=material('ashlar','#cbb596'),slate=material('slate','#51565b'),green=material('paint','#30483f')
const oak=material('wood','#62402e'),deal=material('wood','#896044'),brass=material('brass','#ba8843')
const cream='#efdbaa',half=pi/2

function gate(district){
  const a=207.75,b=422.15,f=placed(district.level(a,b),a,b,-Math.atan2(4.9,1.7),0)
  const g=retain(f,'city-gates')
  for(const k of sides){
    const x=k*2.326
    f.obstacle(x,0,.482,.649)
    g.box(x,1.38,0,.482,4.142,.649,brick)
    for(const [y,w,h,d,c] of [[.22,.527,.904,.701,red],[.717,.566,.121,.73,stone],
      [3.244,.524,.106,.705,red],[3.373,.602,.152,.772,brick],[3.506,.676,.121,.847,stone]])
      g.box(x,y,0,w,h,d,c)
    // Oak leaves lie flat against the blind shop returns. Tie each
    // diagonal to the heel below the strap on the hanging stile.
    const p=placed(g,k*2.111,-1.217,k*half,0)
    p.obstacle(0,0,2.042,.142)
    for(let i=-6;i<=6;i++)p.box(i*.151,1.527,0,.146,2.891,.082,oak)
    for(const j of sides){
      p.box(j*.944,1.516,-.038,.142,2.898,.145,deal)
      p.box(0,1.518+j*1.224,-.064,1.906,.148,.091,deal)
    }
    p.beam(-k*.911,.369,-.061,k*.931,2.688,-.061,.123,deal)
    for(const y of [.297,2.744]){
      p.box(-k*.319,y,-.12,1.418,.082,.024,iron)
      p.cyl(-k*1.044,y,0,.041,.041,.392,iron,14)
      p.box(-k*1.034,y-.131,.102,.103,.057,.218,iron)
      for(let i=0;i<6;i++)p.cyl(k*(i*.233-.91),y,-.143,.019,.019,.026,iron,8,0,half)
    }
    p.box(k*.889,1.059,-.151,.182,.206,.065,iron)
    p.cyl(k*.866,1.041,-.205,.038,.038,.092,brass,16,0,half)
    g.cyl(k*2.105,.224,.451,.068,.148,.545,iron,14)
    g.ball(k*2.105,.497,.451,.068,.08,.068,iron)
    for(const y of [3.492,4.183])g.box(0,y,k*.159,5.193,.082,.126,oak)
  }
  g.box(0,3.84,0,5.121,.684,.277,green)
  f.sign('CITY BREWERY',0,3.842,.146,4.905,.569,green,cream,0,{font:'roman'})
  g.box(0,4.247,0,5.34,.061,.553,slate,0,0,.103)
}
function clock(f){
  const h=groundLevel(f,226,424.54)
  const p=placed(f,226,425.19,pi,h)
  p.box(-1.654,1.641,-.082,5.103,4.104,.162,brick)
  p.obstacle(-1.654,-.082,5.103,.162)
  p.box(0,1.274,.012,1.256,1.561,.044,oak)
  cardRecorder(placed(p,0,.036,0,0))
  const b=placed(p,-2.275,.19,0,0)
  for(let i=0;i<3;i++)b.box(0,.438,i*.141-.141,3.269,.058,.135,deal)
  b.box(0,.926,-.171,3.34,.147,.046,oak)
  b.box(0,.351,.178,3.24,.113,.036,oak)
  for(const x of [-1.5,0,1.5]){
    for(const z of [-.127,.127])b.box(x,.179,z,.076,.46,.068,oak)
    b.box(x,.373,0,.08,.067,.442,oak)
    b.box(x,.728,-.203,.082,.572,.062,oak)
    b.beam(x,.104,-.134,x,.379,.128,.05,oak)
    for(const u of [-.021,.021]){
      b.cyl(x+u,.931,-.143,.008,.008,.009,iron,8,0,half)
      for(let j=-1;j<=1;j++)b.cyl(x+u,.469,j*.141,.008,.008,.005,iron,8)
    }
  }
  // Pegs over the seat and a hung apron. The top rail returns
  // against the clock backing, out of the way of the card racks.
  b.box(0,1.916,-.164,3.22,.109,.052,oak)
  for(let i=-4;i<=4;i++){
    const x=i*.368
    b.box(x,1.918,-.131,.041,.081,.021,brass)
    b.beam(x,1.891,-.121,x,1.88,-.054,.014,brass)
    b.beam(x,1.88,-.054,x,1.933,-.032,.014,brass)
    b.ball(x,1.932,-.031,.014,.014,.013,brass)
  }
  for(const k of sides)b.beam(-1.106,1.918,-.05,-1.106+k*.129,1.763,-.081,.017,deal)
  for(let i=-4;i<=4;i++){
    const x=-1.106+i*.044,y=1.763-.026*Math.abs(i),h=y-.932
    b.box(x,y-h/2,-.096+Math.cos(i*2)*.01,.047,h,.024,i%2?'#94846c':'#a69270',i%2?.291:-.251)
  }
  b.box(-1.106,1.453,-.061,.437,.029,.019,deal)
  b.obstacle(0,0,3.318,.45)
}

function chain(g,x,top,z,n){
  // Alternating oval links. Each closing bend passes through the
  // open centre of the next link, leaving a thread of light between.
  for(let i=0;i<n;i++){
    const l=placed(g,x,z,i%2?half:0,top-i*.057)
    for(const k of sides){
      l.cyl(k*.017,0,0,.005,.005,.037,iron,8)
      for(let j=0;j<4;j++){
        const a=j*pi/4,t=a+pi/4
        l.beam(.017*Math.cos(a),k*(.018+.017*Math.sin(a)),0,
          .017*Math.cos(t),k*(.018+.017*Math.sin(t)),0,.009,iron)
      }
    }
  }
}
function stage(district){
  const f=district.level(230,422)
  clock(f)
  // The hoist rails bear on either gable, leaving the middle free for
  // six casks and the trace horses. The western bay shelters the queue.
  const p=placed(f,230.17,421.206,0,0)
  const g=retain(p,'hanley-dray-shed')
  for(const x of [-5.051,0,5.051]){
    for(const k of sides){
      if(x<0||x===0&&k>0||x>0&&k<0){
        const z=k*4.13,u=x<0&&k<0?x+1.742:x,foot=groundLevel(p,u,z)
        const col=placed(g,u,z,0,foot)
        const h=3.963-foot
        col.obstacle(0,0,.286,.286)
        col.cyl(0,h/2,0,.076,.092,h,green,14)
        for(const [y,r,t,c] of [[.084,.177,.288,stone],[.342,.124,.249,iron],[.496,.147,.077,green],
          [h-.334,.122,.089,green],[h-.18,.15,.116,iron],[h-.071,.177,.081,green]])
          col.cyl(0,y,0,r,r,t,c,14)
        col.box(0,h,0,.442,.097,.399,iron)
        col.beam(0,h-1.063,0,0,h,-k*.974,.083,green)
        if(u!==x)col.beam(0,h-1.347,0,x-u,h,0,.139,green)
        if(x)col.beam(0,h-.992,0,-Math.sign(x)*1.103,h,0,.083,green)
      }
      g.beam(x,4.06,k*4.418,x,5.866,0,.162,oak)
      g.beam(x,4.035,0,x,4.984,k*2.115,.098,deal)
      g.beam(x,4.084,k*2.115,x,5.794,0,.037,iron)
    }
    g.box(x,4.04,0,.155,.256,8.586,oak)
    g.cyl(x,4.872,0,.035,.035,1.973,iron,10)
    g.cyl(x,3.882,0,.069,.069,.079,brass,6)
    for(const s of [-3.97,0,3.97]){
      g.box(x,4.021,s,.184,.257,.274,iron)
      for(const j of sides)g.cyl(x+j*.098,4.019,s,.033,.033,.028,brass,6,half)
    }
  }
  for(const k of sides){
    for(let i=1;i<5;i++)g.box(0,5.917-i*.361,k*i*.873,10.414,.114,.105,oak)
    g.box(0,4.983,k*2.279,10.642,.099,4.965,slate,0,0,k*.388)
    g.box(0,4.051,k*4.118,10.52,.209,.22,oak)
    g.box(0,4.013,k*4.563,10.655,.186,.083,green)
    const edge=face(p,0,k*4.56,k>0?0:pi)
    gutter(edge,{path:[[-5.38,4.023,.083],[5.38,4.023,.083]]})
  }
  // Carry the south-east corner off the wall, above the cooler door.
  g.beam(5.754,3.331,4.13,4.439,4.04,4.13,.123,green)
  g.box(5.817,3.349,4.13,.277,.541,.331,iron)
  g.box(5.512,4.036,4.13,.932,.18,.176,oak)
  g.box(0,5.997,0,10.704,.127,.192,iron)
  // Park the travelling block above the cradle, clear of the team.
  for(const y of [3.733,3.899])g.box(0,y,.316,10.486,.028,.193,iron)
  g.box(0,3.823,.316,10.48,.167,.029,green)
  for(const k of sides){
    g.box(2.69,3.638,.316+k*.141,.426,.372,.028,green)
    for(const j of sides)g.cyl(2.69+j*.135,3.827,.316+k*.094,.076,.076,.096,iron,14,0,half)
    g.cyl(2.69,3.463,.316+k*.119,.127,.127,.043,iron,16,0,half)
    for(const j of sides){
      const x=2.69+j*.135
      g.cyl(x,3.827,.316+k*.157,.039,.039,.03,iron,20,0,half)
      g.cyl(x,3.827,.316+k*.184,.026,.026,.039,brass,6,0,half)
      g.cyl(x,3.536,.316+k*.163,.014,.014,.033,brass,6,0,half)
    }
    chain(g,2.69+k*.102,3.41,.316,24)
    g.box(2.69,2.049,.316+k*.067,.237,.294,.022,green)
    g.cyl(2.69,2.044,.316+k*.081,.062,.062,.037,iron,24,0,half)
    g.cyl(2.69,2.044,.316+k*.105,.037,.037,.024,brass,6,0,half)
    for(const j of sides)g.cyl(2.69+j*.089,1.934,.316+k*.087,.015,.015,.028,'#939183',6,0,half)
  }
  g.cyl(2.69,2.044,.316,.11,.11,.105,iron,24,0,half)
  g.cyl(2.69,3.463,.316,.104,.104,.214,iron,24,0,half)
  g.cyl(2.69,3.463,.316,.046,.046,.349,brass,6,0,half)
  g.cyl(2.69,1.894,.316,.035,.035,.125,iron,16)
  g.cyl(2.69,1.885,.316,.055,.055,.041,brass,16)
  const hook=[[0,1.858],[-.034,1.803],[-.046,1.763],[-.018,1.724],[.041,1.721],[.078,1.755],[.084,1.813]]
  for(let i=1;i<hook.length;i++)
    g.beam(2.69+hook[i-1][0],hook[i-1][1],.316,2.69+hook[i][0],hook[i][1],.316,.049-.004*i,iron)
  for(const x of [232.98,233.743,234.506]){
    const y=groundLevel(f,x,421.54)
    for(const side of sides)f.box(x+side*.215,y+.063,421.54,.113,.126,1.888,oak)
    f.obstacle(x,421.54,.651,1.902)
    for(const z of [421.08,421.998])cask(placed(f,x,z,0,y+.345),true)
  }
}
function caskBank(district,x,z,n,rows){
  const f=placed(district.level(x,z),x,z,0,0)
  for(let i=0;i<n;i++)for(let j=0;j<rows;j++){
    const u=i*.717,v=j*.727,h=groundLevel(f,u,v)
    cask(placed(f,u,v,0,h+.397))
  }
  f.obstacle((n-1)*.3585,(rows-1)*.3635,.651+.717*(n-1),.651+.727*(rows-1))
}
function outbuilding(district,x,z,X,Z,depth,h,wall,doors){
  const w=Math.hypot(X-x,Z-z),a=(x+X)/2,b=(z+Z)/2
  const f=placed(district.level(a,b),a,b,Math.atan2(z-Z,X-x),0)
  const rise=Math.min(2.04,depth*.41)
  const model=building(f,{id:'pembroke-street/hanley-store-'+x,width:w,depth,eaves:h,base:-.95,wall,period:1914,
    source:'OS 25-inch. Barnard III p.440, whole site from the north.',
    inferred:'Service doors, roof profile, window arrangement and finishes.'})
  f.block(0,-depth/2,w,depth)
  f.box(0,(h-.95)/2,-(depth+.16)/2,w,h+.95,depth-.16,wall)
  const p=model.elevation('court',f,{skin:true})
  const count=Math.round(w/3.35)
  for(let i=0;i<count;i++){
    const u=((i+.5)/count-.5)*w
    if(doors.includes(i)){
      const sill=groundLevel(f,u)+.138
      p.door({id:'store-'+i,x:u,sill,width:1.901,height:2.52,kind:'boarded',paired:true,paint:oak,trim:green})
      f.box(u,sill-.102,-.059,2.12,.215,.413,stone)
      f.box(u,sill+2.621,-.052,2.23,.19,.344,red)
    }else p.opening({id:'lower-'+i,x:u,y:1.964,width:1.514,height:1.538,kind:'fixed',lights:3,rows:4,trim:green})
    if(h>5)p.opening({id:'loft-'+i,x:u,y:h-1.135,width:1.427,height:1.31,kind:'casement',lights:3,rows:3,trim:green})
    if(i>0)f.box(u-w/(2*count),h/2,.058,.213,h,.142,red)
  }
  pitch(f,0,h,-depth/2,w,depth,rise,slate,wall)
  gutter(p,{path:[[-w/2,h-.03,.115],[w/2,h-.03,.115]]})
  downpipe(p,{path:[[w/2-.283,h-.03,.119],[w/2-.283,.441,.119],[w/2-.283,.22,.238]]})
}

export function cityBrewery(district){
  gate(district)
  stage(district)
  dispatch(district)
  washing(district)
  hanleyPlant(hanleyTower(district))
  hanleyCooler(district)
  hanleySquares(district)
  for(const row of [
    [227.74,382.1,231.94,408.1,3.18,5.42,brick,[1,6]],
    [233.78,382.67,237.46,410.68,4.13,7.17,red,[2,6]],
    [237.93,381.04,241.75,409.84,3.94,6.18,brick,[4]],
    [244.46,416.37,257.43,416.19,6.72,4.56,brick,[1,2]],
    [247.11,423.94,247.88,434.68,3.82,6.31,brick,[1]],
    [247.55,441.16,247.06,450.11,3.75,4.81,brick,[1]]
  ])outbuilding(district,...row)
  caskBank(district,223.8,403.95,6,3)
  caskBank(district,228.56,430.18,1,3)
  caskBank(district,233.07,435.83,3,2)
}

// Dispatch dockets are written in the yard under the edge of the
// hoist roof. This small timber office, its desks and washing bank are
// inferred. Hall's formal offices are on Queen Street.
function dispatch(district){
  const f=placed(district.level(...officeDoor),...officeDoor,half,officeRise)
  const width=4.12,depth=2.89,h=3.194
  const model=building(f,{id:'pembroke-street/hanley-dispatch',width,depth,eaves:h,base:-.56,
    wall:green,period:1914,source:'Barnard, III p.440 for the covered yard.',
    inferred:'Position and form of docket office, clerk posts, furniture and clock.'})
  f.footprint(0,-depth/2,width,depth)
  f.box(0,-.335,-depth/2,width,.579,depth,red)
  for(let j=-10;j<=10;j++)f.box(j*.193,-.023,-depth/2,.191,.046,depth-.044,deal)
  for(const [name,x,z,a] of [['end',0,0,0],['back',0,-depth,pi],['yards',-2.06,-depth/2,-half],['clock',2.06,-depth/2,half]]){
    const span=x?depth-.32:width
    const p=model.elevation(name,face(f,x,z,a),{width:span,skin:true})
    if(!a){
      p.door({id:'dispatch',x:0,width:1.366,sill:0,height:2.247,walkThrough:'right',kind:'boarded',paint:oak,trim:stone})
      f.box(0,-.069,.002,1.507,.138,.525,stone)
    }
    if(!a||x<0)for(const k of sides){
      const u=k*(x?.599:1.346),w=x?1.042:.927
      p.opening({id:'desk-'+k,x:u,y:1.657,width:w,height:1.484,kind:'fixed',lights:3,rows:3},()=>{
        clearPane(p,u,1.657,w,1.484)
        for(const side of sides)p.box(u,.921+(side+1)*.738,-.111,w+.124,.079,.318,oak)
        for(let i=0;i<=3;i++)p.box(u-w/2+i*w/3,1.657,-.102,.047,1.476,.102,oak)
        for(const y of [1.408,1.96])p.box(u,y,-.104,w,.038,.076,oak)
      })
    }
    for(const y of [.106,.797,2.54,h-.092]){
      if(!a&&y<2)for(const k of sides)p.box(k*1.374,y,.021,1.372,.09,.089,oak)
      else p.box(0,y,.021,span,.09,.089,oak)
    }
    lineWall(p,{base:-.19,top:h,depth:.044,material:material('render','#d8cdac')})
    wallPiers(p,.204)
  }
  for(const x of [-1.971,-.732,.732,1.971])f.box(x,h/2,.027,.094,h,.091,oak)
  f.box(0,h+.076,-depth/2,width+.23,.156,depth+.29,slate,0,0,.048)
  const q=retain(placed(f,0,2.17,0,0),'hanley-ledger')
  for(const x of [-1.837,-.336,.336,1.837])f.box(x,h-.098,-depth/2,.084,.225,depth+.111,oak)
  for(const hand of sides){
    const u=.98*hand
    // Docket pigeons face the clerks across the width of the desk.
    // Keep the lower ones clear of the standing volumes.
    const t=placed(q,u,-4.796,0,1.789)
    t.box(0,.322,-.037,1.646,.709,.036,oak)
    for(let j=0;j<=3;j++)t.box(0,j*.214,.112,1.661,.031,.327,oak)
    for(let i=-3;i<=3;i++){
      const x=i*.268
      t.box(x,.322,.113,.022,.661,.323,oak)
      if(i===3)continue
      for(let j=0;j<3;j++){
        const y=j*.214
        t.box(x+.134,y,.279,.103,.025,.011,brass)
        t.box(x+.134,y,.287,.078,.014,.006,cream)
        if((j-i*2)*hand===2||i===1&&j===2)continue
        const n=1+(i+3+j)%3
        for(let b=0;b<n;b++){
          const z=.132+.016*Math.sin(i+j+b)
          t.box(x+.132,y+.033+.032*b,z,.222,.029,.239,b%2?'#d1ad7b':'#dfc9a3',.034*b)
          t.box(x+.141,y+.034+.032*b,z,.011,.031,.246,deal,.034*b)
        }
      }
    }
    t.box(0,.681,.091,1.707,.043,.362,oak)
    t.box(0,.719,.103,1.751,.039,.386,oak)
    q.box(u,1.009,-4.395,1.587,.068,.9,oak)
    for(const x of [-.691,.691])for(const z of [-.324,.324])q.box(u+x,.49,z-4.395,.073,.98,.074,oak)
    q.box(u,.839,-4.11,1.415,.182,.174,deal)
    for(const x of [-.337,.337]){
      q.box(u+x,.842,-4.016,.653,.145,.031,oak)
      q.box(u+x,.855,-3.998,.102,.041,.008,brass)
      q.box(u+x,.855,-3.992,.082,.029,.006,cream)
      q.cyl(u+x,.801,-3.996,.013,.013,.016,iron,12,0,half)
    }
    for(const x of [-.395,.395])q.cyl(u+x,.83,-4.012,.026,.026,.028,brass,10,0,half)
    q.box(u,1.064,-4.219,.54,.044,.359,green)
    for(const k of sides){
      q.box(u+k*.129,1.093,-4.221,.252,.031,.335,cream,0,.044*k)
      for(let j=-4;j<=4;j++){
        q.box(u+k*.129,1.114,-4.219+j*.031,.207,.002,.002,'#506669')
        if(j===-4||j>2&&hand>0)continue
        for(let b=0;b<4;b++){
          const w=.011+.012*Math.cos((j+3)*4+b)**2
          q.box(u+k*.129-.08+b*.028,1.114,-4.227+j*.031,w,.002,.003,iron,.161*b)
        }
        q.box(u+k*.129+.073,1.114,-4.227+j*.031,.019,.002,.003,iron)
      }
      q.box(u+k*.129+.044,1.115,-4.219,.002,.002,.281,'#a44d3f')
    }
    q.box(u+.553,1.089,-4.261,.153,.095,.141,iron)
    q.cyl(u+.553,1.148,-4.261,.033,.049,.043,brass,16)
    q.beam(u+.504,1.043,-4.23,u+.434,1.054,-4.008,.012,oak)
    q.beam(u+.434,1.054,-4.008,u+.428,1.049,-3.99,.009,brass)
    q.cyl(u-.515,1.059,-4.219,.076,.089,.03,brass,28)
    q.cyl(u-.515,1.157,-4.219,.004,.007,.201,'#939183',12)
    for(let i=0;i<4;i++)q.box(u-.515,1.077+.006*i,-4.219,.181,.005,.093,cream,.29*i)
    for(let i=0;i<8;i++){
      const x=u+(i-3.5)*.13,y=1.347+.021*(i%3)
      q.box(x,y,-4.694,.119,.52+.042*(i%3),.25,['#753a2e',green,oak][i%3])
      for(const v of [1.139,1.193,1.477,1.518])q.box(x,v,-4.564,.104,.011,.008,brass)
      q.box(x,1.398,-4.563,.093,.071,.01,'#d4bd8f')
      for(let j=-1;j<=1;j++)q.box(x,1.398+j*.016,-4.555,.057,.004,.003,iron)
    }
  }
  f.cyl(0,2.786,-depth/2,.013,.018,.773,brass,12)
  f.cyl(0,3.126,-depth/2,.098,.081,.052,oak,24)
  f.cyl(0,3.079,-depth/2,.044,.028,.073,brass,16)
  f.cyl(0,2.529,-depth/2,.043,.053,.063,brass,16)
  f.cyl(0,2.381,-depth/2,.232,.24,.013,brass,32)
  f.cyl(0,2.367,-depth/2,.226,.211,.014,cream,32)
  f.cyl(0,2.431,-depth/2,.063,.231,.116,green,24)
  f.ball(0,2.313,-depth/2,.077,.107,.077,{gas:'#ffe5b6',burner:3})
}

function washing(district){
  const f=placed(district.level(230,449.4),230,450.47,pi,0)
  // The high rail carries the hot liquor feed. The bottom of each
  // cradle slopes back over a grated drain and the open ends lift off.
  for(const x of [-2.94,2.94]){
    f.box(x,1.322,-.461,.142,3.169,.152,oak)
    f.beam(x,.574,-.461,x,1.971,.129,.086,oak)
  }
  f.obstacle(0,0,6.01,1.092)
  f.box(0,2.878,-.233,6.244,.117,1.791,slate,0,0,.211)
  f.box(0,2.764,.629,6.28,.149,.09,green)
  f.box(0,2.897,-.601,6.294,.143,.124,oak)
  f.box(0,1.813,-.409,5.98,.104,.101,oak)
  f.cyl(0,1.752,-.349,.047,.047,5.841,brass,14,half)
  for(const x of [-2,0,2]){
    const u=placed(f,x,0,0,groundLevel(f,x,1.05))
    for(const side of sides){
      u.box(.633*side,.364,0,.128,.948,1.08,brick)
      u.box(.236*side,.396,0,.123,.114,1.112,iron)
      u.box(0,.297,.322*side,1.427,.157,.133,green)
    }
    for(let j=-6;j<=6;j++)u.box(j*.094,.132,0,.044,.066,1.096,iron)
    cask(placed(u,0,0,0,.682),true)
    pipe(u,.029,brass,[0,1.752-u.height,-.349],[0,1.402,-.349],[0,1.402,.162],[0,1.064,.162])
    pipe(u,.027,brass,[0,1.402,.162],[.418,1.402,.162],[.418,1.021,.162],[.418,1.021,.447])
    valve(u,.418,1.021,.573,.084)
    u.box(-.479,1.024,.056,.182,.073,.319,deal)
    for(let i=-2;i<=2;i++)u.box(-.48+i*.031,.948,.056,.024,.101,.306,oak)
  }
}
