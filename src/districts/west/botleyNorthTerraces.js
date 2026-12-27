import {groundLevel,run} from '../../architecture/range.js'
import {binseyRow,estateFence,estatePoint,helenHead} from './botleyBinseyTerraces.js'

// A private path, kept inside the back gates. Surface inferred.
function gravel(u,v,U,V,width){
  const f=run(...estatePoint(u,v),...estatePoint(U,V))
  const n=Math.ceil(f.w/2.5),bay=f.w/n
  for(let i=0;i<n;i++){
    const x=(i+.5-n/2)*bay
    f.box(x,groundLevel(f,x,0)-.076,0,bay,.206,width,'#9a846d')
  }
}

// OS 25-inch Osney inset, plots 39 and 40. Count the divisions on
// the main ranges, then check against the paired teeth of the backs.
// 1914, before replacement of the school, laundry and bakehouse.
export function botleyNorthTerraces(){
  const russet='#a35841'
  // A rear passage joins the opening between Helen's eight and four
  // to the narrow lane along the back of the ten Binsey gardens.
  binseyRow({id:'binsey-lane/east',u:-55.05,v:-129.53,end:-84.08,count:10,
    garden:1.96,depth:9.54,tint:russet,back:-32.53,gates:true,openEnd:true,apron:1.96})
  binseyRow({id:'helen-road/park-west',u:-8.89,v:-107.12,end:-145.07,count:8,
    garden:2.74,back:-30.87,gates:true,apron:1.06})
  binseyRow({id:'helen-road/four',u:-8.14,v:-84.39,end:-103.79,count:4,
    garden:2.14,back:-30.87,gates:true,openStart:true,apron:.99})
  gravel(-5.14,-105.46,-30.87,-105.46,2.52)
  gravel(-31.7,-129.49,-31.7,-84.39,1.66)
  // Only eight subdivisions run all the way to Binsey Lane. The
  // southern three come up against the backs on Botley Road.
  binseyRow({id:'helen-road/lower-west',u:-7.66,v:-10.37,end:-61.32,count:11,
    garden:1.93,back:t=>t< -24.25?-56.38:-30.29,openEnd:true,close:false,apron:.63})
  const turn=-10.37-3*50.95/11
  estateFence(-30.29,-10.37,-30.29,turn)
  estateFence(-56.38,turn,-56.38,-61.32)

  helenHead('helen-road/park-east')
  binseyRow({id:'helen-road/east',u:6.74,v:-126.88,end:-.77,count:27,
    garden:1.69,back:t=>Math.min(28.65,26.1+(t+126.88)*.8),openStart:true})
  estateFence(14.56,-135.36,26.1,-126.88)
  estateFence(14.56,-126.88,26.1,-126.88)
  // Shared garden line behind the two long rows. Follow the skew
  // at the southern end where it meets the back of the parade.
  binseyRow({id:'henry-road/west',u:49.57,v:14.98,end:-96.38,count:24,
    garden:1.49,depth:8.29,back:t=>Math.max(28.65,t*145/65+1.2),tint:russet,close:false})
  estateFence(28.65,-.77,28.65,12.305)
  estateFence(28.65,12.305,34.617,14.98)

  // The park path in the city runs inside the OS garden tips. Keep
  // its clearance at the expense of the depth of the first return.
  const back=t=>Math.min(67.47+(t+68.03)*.54,83.31-(t+22.15)*1.75)
  // The plan does not divide the broad northern end. Follow the pair
  // of doors under the continuous lean-to, with paired chamber sashes.
  binseyRow({id:'henry-road/park-east',u:62.34,v:-68.03,end:-59.92,count:2,
    garden:1.72,depth:5.13,wing:0,back,veranda:true,grouped:true,openEnd:true,joined:true})
  binseyRow({id:'henry-road/east',u:62.2,v:-59.92,end:-22.15,count:8,
    garden:1.58,depth:8.96,tint:russet,first:-1,back,veranda:true,openEnd:true})
}
