import {Color} from 'three'
import {streetRange} from '../../architecture/stoneRange.js'
import {material} from '../../architecture/materials.js'
import {joinedGable} from '../../architecture/gable.js'
import {openingContour,wallOpening} from '../../architecture/masonry/deepOpening.js'
import {mouldings} from '../../architecture/nearby.js'
import {pitchSection} from '../../architecture/roofs/cover.js'
import {retain} from '../../core/placement.js'
import {run,face,stack,brickHead,groundLevel,gradedSill,trim,iron,slate,oak,sides,pi} from '../../architecture/range.js'
import {houseWalls,light,eaves,kitchen,openGate} from './summertownSouthVillas.js'
import {path,bed,gravel,lawn} from '../../landscape/cover.js'
import {gardenHedge} from '../../landscape/v2/hedges.js'

const red='#994b36',paper='#eadfc6',yellow='#c89d6e',tile='#7f453b'
const period='1905'
const source='OS North Ward SP505075, North Oxford Victorian Suburb appraisal pp.34–35 figs 25–27. Kelly 1911 pp.242–243 for turns.'
const inferred='Porch depth, colours, rear stair and scullery heights, concealed party faces.'

// The painted lining is visible between red archivolt and recessed
// door. Rolfe's two arches meet on a single post. Sharing the spring
// across both openings matters more here than centring it on the leaf.
function porch(f,id,x,paint,rolfe,tint,plain){
  const sill=gradedSill(f,x,1.12,.138),z=plain?-.246:-.399
  const span=plain?1.152:1.381,base=sill-.021,spring=sill+1.945
  const top=plain?sill+2.474:spring+.831
  f.aperture({part:id,x,width:span,base,top})
  const door=f.elevation(id+'-recess',face(f,x,z),{width:span,base,top,skin:true,
    wall:material('wood',rolfe?'#864631':'#634634')})
  door.door({id:'entry',x:0,width:.934,sill,height:2.039,paint,trim:paper,
    fanlight:'square',fanHeight:plain?.309:.354})
  f.box(x,sill-.077,z/2+.064,span+.051,.153,-z+.357,'#bead92')
  if(plain){
    brickHead(f,x,top,span)
    return
  }
  const u=face(f,x,.024),cut=openingContour({width:span-.11,sill:base,head:spring+.655,
    rise:.655,pointed:rolfe,steps:7})
  const inside=openingContour({width:span-.159,sill:base,head:spring+.611,rise:.611,pointed:rolfe,steps:7})
  const dress=new Color(rolfe?red:paper),lining=new Color('#d2c2a6')
  wallOpening(u,{width:span+.008,base,top,depth:.386,front:new Color(tint),lining,
    layers:[{depth:0,cut},{depth:.071,cut:inside,colour:dress},{depth:.386,cut:inside}]})
  const draw=mouldings(u,640)
  for(let j=1;j<cut.length-2;j++){
    const [a,b]=cut[j],[A,B]=cut[j+1]
    draw(dress,[a,b,.013],[A,B,.013],[A*1.157,spring+(B-spring)*1.182,.013],[a*1.157,spring+(b-spring)*1.182,.013])
  }
  for(const k of sides)u.box(k*.651,spring,.026,.174,.117,.192,paper)
}

// Fig.25 and Kingston looking east (-451.53,-1054.23), March 2026.
// Two quite different hips. A deep tiled cap over the parlour, then
// a small triangular hood over three lights let into the roof slope.
// Keep the overhanging hood and the sloping cheeks out of the glass.
function rolfeHood(x,h,d,r){
  const {fall,thickness}=pitchSection(d,r)
  const z=.232,top=h+1.608
  const run=(top-h+thickness/2+.611)/fall+z
  return {x,y:top+thickness,z:z+.222-run/2,width:run+.444,depth:2.15,rise:.611,yaw:pi/2,hip:[.884,0]}
}

function rolfeBay(f,id,x,h,d,r){
  const projection=1.03
  f.bay({id,x,width:2.42,frontWidth:2.047,projection,base:-.417,top:2.747,
    y:1.747,height:1.631,lights:3,returnLights:1,rows:2,plinth:red,surround:paper,
    courses:[.734,2.747],roof:{y:2.852,out:.101,colour:tile,
      ridge:[[-.295,3.784,0],[.295,3.784,0]],hip:{width:.071,material:'#aa775a'}}})
  f.block(x,.515,2.245,1.03,false)
  const width=1.856,z=.232,base=h-.091,top=h+1.608
  const dorm=f.elevation(id+'-hood',face(f,x,z),{width,base,top,wall:material('wood',paper),skin:true})
  for(let j=-1;j<=1;j++){
    light(dorm,'casement-'+j,j*.568,h+.693,.502,1.228,1,'casement',2)
    dorm.box(j*.568,h+1.469,.019,.518,.191,.071,'#7c4436')
  }
  const run=(top-h)*d/(2*r)+z,draw=mouldings(dorm,640),cheek=new Color('#856b52')
  for(const k of sides){
    const u=k*width/2
    draw(cheek,[u,base,0],[u,top,0],[u,top,-run],[u,base,-z])
    dorm.box(u,h+.735,.008,.085,1.704,.124,paper)
  }
  dorm.box(0,top-.02,.079,2.143,.101,.279,oak)
}

function returnLight(f,id,x,y,w,h){
  light(f,id,x,y,w,h,2,'sash',4)
  brickHead(f,x,y+h/2,w)
}

// Narrow frontages turn in pairs. The red gables at Southmoor Place
// (April 2026, -532.39,-994.36) carry three attic lights, not one
// large dormer. The string continues across the bay between storeys.
function southmoorHead(host,id,x,w,endPair){
  const width=endPair?w*.776:Math.min(w*.649,Math.min(w*.509,2.796)+.459)
  const rise=Math.min(host.roof.rise*.867,width*.629)
  return joinedGable(host,{id:id+'-head',x,z:1.104,width,base:host.eaves-.396,rise,coping:trim})
}

function southmoorBay(f,id,x,w,h,wall,head,grand,endPair){
  const high=!!head
  const width=endPair?w*.689:Math.min(w*.509,grand?3.24:2.796),depth=high?1.083:.938
  const tiers=[{y:1.746,height:1.748}]
  if(high)tiers.push({y:h-1.624,height:1.617})
  const top=high?h-.396:2.939
  f.bay({id,x,width,frontWidth:width*(high?.781:.637),projection:depth,
    base:-.492,top,tiers,lights:high?3:2,rows:2,returnLights:1,plinth:wall.tint,
    surround:paper,courses:high?[3.107,top]:[top],
    roof:high?undefined:{y:3.022,out:.071,ridge:[[0,3.469,0]],colour:slate}})
  f.block(x,depth*.5,width*.857,depth,false)
  if(!high)return
  const end=head.build(f),span=end.w,rise=head.wing.rise
  const g=retain(end,'bay-soffit')
  g.box(0,top-.027,-depth/2,span+.121,.112,depth+.154,material('wood',paper))
  for(const k of sides){
    g.box(k*(span/2-.084),top+.198,-depth/2,.168,.396,depth,wall)
    g.beam(k*(span/2-.13),top-.085,-.076,k*width*.457,top-.275,-.331,.096,material('wood',paper))
  }
  for(let i=-1;i<=1;i++){
    const height=i?Math.min(1.09,rise*.434+.28):1.279
    light(end,'attic-'+i,i*span*.173,h-.281+height/2,span*.151,height,1,'sash',2)
  }
  end.box(0,h-.348,.052,span*.597,.143,.285,trim)
}

function boundary(f,x,w,entry,k,setback,rolfe,plain,hedged){
  if(setback<=.75)return
  const g=face(f,x,setback),v=entry-x,colour=material('brick',rolfe?'#ab6c47':red)
  path([f.survey(entry,.12),f.survey(entry,setback+.056)],1.091)
  const h=rolfe?.588:.692,ground=groundLevel(g,0,0)
  const l=k<0?v+.698:-w/2,r=k<0?w/2:v-.698,mid=(l+r)/2
  g.box(mid,ground+h/2-.261,0,r-l,h+.522,.23,colour)
  g.obstacle(mid,0,r-l,.222)
  if(rolfe){
    g.cyl(mid,ground+h,0,.151,.151,r-l,red,8,pi/2)
    g.box(mid,ground+h-.158,.02,r-l,.076,.231,yellow)
  }else g.box(mid,ground+h+.051,0,r-l,.105,.288,trim)
  for(const sign of sides){
    const post=v+sign*.708
    g.box(post,ground+.335,0,.235,1.346,.298,colour)
    g.box(post,ground+1.059,0,.315,.115,.371,rolfe?red:trim)
  }
  if(setback>1.44){
    openGate(g,v-k*.575,0,k,plain)
    g.box(-w/2,ground+.104,-setback/2,.133,.976,setback,colour)
  }
  // Inferred planting behind the coping. Keep the turned gate leaf,
  // posts and gravel walk open, including on the centre-entry houses.
  if(hedged||setback>2.5){
    const inset=hedged?.22:.36
    const left=l+(k<0?.31:inset),right=r-(k>0?.31:inset)
    if(right-left>.52)gardenHedge([g.survey(left,-.56),g.survey(right,-.56)],
      hedged?1.32:plain?.97:1.13,.57)
  }
  if(!plain&&!rolfe){
    const rails=retain(g,'coping-rail')
    rails.box(mid,ground+1.062,0,r-l,.042,.049,iron)
    const n=Math.ceil((r-l)/.209)
    for(let i=0;i<n;i++)rails.box(l+(i+.5)*(r-l)/n,ground+.948,0,.028,.422,.028,iron)
  }
}

export function kingstonRange(street,a,b,A,B,n,d,h,style,c,setback,yard){
  const f=run(a,b,A,B),w=f.w/n,rolfe=style==='rolfe',double=style==='double',plain=style==='plain'||double
  // The isolated pair facing the mouth of Southmoor Place has
  // two stacks over the party wall but no front doors in the gap
  // between the two bows. Both drives turn down the outer flanks.
  const endPair=style==='flank-pair',high=endPair||style==='gable'
  const grand=style==='villa',r=rolfe?4.067:high?3.14:2.32
  const wall=material(c==='#e4d8bd'?'render':'brick',c)
  const id=street+'/'+Math.round(-a*10)+'-'+Math.round(-b*10)
  // Plantation drops towards the canal. Carry the foundations through
  // the full downhill run, including the threshold of the end house.
  const gableBase=Math.min(-1.42,...sides.map(k=>groundLevel(f,k*f.w/2,-d)-.456))
  const host={...houseWalls(f,plain?[]:sides),id,depth:d,eaves:h,wall,gableBase,
    roof:{kind:'pitched',rise:r,cover:rolfe||high?tile:slate},period,source,inferred}
  const plots=Array.from({length:n},(_,i)=>{
    const x=w*(i+.5-n/2),k=i%2?-1:1
    const entry=double?x:x+k*(w/2-.845),u=endPair?x:x-k*Math.min(.842,w*.162)
    const head=high&&w>=4.14?southmoorHead(host,'house-'+(i+1)+'-bay',u,w,endPair):null
    return {x,k,i,entry,u,head}
  })
  if(rolfe||high)host.roof.crossings=plots.flatMap(({head,u})=>rolfe?[rolfeHood(u,h,d,r)]:head?[head.wing]:[])
  const {front,rear,ends}=streetRange(host,f)
  const drainage=[-f.w/2+.115]
  if(setback>1)bed(f,0,setback/2,f.w,setback,gravel)
  if(yard>1)bed(f,0,-d-yard/2,f.w,yard,lawn)
  for(const {x,k,i,entry,u,head} of plots){
    const name='house-'+(i+1)
    const paint=rolfe?'#732f27':plain?oak:'#354944'
    const facade=plain||w<4.14
    if(endPair){
      const end=ends[-k],station=k*d*.263
      end.door({id:'entrance',x:station,width:1.011,height:2.166,sill:gradedSill(end,station,1.16,.161),
        fanlight:'round',fanHeight:.534,paint})
      path([end.survey(station,.098),end.survey(station,.653),end.survey(k*(d/2+setback),.653)],1.04)
    }else porch(front,name,entry,paint,rolfe,c,facade)
    if(double){
      for(const side of sides)for(const y of [1.678,h-1.413])
        returnLight(front,name+'-room-'+side+'-'+y,x+side*w*.291,y,1.358,1.65)
      returnLight(front,name+'-landing',x,h-1.413,.997,1.65)
    }else if(rolfe)rolfeBay(front,name+'-bay',u,h,d,r)
    else{
      if(facade)returnLight(front,name+'-parlour',u,1.644,1.183,1.594)
      else southmoorBay(front,name+'-bay',u,w,h,wall,head,grand,endPair)
      const y=h>7.94?4.79:Math.min(h-1.283,4.901)
      if(!high)returnLight(front,name+'-bedroom',u,y,1.219,1.437)
      if(w>4.39&&!endPair)returnLight(front,name+'-landing',entry,y,.921,1.341)
      if(h>8)for(const [j,t] of [entry,u].entries())returnLight(front,name+'-upper-'+j,t,h-1.184,.978,1.249)
    }
    if(k===1){
      const paired=i+1<n,station=paired?x+w/2:x-w*.237
      if(!facade&&paired&&!endPair){
        const pier=retain(front,'porch-column')
        pier.cyl(station,1.025,.066,.083,.107,2.17,rolfe?red:trim,8)
        for(const y of [.241,2.103])pier.box(station,y,.073,.289,.17,.291,paper)
      }
      if(endPair){
        for(const j of sides)stack(f,j*.728,h+r-.257,-d/2,2,red)
      }else stack(f,station,h+r-.343,-d/2,rolfe?4:3,red)
      if(rolfe)for(const t of [.36,.91])f.box(station,h+r+t,-d/2,1.79,.152,.79,yellow)
    }else if(i<n-1)drainage.push(x+w/2)
    const wing=yard>4&&w>4
    light(rear,name+'-rear',-x-k*w*.243,1.592,1.108,1.435,2,'sash',4)
    if(!rolfe)light(rear,name+'-rear-room',-x-k*w*.243,Math.min(h-1.176,4.657),1.1,1.332,2)
    if(h>8)light(rear,name+'-rear-top',-x,h-1.142,1.174,1.294,2)
    if(wing){
      const axis=x-k*w*.241,width=w*.484
      const length=Math.min(2.44+(i%3)*.817,yard-.86)
      const ridge=kitchen(f,id+'/'+name,{x:axis,width,depth:d,length,h:rolfe?2.649:3.09,host:h,
        wall,hand:k,cover:slate,period,source,inferred})
      // The stair looks over the ridge, on the side opposite the
      // bedroom. Low rows and tall return roofs do not admit a light.
      const space=h-.448-ridge-.29
      if(space>1.01&&!rolfe){
        const height=Math.min(1.286,space)
        returnLight(rear,name+'-stairs',-axis,ridge+.29+height/2,.841,height)
      }
    }else{
      const u=-x+k*w*.258
      const sill=gradedSill(rear,u,.91,.127)
      rear.door({id:name+'-back',x:u,sill,width:.91,height:2.062,paint:oak,kind:'boarded'})
      rear.box(u,sill-.241,.121,1.123,.482,.418,material('ashlar','#a69780'))
    }
    if(endPair){
      const z=setback,foot=groundLevel(f,x,z)
      const rail=retain(f,'roundel-rail')
      f.box(x,foot-.133,z,w,.903,.241,wall)
      f.box(x,foot+.353,z,w,.093,.29,trim)
      f.obstacle(x,z,w,.246)
      for(const y of [.501,1.021])rail.box(x,foot+y,z,w,.046,.059,iron)
      for(let j=0;j<11;j++){
        const u=x+w*((j+.5)/11-.5)
        for(let n=0;n<8;n++){
          const t=n*pi/4,T=t+pi/4
          rail.beam(u+.254*Math.cos(t),foot+.76+.247*Math.sin(t),z,
            u+.254*Math.cos(T),foot+.76+.247*Math.sin(T),z,.029,iron)
        }
      }
    }else boundary(f,x,w,entry,k,setback,rolfe,plain,rolfe&&i%4===0)
  }
  if(!plain)for(const k of sides){
    const end=ends[k]
    for(const y of [1.76,4.74])light(end,'room-'+y,k*d*.147,y,1.016,1.433,2)
    end.course({y:3.31,height:.122,depth:.145,material:yellow})
  }
  if(rolfe||high){
    const levels=rolfe?[.562,1.067,2.321,2.958,3.241]:[.661,3.167,h-.529]
    for(const y of levels)front.course({y,height:rolfe?.087:.144,depth:.096,material:rolfe?red:yellow})
  }
  eaves(front,h,drainage)
  eaves(rear,h,[-rear.w/2+.136])
  return {id,f,w,plots}
}
