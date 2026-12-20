import {world} from '../survey/southRoads.js'
import {marketGrid,aisles,portals,north,marketRoads,crownGrid} from '../survey/marketSurvey.js'

// Match the stepped crossings and the stagger between the shop backs
// and High Street party walls in hall.js. Each walk reaches a public
// pavement at both ends, including the ones changing aisles inside.
export function passages(){
  const market=(u,v)=>world(...marketGrid(u,v))
  const street=points=>points.map(([a,b])=>world(a,b))
  const gates=[[377.2,204.55],[389.2,196.7],[401.9,189.3],[412.7,182.7]]
  const approach=[[386.3,199],[396.8,191.85],[394.3,193.3],[405,187.55]]
  const departure=[[387.7,301.45],[418.6,294.4],[416.6,294.8],[443.1,288.85]]
  const high=[[396.1,299.6],[410,296.3],[424.6,293.1],[436.6,290.6]]
  function through(from,to=from,cross){
    const x=aisles[from],u=aisles[to],p=portals[to]
    const path=[world(...approach[from])]
    if(from===0)path.push(world(379.2,202.85))
    if(from===3)path.push(world(408,185.25))
    path.push(world(...gates[from]),market(x,north(x)+2))
    if(from!==to){
      const d=Math.sign(u-x)
      path.push(market(x,cross-1),market(x+d,cross),market(u-d,cross),market(u,cross+1))
    }
    return [...path,market(u,27.9),market(p,32.3),market(p,51.6),world(...high[to]),world(...departure[to])]
  }
  return [
    ...aisles.map((_,i)=>through(i)),
    through(0,1,-4),through(2,3,-10),through(3,0,-34),
    // The Golden Cross and Crown are blind yards in this period. Keep
    // the walkers within the open carriageways and clear of the bar.
    street([[324.6,279.3],...marketRoads[7][0].slice(1)]),
    street([[312.1,281.9],...marketRoads[11][0].slice(1,-1),crownGrid(-54,-2.8)]),
    // Market Street, between the Roebuck Vaults and the stable gate.
    street([[344,219.1],[350,217.2],[351.6,217.6],[352.7,221.4],[355.5,229],[358,230],[363.2,228.4],[360.35,220.3],[358.6,214.65],[364.1,211.9]]),
    // Turl Street. The northern timber gates and the covered entry
    // south of No.8 lead into separate courts behind the market.
    street([[439.1,184],[439.6,186.9],[438.6,187.23],[436,188.04],[432,186.1],[426.2,185.6],[421.2,187.5]]),
    street([[452.8,224.2],[454.1,228.2],[453,228.62],[448.5,229.83],[445.2,230.9],[441.1,232]])
  ]
}

// Gloucester Green, OS 1900. The cross-aisles stop at the settling
// office. EPW024628 shows the open approaches on both flanks later on.
// Keep the narrow walk between office and pens clear of standing buyers.
export function cattleWalks(){
  return [
    // Blue Pig to the office, turning south past the end of the rails.
    [[82,68],[80,77],[77,81],[72,82],[45,79],[39,79],[37.5,82],[37.5,92],[36,94],[27,94]],
    // North entrance between the long rows, returning by the east pens.
    [[28,53],[27,64],[26,74],[28,76.6],[36,77],[48,77.6],[59,79],[65,79.5]],
    // From the western apron through to the south side of the Green.
    [[-17,61],[-16,76],[-13,81],[-8,82],[9,85],[13,86],[14.5,90],[14,106]],
    // Approach the occupied pens from the south-east corner.
    [[79,98],[78,89],[77,85],[75,83.5],[68,83],[61,82]]
  ].map(line=>line.map(([a,b])=>world(a,b)))
}
