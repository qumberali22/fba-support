import { combineReducers } from 'redux';
import inboundFlow from './inboundFlow';
import stagingInventory from '../stagingInventory/stagingInventory';
import shipment from './shipment';

const inbountFlowReducer = combineReducers({
  stagingInventory,
  inboundFlow,
  shipment,
  current_user_role: (state = {}) => state,
  current_user_id: (state = {}) => state
});

export default inbountFlowReducer;
