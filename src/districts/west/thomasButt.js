import {Color} from 'three'
import {face,run,stack,pi,sides,slate,brick,cream,gradedSill} from '../../architecture/range.js'
import {retain} from '../../core/placement.js'
import {material} from '../../architecture/materials.js'
import {building} from '../../architecture/building.js'
import {roofPlanes,roofField} from '../../architecture/roofs/roofPlanes.js'
import {masonryAssembly} from '../../architecture/geometry/assembly.js'
import {prism} from '../../architecture/geometry/solids.js'
import {perimeter} from '../../architecture/geometry/perimeter.js'
import {groceries,preserves} from '../../architecture/shopVessels.js'
import {clearPane} from '../../architecture/plateGlass.js'
import {rainwater,dressHead,airBrick} from '../../architecture/terraceDetails.js'
import {mouldings} from '../../architecture/nearby.js'
import {archPath,section} from '../../architecture/profiles.js'
import {flaggedPath} from '../../landscape/townGarden.js'
import {spout,yardPlot,yardRow} from './thomasJoinery.js'

const honey='#c5a678',sash='#dccaa9',blue='#434145'
const source='POX0081074. Oxford Heritage Walks IV p.24 n.219 (Olive Gibbs). St Thomas Street and Woodbine Place, Google Street View March 2026.'
const wall=material('brick','#a85e40'),cover=material('slate',slate)

// Butt's shop, 22: two sliding lights set behind a single lintel,
// traded from the splay at Woodbine Place. Keep the deep sill and
// white pier. The street still has both broad two-over-twos. Model
// the display within the wall instead of projecting onto the flags.
function displays(f,x){
  const width=4.232,h=1.938,base=.751,y=base+h/2
  f.part('display',{x,y,width,height:h,depth:.618,kind:'shopfront'})
  const g=retain(face(f,x,0),'case-sashes')
  for(const k of sides){
    const u=k*1.049
    f.aperture({x:x+u,width:1.887,base,top:base+h,through:true})
    f.box(x+u,y,-.674,1.893,h,.029,{inset:'#44332a'})
    for(const j of sides){
      g.box(u+j*.941,y,-.372,.037,h,.568,'#9a7b58')
      g.box(u+j*.929,y,-.074,.06,h,.142,sash)
      for(const i of [0,1]){
        const v=base+h*.25+h*.5*i,z=i?-.041:-.094
        if(j<0)clearPane(face(g,0,z+.112),u,v,1.801,h/2)
        g.box(u+j*.867,v,z,.067,h/2,.058,sash)
        g.box(u+j*.829,v,z-.006,.011,h/2,.023,cream)
        g.box(u,v+j*(h/4-.031),z,1.68,.062,.061,sash)
        g.box(u,v+j*(h/4-.068),z+.004,1.68,.009,.023,cream)
        if(j>0){
          g.box(u,v,z,.041,h/2-.122,.053,sash)
          g.box(u,v,z+.03,.024,h/2-.119,.013,cream)
        }
      }
    }
    const shelf=face(g,0,-.746)
    for(const [j,v] of [.795,1.236,1.814].entries()){
      g.box(u,v,-.423,1.857,.024,.438,'#b49969')
      g.box(u,v,-.206,1.855,.031,.017,'#836244')
      g.box(u,v+.01,-.194,1.846,.006,.008,'#c4a05b')
      for(let i=-1;i<=1;i++){
        const t=u+i*.564
        if(j===1||j===2&&k>0)preserves(shelf,t,v+.012,i+1)
        else groceries(shelf,t,v+.012,i+1+j+(k>0?2:0))
      }
    }
    g.box(u,base+.007,-.352,1.898,.052,.673,'#8d6b48')
    for(const j of sides){
      g.box(u+j*.633,base+.077,-.047,.133,.057,.022,'#937247')
      g.box(u+j*.633,base+.078,-.019,.057,.013,.048,'#c89b4b')
    }
  }
  for(const k of [-1,0,1]){
    const w=k?.24:.211
    g.box(k*2.098,y,-.048,w,h,.195,sash)
    for(const j of sides)g.box(k*2.098+j*(w/2-.017),y,.051,.012,h,.009,cream)
  }
  g.box(0,base-.019,-.038,width+.223,.083,.251,sash,0,0,.077)
  g.box(0,base-.062,.073,width+.219,.012,.016,'#a5967b')
  g.box(0,base+h+.136,.005,width+.241,.272,.127,sash)
  g.box(0,base+h+.277,.029,width+.279,.033,.161,cream)
  g.box(0,base+h+.299,.025,width+.292,.012,.181,'#767165')
}

// Blue brick voussoirs form three thin rings. Stop the radial joints
// against the bullnose on the fan and against the continuous red wall.
function shopDoor(f){
  const y=2.259,r=.579,w=1.048
  f.door({id:'shop',width:w,height:y-.152,sill:.152,fanlight:'round',fanHeight:.526,
    z:-.114,kind:'panelled',paint:'#482e26',trim:'#4a362b'})
  const g=retain(f,'shop-door'),draw=mouldings(f,340),bed=new Color('#8f7864')
  const c=[blue,'#493b39','#4b4949','#393438'].map(v=>new Color(v))
  for(let i=0;i<3;i++){
    const n=25+4*i,R=r+i*.078
    const at=(t,d,z)=>[(R+d)*Math.cos(t),y+(R+d)*Math.sin(t),z]
    for(let j=0;j<n;j++){
      const a=pi*j/n,b=pi*(j+1)/n,l=a+.004/R,u=b-.004/R
      draw(bed,at(a,0,.015),at(b,0,.015),at(b,.078,.015),at(a,.078,.015))
      draw(c[(i+7*j)%4],at(l,.004,.021),at(u,.004,.021),at(u,.074,.021),at(l,.074,.021))
      draw(c[1],at(l,.004,.021),at(u,.004,.021),at(u,.004,i?.014:-.093),at(l,.004,i?.014:-.093))
    }
  }
  section(archPath(0,y,r,r,false),[[0,-.085],[0,.009],[.009,.027],[.023,.03],[.032,.013]],
    (...p)=>draw(c[0],...p))
  for(const k of sides)g.box(k*.582,1.213,-.045,.079,2.094,.167,blue)
  g.box(0,.083,-.018,1.285,.141,.236,'#6b6154')
  g.box(0,.128,.103,1.284,.047,.019,'#b19e7a')
  f.sign('22',0,y-.034,.019,.176,.098,'#473126','#cdb378')
}

function bedroom(f,x,w=1.011,white=false){
  f.opening({id:'chamber-'+x,x,y:4.581,width:w,height:1.553,kind:'sash',trim:sash,lights:1,rows:2})
  if(white)f.box(x,5.47,.027,w+.331,.222,.117,sash)
  else dressHead(f,x,5.359,w,{body:honey,key:'#ba9869',n:9,ring:.209,splay:.041})
}

function parlour(f,x,id){
  for(const i of [-1,0,1]){
    const u=x+i*.811
    f.opening({id:'parlour-'+id+'-'+i,x:u,y:1.792,width:i?.509:.908,height:1.712,kind:'sash',lights:1,rows:2,trim:sash,sill:false})
    if(i){
      f.box(x+i*.508,1.792,.011,.118,1.731,.124,sash)
      f.box(x+i*.508,1.792,.073,.092,1.717,.021,cream)
      airBrick(f,x+i*.876,.514)
    }
  }
  f.box(x,2.792,.013,2.622,.287,.125,sash)
  f.box(x,.887,-.011,2.381,.079,.199,sash,0,0,.092)
  f.box(x,.849,.088,2.379,.014,.014,'#beac8c')
}

function lobby(f,x,id,paint){
  const sill=gradedSill(f,x,1.117,.133)
  f.aperture({x,width:1.157,top:2.634,through:true})
  f.door({id:'entry-'+id,x,z:-.613,width:.975,sill,height:2.087,fanlight:'square',fanHeight:.343,paint,trim:'#745034'})
  for(const k of sides)f.box(x+k*.562,1.335,-.372,.069,2.729,.744,'#c8b494')
  f.box(x,2.784,.011,1.512,.289,.126,sash)
  f.box(x,2.631,-.367,1.121,.057,.691,sash)
  f.box(x,sill-.106,-.298,1.123,.197,.759,'#a48d70')
  for(let j=0;j<5;j++)for(let i=-3;i<=3;i++)
    f.box(x+i*.157,sill-.009,.005-.141*j,.154,.018,.137,(i+j)%2?'#9e553b':'#904936')
}

export function buttTerrace(){
  const s=run(-248.72,349.97,-275.81,350.16),width=s.w,L=-width/2,R=width/2
  const depth=9.07,base=-1.153,eaves=6.052,cut=1.559,rise=2.824
  const outline=[[L,0],[R-cut,0],[R,-cut],[R,-depth],[L,-depth]]
  const b=building(s,{id:'st-thomas/butt',period:1910,width,base,depth,eaves,wall,roof:{rise,cover},
    source,inferred:'Original contents and paint. The two shorter fronts adjoining the mission, the rear, yard planting and the return roof are estimated.',
    outline:outline.map(p=>s.survey(...p))})
  s.footprintPolygon(outline)
  const v=R-cut
  s.obstacle(-cut/2,-depth/2,width-cut,depth)
  s.obstacle(R-cut/2,-(depth+cut)/2,cut,depth-cut)
  s.obstacle(R-cut/2-.062,-cut/2-.062,cut*Math.SQRT2,.159,pi/4)
  // Recess both domestic entrances and the display into the same
  // wall. The chamber wall continues down over their soffits.
  const core=[[L,-.761],[v+.49,-.761],[R-.161,-cut-.19],[R-.161,-depth+.16],[L,-depth+.16]]
  masonryAssembly(s).add('core',s,prism(core,base,eaves),wall).finish()
  s.box(-cut/2,(eaves+2.68)/2,-.464,width-cut,eaves-2.68,.608,wall)
  const f=b.elevation('front',face(s,-cut/2,0),{width:width-cut,skin:true})
  const side=b.elevation('woodbine',face(s,R,-(depth+cut)/2,pi/2),{width:depth-cut,skin:true})
  const chamfer=b.elevation('corner',face(s,R-cut/2,-cut/2,pi/4),{width:cut*Math.SQRT2,skin:true})
  const rear=b.elevation('yard',face(s,0,-depth,pi),{skin:true})
  const edge=f.w/2
  displays(f,edge-2.911)
  shopDoor(chamfer)
  bedroom(chamfer,0,.976,true)
  bedroom(f,edge-1.849,1.003,true)
  bedroom(f,edge-4.038,.988,true)
  side.opening({id:'narrow',x:-1.321,y:1.849,width:.678,height:1.711,kind:'sash',lights:1,rows:2})
  side.box(-1.321,2.839,.033,1.228,.266,.121,sash)
  const belt=perimeter([f,chamfer,side],{closed:false})
  for(const y of [3.781,5.484,5.673])
    belt.moulding({y,colour:honey,profile:[[0,-.031],[.024,-.031],[.028,.031],[0,.031]]})
  for(const p of [f,chamfer,side]){
    const n=Math.round(p.w/.25)
    for(let i=0;i<n;i++)p.box((i+.5-n/2)*p.w/n,5.789,.045,.12,.102,.137,blue)
    rainwater(p,eaves,-p.w/2,p.w/2,[])
  }
  spout(f,edge-5.384,5.94)
  spout(side,-side.w/2+.14,5.94)
  // Numbers 21 and 20 share the downpipe at the edge of the two
  // adjacent passages. Read the odd upper light over each porch.
  for(const [id,x,dx] of [[21,edge-9.517,1],[20,edge-13.088,-1]]){
    parlour(f,x,id)
    lobby(f,x+dx*2.536,id,id===20?'#293932':'#612f25')
    for(const u of [-.839,.811,2.513])bedroom(f,x+dx*u,.935)
  }
  for(const [i,x,hand] of [[18,-10.885,1],[19,-6.316,-1]]){
    const u=x-hand*.749
    lobby(f,x+1.273*hand,i,i===18?'#614939':'#37413d')
    f.opening({id:'room-'+i,kind:'sash',x:u,y:1.685,width:1.409,height:1.684,lights:2,rows:4})
    bedroom(f,u,1.255)
    dressHead(f,u,2.531,1.41,{body:'#9c4e34',key:'#ac633f',rise:.118})
  }
  for(const x of [edge-17.112,-8.539])spout(f,x,5.943)
  const roof=outline.map(([x,z])=>[x,eaves,z])
  const [A,B,C,D,E]=roof,P=[L,eaves+rise,-depth/2],Q=[R-depth/2,eaves+rise,-depth/2]
  roofPlanes(s,{faces:[...roofField([A,B,Q,P]),[B,C,Q],[C,D,Q],...roofField([D,E,P,Q])],
    thickness:.113,colour:cover})
  s.gable(L+.091,eaves,-depth/2,.182,rise,depth,wall)
  for(const u of [-8.92,.736,6.763])stack(s,u,eaves+rise,-depth/2,u===6.763?2:4,brick)
  rainwater(rear,eaves,L,R,[-9.328,1.076,10.425])
  // The five backs meet the northern edge of the footway. Follow
  // both legs at its kink and splay the end plot by Woodbine Place.
  const lane=x=>{
    const [a,b]=rear.survey(x,0),[u,v]=rear.survey(x,1)
    const slope=a< -265?2/12:4/25
    return (372-b-(a+265)*slope-1.097)/(v-b+(u-a)*slope)
  }
  const ends=[-11.965,-6.634,-.813,4.316,8.947,13.448]
  const gates=[]
  for(const [i,x] of [-9.761,-3.365,1.949,6.683,11.183].entries()){
    const hand=i%2?-1:1,door=x+hand*1.177,light=x-hand*.818
    rear.door({id:'yard-'+i,x:door,width:.917,height:2.143,kind:'boarded',paint:'#513e32'})
    for(const y of [1.562,4.517])rear.opening({id:'back-'+i+'-'+y,x:light,y,width:1.224,height:1.47,
      kind:'sash',lights:2,rows:4})
    gates.push([door,hand])
    flaggedPath(rear,door,.018,lane(door)+.171,1.023,.091,.024)
    yardPlot(rear,light,4.404,1.621,3.372,['frame','pear','low','frame','pear'][i])
  }
  yardRow(rear,ends.map((x,i)=>{
    const u=i?x:-10.371
    return [x,u,lane(u)]
  }),gates)
}
