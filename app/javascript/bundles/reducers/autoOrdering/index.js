import { combineReducers } from 'redux';
import creditCard from './creditCard';
import credentials from './buyingCredentials';
import suppliers from './suppliers';

const rootReducer = combineReducers({
  creditCard,
  credentials,
  suppliers,
  currentUser: (state = {}) => state
});

export default rootReducer;
