import { combineReducers } from 'redux';
import upload from './upload';

const rootReducer = combineReducers({
  upload,
  currentUser: (state = {}) => state
});

export default rootReducer;
