import {registerReads} from '../planner.js'
// The public bridge offers synthetic data only. No access to the visitor's page.
export const registerActions=actions=>registerReads(actions,true)
