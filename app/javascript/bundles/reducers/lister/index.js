import { combineReducers } from 'redux';
import upload from './upload';
import inventory from './inventory';
import profitableMatches from './profitableMatches';

const rootReducer = combineReducers({
  upload,
  inventory,
  profitableMatches,
  currentUser: (state = {}) => state
});

export default rootReducer;
