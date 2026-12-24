import {bays} from './geometry/settingOut.js'

// Schedule a range in its elevation plane. Resolve dimensions and exceptions
// before emitting geometry. Keep the same bay IDs across register changes.
// An omitted cell leaves solid wall. A replacement receives the whole cell.
export function elevationGrid(f,{widths,count,centre=0,rows,overrides={},only}){
  if(!widths&&!(Number.isInteger(count)&&count>0))throw Error('Expected a positive bay count')
  const axes=bays(widths??Array(count).fill(f.w/count),centre)
  const cells=[],unused=new Set(Object.keys(overrides))
  for(const [name,row] of Object.entries(rows)){
    for(const bay of axes){
      const {index,centre:x,left,right}=bay,id=name+'-'+(index+1)
      if(left< -f.w/2-1e-7||right>f.w/2+1e-7)throw Error('Bay outside elevation: '+id)
      const emit=unused.delete(id)?overrides[id]:row
      if(emit===null||only&&only!==id)continue
      if(typeof emit!=='function')throw Error('Invalid treatment: '+id)
      cells.push({emit,cell:{...bay,id,x,row:name}})
    }
  }
  if(unused.size)throw Error('Unknown elevation cells: '+[...unused].join(', '))
  for(const {emit,cell} of cells)emit(f,cell)
  return axes
}
