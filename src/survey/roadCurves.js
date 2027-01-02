// Keep the surveyed stations (including IDs used by routes and frontage
// schedules). Use one tangent construction for paint, carriageway, flags,
// terrain and walking anchors. Traced kerbs retain their measured turns.
const courses=new WeakMap()
export const streetCourse=street=>courses.get(street)??street

export function* setOutBends(streets,fixed){
  const seen=new Set(),junctions=new Set()
  for(const [line] of streets)for(const p of line){
    const key=p.join(',')
    if(seen.has(key))junctions.add(key)
    seen.add(key)
  }
  for(const street of streets){
    const [line,width,stone,sections]=street
    if(width<3.3||line.length<3||fixed.has(street)||stone==='tram-setts'||stone==='centre-setts'){
      yield street
      continue
    }
    const centre=[],profiles=sections&&[],stations=[]
    for(let i=0;i<line.length;i++){
      stations.push(centre.length)
      const [x,z]=line[i],p=sections?.[i]
      if(i&&i+1<line.length&&!junctions.has(line[i].join(','))&&
          p?.pavements?.left===sections?.[i-1].pavements?.left&&
          p?.pavements?.right===sections?.[i-1].pavements?.right){
        const [a,b]=line[i-1],[c,d]=line[i+1]
        const before=Math.hypot(a-x,b-z),after=Math.hypot(c-x,d-z)
        const turn=Math.atan2(Math.abs((x-a)*(d-z)-(z-b)*(c-x)),(x-a)*(c-x)+(z-b)*(d-z))
        // Leave deliberate elbows alone. Limit the shift at the control
        // point to 30 cm and keep the inside footway clear of the focus.
        const sine=Math.sin(turn/2),cut=Math.min(.44*before,.44*after,12,.6/sine)
        const radius=cut*Math.cos(turn/2)**2/sine
        const bank=p?p.width/2+Math.max(p.left,p.right):width/2+1.92
        if(turn>.015&&turn<1.01&&radius>bank+.65){
          // Quadratic with both ends on tangents. Interpolate the section
          // with the same weights, including on a widening approach.
          const n=Math.ceil(Math.max(turn/.054,Math.sqrt(cut*sine/.014)))
          for(let j=0;j<=n;j++){
            const t=j/n,u=cut*(1-t)**2/before,v=cut*t*t/after
            centre.push([x+u*(a-x)+v*(c-x),z+u*(b-z)+v*(d-z)])
            if(p){
              const sample=key=>p[key]+u*(sections[i-1][key]-p[key])+v*(sections[i+1][key]-p[key])
              profiles.push({...p,width:sample('width'),left:sample('left'),right:sample('right')})
            }
          }
          continue
        }
      }
      centre.push(line[i])
      if(p)profiles.push(p)
    }
    if(centre.length===line.length){yield street;continue}
    const runs=new Map()
    profiles?.forEach((p,i)=>{
      if(!p.pavements)return
      const pavements={}
      for(const [side,run] of Object.entries(p.pavements)){
        if(!runs.has(run))runs.set(run,{...run,first:stations[run.first],last:stations[run.last]})
        pavements[side]=runs.get(run)
      }
      profiles[i]={...p,pavements}
    })
    // The street viewer needs only the projected centreline. Construction
    // also uses the original coordinates for kerbs and frontage anchors.
    const course=[centre,width,stone,profiles]
    if(!import.meta.prebuilt)courses.set(street,course)
    yield course
  }
}
