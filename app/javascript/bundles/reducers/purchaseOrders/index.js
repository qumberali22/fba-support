import { combineReducers } from 'redux';
import pendingPoIndices from './pendingPoIndices';
import newPurchaseOrders from './newPurchaseOrders';

export default combineReducers({
  pendingPoIndices,
  newPurchaseOrders
});
