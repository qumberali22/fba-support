import { combineReducers } from 'redux';
import creditCard from './creditCard';
import credentials from './buyingCredentials';
import suppliers from './suppliers';
import orders from './orders';

const rootReducer = combineReducers({
  creditCard,
  credentials,
  suppliers,
  orders,
  currentUser: (state = {}) => state
});

export default rootReducer;
