import { combineReducers } from 'redux';
import { dropShip, currentUser } from './dropShip';

export default combineReducers({
  dropShip,
  currentUser
});
