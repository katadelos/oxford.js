import {habits} from '../../landscape/v2/stand.js'
import {recordWalk} from '../../landscape/v2/groundRegion.js'
import {fieldSeed} from '../../landscape/v2/fieldEcology.js'
import {fieldTrees} from '../../landscape/v2/fieldTrees.js'
import {parcel,path,oval} from '../../landscape/cover.js'
import {current} from '../../landscape/v2/season.js'
import {random} from '../../landscape/v2/wood.js'
import {clumps} from './fulbrookFieldsBanks.js'

// Swinbrook 25-inch inset, 21, 24, 32, 116 and 145. The signs indicate
// deciduous woodland with underwood. They give neither a tree census nor
// a survey of the rides' canopy. Estimate the height of the standards
// from the darker broad crowns in POX0560639, 1900–29, Fulbrook.
const shade={colour:'#697545',height:.105*current.growth,priority:3}
const litter={colour:'#73683e',height:.038*current.growth,priority:4}
const ride={colour:'#899050',height:.114*current.growth,priority:6}
const rut={colour:'#918361',height:.041,priority:7}

function distance(x,z,[u,v],[a,b]){
  const dx=a-u,dz=b-v
  const t=Math.max(0,Math.min(1,((x-u)*dx+(z-v)*dz)/(dx*dx+dz*dz)))
  return Math.hypot(x-u-t*dx,z-v-t*dz)
}

// Hold the existing stand positions. Set hazel in the gaps, holly
// and litter under the tighter crowns. Beech predominance in 24 is
// suggested by the name, the mixture elsewhere is an estimate.
function wood(plant,outline,spacing,h,tracks=[],dominant='oak'){
  parcel(outline,shade)
  const east=outline.map(p=>p[0]),south=outline.map(p=>p[1])
  const x0=Math.min(...east),z0=Math.min(...south),dx=Math.max(...east)-x0,dz=Math.max(...south)-z0
  const rand=random(Math.imul(x0,73856093)^Math.imul(z0,19349663))
  const stems=[]
  for(let j=0;j<dx*dz*2.65/(spacing*spacing);j++){
    const x=x0+rand()*dx,z=z0+rand()*dz
    let inside=false
    for(let p=0,q=outline.length-1;p<outline.length;q=p++){
      const [a,b]=outline[p],[u,v]=outline[q]
      if((b>z)!==(v>z)&&x<a+(z-b)*(u-a)/(v-b))inside=!inside
    }
    if(!inside)continue
    let edge=100
    for(const line of tracks)for(let k=1;k<line.length;k++)
      edge=Math.min(edge,distance(x,z,line[k-1],line[k]))
    if(edge<3.82)continue
    const vigour=Math.sin(x*.13+z*.08)+Math.sin(z*.115-.009*x)
    const gap=spacing*(.72-.092*vigour)
    if(stems.some(([a,b])=>(x-a)**2+(z-b)**2<gap*gap))continue
    stems.push([x,z])
    if(edge<5.5||vigour<-1.42||rand()<.086)plant('hazel',x,z,2.15+2.51*rand())
    else{
      const height=h*(.62+.55*rand()+.083*vigour)
      const species=rand()<.37?(edge<15?'birch':'ash'):dominant
      plant(species,x,z,height)
      if(rand()<.26){
        oval(x,z,.43*height,.29*height,rand()*6.28,litter)
        const low=1.13+2.94*rand()
        if(edge>6)plant(species==='beech'?'holly':'hazel',x+1.34,z-1.9,low)
      }
    }
  }
  for(const line of tracks){
    recordWalk(line,2.62,'track')
    path(line,4.23,ride)
    path(line,2.62,rut)
    path(line,.96,ride)
  }
}

export function spinneys(g){
  const records=[]
  function plant(species,a,b,height){
    const form=habits[species],seed=fieldSeed(a,b)
    records.push({species,a,b,height,width:2*form.width*height,seed})
    if(species==='holly'||species==='hazel'||species==='blackthorn')return
    const d=height*form.diameter
    g.block(a,b,d,d)
  }
  // 21. The lower spur of Woodfield Brake stops well short of
  // the road and the small square enclosure at the county line.
  wood(plant,[[-24102,-6655],[-24020,-6655],[-24037,-6494],[-24084,-6484],
    [-24106,-6446],[-24127,-6411],[-24134,-6408],[-24149,-6409]],11.4,16.9)
  // 24. The short eaves follow the road right up to the pound.
  wood(plant,[[-24170,-6284],[-24059,-6279],[-24076,-6070],[-24103,-6001],
    [-24251,-6001],[-24217,-6114],[-24189,-6214]],10.7,20.1,[],'beech')
  wood(plant,[[-24059,-6279],[-23936,-6273],[-23831,-6276],[-23833,-6269],
    [-23930,-6267],[-23975,-6265],[-24058,-6263]],10.1,14.2,[],'beech')
  for(const [x,z,h] of [[-24168,-6280,2.3],[-24142,-6280,4.1],[-24128,-6274,3.8],
    [-24064,-6274,2.81],[-24029,-6270,2.95],[-24021,-6270,3.9]])plant('blackthorn',x,z,h)
  clumps([-24174,-6288],[-24100,-6285])
  clumps([-23921,-6278],[-23838,-6281])
  // Poulten's Walk Spinney curves away from the lane. Keep a grassy
  // track outside the wood towards the narrow bottom on its east.
  const walk=[[-23800,-6276],[-23764,-6210],[-23724,-6144],[-23698,-6072],[-23681,-6001]]
  wood(plant,[[-23828,-6268],[-23808,-6268],[-23786,-6244],[-23763,-6188],
    [-23748,-6126],[-23745,-6054],[-23749,-6001],[-23774,-6001],
    [-23774,-6092],[-23783,-6140],[-23798,-6194]],9.95,13.1,[walk],'ash')
  // Two small tree circles, including the isolated group in field 116.
  for(const [x,z,r,count] of [[-23724,-6024,14,4],[-23369,-6076,21,6]]){
    oval(x,z,r,r,0,shade)
    for(let j=0;j<count;j++){
      const a=2*Math.PI*j/count
      plant(j===1?'ash':'beech',x+r*.64*Math.cos(a),z+r*.64*Math.sin(a),10.28+j*1.51)
    }
  }
  // 145. Preserve the crossing of both rides, the broad scallop
  // above Handley Plain and the sharp western point above the bank.
  const junction=[-23123,-6717]
  wood(plant,[[-23356,-6749],[-23024,-6749],[-22902,-6680],[-22902,-6636],[-22937,-6620],
    [-22951,-6597],[-22986,-6568],[-23018,-6552],[-23037,-6548],[-23072,-6552],
    [-23154,-6569],[-23203,-6588],[-23232,-6606],[-23282,-6654],[-23316,-6698],[-23350,-6734]],
    13.73,16.45,[
      [[-23205,-6588],[-23163,-6660],junction,[-23096,-6749]],
      [[-23164,-6749],junction,[-23067,-6676],[-23041,-6664],[-23015,-6662],[-22978,-6666],[-22902,-6655]]
    ])
  clumps([-23200,-6581],[-23130,-6560])
  fieldTrees(g,records,[],{worldSpace:false})
}
