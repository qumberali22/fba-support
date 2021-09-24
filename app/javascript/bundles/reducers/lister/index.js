import { combineReducers } from 'redux';
import upload from './upload';
import inventory from './inventory';
import profitableMatches from './profitableMatches';
import restrictedBrands from './restrictedBrands';
import approveMatches from './approveMatches';

const rootReducer = combineReducers({
  upload,
  inventory,
  profitableMatches,
  restrictedBrands,
  approveMatches,
  currentUser: (state = {}) => state
});

export default rootReducer;
