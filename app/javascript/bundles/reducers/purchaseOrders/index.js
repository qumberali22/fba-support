import { combineReducers } from 'redux';
import pendingPoIndices from './pendingPoIndices';
import allOrders from './allOrders';
import { uploadPurchaseOrder, currentUser } from './newPurchaseOrders/uploadPurchaseOrders';
import simplePurchaseOrders from './newPurchaseOrders/simplePurchaseOrders';
import pendingPurchaseOrders from './newPurchaseOrders/pendingPurchaseOrders';
import purchaseOrderDetails from './newPurchaseOrders/purchaseOrderDetails';
import pendingPos from './newPurchaseOrders/pendingPos';
import poInvoices from './newPurchaseOrders/poInvoices'

export default combineReducers({
  pendingPoIndices,
  uploadPurchaseOrder,
  currentUser,
  simplePurchaseOrders,
  pendingPurchaseOrders,
  purchaseOrderDetails,
  pendingPos,
  allOrders,
  poInvoices,
  user: (state = {}) => state
});
