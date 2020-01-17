import { combineReducers } from 'redux';
import inboundFlow from './inboundFlow';
import stagingInventory from '../stagingInventory/stagingInventory';

const inbountFlowReducer = combineReducers({
  stagingInventory,
  inboundFlow,
  current_user_role: (state = {}) => state,
  current_user_id: (state = {}) => state
});

export default inbountFlowReducer;
