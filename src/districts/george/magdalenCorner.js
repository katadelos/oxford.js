import {mitredRange} from '../../architecture/mitredRange.js'
import {facade} from '../../core/facade.js'
import {stoneBalustrade} from '../../architecture/balustrade.js'
import {revolve} from '../../architecture/geometry/surfaces.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {face,sides,stack,pi} from '../../architecture/range.js'
import {recessedShop} from '../../architecture/shopfront.js'
import {rosette,garland} from '../../architecture/ornament/relief.js'
import {light,ledge,dress,putty,grey,cornice,fillet,old,pier} from '../../union/streetFabric.js'

// Taunt, POX0104064, 1907, looking north from Ship Street. Three
// projecting tiers and the smaller drum with a scrolled cornice above
// the balustrade. The corner frames continue above the shop's plate.
function turret(f,stone){
  const r=1.981,apothem=r*Math.cos(pi/8),span=2*r*Math.sin(pi/8)
  const centre=face(f,1.103-f.w/2,-1.016)
  const turn=(shape,colour=stone)=>revolve(centre,reliefColour(colour),shape,
    {start:pi/8,steps:8,faceted:true,caps:true,range:1600})
  turn([[3.47,1.258],[3.544,1.558],[3.676,1.784],[3.827,1.972],[3.917,2.227],[4.016,2.227]])
  for(let j=-3;j<=4;j++){
    const a=j*pi/4
    const p=face(centre,apothem*Math.sin(a),apothem*Math.cos(a),a)
    if(j>=-2&&j<=0){
      p.cut=facade(p,span,13.32,3.997,stone,.401)
      const side=f.elevation('turret-'+j,p,{width:span,base:3.997,top:13.32})
      for(const [i,y] of [5.317,8.649,11.982].entries()){
        light(side,'light-'+i,0,y,1.133,i===2?1.821:2.249,2,'sash',2,putty,
          {drape:i===1?'#775341':'#bba988',blind:i===0?.211:0})
        for(const k of sides)side.box(.644*k,y,.061,.113,2.442,.169,dress)
      }
    }else p.box(0,8.644,-.202,span,9.362,.404,stone)
    p.box(0,14.074,-.175,span,1.34,.35,dress)
    p.box(0,14.163,.008,.878,.566,.022,old)
    for(const k of sides)p.beam(0,14.654,.092,k*.731,14.262,.092,.115,stone)
    rosette(p,{y:14.134,z:.026,colour:stone,size:.39})
  }
  for(const y of [6.633,9.926,13.121,14.625])
    turn([[y,1.968],[y+.075,2.114],[y+.183,2.114],[y+.28,2.245],[y+.379,2.245],
      [y+.42,2.074],[y+.663,1.971]],dress)
  turn([[15.01,2.241],[15.3,2.102],[15.763,1.859],[16.228,1.486],[16.879,.831],
    [17.277,.377],[17.481,.112]],grey)
  centre.cyl(0,17.784,0,.023,.057,1.134,'#534c3c',10)
  centre.ball(0,18.034,0,.112,.125,.112,old)
}

// Nos 1–2, Magdalen Street, returning into No.2 George Street.
// Bidwells, Nos 3–4, fig.13 (OHC 1911) shows the end of the shoe shop:
// plate case beneath a pedimented three-light group, taller order and
// small paired sashes above the cornice. Continue that section around
// the lost corner. The north edge dies into the old Music Rooms.
export function boots(){
  const a=[245,91.6],b=[239.51,78.63],c=[237.8,94.48]
  const w=Math.hypot(a[0]-b[0],a[1]-b[1]),depth=((c[0]-a[0])*(b[1]-a[1])-(c[1]-a[1])*(b[0]-a[0]))/w
  const h=13.673,paint='#233d36',stone=material('ashlar','#c8b79d')
  const {front,ends}=mitredRange({id:'george/2',period:1900,from:a,to:b,depth,eaves:h,
    leftReturn:true,leftBoundary:c,rightBoundary:[229.757,81.599],wall:stone,frontDepth:.753,
    endDepth:{'-1':.738},roof:{rise:2.312,cover:grey},
    source:'Kelly 1896/7, Oxford History. Taunt POX0104064 (1907). Bidwells Nos 3–4 Magdalen Street fig.13 (OHC 1911).',
    inferred:'George Street wrap, hip, centres, heights and shop joinery.'})
  turret(front,stone)
  for(const f of [front,ends[-1]]){
    const main=f===front,n=main?3:1,step=(f.w-2.617)/n,start=(main?2.617:0)-f.w/2
    stoneBalustrade(f,{stations:Array.from({length:n+1},(_,i)=>start+.229+(step*n-.458)*i/n),
      z:-.078,bed:()=>h-.013,stone,cap:dress,pierWidth:.406,collision:false})
    recessedShop(f,{id:'case',setback:.562,shop:{name:'FREEMAN, HARDY & WILLIS',entry:main?0:-1,
      tint:paint,trade:'boots',font:'roman',style:'iron',spacing:.51,lights:main?2:1}})
    for(const k of sides){
      const x=k*(f.w/2-.173)
      f.box(x,1.652,.015,.355,3.896,.45,old)
      f.box(x,3.331,.105,.408,.746,.424,dress)
      rosette(f,{x,y:3.322,z:.316,size:.307,colour:old})
    }
    for(const [y,profile] of [[3.688,cornice],[6.92,fillet],[7.088,fillet],[10.128,cornice],
      [10.763,fillet],[13.288,cornice]])ledge(f,0,y,f.w+.224,profile,.029)
    for(let j=0;j<=n;j++){
      const x=start+j*step+(j===0?.22:j===n?-.22:0)
      pier(f,x,4.016,6.081,.381,.173)
      for(const k of [-1,0,1])f.box(x+k*.091,7.142,.176,.03,5.426,.031,stone)
      for(const y of [7.122,9.904])ledge(f,x,y,.492,fillet,.169,dress,.182)
      f.box(x,12.032,.049,.422,2.638,.176,dress)
    }
    for(let i=0;i<n;i++){
      const x=start+(i+.5)*step
      for(const k of [-1,0,1])light(f,'salon-'+i+'-'+k,x+k*.862,5.292,.763,2.031,1,'sash',2,
        putty,{drape:'#734e3e'})
      for(const k of sides){
        const u=x+k*.686
        light(f,'rooms-'+i+'-'+k,u,8.628,1.107,2.334,1,'sash',2,putty,
          {blind:(i+k)%3===0?.291:0})
        light(f,'loft-'+i+'-'+k,u,11.995,.986,1.767,2,'sash',3,putty)
      }
      f.box(x,6.382,.136,2.987,.147,.364,dress)
      ledge(f,x,6.412,2.992,fillet,.271,dress,.296)
      f.gable(x,6.535,.104,.312,.424,1.755,dress,Math.PI/2)
      for(const k of sides)f.beam(x+k*.927,6.517,.281,x,6.996,.281,.078,old)
      garland(f,{x,y:10.736,z:.064,width:1.742,drop:.217,count:11,colour:dress})
    }
  }
  stack(front,3.854,h+2.081,-depth/2,4,material('brick','#9c6447'))
}
