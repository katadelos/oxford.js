import * as T from 'three'
import {retain} from '../../core/placement.js'
import {pi,sides,iron} from '../../architecture/range.js'
import {mouldings,profiledSupport} from '../../architecture/nearby.js'
import {section,quarterRoll} from '../../architecture/profiles.js'
import {revolve,samples} from '../../architecture/geometry/surfaces.js'
import {carving} from '../../architecture/ornament/relief.js'
import {carvedFace,inscription} from '../../architecture/ornament/sculpture.js'

// POX0066163 (1900–10), POX0103509 (Taunt, 1900). Compare the
// projecting dial and the position of the irons with Oxford History,
// Mayors / St Martin's / clock.jpg and quarter-boys.jpg. The clock
// movement was replaced in 1938 and the wooden jacks in the 1960s.
const stone='#cfbe9f',edge='#e2d4bc',shade='#aa957a',black='#23252a',gold='#efc263'
const centre=11.82,bronze='#bd8f48'

function dial(f){
  // Payne's illuminated dial, Oxford Journal, 13 Oct 1900. The deep
  // drum projects from an intact wall. Time chosen from POX0066163.
  const y=centre
  f.cyl(0,y,.455,.695,.695,.436,black,72,0,pi/2)
  for(const d of [.265,.604,.667])f.cyl(0,y,d,.71,.71,.028,iron,72,0,pi/2)
  const sheet=document.createElement('canvas')
  sheet.width=sheet.height=768
  const g=sheet.getContext('2d')
  g.fillStyle='#fff9e6'
  g.fillRect(0,0,768,768)
  g.translate(384,384)
  g.fillStyle=g.strokeStyle='#151b23'
  for(const [r,w] of [[246,9],[368,4],[382,6]]){
    g.lineWidth=w
    g.beginPath()
    g.arc(0,0,r,0,2*pi)
    g.stroke()
  }
  g.font='bold 150px "Times New Roman",serif'
  g.textAlign='center'
  for(const hour of ['XII','I','II','III','IIII','V','VI','VII','VIII','IX','X','XI']){
    g.fillText(hour,0,-256,135)
    for(let i=0;i<5;i++){
      g.fillRect(-2,366,4,i?10:16)
      g.rotate(pi/30)
    }
  }
  const map=new T.CanvasTexture(sheet)
  map.colorSpace=T.SRGBColorSpace
  const glass=new T.Mesh(new T.CircleGeometry(.675,72),new T.MeshBasicMaterial({map}))
  glass.position.set(0,y,.684)
  f.add(glass)
  const rim=carving(f,{y,z:.681,colour:black,range:380})
  for(const [a,L,d] of [[8.83*pi/6,.444,.012],[50*pi/30,.636,.047]]){
    const hand=rim.child(0,0,d,1,-a)
    hand.slab([[-.034,-.112],[-.018,L-.132],[-.058,L-.14],[0,L],[.058,L-.14],[.018,L-.132],[.034,-.112]],0,.027,.004)
    hand.oval(0,-.106,.011,.043,.049,.016)
    hand.tint(gold).tube([[0,0,.027],[0,L-.027,.027]],.004)
  }
  f.cyl(0,y,.733,.05,.05,.12,black,20,0,pi/2)
  f.ball(0,y,.801,.022,.022,.015,gold)
}

// The two Taylor bells share a yoke. Return the lip inside the mouth,
// keeping the unequal diameters and the higher note on the viewer's left.
function bell(f,k){
  const x=k*.27-.047,r=k<0?.176:.287,z=.444,y=k<0?9.9:9.825
  const trace=[[1.48,.086],[1.44,.2],[1.32,.22],[1.26,.42],[1.21,.51],[1.14,.566],
    [1.05,.577],[1.04,.602],[1.012,.602],[1,.582],[.89,.59],[.88,.609],[.85,.609],
    [.844,.594],[.64,.607],[.49,.621],[.36,.665],[.26,.731],[.24,.778],[.20,.815],
    [.185,.838],[.111,.897],[.058,.978],[.025,1],[0,.996],[.028,.897],[.186,.736],[.51,.563],[1.09,.5],[1.19,.32]]
  const h=k<0?.225:.299
  revolve(f,new T.Color(bronze),trace.map(([a,b])=>[y+a*h,b*r]),
    {x,z,steps:34,creases:[5,8,12,18,23,24,25],range:380,caps:true})
  f.cyl(x,y+.25*h,z,.724*r,.79*r,.027,'#372720',32)
  f.cyl(x,y+.71*h,z,.018,.018,.92*h,iron,8)
  f.ball(x,y+.118*h,z,.034,.048,.034,black)
  f.box(x,(10.392+y+1.42*h)/2,z,.078,10.392-y-1.42*h,.092,black)
}

// A small painted mechanism, deliberately stockier than a person.
// Pauldrons, crossed lacing and scalloped skirts follow the surviving
// copies. Paint, faces, grip and the concealed linkage are reconstructed.
function jack(f,k){
  const x=.728*k,z=.392,y=9.183
  const g=carving(f,{x,y,z,colour:'#e1c3a1',transform:([a,b,d])=>[x+k*(a-x),b,d]})
  const gilt=g.tint(gold),steel=g.tint('#78615b'),red=g.tint('#993725'),dark=g.tint('#382d2a')
  const hammer=g.tint(iron),base=g.tint(stone)
  base.slab([[-.091,-.394],[.088,-.394],[.088,-.093],[-.091,-.093]],-.414,.363,.008)
  const shoulder=profiledSupport(f,(v,d)=>[[x-.091,v,-.014],[x-.091,v,d],[x+.091,v,d],[x+.091,v,-.014]])
  shoulder(new T.Color(stone),[...quarterRoll([8.787,.358],[8.953,.507]),[9.104,.51]])
  f.box(x,9.113,.279,.277,.058,.55,iron)
  f.box(x,9.161,z,.226,.044,.202,gold)
  for(const s of sides){
    const a=.052*s
    g.tube([[a,0,.043],[a,.157,0],[a,.233,.017],[a,.342,-.012]],.049,
      {scale:t=>.7+.36*Math.sin(t*2.52),steps:10})
    g.oval(a,.021,.036,.045,.027,.082)
    gilt.oval(a,.117,0,.052,.019,.052)
    for(const j of sides)gilt.tube([[a+.032*j,.038,.046],[a,.072,.044],[a-.034*j,.112,.038]],.007)
  }
  function body(p,rows){
    p.skin(rows.map(([v,w,d])=>samples(16,t=>[w*Math.sin(2*pi*t),v,d*Math.cos(2*pi*t)],true)),true,true,true)
  }
  body(red,[[.289,.119,.091],[.338,.113,.08],[.413,.091,.066]])
  for(const [v,l,c] of [[.312,.089,steel],[.368,.052,red]]){
    for(let i=-3;i<=3;i++){
      const a=i*.39,u=Math.sin(a),d=Math.cos(a)
      const row=(q,w)=>[u*(.118-.026*q)+w*d,v+l*q,d*(.099-.022*q)-w*u]
      c.skin([[row(0,-.018),row(0,.018)],[row(1,-.017),row(1,.017)]])
      gilt.tube([row(1,-.017),row(0,-.019),row(-.075,0),row(0,.019),row(1,.017)],.005)
    }
  }
  body(steel,[[.4,.084,.066],[.467,.105,.082],[.55,.131,.091],[.58,.122,.082],[.613,.054,.053]])
  body(gilt,[[.407,.095,.072],[.428,.093,.076]])
  for(let i=0;i<4;i++)for(let j=-2;j<=2;j++){
    const a=.034*(j+i%2*.5)
    steel.oval(a,.453+i*.03,.072+.004*i-a*a*3,.018,.018,.008,6)
  }
  gilt.oval(0,.564,.088,.033,.041,.013)
  g.oval(0,.61,0,.05,.067,.045)
  const head=g.child(0,.684,.002,.213)
  dark.oval(0,.693,-.024,.084,.081,.072)
  carvedFace(head,{gaze:-.009,brow:.007,smile:-.004})
  for(const s of sides)dark.tube([[0,.652,.062],[.018*s,.651,.057],[.036*s,.64,.047]],.007)
  body(steel,[[.689,.092,.09],[.703,.095,.096],[.719,.083,.092],[.765,.068,.074],[.795,.028,.04]])
  gilt.tube([[-.087,.702,.03],[-.058,.71,.074],[0,.717,.094],[.058,.71,.074],[.087,.702,.03]],.007)
  dark.block(0,.806,-.019,.041,.036,.061,.006)
  for(const s of sides){
    const elbow=[s*.158,.479,.061],hand=s<0?[-.154,.538,.181]:[.125,.423,.145]
    g.tube([[s*.127,.538,.023],elbow,hand],.038,{steps:9,scale:t=>1-.3*t})
    steel.oval(s*.128,.555,.016,.049,.056,.052)
    for(const v of [.534,.567,.587])gilt.oval(s*.131,v,.015,.051,.021,.057)
    g.oval(...hand,.038,.037,.041)
    for(let i=-1;i<=1;i++)g.oval(hand[0]+i*.015,hand[1],hand[2]+.025,.008,.023,.011,6)
  }
  const end=k<0?[-.407,.827,.218]:[-.49,.786,.289]
  hammer.tube([[.154,.411,.145],[-.151,.534,.174],[-.28,.543,.192],
    [end[0]+.059,.617,end[2]],end],.012)
  hammer.tube([end,[end[0]-.04,end[1]-.054,end[2]]],.022,{caps:true})
  hammer.tube([[0,.811,0],[0,1.043,0],[-.098,1.215,.021]],.006)
}

function column(f,k){
  const x=1.149*k,z=.426
  // Volute brackets are built against the wall, carrying the full
  // depth of the projecting square abacus under the column.
  const bracket=profiledSupport(f,(v,d,r)=>[[x-r,v,-.011],[x-r,v,d],[x+r,v,d],[x+r,v,-.011]])
  bracket(new T.Color(stone),[[8.129,.058,.132],...quarterRoll([8.151,.146,.126],[8.36,.497,.148]),
    [8.436,.489,.141],[8.49,.537,.15],[8.561,.572,.167]])
  for(const [y,w,d,h,c] of [[8.571,.397,.622,.061,shade],[8.618,.457,.672,.044,edge],
    [8.66,.422,.627,.058,stone],[10.365,.316,.601,.053,shade],[10.426,.344,.63,.069,edge]]){
    f.box(x,y,d/2,w,h,d,c)
  }
  revolve(f,new T.Color(stone),[[8.678,.142],[8.709,.146],[8.746,.137],[8.775,.108],[8.798,.106],
    [8.808,.118],[8.828,.119],[8.846,.103],[9.418,.102],[9.442,.102],[10.164,.097],[10.173,.106],
    [10.197,.106],[10.203,.099],[10.246,.104],[10.253,.126],[10.264,.146],[10.301,.154],[10.354,.15]],
    {x,z,range:380,steps:80,creases:[1,4,5,6,8,9,10,11,12,15],
      radius:(r,a,y)=>y>9.425&&y<10.17?r-.009*Math.max(0,Math.cos(16*a)):r})
}

export function carfaxClock(host){
  host.part('clock',{kind:'clock',x:0,y:10.752,width:2.958,height:5.37})
  const f=retain(host,'clock',380)
  f.box(0,11.798,.134,1.664,1.608,.287,shade)
  const g=carving(f,{colour:stone,range:380})
  for(const k of sides){
    column(f,k)
    bell(f,k)
    jack(f,k)
    const x=k*.797
    f.box(x,11.791,.173,.146,1.587,.386,stone)
    f.box(x+k*.062,11.791,.363,.034,1.606,.052,edge)
    f.box(x-k*.063,11.791,.361,.032,1.58,.036,edge)
    f.box(k*.601,10.232,.253,.065,.318,.532,black)
    f.beam(k*.601,10.099,.017,k*.601,10.284,.448,.048,black)
    f.box(k*.579,10.38,.531,.057,.115,.17,iron)
    // Each side scroll returns around its eye, rising in a hollow
    // curve to the side of the little pediment.
    const v=carving(f,{colour:stone,transform:([x,y,z])=>[x*k,y,z]})
    v.slab([[.838,11.001],[1.205,11.001],[1.261,11.16],[1.232,11.31],[1.164,11.396],
      [1.067,11.369],[1.002,11.387],[.965,11.459],[.928,11.62],[.925,12.037],[.837,12.284]],-.011,.318,.022)
    const curl=samples(38,t=>{
      const r=.189-.172*t,a=-pi*3*t
      return [1.06+r*Math.cos(a),11.177+r*Math.sin(a),.308+.052*t]
    })
    v.tube([[.877,12.181,.288],[.936,11.56,.298],[.987,11.399,.301],[1.122,11.336,.306],
      [1.213,11.279,.306],...curl],.029)
    v.oval(1.044,11.177,.346,.037,.039,.031)
  }
  f.box(0,10.336,.461,1.253,.066,.11,black)
  f.box(0,10.286,.147,1.205,.056,.066,iron)
  for(const [y,w,h,d,c] of [[10.46,2.642,.067,.626,shade],[10.504,2.623,.029,.654,edge],
    [10.633,2.594,.23,.599,stone],[10.774,2.683,.052,.654,edge],[10.828,2.744,.065,.68,shade],
    [10.892,2.795,.067,.737,stone],[10.953,2.886,.055,.761,edge],[10.989,2.902,.022,.774,iron],
    [11.059,1.621,.121,.359,stone],[12.529,1.688,.119,.352,stone],[12.598,1.819,.043,.414,shade],
    [12.648,1.892,.058,.449,edge]])f.box(0,y,d/2,w,h,d,c)
  for(const x of [-1.149,0,1.149]){
    f.box(x,10.624,.621,.182,.251,.117,stone)
    for(const [y,w,d] of [[10.478,.231,.692],[10.743,.197,.691],[10.786,.245,.706],[10.944,.453,.794]])
      f.box(x,y,d/2,w,.044,d,edge)
    for(const j of [-1,0,1])f.box(x+.084*j,10.423,.656,.04,.068,.061,shade)
  }
  // The central console divides the frieze. A fine dark arris behind
  // the gilding keeps the strokes legible in the shadow of its cornice.
  for(const [x,text,height,advance] of [[-.569,'FORTIS EST',.115,.807],[.569,'VERITAS',.128,.996]]){
    f.box(x,10.63,.598,.96,.218,.016,'#95794e')
    for(const [dx,dy,z,colour] of [[.007,-.008,.607,'#493422'],[0,0,.612,'#ffe08b'],[-.004,0,.614,'#ffdf85']])
      inscription(f,{x:x+dx,y:10.633+dy-height/2,z,text,height,advance,colour})
  }
  g.slab([[-.945,12.664],[0,12.968],[.945,12.664]],-.017,.386,.013)
  const draw=mouldings(f,380),paint=new T.Color(edge)
  section([[-.983,12.66],[0,12.974],[.983,12.66]],[[0,-.013],[0,.433],[.033,.437],[.046,.41],
    [.074,.418],[.097,.482],[.135,.486],[.135,-.013]],(...p)=>draw(paint,...p))
  for(const k of [-1,0,1]){
    const y=k?12.864:13.104
    f.cyl(.846*k,y+.039,.24,.026,.054,.115,stone,12)
    f.ball(.846*k,y+.126,.24,.048,.049,.048,edge)
  }
  dial(f)
}
