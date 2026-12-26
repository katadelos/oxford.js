// Station numbers survive an omitted bay. Check the whole row before the first wall cut.
export function openingRow(f,{id,count,start,step,window,except={},pier=0,end=0,clear=[]},emit){
  const fail=why=>{throw Error(id+' row: '+why)}
  if(!id||!Number.isInteger(count)||count<1||!(step>0&&pier>=0&&end>=0&&f.w>0)||
    ![start,step,pier,end,f.w].every(Number.isFinite))fail('invalid setting out')
  for(const i of Object.keys(except)){
    if(!/^(0|[1-9]\d*)$/.test(i)||+i>=count)fail('unknown station '+i)
  }
  for(const c of clear){
    if(!c.id||![c.x,c.width,c.bottom,c.top].every(Number.isFinite)||c.width<=0||c.bottom>=c.top)
      fail('invalid reserved opening')
  }
  const row=[]
  let edge=-f.w/2+end
  for(let i=0;i<count;i++){
    const change=except[i]
    if(change===null)continue
    const o={...window,x:start+i*step,...change,id:id+'-'+i}
    const {x,width,height,sill}=o
    if(![x,width,height,sill].every(Number.isFinite)||width<=0||height<=0)fail(o.id+' invalid aperture')
    if(x-width/2<edge-1e-6||x+width/2>f.w/2-end+1e-6)fail(o.id+' pier or return too narrow')
    for(const c of clear){
      if(sill<c.top&&sill+height>c.bottom&&Math.abs(x-c.x)<(width+c.width)/2+pier-1e-6)
        fail(o.id+' encroaches on '+c.id)
    }
    edge=x+width/2+pier
    row.push(o)
  }
  for(const o of row)emit(f,o)
  return row
}
