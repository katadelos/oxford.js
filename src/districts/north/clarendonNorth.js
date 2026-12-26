import {material} from '../../architecture/materials.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {run,face,stack,pi,trim,cream,oak,iron,slate,sides} from '../../architecture/range.js'
import {ironwork} from '../../architecture/railings.js'
import {crossGable} from '../../architecture/gable.js'
import {carving} from '../../architecture/ornament/relief.js'

// Kelly's Oxfordshire 1911 p.243, LITTLE CLARENDON ST., north side.
// The OS north sheet fixes the breaks and the lengths of rear additions.
// Numbers between the two courts and the division of Argyle's double
// premises are readings of the plan against the directory, not labels on it.
const red=material('brick','#a2523c'),stock=material('brick','#997459')
const buff=material('brick','#b39973'),tile=material('tile','#824e40')
const fitting=ornament=>({ornament})
const green='#244737',blue='#2c414b',wine='#612e29'

function sash(f,id,x,y,width,height,lights=3,rows=4){
  f.opening({id,x,y,width,height,kind:'sash',lights,rows})
}

function entrance(f,x,paint=green){
  f.door({id:'house',x,width:.94,height:2.12,sill:.11,paint,trim,fanlight:'square',fanHeight:.36})
}

function house(f,k){
  const x=k*(f.w/2-.91)
  entrance(f,x)
  sash(f,'parlour',-.68*k,1.66,1.22,1.66)
  for(const a of [x,-.68*k])f.box(a,2.67,.022,1.41,.19,.13,trim)
}

// The rear room leaves one side of the plot open. Carry the back sash
// on to its end, with the kitchen door on the yard side.
function outshot(rear,id,length,k){
  const width=Math.min(3.36,rear.w*.61),height=5.41
  const plane=face(rear,k*(rear.w-width)/2,length)
  plane.w=width
  const {front,ends}=streetRange({id:id+'/wing',depth:length,eaves:height,
    period:1911,source:'OS north sheet, rear projection',inferred:'Section and yard openings',
    wall:stock,roof:{rise:1.24,cover:slate},gableEnds:[-k]},plane)
  sash(front,'upper',0,4,1.04,1.27)
  const yard=ends[-k]
  entrance(yard,length/2-.96,oak)
  for(let i=0;i<Math.floor(length/3);i++)sash(yard,'upper-'+i,-length/2+1.6+3*i,3.94,1,1.34,2)
}

// The cases are inferred from the trades unless a plate is specified.
// Leave the right-hand entrance clear of the counter and the hanging rail.
function butcher(f,name,number){
  f.shop({name,number,entry:1,style:'iron',tint:wine,return:'square',lights:2})
  const w=f.w-1.97
  f.box(-.59,.79,.35,w,.19,.42,fitting(cream))
  f.box(-.59,2.37,.39,w,.044,.046,fitting(iron))
  const count=Math.floor(w/.61)
  for(let i=0;i<count;i++){
    const x=-.59+w*((i+.5)/count-.5)
    // Group pairs of hanging joints either side of a gap. Trussed
    // rolls and chops lie flat on the marble slab below them.
    if(i%3!==1){
      const drop=i%3?.34:.207
      f.cyl(x,2.37-drop/2,.39,.014,.014,drop,fitting(iron),6)
      f.cyl(x,2.218-drop,.39,.044,.126,.32,fitting('#d7b192'),8)
      f.ball(x,2.01-drop,.39,.157,.224,.127,fitting('#9d5342'))
    }
    if(i%2){
      for(const k of [-1,0,1])f.box(x+.149*k,.961,.371,.132,.153,.269,fitting('#b56854'),0,.18)
    }else{
      f.cyl(x,1,.366,.123,.123,.438,fitting('#9f453a'),10,pi/2)
      for(const k of sides)f.cyl(x+k*.111,1,.366,.128,.128,.019,fitting(cream),10,pi/2)
    }
  }
}

function fruit(f,number,name,tint){
  f.shop({name,number,entry:1,return:'square',lights:1,tint})
  const w=f.w-1.86,x=-.59
  // POX0033581 (1920), Jenkins: six top lights over a single plate,
  // lamp against the glass, a bank of shallow trays with pale tickets.
  const count=number===9?6:4
  for(let i=1;i<count;i++)f.box(x+w*(i/count-.5),2.74,.617,.039,.32,.063,fitting(tint))
  for(let j=0;j<3;j++){
    const y=.7+.258*j,z=.51-j*.137
    f.box(x,y,z,w,.061,.155,fitting(oak))
    for(let i=0;i<count;i++){
      const a=x+w*((i+.5)/count-.5),colour=['#b07835','#a19852','#894c3c'][(i+j)%3]
      for(const k of [-1,0,1])f.ball(a+k*.135,y+.094,z,.073,.074,.068,{ornament:colour})
      f.box(a,y+.195,z+.063,.125,.082,.014,fitting(cream))
    }
  }
  if(number===9){
    f.cyl(x,2.72,.781,.015,.015,.51,fitting(iron),8)
    f.cyl(x,2.49,.781,.147,.075,.12,fitting(iron),8)
    f.cyl(x,2.38,.781,.087,.063,.134,fitting(cream),8)
  }
}

function safety(f){
  const frame=carving(f,{x:-.6,y:1.07,z:.39,colour:'#b2a389',range:38})
  for(const x of [-.57,.57]){
    const rim=Array.from({length:20},(_,i)=>[x+.35*Math.cos(i*pi/10),.35*Math.sin(i*pi/10),0])
    frame.tube(rim,.026,{loop:true})
    for(let i=0;i<10;i+=2)frame.tube([rim[i],rim[i+10]],.007)
  }
  const rear=[-.57,0,0],seat=[-.2,.54,0],hub=[-.046,0,0],head=[.414,.524,0]
  frame.tube([rear,seat,head,hub,rear],.023)
  frame.tube([seat,hub],.021)
  frame.tube([[.57,0,0],head,[.39,.64,0],[.5,.68,0]],.023)
  frame.tube([[-.32,.57,0],[-.11,.57,0]],.047)
}

function duke(f){
  // POX0105547 (1968): very narrow fascia over the three-part sash,
  // the fanlit door tight against the next shop. Pubwiki 1911 census,
  // no. 5 Hudson. Later brewer's enamel and portrait omitted.
  entrance(f,f.w/2-.85,wine)
  const x=-.661
  for(const k of [-1,0,1])sash(f,'bar-'+k,x+.632*k,1.67,k?.406:.795,1.74,1,2)
  f.box(x,2.632,.067,2.13,.172,.221,trim)
  f.sign('DUKE OF CAMBRIDGE',x,2.928,.117,2.03,.328,wine,cream)
  for(const k of sides)f.cyl(x+k*.505,1.692,.092,.044,.058,1.78,fitting(trim),10)
}

// Opposing ridges at both ends; a lower, brick-faced pair of peaks
// between them. The pale panels stop at the heads of the top sashes.
function peak(f,eaves,rise,depth,timber){
  const width=f.w-.08,wall=timber?material('render','#ddd6c4'):red
  crossGable(f,'gable',{x:0,width,eaves,rise,depth,wall,cover:tile,z:.086,coping:timber?oak:trim})
  if(timber){
    f.box(0,eaves,.11,width,.139,.168,oak)
    for(let i=-3;i<=3;i++){
      const x=width*i/8,h=rise*(1-2*Math.abs(x)/width)
      f.box(x,eaves+h/2,.114,.089,h,.126,oak)
    }
  }
}

// POX0104484. The right-hand post meets the blank flank beneath
// Leach’s stack. The court wall on the left takes the other hinge.
// The leaves are shown folded back. Their boarding is conjectural.
function eastCourt(){
  const gate=run(5.05,-384.51,8.48,-386.69)
  const half=gate.w/2
  for(const k of sides){
    gate.box(k*(half-.086),1.68,0,.172,3.69,.197,oak)
    gate.obstacle(k*(half-.086),0,.18,.2)
    const leaf=face(gate,k*(half-.246),-.08,pi/2)
    const span=half-.18
    leaf.box(span/2,1.36,0,span,2.56,.081,'#544635')
    leaf.obstacle(span/2,0,span,.086)
    for(const y of [.32,2.37])leaf.box(span/2,y,-k*.064,span,.129,.052,oak)
    leaf.beam(.08,.32,-k*.064,span-.08,2.37,-k*.064,.117,oak)
  }
  for(const y of [2.73,3.51])gate.box(0,y,0,gate.w,.14,.182,oak)
  for(let i=-2;i<=2;i++)gate.box(i*.66,3.12,0,.038,.68,.04,iron)
}

export function clarendonNorth(){
  // One frame and one cut shell per plot. Stations along a common
  // frontage are metres from the western end, including the last pier.
  function row(from,to,source){
    const [a,b]=from,[A,B]=to,length=Math.hypot(A-a,B-b)
    const station=t=>[a+(A-a)*t/length,b+(B-b)*t/length]
    let left=0
    return (no,end,depth,eaves,rise,wall,axes,{wing=0,gable=0,cover=slate,pots=3,corner=false}={})=>{
      const right=end??length,width=right-left
      const id='little-clarendon/'+no
      const {front:f,rear,ends}=streetRange({id,from:station(left),to:station(right),
        period:1911,source:'Kelly 1911 p.243; OS north sheet; '+source,
        inferred:'Heights, plot attribution, roof sections, shop lettering, colours and stock',
        depth,eaves,wall,roof:{rise,cover},gableEnds:corner?[-1]:undefined})
      left=right
      const high=eaves>8
      for(const [i,u] of axes.entries()){
        const tall=wall===red&&high
        const y=high?5.16:eaves-1.31
        sash(f,'first-'+i,u,y,1.07,high?1.89:1.46,tall?2:3,tall?2:4)
        if(high)sash(f,'second-'+i,u,eaves-1.274,1.03,1.5,tall?2:3,tall?2:4)
        if(tall){
          for(const k of sides)f.beam(u+.638*k,y+.996,.045,u,y+1.12,.045,.166,'#793e30')
          f.box(u,y+1.108,.077,.145,.286,.174,fitting('#ac694c'))
        }else f.box(u,y+(high?1.047:.833),.032,1.347,.171,.144,trim)
      }
      if(gable)peak(f,eaves,Math.abs(gable),depth/2+.15,gable<0)
      if(pots)stack(face(f,-width/2+.414,-depth/2,pi/2),0,eaves+rise-.274,0,pots,wall)
      const v=wing?-Math.sign(wing)*width*.294:0
      sash(rear,'first',v,high?4.83:Math.min(4.19,eaves-1.08),1.02,1.42)
      if(high)sash(rear,'second',v,eaves-1.41,1.02,1.26)
      if(wing)outshot(rear,id,Math.abs(wing),Math.sign(wing))
      else entrance(rear,0,oak)
      if(corner){
        const end=ends[-1]
        for(const k of sides)for(const y of [4.87,7.55])sash(end,'side-'+k+'-'+y,k*1.41,y,1.12,1.61)
        // Kelly p.258, grocer immediately before the street, also
        // Leicester p16445coll4/49359 p.302 for the spelling.
        end.shop({number:127,name:'SOLLOWAY MAJOR & CO.',trade:'tea',entry:1,tint:green})
      }
      return f
    }
  }
  // POX0104485, Minn looking towards Walton, 10 July 1921. A marked
  // jump in scale behind the low cottages. West Area Planning Committee
  // 14 March 2017 pp.60–65: red brick three-storey nos.25–31.
  const west='POX0104485 and Oxford WAPC 14 March 2017 pp.60–65'
  const library=row([-68.77,-341.7],[-56.1,-348.1],west)(
    32,null,6.3,8.87,2.33,red,[-5.48,-2.85,.26,2.84,5.47],{corner:true})
  library.shop({x:2.84,width:8.31,name:"EVERY MAN'S LIBRARY",number:32,trade:'books',entry:0,tint:green})
  entrance(library,-2.62)
  sash(library,'west',-5.28,1.8,1.39,1.91)

  const shops=row([-54.71,-348.83],[-37.37,-359.05],west)
  shops(31,4.59,6.84,9.54,2.57,red,[-1.03,1.03],{gable:2.43,cover:tile})
    .shop({name:'J. MAILING',number:31,trade:'boots',entry:1,tint:oak})
  shops(30,9.41,6.84,9.54,2.57,red,[-1.15,1.15],{cover:tile})
    .shop({name:'J. R. MORRIS',number:30,trade:'confectioner',tint:wine,entry:-1,return:'bow'})
  shops(29,15.12,6.84,9.54,2.57,red,[-1.29,1.29],{cover:tile})
    .shop({name:'H. LEWIS',number:29,trade:'cigars',tint:green,lodging:true,return:'square'})
  const cycle=shops(28,null,6.84,9.54,2.57,red,[-1.12,1.12],{gable:2.43,cover:tile})
  cycle.shop({name:'HEWLETT & SON',number:28,trade:'cycles',entry:1,tint:blue})
  safety(cycle)

  const high=row([-36.19,-359.74],[-21.03,-368.44],west)
  high(27,5.76,9.84,9.83,2.89,red,[-1.38,1.38],{wing:10.48,cover:tile})
    .shop({name:'A. GREEN',number:27,trade:'cloth',tint:blue,entry:0,awning:true})
  fruit(high(26,11.39,9.84,9.83,2.89,red,[-1.3,1.3],{wing:11.12,cover:tile}),26,'SCOONES & CO.',green)
  butcher(high(25,null,9.84,9.83,2.89,red,[-1.38,1.38],{wing:-10.96,cover:tile}), 'T. NEWMAN',25)

  // The low row in POX0104485 has one upper sash per cottage. Even
  // beside three displays, the end door still has a parlour window.
  // POX0104484 (1920) shows no.19 alone under a very low flat head,
  // the yard gate at its right jamb and a six-pot stack across the gap.
  // The date of boarding the lower opening is uncertain.
  const low=row([-19.18,-369.59],[-1.66,-380.65],'POX0104485, POX0104484')
  house(low(24,3.83,7.97,6.18,2.07,stock,[-.56]),-1)
  low(23,8.16,7.97,6.18,2.07,stock,[.39],{wing:3.06})
    .shop({number:23,name:'A. ABBS',trade:'antiques',entry:-1,tint:oak})
  low(22,12.27,7.97,6.18,2.07,stock,[-.51])
    .shop({number:22,name:'T. F. RAPER',trade:'iron',entry:1,tint:blue,return:'square'})
  low(21,16.48,7.97,6.18,2.07,stock,[.41])
    .shop({number:21,name:'W. H. RAPER',trade:'paint',entry:-1,tint:green})
  const last=low(20,null,7.97,6.18,2.07,stock,[-.67])
  house(last,1)
  ironwork(last,{x:-last.w/2,z:.64,width:last.w-1.63,height:1.04,rails:[.16,.93]})
  last.box(-.815,.037,.64,last.w-1.63,.23,.195,cream)
  eastCourt()
  const cottage=row([-.11,-381.59],[4.13,-383.92],'POX0104484')(
    19,null,4.01,4.72,.26,buff,[],{pots:0})
  cottage.door({id:'house',x:1.16,width:.86,height:2.03,paint:oak,trim:oak})
  cottage.box(1.16,2.24,.034,1.17,.15,.14,stock)
  cottage.opening({id:'boarded-light',x:-.83,y:1.6,width:1.31,height:1.16,kind:'fixed',lights:2,rows:2})
  cottage.opening({id:'attic',x:-.26,y:3.744,width:1.86,height:1.16,kind:'casement',lights:4,rows:4})
  cottage.box(0,4.78,.066,cottage.w,.18,.32,trim)
  for(let i=0;i<5;i++)cottage.box(-.83,1.12+i*.238,.104,1.43,.225,.095,'#806447')

  // POX0104486, Minn 10 July 1921: the last domestic window turns out
  // to be a two-storey canted bay; to the right is a gate below a loft.
  const middle=row([8.48,-386.69],[31.38,-400.85],'POX0104484, POX0104486')
  const leach=middle(18,5.13,8.57,9.16,2.72,stock,[-.54],{wing:4.16,pots:6})
  leach.shop({name:'E. L. LEACH',number:18,trade:'music',tint:oak,entry:-1,return:'square',shelves:1})
  leach.box(.62,1.49,.351,.718,.253,.35,fitting(oak))
  leach.cyl(.62,1.652,.346,.214,.214,.067,fitting(iron),16)
  leach.cyl(.38,1.864,.337,.035,.042,.437,fitting('#b69254'),8)
  leach.cyl(.69,2.072,.329,.191,.033,.61,fitting('#c79c48'),12,-pi/2)
  middle(17,8.96,8.57,9.16,2.72,stock,[.41])
    .shop({name:'C. CUMMINGS',number:17,trade:'dairy',entry:-1,tint:blue})
  house(middle(16,12.61,8.57,9.16,2.72,stock,[-.49],{wing:2.95}),1)
  house(middle(15,16.43,8.57,9.16,2.72,stock,[.53]),-1)
  const bay=middle(14,21.48,8.57,9.16,2.72,stock,[])
  entrance(bay,-1.61)
  bay.bay({id:'two-storey',x:.61,width:2.72,frontWidth:1.54,projection:.626,
    lights:1,columns:2,rows:4,tiers:[{y:1.64,height:1.81},{y:4.73,height:1.99}],base:.13,top:5.99,
    courses:[2.937],surround:'#bda985'})
  bay.obstacle(.61,.29,2.48,.59)
  sash(bay,'second',.61,7.83,1.12,1.58)
  const linen=middle(13,null,8.57,9.16,2.72,stock,[-1.27,1.23],{wing:-4.83})
  linen.shop({x:-1.1,width:linen.w-2.2,name:'DANDRIDGE',number:13,tint:green,trade:'parcels',entry:-1})
  linen.door({id:'yard-gate',x:linen.w/2-1.11,width:1.84,height:2.77,sill:.052,paired:true,paint:oak})

  // POX0062449 (1950–65) and POX0203275 (1971) looking east,
  // POX0562575–6 (2009) for the surviving details. Two sashes in
  // each of four bays. Nos.11–12 are one fishmonger's in Kelly.
  const parade=row([32.61,-401.34],[49.65,-412.4],'POX0062449, POX0203275, POX0562575, POX0033581')
  parade('11-12',5.63,10.68,9.63,2.43,red,[-1.26,1.26],{wing:8.19,gable:-2.51,cover:tile})
    .shop({name:'D. ARGYLE',number:'11–12',trade:'fish',tint:blue,entry:-1,style:'stone',awning:true})
  parade(10,10.21,10.68,9.63,2.43,red,[-1.03,1.03],{wing:-10.8,gable:.73,cover:tile})
    .shop({name:'M. A. E. MAY',number:10,trade:'dairy',entry:-1,tint:green,awning:true})
  fruit(parade(9,14.67,10.68,9.63,2.43,red,[-1.03,1.03],{gable:.73,cover:tile}),9,'JENKINS',wine)
  const east=parade(8,null,10.68,9.63,2.43,red,[-1.27,1.27],{wing:-12.35,gable:-2.51,cover:tile})
  house(east,1)

  // POX0104492 looking west (1968): low cottages between two high
  // ranges. Do not project the rebuilt Reynolds window back to 1911.
  const court=row([52.04,-413.59],[69.87,-424.85],'POX0104492, POX0105547, POX0203275')
  house(court(7,5.81,8.97,6.21,2.33,buff,[-1.32,1.19],{wing:4.42}),1)
  const knitter=court(6,10.31,8.97,6.21,2.33,stock,[.49])
  entrance(knitter,-1.42)
  knitter.opening({id:'workroom',x:.697,y:1.68,width:2.44,height:1.77,kind:'fixed',lights:3,rows:1})
  duke(court(5,14.68,8.97,6.21,2.33,stock,[-.66],{wing:-2.99}))
  house(court(4,null,10.12,9.44,2.67,buff,[-1.43,1.42],{wing:-3.57,gable:1.68}),-1)
  const end=row([69.87,-424.85],[83.71,-433.95],'POX0104492, POX0203275')
  end(3,7.29,11.38,9.44,2.67,buff,[-1.78,1.71],{wing:3.44,gable:1.68})
    .shop({name:'C. R. PANTING',number:3,trade:'stationer',lodging:true,tint:oak,return:'bow'})
  butcher(end('1-2',null,12.09,8.98,2.51,red,[-3.28,-1.18,1.11,3.26],{wing:-4.6}),
    'B. S. HUGGINS & SONS','1–2')
}
