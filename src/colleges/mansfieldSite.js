import {mansfieldAt as at,mansfieldYaw as yaw} from '../survey/centralStreetSurvey.js'
import {site} from '../core/site.js'

export const frame=(x,z,angle=0)=>site(0,0,...at(x,z),-yaw-angle)
