// Compare the dimensions actually passed to the workshop. An entrance may
// be part of a shopfront, so compare apertures only with other apertures.
export function architectureSurvey(scene,issues){
  const models=[],ids=new Set()
  scene.traverse(o=>{
    if(o.userData.architecture)models.push(...o.userData.architecture)
  })
  for(const b of models){
    function report(reason,face=b,item){
      const [a,c]=face.origin,x=Number.isFinite(item?.x)?item.x:0
      issues.push({kind:'architecture',reason,building:b.id,owner:b.owner,
        elevation:face===b?undefined:face.id,part:item?.id,
        at:[a+x*Math.cos(face.yaw),c-x*Math.sin(face.yaw)]})
      return issues.at(-1)
    }
    function unique(set,item,face){
      if(!item.id||set.has(item.id))report('Missing or duplicate ID',face,item)
      set.add(item.id)
    }
    unique(ids,b,b)
    if(!b.source||!b.period)report('Missing evidence or period')
    if(!(b.width>0&&b.depth>0&&b.eaves>0))report('Invalid range dimensions')
    const sides=new Set(),parts=new Set()
    for(const item of b.parts)unique(parts,item,b)
    for(const f of b.elevations){
      unique(sides,f,f)
      if(!(f.width>0&&f.top>f.base))report('Invalid elevation dimensions',f)
      for(const cut of f.rejectedCuts??[]){
        const item=[...f.parts,...f.openings].find(p=>Math.abs(p.x-cut.x)<1e-6&&Math.abs(p.y-cut.y)<1e-6)
        report('Wall cut rejected ('+cut.reason+')',f,item??cut).cut=cut
      }
      const names=new Set(),cuts=[]
      for(const item of f.parts){
        unique(names,item,f)
        if(!item.leaf)continue
        const {x,y,width:w,height:h}=item
        if(!(w>0&&h>0&&item.leafHeight>0&&Number.isFinite(x+y)))report('Invalid door dimensions',f,item)
        if(item.depth>0||Math.abs(x)+w/2>f.width/2+.001||y-h/2<f.base-.001||y+h/2>f.top+.001)
          report('Door outside elevation',f,item)
        if(cuts.some(o=>Math.abs(x-o.x)<(w+o.width)/2-.001&&Math.abs(y-o.y)<(h+o.height)/2-.001))
          report('Overlapping door openings',f,item)
        cuts.push(item)
      }
      for(const o of f.openings){
        unique(names,o,f)
        const {x,y,width:w,height:h,rise,lights,rows}=o
        if(!(w>0&&h>0&&rise>=0&&rise<h&&Number.isFinite(x+y)&&
          Number.isInteger(lights)&&lights>0&&Number.isInteger(rows)&&rows>0))
          report('Invalid aperture, head or light divisions',f,o)
        if(Math.abs(x)+w/2>f.width/2+.001||y-h/2<f.base-.001||y+h/2>f.top+.001)
          report('Opening outside elevation',f,o)
        if(o.depth>0||o.recessed===false)report('Opening missed its wall cut',f,o)
        if((o.kind==='sash'||o.kind==='fan')&&(rows<2||h-rise<.33||w<.176+.019*(lights-1)))
          report('No room for both sash leaves',f,o)
        for(const other of cuts)
          if(Math.abs(x-other.x)<(w+other.width)/2-.001&&Math.abs(y-other.y)<(h+other.height)/2-.001)
            report('Opening overlaps '+other.id,f,o)
        cuts.push(o)
      }
    }
  }
  return models
}
