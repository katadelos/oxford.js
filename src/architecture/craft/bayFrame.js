// Worked joinery on a measured projection. Derive the width of the post
// on each cheek from its mitre, so the casing returns to the frame even
// if the cheek is much more acute on one side than on the other.
import {boardColour,reliefColour} from '../materials.js'
import {course,profile} from '../geometry/moulding.js'
import {loft} from '../geometry/surfaces.js'

const bed=profile(-.002,0,.00033).projection(.019).ovolo(.014,.016)
  .fillet(.009).astragal(.004).projection(.041).drip(.015,.007)
  .line(.004,.005).fillet(.024).weather(.091,.017).points
const crown=profile(-.008,0,.00043).projection(.014).astragal(.008)
  .ovolo(.03,.032).fillet(.012).projection(.009).cymaRecta(.018,.024)
  .projection(.018).fillet(.027).weather(.084,.013).points
const bead=profile(-.003,0,.00028).projection(.008).ovolo(.011,.015)
  .fillet(.007).astragal(.004).points

export function bayFrame(f,bay,{tiers,post=.121,trim,fillet,apron,lining}){
  const arris=bay.rail(0),out=bay.rail(0,.024)
  for(const {base,sill,head} of tiers){
    const between=sill-base-.15
    if(!(between>.065&&head>sill))throw Error('No room for a boarded apron')
    const band=(y,section,paint)=>course(f,reliefColour(paint),bay.rail(y,.014),section)
    band(sill-.137,bed,trim)
    band(head+.027,crown,trim)
    band(base+.021,bead,fillet)
    for(const [i,{plane:p,width}] of bay.facets.entries()){
      // The mitres of the vertical pilasters are common to both
      // cheek faces. The part behind the glazing rebate is the stile.
      const left=arris[i],right=arris[i+1]
      const at=([a,,b],k)=>{
        const [x,,z]=out[k]
        return ((x-a)*(right[0]-left[0])+(z-b)*(right[2]-left[2]))/width
      }
      const end=k=>k?width/2:-width/2
      const postFace=(j,d)=>end(j)+at(j?right:left,i+j)*d/.024
      for(const j of [0,1]){
        const edge=end(j)+(j?-1:1)*post*.48
        const trace=[[-.005,0],[.031,0],[.031,.008],[.039,.011],[.043,.018],[.046,.02]]
        const row=y=>[...trace.map(([d,w])=>[edge+(j?1:-1)*w,y,d]),
          [postFace(j,.046),y,.046],[postFace(j,-.005),y,-.005]]
        loft(p,boardColour(trim,([x,y,z])=>[y,x+z]),[row(base+.058),row(head+.018)],
          {smooth:false,caps:true,range:185})
        const centre=(edge+postFace(j,.046))/2
        const w=Math.abs(edge-postFace(j,.046))
        p.box(centre,(base+head+.076)/2,.049,w*.45,head-base-.084,.008,fillet)
        for(const y of [base+.085,sill-.154,head+.009])
          p.box(centre,y,.041,w+.009,.031,.034,fillet)
      }
      const l=-width/2+post*.51,r=width/2-post*.51
      const count=Math.max(1,Math.round((r-l)/.153)),step=(r-l)/count
      for(let j=0;j<count;j++){
        const x=l+(j+.5)*step
        p.box(x,base+between/2+.025,.006,step-.002,between,.016,apron)
        if(j)p.box(x-step/2+.004,base+between/2+.024,.015,.007,between-.007,.004,lining)
      }
      for(const y of [base+.047,sill-.171])
        p.box((l+r)/2,y,.021,r-l,.043,.019,apron)
    }
  }
}
