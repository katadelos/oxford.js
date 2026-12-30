import {material,reliefColour} from '../architecture/materials.js'
import {face,sides} from '../architecture/range.js'
import {projection,cantedPlan} from '../architecture/masonry/facetedBay.js'
import {leadRolls} from '../architecture/roofs/leadwork.js'
import {sweep} from '../architecture/geometry/surfaces.js'
import {bands,buff,chamber,dentils,foot,red,string} from './somervilleHouseBrick.js'

const lead=material('lead','#797975'),flash=reliefColour(lead)
const wood=material('paint','#ddc7a2'),cream=reliefColour(wood)

// Both the narrow timber bay and masonry cant in image-122 have
// standing rolls rather than visible slate courses. Chase the cover
// into the parent wall along each pitch. Keep the folds off the fascia.
function chase(g,edges,ridge){
  const path=[edges[0],...ridge,edges.at(-1)]
  sweep(g,flash,path,[[.004,-.006],[.004,.082],[-.077,.082],[-.082,.075],[-.082,0]],
    {up:[0,0,1],closed:true,caps:true})
}

// The two sashes have three columns each. The wide central box
// continues to the projecting sill. The roof rolls follow the hips.
export function timberBay(f,x){
  const g=face(f,x,0)
  const ridge=[[-.52,3.385,0],[.52,3.385,0]]
  const y=3.056,out=.084
  f.bay({id:'timber',x,width:2.394,projection:.77,frontWidth:2.093,base:-.51,top:3.024,
    lights:2,columns:3,rows:4,mullion:.131,y:1.84,height:2.07,surround:wood,trim:'#eadab8',
    plinth:buff,roof:{ridge,y,out,colour:lead,lining:wood,thickness:.031,seams:true},
    compose(bay){
      bay.band(.441,red,foot)
      bay.band(.746,wood,[[0,-.073],[.027,-.073],[.032,-.068],[.032,-.051],
        [.053,-.044],[.062,-.04],[.062,-.032],[.044,-.026],[.044,-.009],[0,-.009]])
      bay.band(3.005,wood,[[0,-.066],[.027,-.066],[.047,-.044],[.063,-.04],
        [.065,-.019],[.072,-.016],[.073,.016],[0,.016]])
      const edge=bay.rail(y,out)
      chase(g,edge,ridge)
      bay.band(y,lead,[[.079,-.052],[.088,-.052],[.092,-.047],[.092,-.04],
        [.088,-.033],[.088,.004],[.079,.004]])
      // One folded seam half-way between the hip covers.
      sweep(g,flash,[[0,y,.77+out],[0,ridge[0][1],0]],
        [[-.016,0],[-.012,.024],[-.006,.031],[.006,.031],[.012,.024],[.016,0]],
        {closed:true,caps:true})
    }})
  const bar=face(g,0,.77)
  for(const k of sides)sweep(bar,cream,[[k*.048,.804,0],[k*.048,2.876,0]],
    [[-.008,-.003],[-.008,.006],[-.004,.01],[.004,.01],[.008,.006],[.008,-.003]],
    {up:[0,0,1],closed:true,caps:true})
  f.block(x,.385,2.093,.77)
}

// The outer cheek is blank brick in image-122. The front and the
// next flat return each carry a single box. Let the courses pass round
// BOTH bends without cutting the rear wall through the projecting bay.
export function endBay(f,x,eaves){
  const depth=.89,width=3.59,frontWidth=2.01
  const g=face(f,x,0)
  const bay=projection(g,cantedPlan({width,frontWidth,projection:depth}))
  const {front}=bay.storey(f,{id:'canted',base:-.67,top:eaves,wall:buff})
  f.abut(front,{width,base:-.67,top:eaves})
  bands(f,[x-width/2,x+width/2])
  for(const [i,y] of [1.94,5.45,9.07].entries())chamber(front,'side-'+i,0,y)
  for(const [i,p] of bay.facets.entries()){
    const {width,plane}=p
    if(i===1)plane.block(0,-depth/2,width,depth)
    else plane.obstacle(0,0,width,.17)
    for(const y of [3.56,7.21])dentils(plane,y,-width/2,width/2)
  }
  bay.band(.39,red,foot)
  for(const y of [3.56,7.21])bay.band(y,red,string)
  bay.band(eaves-.13,buff,[[0,-.097],[.06,-.097],[.063,-.053],[.083,-.053],
    [.088,-.046],[.088,.051],[.104,.051],[.104,.082],[0,.082]])
  const ridge=[[0,eaves+.679,0]],y=eaves+.011,out=.12
  const panels=bay.roof({ridge,y,out,bed:eaves-.056,colour:lead,lining:buff,thickness:.038,seams:true})
  leadRolls(g,panels,{spacing:.786,radius:.011})
  chase(g,bay.rail(y,out),ridge)
}
