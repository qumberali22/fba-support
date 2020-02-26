import { combineReducers } from 'redux';
import stagingInventory from './stagingInventory';

const stagingInventoryReducer = combineReducers({
  stagingInventory
});

export default stagingInventoryReducer;
