import {plantStand} from './trees.js'
import {planting} from './habitat.js'
import {oval} from '../cover.js'

export function windrushLandscape(g){
  const stand=plantStand(g,planting)
  // Broken shadow, moss and organic soil around the crown drip line.
  // Metalled yards and walks supersede this layer.
  for(const {a,b,height,radius,angle,aspect,species} of stand){
    const wet=['alder','pollard','willow'].includes(species)
    oval(a,b,radius*.88,radius*.88*aspect,angle,
      {colour:wet?'#636b39':'#77643c',height:.09,priority:7})
    oval(a,b,height*.087,height*.087,angle,{colour:'#57482e',height:0,priority:8})
  }
}
