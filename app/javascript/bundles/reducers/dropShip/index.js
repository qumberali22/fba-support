import { combineReducers } from 'redux';
import { dropShipUpload, currentUser } from './dropShipUpload';
import dropShipGrid from './dropShipsGrid';

export default combineReducers({
  dropShipUpload,
  dropShipGrid,
  currentUser
});
