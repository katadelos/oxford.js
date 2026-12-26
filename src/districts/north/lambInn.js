import {Color,Mesh,PlaneGeometry,MeshLambertMaterial} from 'three'
import {building} from '../../architecture/building.js'
import {profile,runMoulding} from '../../architecture/geometry/moulding.js'
import {material} from '../../architecture/materials.js'
import {mouldings} from '../../architecture/nearby.js'
import {clearPane} from '../../architecture/plateGlass.js'
import {run,face,pitch,stack,pi,sides,groundLevel} from '../../architecture/range.js'
import {facade} from '../../core/facade.js'
import {placed,retain} from '../../core/placement.js'
import {setts} from '../../landscape/sett.js'
import {lambInterior} from './lambInterior.js'
import {rise,coachRise,covered,jamb,end,tap,porch,stepOut,flagEdge,apronEnd,apronTop} from './lambLevels.js'
import {lambPassage} from './lambPassage.js'

const lime=material('render','#dfd1b6'),plaster='#d9c9a6',stone='#c5b496'
const paint='#eadfc6',lead='#545454',iron='#302f2a',green='#263b31',gold='#edd292'
const paintedWood=material('paint',green)
const slate=material('slate','#4e5358'),brick=material('brick','#9e6049')
const eaves=9.56,ceiling=3.23,soffit=3.38

// Carry the lime finish right through the reveal and round the jamb.
function wall(b,id,s,width,top,depth,finish=lime){
  const f=b.elevation(id,s,{width,base:-.55,top,wall:finish})
  f.cut=facade(f,width,top,-.55,finish,depth)
  return f
}

// The low broad pair have four panes across, the chambers only three.
// Glaze the two moving frames independently, in their own channels.
function sash(f,id,x,sill,w,h,cols){
  f.opening({id,kind:'sash',x,y:sill+h/2,width:w,height:h,lights:cols,rows:4},()=>{
    const a=retain(face(f,x,0),id),span=w-.114
    for(const k of sides){
      a.box(k*(w/2-.03),sill+h/2,-.145,.06,h,.166,paint)
      a.box(k*(w/2-.056),sill+h/2,-.051,.021,h,.027,paint)
    }
    a.box(0,sill+h-.027,-.135,w,.054,.178,paint)
    a.box(0,sill-.036,-.036,w+.14,.083,.35,stone,0,0,.065)
    a.box(0,sill-.076,.116,w+.15,.032,.051,paint)
    a.box(0,sill-.014,-.286,w+.074,.056,.319,paint)
    for(const k of sides){
      const y=sill+h/2+k*(h-.067)/4,z=k>0?-.104:-.164
      const tall=h/2-.014
      clearPane(face(f,0,z+.13),x,y,span-.066,tall-.052)
      for(const side of sides){
        a.box(side*(span/2-.024),y,z,.048,tall,.054,paint)
        a.box(0,y+side*(tall/2-.023),z,span,.046,.054,paint)
      }
      for(let i=1;i<cols;i++)a.box((i/cols-.5)*(span-.075),y,z,.022,tall-.09,.036,paint)
      a.box(0,y,z,span-.09,.022,.035,paint)
    }
  })
}

// Narrow lights either side of the old paired doors in SJCA BUNDLE12,
// November 1950, as existing. The proposal replaces these with a box bay.
function entrance(lane,id,u,width,paired){
  const light=paired?.43:0,h=paired?2.06:2.21
  const span=width+light*2
  lane.part(id,{kind:'door',x:u,y:h/2,width:span,height:h})
  lane.aperture({x:u,width:span,base:0,top:h,part:id})
  const f=retain(face(lane,u,0),id)
  f.box(0,h+.071,.047,span+.22,.142,.213,paint)
  f.box(0,h+.16,.097,span+.32,.052,.335,stone)
  f.box(0,h+.205,.115,span+.36,.042,.376,lead,0,0,.056)
  f.box(0,-.058,stepOut-.32,span+.095,.116,.64,stone)
  f.box(0,-.123,.143,span+.05,.066,.215,'#8c7c63')
  for(const k of sides){
    const post=k*(width/2-.032)
    f.box(post,h/2,-.13,.064,h,.22,green)
    f.box(k*(span/2+.034),h/2,.033,.097,h,.113,paint)
    f.box(k*(span/2+.077),h/2,.086,.021,h,.028,stone)
    if(paired){
      const x=k*(width+light)/2
      f.box(x,.387,-.122,light,.774,.153,green)
      f.box(x,.38,-.04,light-.115,.54,.026,'#475447')
      clearPane(lane,u+x,1.41,light,1.31)
      for(const y of [.77,1.20,1.63,2.04])f.box(x,y,-.13,light,.055,.114,paint)
    }
    if(!paired&&k>0)continue
    // Pinned back clear of both reveals.
    const w=(width-.128)/(paired?2:1),x=k*((width-.128)/2+w/2)
    const z=paired?.224:.148
    f.box(x,h/2,z,w,h-.05,.055,paintedWood)
    f.cyl(x+k*(w/2-.08),1.03,z,.018,.018,.147,'#986d3b',10,0,pi/2)
    for(const side of sides){
      for(const y of [.54,1.53]){
        f.box(x,y,z+side*.03,w-.14,.776,.022,'#465443')
        for(const e of sides){
          f.box(x+e*(w/2-.069),y,z+side*.04,.024,.815,.021,green)
          f.box(x,y+e*.401,z+side*.04,w-.116,.027,.021,green)
        }
      }
      f.cyl(x+k*(w/2-.08),1.03,z+side*.069,.036,.036,.042,'#b38a46',10,0,pi/2)
    }
    for(const y of [.23,h-.23]){
      f.box(post,y,(z-.03)/2,.062,.06,z+.03,iron)
      f.cyl(post,y,z,.019,.019,.182,iron,8)
    }
    f.obstacle(x,z,w,.082)
  }
}

// Joisted floors in both smoke rooms (22/02817/LBC, p.52).
function floor(s,l,r,a,c,boards){
  const n=boards?Math.round((r-l)/.222):7,w=(r-l)/n
  s.box((l+r)/2,-.168,-(a+c)/2,r-l,.27,c-a,boards?'#4d3626':'#65594b')
  const colours=boards?['#936945','#8d6544','#986f4e']:['#afa087','#a99c85','#b4a48b']
  for(let i=0;i<n;i++){
    const step=boards?c-a:.61
    for(let v=a,j=0;v<c-.001;j++){
      const next=Math.min(c,v+(j===0&&i%2&&!boards?step/2:step))
      s.box(l+(i+.5)*w,-.018,-(v+next)/2,w-.005,.036,next-v-.004,colours[(i+2*j)%3])
      v=next
    }
  }
}
// The front room, compact serving space and second smoke room follow
// the existing side of SJCA BUNDLE12/210A, Dec 1935 and June 1936.
// Scale from the coachway jamb, retaining the two changes of width.
// 22/02817/LBC §§2.3–2.5: the later snug was open yard even in 1967.
function rooms(s,b,left){
  const axis=(left+jamb)/2,w=jamb-left
  const front=wall(b,'front-bar',face(s,axis,0),w,ceiling,.4)
  for(const [i,x] of [-3.02,-.19].entries())sash(front,'tap-'+i,x-axis,.85,1.52,2.06,4)
  front.box(0,-.03,.021,w,.285,.08,lead)
  front.obstacle(0,-.20,w,.40)
  const lane=wall(b,'lane',face(s,jamb,-5.275,pi/2),9.75,ceiling,.38)
  entrance(lane,'door',tap-5.275,1.25,false)
  entrance(lane,'porch',porch-5.275,1.21,true)
  for(const [a,c] of [[.4,4.805],[6.055,8.455],[9.665,10.15]])
    s.obstacle(1.01,-(a+c)/2,.38,c-a)
  const back=wall(b,'smoke',face(s,.34,-14.15,pi/2),8,2.76,.38,material('render','#cfc0a3'))
  for(const [i,z] of [11.45,12.65,13.85,14.95,16.9].entries())
    sash(back,'light-'+i,z-14.15,1.02,i===4?1.30:.76,1.24,i===4?3:2)
  back.obstacle(0,-.19,8,.38)
  function solid(l,r,a,c,h){
    s.box((l+r)/2,(h-.55)/2,-(a+c)/2,r-l,h+.55,c-a,lime)
    s.obstacle((l+r)/2,-(a+c)/2,r-l,c-a)
  }
  solid(left,-4.3,.4,10.15,ceiling)
  solid(-4.3,-3.94,10.15,18.15,2.76)
  solid(-4.3,.34,18.15,18.55,2.76)
  // Blind returns behind the bar screen at the change of width.
  solid(.34,.82,10.015,10.15,ceiling)
  floor(s,-4.30,.82,.4,5.15,true)
  floor(s,-4.30,.82,5.15,10.15,false)
  floor(s,-3.94,-.04,10.15,18.15,true)
  // Leave the well over the winders.
  function deck(l,r,a,c,y){
    s.box((l+r)/2,(3.48+y)/2,-(a+c)/2,r-l,3.48-y,c-a,plaster)
  }
  deck(left,jamb,0,6.18,ceiling)
  deck(left,-.75,6.18,7.99,ceiling)
  deck(.82,jamb,6.18,7.99,ceiling)
  deck(left,jamb,7.99,10.15,ceiling)
  deck(-4.30,.34,10.15,18.55,2.76)
}

// Henry Minn, April 1911, looking NE (POX0108499). The right-hand
// axis is over the gateway. POX0144747, c.1900, gives its flat head.
// POX0410075 is a 1980s survey used only for the joinery.
export function lambInn(city,from,to){
  const base=run(...from,...to),s=placed(base,0,0,0,rise),w=base.w,left=-w/2
  const plan=[[left,0],[jamb,0],[jamb,-10.15],[.34,-10.15],[.34,-18.55],
    [-4.30,-18.55],[-4.30,-10.15],[left,-10.15]]
  const outline=[[left,0],[w/2,0],[w/2,-covered],[jamb,-covered],...plan.slice(2)]
  const b=building(s,{id:'st-giles/east/12',period:1911,from,to,width:w,depth:covered,eaves,wall:lime,
    outline:outline.map(p=>s.survey(...p)),
    roof:{kind:'pitched',rise:1.85,cover:slate},
    source:'Minn POX0108499 (April 1911), POX0144747 (c.1900), NHLE 1338861, SJCA BUNDLE12/210A.',
    inferred:'1911 use of existing 1935 room divisions, vertical section, finish and joinery.'})
  s.footprintPolygon(plan)
  rooms(s,b,left)
  frontage(s,b,w)
  chambers(s,b,w)
  gateway(s,b,w/2)
  apron(s,left)
  lambInterior(s,b)
  lambPassage(city,s)
}

// Omit later brewery branding (Heritage Statement pp.17,19–20). The iron
// hanger and painted Agnus Dei are a reading of the oblique silhouette.
function hangingSign(f){
  const x=1.42,y=4.42,z=1.02
  f.part('sign',{kind:'sign',x,y,width:1.1,height:1.34})
  const g=retain(face(f,x,0),'sign')
  g.box(0,5.21,.044,.143,1.04,.101,iron)
  g.box(0,5.31,.824,.058,.063,1.82,iron)
  g.beam(0,5.67,.038,0,5.31,1.28,.044,iron)
  g.ball(0,5.31,1.764,.064,.064,.064,gold)
  for(const k of sides){
    g.box(0,5.12,z+k*.304,.033,.385,.034,iron)
    g.box(0,y+.599*k,z,.133,.09,1.035,lead)
    g.box(0,y,z+.447*k,.108,1.144,.057,green)
  }
  g.box(0,y,z,.082,1.11,.85,paintedWood)
  for(const k of sides){
    const p=face(g,0,z,k*pi/2)
    p.sign('LAMB & FLAG',0,y-.422,.044,.827,.209,green,gold)
    const quad=mouldings(p),cream=new Color('#f0e3c4'),red=new Color('#a13826')
    function patch(c,d,...points){quad(c,...points.map(([u,v])=>[u,y+v,d]))}
    // Tapered staff and divided tail fly above the animal's back.
    patch(cream,.044,[-.12,-.16],[.019,.469],[.035,.469],[-.098,-.16])
    patch(cream,.044,[.018,.445],[.341,.413],[.30,.323],[-.004,.333])
    patch(cream,.044,[-.004,.333],[.30,.323],[.355,.241],[-.024,.245])
    patch(red,.045,[.089,.436],[.127,.432],[.09,.244],[.05,.244])
    patch(red,.045,[-.001,.361],[.311,.349],[.30,.312],[-.009,.327])
    patch(cream,.046,[-.31,.116],[-.196,.149],[-.119,.023],[-.24,-.03])
    patch(cream,.046,[-.222,.055],[.195,.061],[.243,-.086],[-.169,-.127])
    patch(cream,.046,[.195,.053],[.292,.096],[.225,.005])
    for(const t of [-.139,.157]){
      patch(cream,.046,[t-.018,-.079],[t+.032,-.081],[t+.024,-.23],[t-.012,-.23])
      patch(cream,.046,[t,-.077],[t+.045,-.066],[t+.12,-.206],[t+.092,-.209])
    }
    p.ball(-.263,y+.086,.049,.013,.013,.007,iron)
    p.box(0,y-.252,.048,.665,.022,.015,gold)
  }
}

function frontage(s,b,w){
  const f=b.elevation('front',s,{base:3.48,skin:true})
  const cornice=profile(-.012,0).line(.10,0).fillet(.036).cavetto(.079,.093)
    .projection(.043).fillet(.061).ovolo(.074,.071).projection(.028).fillet(.047).weather(.24,.04)
  runMoulding(f,{path:[[-w/2,9.28,0],[w/2,9.28,0]],section:cornice.points,colour:paint})
  const hood=profile(-.01,0).line(.092,0).fillet(.029).cymaReversa(.061,.065)
    .projection(.041).fillet(.038).weather(.136,.032)
  for(const [i,x] of [-2.94,-.09,2.69].entries()){
    f.opening({id:'first-'+i,x,y:5.11,width:1.21,height:1.94,kind:'sash',lights:3,rows:4})
    f.opening({id:'upper-'+i,x,y:8.05,width:1.17,height:1.65,kind:'sash',lights:3,rows:4})
    runMoulding(f,{path:[[x-.723,6.13,0],[x+.723,6.13,0]],section:hood.points,returns:[.18,.18],colour:paint})
  }
  f.box(0,9.89,-.163,w,.66,.326,lime)
  f.box(0,10.253,-.163,w+.045,.087,.418,stone)
  f.box(0,3.59,.032,w,.372,.166,green)
  f.sign('L A M B   &   F L A G',-1.64,3.59,.119,5.42,.368,green,gold)
  for(const k of sides)f.box(0,3.59+k*.209,.069,w,.053,.22,lead)
  hangingSign(f)
}

// Short cross range over the street. Behind it the roof turns, and the
// narrower run stops at the kitchen chimney. Rear lights and roof pitches
// inferred from the 1935 divisions and the 1950s Oxford Mail yard view.
function chambers(s,b,w){
  const a=w/2
  for(const k of sides)s.box(k*(a-.125),(eaves+3.48)/2,-3.06,.25,eaves-3.48,5.8,lime)
  const rear=b.elevation('rear',face(s,0,-6.12,pi),{base:3.48,skin:true})
  for(const [i,x] of [-2.73,.02,2.83].entries()){
    rear.opening({id:'upper-'+i,x,y:8.07,width:1.1,height:1.41,kind:'sash',lights:3})
    if(!i)rear.opening({id:'first-0',x,y:5.13,width:1.14,height:1.62,kind:'sash',lights:3})
  }
  pitch(s,0,eaves,-3.06,w,6.12,1.85,slate,lime)
  stack(s,.67,11.02,-3.02,2,brick)
  stack(s,-3.84,10.82,-3.97,3,brick)
  for(const [id,l,r,start,stop,h,rise,places] of [
    ['stair',-a,jamb,6.12,10.15,5.86,1.80,[1.04,-.87]],
    ['wing',-4.30,.34,10.15,18.55,5.68,1.77,[-2.63,.19,2.7]]
  ]){
    const d=stop-start,m=(l+r)/2,z=-(start+stop)/2
    // The first stair rises into a hollow landing. Close the outer
    // cheeks individually instead of running a core through the well.
    const g=b.elevation(id,face(s,r,z,pi/2),{base:3.48,top:h,width:d,skin:true})
    for(const [i,x] of places.entries())
      g.opening({id:'room-'+i,x,y:4.66,width:1.02,height:1.25,kind:'casement',lights:2,rows:3})
    s.box(r-.186,(h+3.48)/2,z,.052,h-3.48,d,plaster)
    s.box(l+.135,(h+3.48)/2,z,.27,h-3.48,d,lime)
    s.box(m+.029,(h+3.48)/2,-stop+.112,r-l-.482,h-3.48,.224,lime)
    s.box(m,h-.052,z,r-l,.104,d,plaster)
    pitch(face(s,m,z,pi/2),0,h,0,d,r-l,rise,slate,lime,[1])
    g.box(0,h-.083,.103,d+.07,.115,.163,lead)
  }
  stack(s,-1.62,7.52,-18.08,2,brick)
  for(const [x,z,h] of [[1.20,-7.69,5.8],[.34,-15.68,5.6]]){
    const p=retain(s,'rainwater')
    p.cyl(x+.091,h/2-.083,z,.047,.047,h+.166,lead)
    p.cyl(x+.091,h-.145,z,.118,.058,.186,lead)
    for(let i=.42;i<h;i+=1.52)p.box(x+.067,i,z,.162,.058,.14,iron)
    p.beam(x+.091,.19,z,x+.236,-.064,z,.092,lead)
  }
}

// Cut the last course against the oblique full course of street flags.
function apron(s,left){
  const draw=mouldings(s),joint=new Color('#847865')
  const point=(x,z)=>[x,groundLevel(s,x,z)+apronTop,z]
  for(let i=0;i<5;i++){
    const w=(apronEnd-left)/5,l=left+i*w+.004,r=l+w-.008
    const a=point(l,0),b=point(r,0),c=point(r,flagEdge(r)),d=point(l,flagEdge(l))
    draw(new Color(i%2?'#b2a791':'#baaf98'),a,d,c,b)
    for(const [u,v] of [[a,d],[c,b],[d,c]]){
      const down=([x,y,z])=>[x,y-.14,z]
      draw(joint,u,v,down(v),down(u))
    }
  }
}

// The crossed rectangle in the 1876 plan (POX0582097) ends at the
// back of the front smoke room. Daylight reaches the second doorway.
function gateway(s,b,right){
  const w=end-jamb,x=(jamb+end)/2
  b.part('coachway',{kind:'passage',x,y:soffit/2,width:w,height:soffit})
  s.box((end+right)/2,(soffit-.48)/2,-covered/2,right-end,soffit+.48,covered,lime)
  s.block((end+right)/2,-covered/2,right-end,covered)
  s.box((jamb+right)/2,(3.48+soffit)/2,-covered/2,right-jamb,3.48-soffit,covered,plaster)
  const gate=retain(s,'coachway')
  for(const z of [-.12,-covered+.12]){
    gate.box(x,soffit-.104,z,w,.208,.24,paint)
    gate.box(x,soffit-.221,z,w,.033,.272,stone)
    for(const k of sides){
      const u=x+k*(w/2-.057)
      // The north end of the inner beam meets the tap door head.
      // Seat a short corbel on the wall over it, clear of the reveal.
      if(k<0&&z< -1){
        gate.box(u,2.806,z,.121,.732,.211,paint)
        gate.beam(jamb,2.553,z,jamb+.396,3.137,z,.101,paint)
      }else{
        gate.box(u,1.51,z,.121,3.35,.211,paint)
        gate.box(u,.054,z,.201,.42,.241,lead)
        gate.obstacle(u,z,.20,.241)
      }
      gate.box(u,3.071,z,.174,.142,.237,stone)
      gate.box(u,3.14,z,.22,.041,.256,paint)
    }
  }
  for(let i=1;i<4;i++)gate.box(x,soffit-.065,-i*covered/4,w,.13,.154,plaster)
  for(const k of sides){
    const edge=x+k*(w/2-.011)
    gate.box(edge,.026,-1.91,.046,.345,3.38,lead)
    gate.box(edge,3.212,-covered/2,.149,.148,covered-.4,paint)
  }
  gate.box(end-.026,.026,-4.80,.074,.345,2.20,lead)
  // The street flags and the pitched carriageway differ in level.
  const bed=new PlaneGeometry(w,covered,6,15)
  bed.rotateX(-pi/2).translate(x,0,-covered/2)
  const {position,uv}=bed.attributes
  for(let i=0;i<position.count;i++){
    const u=position.getX(i),row=Math.floor(i/7)
    const v=row===15?flagEdge(u):covered*(row/14-1)
    position.setXYZ(i,u,groundLevel(s,u,v)+coachRise(-v,u),v)
    uv.setXY(i,u/4,v/4)
  }
  bed.computeVertexNormals()
  const stones=new Mesh(bed,new MeshLambertMaterial({map:setts(),color:'#d9caba'}))
  stones.receiveShadow=true
  s.add(stones)
  // Small wall lantern above the latch, well inside the beam end.
  const lamp=retain(face(s,jamb,-4.58,pi/2),'tap-light')
  lamp.box(0,2.84,.044,.149,.312,.102,iron)
  lamp.box(0,2.95,.26,.043,.044,.431,iron)
  lamp.cyl(0,2.928,.435,.032,.032,.08,iron,8)
  lamp.cyl(0,2.854,.435,.065,.19,.129,iron,4,0,0,pi/4)
  lamp.cyl(0,2.518,.435,.146,.119,.058,iron,4,0,0,pi/4)
  lamp.ball(0,2.665,.435,.107,.153,.107,{gas:'#ffe2ad',burner:3})
  for(const k of sides)for(const j of sides)
    lamp.beam(k*.08,2.525,.435+j*.08,k*.115,2.815,.435+j*.115,.013,iron)
}
