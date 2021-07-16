import { combineReducers } from 'redux';
import upload from './upload';
import inventory from './inventory';
import profitableMatches from './profitableMatches';
import restrictedBrands from './restrictedBrands';

const rootReducer = combineReducers({
  upload,
  inventory,
  profitableMatches,
  restrictedBrands,
  currentUser: (state = {}) => state
});

export default rootReducer;
