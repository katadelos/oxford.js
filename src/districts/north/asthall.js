import {sides} from '../../architecture/range.js'
import {willow,broadleaf,tree} from '../../landscape/trees.js'
import {manor} from './asthallManor.js'
import {school} from './asthallSchool.js'
import {horseshoes,laneHouses,vicarage} from './asthallVillage.js'
import {villageWalls,fieldEntries,precinct} from './asthallWalls.js'
import {approaches,margins} from './asthallLanes.js'
import {kitesbridgeFarm} from './asthallFarm.js'
import {asthallFields} from './asthallFields.js'

// 1908. Farm 60 still works from the south yard. The church has its
// own building pass, but the two entrances share the same enclosure.
export function asthall(g){
  approaches()
  manor()
  school()
  horseshoes()
  vicarage()
  laneHouses()
  kitesbridgeFarm()
  precinct()
  villageWalls()
  fieldEntries()
  asthallFields(g)
  margins()
  broadleaf(g,-22285.2,-4857.7,8.34)
  for(const p of [[-22359,-4817,10.6],[-22374,-4825,12.5],[-22388,-4831,8.3],
    [-22396,-4847,10.4],[-22400,-4858,11.9],[-22417,-4894,12],[-22427,-4917,9.7],
    [-22419,-4942,10],[-22406,-4954,9],[-22386,-4968,11],[-22342,-4968,8.1],
    [-22350,-4953,11],[-22312,-4964,10.3]])broadleaf(g,...p)
  for(const p of [[-22408,-4985,7.1],[-22383,-4979,6.8],[-22360,-4982,5.7],
    [-22273.82,-4927.31,6.1],[-22216,-4941,7.8],[-22054,-5006,7.3]])willow(g,...p)
  for(const p of [[-22233,-4837,7.2],[-22258,-4841,8.6],[-22222,-4824,7.1],
    [-22183,-4821,9.4],[-22204.34,-4855.54,10.35],[-22142,-4880,8.05],
    [-22096,-4827,7.3],[-22089,-4858,10.18],[-22114,-4806,6.35],
    [-22173,-4781,9.58],[-22162,-4765,7.38],[-22035,-4885,11.37]])tree(g,...p)
  // Two staggered lines of trees on the hill lane south of the farm.
  for(let i=0;i<6;i++)for(const k of sides){
    const a=-22287+i*14.9-5.2*k
    broadleaf(g,a,-4792+(a+22299)*.991+9.4*k,8.1+2.8*Math.sin(i*5.3+k),true)
  }
}
