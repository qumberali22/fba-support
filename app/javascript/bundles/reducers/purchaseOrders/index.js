import { combineReducers } from 'redux';
import pendingPoIndices from './pendingPoIndices';
import uploadPurchaseOrder from './newPurchaseOrders/uploadPurchaseOrders';
import simplePurchaseOrders from './newPurchaseOrders/simplePurchaseOrders';
import pendingPurchaseOrders from './newPurchaseOrders/pendingPurchaseOrders';

export default combineReducers({
  pendingPoIndices,
  uploadPurchaseOrder,
  simplePurchaseOrders,
  pendingPurchaseOrders
});
