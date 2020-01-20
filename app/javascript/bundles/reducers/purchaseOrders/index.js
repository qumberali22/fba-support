import { combineReducers } from 'redux';
import pendingPoIndices from './pendingPoIndices';
import uploadPurchaseOrder from './newPurchaseOrders/uploadPurchaseOrders';
import simplePurchaseOrders from './newPurchaseOrders/simplePurchaseOrders';
import pendingPurchaseOrders from './newPurchaseOrders/pendingPurchaseOrders';
import purchaseOrderDetails from './newPurchaseOrders/purchaseOrderDetails';

export default combineReducers({
  pendingPoIndices,
  uploadPurchaseOrder,
  simplePurchaseOrders,
  pendingPurchaseOrders,
  purchaseOrderDetails
});
