import {pavementSurface} from './pavementSurface.js'
import {streets} from './plan.js'

// The survey raster, the authoring workshop and the published street
// share the same half-open rectangle and one bit per half-metre cell.
const west=-425,north=-640,east=750,south=495,scale=2
const cols=(east-west)*scale,rows=(south-north)*scale
export const plotGrid={west,north,east,south,scale,cols,rows,cellBytes:Math.ceil(cols*rows/8)}

export function plotCell(a,b){
  return Math.floor((a-west)*scale)+cols*Math.floor((b-north)*scale)
}

// Keep the built plot mask and the survey line identities used by walkers.
export function installPlots({index},cells,paths){
  if(cells)index.cells=cells
  // The map needs membership. Walking uses the already resolved graph.
  for(const id of paths)index.footways.set(streets[id][0],true)
}

export function plotIndex(){
  const index={...pavementSurface(),footways:new Map()}
  function inPlot(a,b){
    if(!index.cells||a<west||a>=east||b<north||b>=south)return false
    const i=plotCell(a,b)
    return !!(index.cells[i>>3]&(1<<(i&7)))
  }
  const {pavement,kerb,footways}=index
  return {inPlot,pavement,footways,kerb,index}
}
