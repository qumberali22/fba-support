import { combineReducers } from 'redux';
import { dropShipUpload, currentUser } from './dropShipUpload';
import dropShipGrid from './dropShipsGrid';
import dropShipOrders from './dropShipsOrders';

export default combineReducers({
  dropShipOrders,
  dropShipUpload,
  dropShipGrid,
  currentUser
});
