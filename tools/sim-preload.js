import {reserveTerrain} from '../src/landscape/terrain.js'

// Bridge approaches take their levels during module initialisation.
// Populate both grids before importing the city builders.
await reserveTerrain(0,0,true)
