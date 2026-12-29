import {run,face,pitch,pi,sides,stack,pediment} from '../../architecture/range.js'
import {throughPassage} from '../../architecture/passage.js'
import {projection} from '../../architecture/masonry/facetedBay.js'
import {diamondQuarries} from '../../architecture/craft/leaded.js'
import {archBand} from '../../architecture/geometry/stock.js'
import {revolve,samples} from '../../architecture/geometry/surfaces.js'
import {streetDormer} from '../../architecture/roofs/streetDormer.js'
import {retain} from '../../core/placement.js'
import {plot,range,waters,shoulders} from './queenFabric.js'
import {bath,red,stock,metal,brass,buff,slate,pine,blue,cream,oak,band,crown,drip,shop,sash} from './queenJoinery.js'

// Hare, 1896. NHLE 1047184 and Google Aug 2024 (303.80,336.69).
// Four transomed lights, three under a small pediment, two at the apex.
// The little roof belongs only to the corbelled corner facing the tower.
export function towerHouse(){
  const spec=plot('tower-house',[298.7,335.72],[305.35,333.15],11.84,10.81,3.01,bath,
    'NHLE 1047184. Oxford History, Tower House, Ballard (1915 directory, later postcard). Google Aug 2024.',
    {gableEnds:[1],endIds:{1:'carfax'},endDepth:{1:.91}})
  const {front:f,attic,ends,model}=range(spec,{hand:-1,flues:3,gable:{id:'attic',width:4.68,x:-.93,z:.047,rise:2.136}})
  const east=ends[1]
  function lattice(g,id,x,y,w,h,n,bars=0){
    g.opening({id,x,y,width:w,height:h,lights:n,bars,kind:'square',trim:buff})
    for(let j=0;j<n;j++){
      const l=x-w/2+j*w/n+.055,r=l+w/n-.11
      diamondQuarries(g,[[l,y-h/2+.043],[l,y+h/2-.043],[r,y+h/2-.043],[r,y-h/2+.043]],
        {z:-.054,pitch:.182,gauge:.008})
    }
    band(g,y-h/2-.074,buff,drip,w+.275,x)
    band(g,y+h/2+.062,buff,drip,w+.32,x)
  }
  lattice(f,'watch-room',-.94,5.899,3.112,2.16,4,1)
  lattice(f,'pediment',-.94,9.132,2.009,1.531,3)
  lattice(attic,'pair',0,11.604,.805,.627,2)
  pediment(f,-.94,9.996,1.329,.41,buff)
  const u=f.w/2-.856
  lattice(f,'stair',u,5.572,.586,1.349,1)
  // The rear two facets die into the two walls, with a continuous
  // moulded seat below the lattice and a projecting lead drip above.
  const z=-.403,r=1.274
  const plan=samples(4,t=>[u+r*Math.sin(pi*(t-.375)),z+r*Math.cos(pi*(t-.375))])
  const oriel=projection(f,plan)
  oriel.support({colour:bath,centre:[u,z],strips:[[[7.29,.485],[7.466,.772],[7.595,.925]],
    [[7.651,1],[7.689,1.021],[7.747,1]]]})
  const {leaves}=oriel.storey(model,{id:'turret',base:7.741,top:10.564,wall:bath})
  for(const [i,g] of leaves.entries())lattice(g,'lantern-'+i,0,9.123,.54,1.482,1)
  for(const y of [7.782,10.254])oriel.band(y,buff,crown)
  revolve(f,slate,[[10.535,1.478],[10.605,1.491],[10.716,1.282],[12.406,.104]],{
    x:u,z,steps:8,start:pi/8,faceted:true,caps:true})
  for(let j=0;j<8;j++){
    const a=(j+.5)*pi/4
    f.beam(u+1.297*Math.cos(a),10.715,z+1.297*Math.sin(a),u,12.553,z,.036,metal)
  }
  revolve(f,metal,[[12.296,.152],[12.481,.099],[12.524,.124],[12.596,.047],[13.366,.021]],{x:u,z,steps:16})
  f.ball(u,12.757,z,.09,.118,.09,brass)
  const a=f.w/2-1.051
  for(const [g,x,w,name] of [[f,0,f.w-.215,'A. BALLARD'],[east,2.506-east.w/2,5.012,'A. BALLARD']]){
    shop(g,{width:w,x,id:'ballard',name,tint:'#412e23',trade:'clock',style:'brass',
      depth:.723,top:3.429,displayOnly:g===east,entry:1,lights:g===east?2:3,stall:.768})
    const l=g===east?-.5*g.w+1.006:-a,r=g===east?-.5*g.w+4.725:a
    const p=(l+r)/2,radius=(r-l)/2
    g.aperture({x:p,width:2*radius,base:3.428,top:4.258,part:'fan'})
    g.box(p,3.84,-.188,2*radius,.831,.128,{inset:'#665341'})
    shoulders(g,p,3.448,radius,.681,4.258,.017,.18,bath)
    archBand(g,p,3.448,.035,radius,.681,.099,buff)
    const glass=[[l,3.427],...samples(42,t=>[p-radius*Math.cos(t*pi),3.448+.681*Math.sin(pi*t)]),[r,3.427]]
    diamondQuarries(g,glass,{z:-.074,pitch:.199,gauge:.014})
    band(g,4.157,buff,crown,g===f?g.w:5.072,x)
  }
  lattice(east,'little-stair',1.506-east.w/2,5.613,.647,1.312,1)
  lattice(east,'top-room',3.461-east.w/2,8.755,.892,1.818,1)
  waters(east,10.807,1)
}

// Two beds under the doors prevent a swinging leaf digging into
// the setts. The clear width is measured between the opened stiles.
export function coachDoors(f,section,name){
  const {x,width,height:h,depth:d}=section,r=width/2
  const g=retain(f,'carriage-door')
  for(const k of sides){
    const u=x+k*(r-.074),w=r-.022
    const leaf=face(g,u,-.274-w/2,k===1?-pi/2:pi/2)
    const n=Math.ceil(w/.143)
    for(let j=0;j<n;j++){
      const a=w*((j+.5)/n-.5)
      leaf.box(a,1.52,0,w/n-.003,2.86,.073,oak)
      leaf.box(a-w/n/2+.009,1.52,.038,.009,2.86,.006,metal)
    }
    for(const y of [.353,1.521,2.755]){
      g.box(u,y,-.274,.171,.056,.074,metal)
      leaf.box(0,y,.052,w,.066,.027,metal)
      for(let j=0;j<4;j++)leaf.cyl(w*(j/4-.375),y,.069,.012,.012,.011,metal,8,0,pi/2)
      leaf.cyl(k*w/2,y,.067,.041,.041,.173,metal,10)
    }
    const guard=x+k*(r+.026)
    revolve(g,metal,[[-.074,.145],[.084,.144],[.173,.116],[.582,.076],[.607,.088],[.656,.035]],{x:guard,z:.138,steps:14,caps:true})
    f.obstacle(guard,.132,.29,.294)
    f.obstacle(u,-.274-w/2,.148,w)
    f.box(x+k*(r+.099),1.437,.026,.196,3.193,.269,buff)
    band(f,2.836,bath,drip,.332,x+k*(r+.099),.132)
  }
  shoulders(f,x,2.94,r,.446,h+.028,.023,.219,bath)
  archBand(f,x,2.94,.09,r+.053,.491,.137,buff)
  for(let i=0;i<=4;i++){
    const z=-.189-i*(d-.378)/4
    g.box(x,h-.084,z,width,.17,.199,oak)
    for(const k of sides)g.beam(x+k*r,h-.66,z,x+k*(r-.504),h-.134,z,.102,oak)
    if(i===1||i===3){
      g.cyl(x,h-.265,z,.02,.02,.231,metal,8)
      g.cyl(x,h-.424,z,.104,.172,.307,{gas:cream},6)
      g.cyl(x,h-.249,z,.029,.204,.104,metal,6)
    }
  }
  for(let j=0;j<14;j++)f.box(x+width*((j+.5)/14-.5),h-.012,-d/2,width/14-.004,.024,d,oak)
  if(name)f.sign(name,x,3.689,.181,width+.549,.348,blue,cream)
}

// OBI pp.93–94, Fisher & Hobdell's 1878 work. Aug 2024 at
// (304.365,336.564): three windows each side of the canted centre,
// keyed white surrounds above pale brick, three small dormers.
export function threeCups(){
  const s=run(287.5,339.72,298.7,335.72),depth=12
  const spec=plot('three-cups',[287.5,339.72],[298.7,335.72],depth,10.946,3.253,stock,
    'Oxfordshire Buildings Index p.94, JOJ 12 Oct 1878. OS passage. Google Aug 2024, surviving upper floors.')
  const x=-.398,width=2.392
  const {front:f,rear,section,model}=throughPassage(s,spec,{id:'coachway',x,width,height:3.425,clearance:2.86,
    reveals:[{side:1,id:'inn',doors:[{id:'office',at:4.648,width:.944,height:2.063,kind:'panelled',
      fanlight:'square',fanHeight:.364,paint:blue}]},{side:-1,id:'west',doors:[{id:'store',at:8.473,width:1.058,
      height:2.141,kind:'boarded',paint:pine}]}]})
  coachDoors(f,section,'THREE CUPS HOTEL')
  const left=x-width/2-.205,right=x+width/2+.205
  shop(f,{id:'long',x:(left-s.w/2)/2,width:s.w/2+left,depth:.59,tint:'#66372b',trade:'confectioner',name:'T. H. LONG',
    top:3.535,entry:-1,stall:.692,lights:2,style:'brass'})
  shop(f,{id:'lipton',x:(right+s.w/2)/2,width:s.w/2-right,depth:.529,tint:pine,trade:'tea',name:'LIPTON LTD',entry:1,
    lights:3,awning:true,return:'bow'})
  for(const y of [3.948,7.077,10.603])band(f,y,bath,crown)
  for(const k of sides){
    const end=k<0?left:right,start=k*s.w/2,spacing=(start-end)/3
    for(let j=0;j<3;j++){
      const u=end+spacing*(j+.5)
      for(const [i,y,h] of [[1,5.602,2.181],[2,8.785,1.731]]){
        sash(f,'sash-'+i+'-'+k+'-'+j,u,y,Math.abs(spacing)*.682,h,1,2)
        band(f,y+h/2+.027,bath,drip,Math.abs(spacing)*.926,u)
        for(const t of sides){
          const a=u+t*Math.abs(spacing)*.387
          f.box(a,y,.013,.119,h+.132,.098,bath)
          f.box(a,y+h/2,.052,.209,.195,.141,bath)
        }
        sash(rear,'rooms-'+i+'-'+k+'-'+j,-u,y,1.004,h-.239,2,4)
      }
    }
    sash(rear,'yard-'+k,-(start+end)/2,1.718,1.652,1.544,3,3,{kind:'fixed'})
  }
  f.bay({id:'oriel',x,width:2.565,frontWidth:1.37,projection:.578,base:4.081,top:10.377,
    surround:bath,lights:2,aperture:.51,returnAperture:.561,rows:2,courses:[7.137],
    tiers:[{y:5.615,height:2.199},{y:8.819,height:1.721}],
    compose:bay=>bay.support({colour:bath,strips:[[[3.905,.696,.09],[3.997,.945,.872],[4.081,1]]]})})
  pediment(face(f,x,.579),0,6.785,1.304,.316)
  const dormers=[-3.958,x,3.736].map(u=>streetDormer(u,spec,{width:1.89}))
  pitch(s,0,spec.eaves,-6,s.w,depth,3.253,slate,stock,sides,[],dormers.map(p=>p.wing))
  dormers.forEach((p,i)=>p.build(model,f,i))
  for(const k of sides)stack(s,k*5.162,14.043,-6,3,red)
  for(let i=-17;i<=17;i++)f.box(i*.332,10.563,.108,.123,.19,.244,bath)
  waters(rear,spec.eaves)
}
