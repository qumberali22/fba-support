import { combineReducers } from 'redux';
import upload from './upload';
import inventory from './inventory';

const rootReducer = combineReducers({
  upload,
  inventory,
  currentUser: (state = {}) => state
});

export default rootReducer;
