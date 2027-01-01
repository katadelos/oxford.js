import {spatialIndex} from '../core/spatial.js'

// One survey lookup per footstep, axle or fitting. Within a stage the
// first matching surface wins. A grade can still carry a landing or flags.
const DECK=0,GRADE=1,LANDING=2,PAVED=3
const byStage=(a,b)=>a.stage-b.stage
export function surfaces(grid,heightAt){
  const cells=spatialIndex(128)
  // First-hit priority is the registration order, even for a long deck
  // that first appears in an earlier spatial bucket than its neighbour.
  let order=0
  function register(stage){
    function add(sample,[west,north,east,south],water=false,bridge=false){
      cells.add({stage,sample,west,north,east,south,water,bridge,order:order++},west,north,east,south,byStage)
    }
    // A bridge over a railway needs the same contact precision without
    // opening a route across any neighbouring water.
    add.overpass=(sample,bounds)=>add(sample,bounds,false,true)
    // At a shared edge leave the line itself to the adjoining ground.
    add.inside=(sample,bounds)=>{
      const [west,north,east,south]=bounds
      add((a,b,h)=>a>west&&a<east&&b>north&&b<south?sample(a,b,h):null,bounds)
    }
    return add
  }
  function crossesWater(a,b){
    const options=cells.at(a,b)
    if(options)for(const p of options){
      if(p.water&&a>=p.west&&a<=p.east&&b>=p.north&&b<=p.south&&p.sample(a,b)!=null)return true
    }
    return false
  }
  function walkingLevel(pavement,finish){
    function surface(x,z,ground,a,b,graded){
      const h=ground??heightAt(x,z),rise=pavement(x,z)
      return rise||graded||!finish?h+rise:finish(x,z,h,a,b)
    }
    return function elevation(x,z,ground){
      const [a,b]=grid(x,z),options=cells.at(a,b)
      let graded=false,paved=false
      if(options)for(let i=0;i<options.length;i++){
        const p=options[i]
        if(a<p.west||a>p.east||b<p.north||b>p.south)continue
        if(p.stage===DECK){
          const deck=p.sample(a,b,undefined,x,z)
          if(deck!=null)return deck
          continue
        }
        ground??=heightAt(x,z)
        if(p.stage===GRADE){
          if(graded)continue
          const bed=p.sample(a,b,ground)
          if(bed!=null){ground=bed;graded=true}
          continue
        }
        if(p.stage===PAVED&&!paved){
          ground=surface(x,z,ground,a,b,graded)
          paved=true
        }
        const floor=p.sample(a,b,ground)
        if(floor!=null)return floor
      }
      return paved?ground:surface(x,z,ground,a,b,graded)
    }
  }
  return {deck:register(DECK),grade:register(GRADE),landing:register(LANDING),
    paved:register(PAVED),crossesWater,walkingLevel,bounds:()=>cells.values()}
}
