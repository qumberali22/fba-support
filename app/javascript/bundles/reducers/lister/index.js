import { combineReducers } from 'redux';
import upload from './upload';
import inventory from './inventory';
import profitableMatches from './profitableMatches';
import restrictedBrands from './restrictedBrands';
import approveMatches from './approveMatches';
import listingSku from './listingSku';

const rootReducer = combineReducers({
  upload,
  inventory,
  profitableMatches,
  restrictedBrands,
  approveMatches,
  listingSku,
  currentUser: (state = {}) => state
});

export default rootReducer;
