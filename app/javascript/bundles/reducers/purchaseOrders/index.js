import { combineReducers } from 'redux';
import pendingPoIndices from './pendingPoIndices';
import allOrders from './allOrders';
import { uploadPurchaseOrder, currentUser } from './newPurchaseOrders/uploadPurchaseOrders';
import simplePurchaseOrders from './newPurchaseOrders/simplePurchaseOrders';
import pendingPurchaseOrders from './newPurchaseOrders/pendingPurchaseOrders';
import purchaseOrderDetails from './newPurchaseOrders/purchaseOrderDetails';
import pendingPos from './newPurchaseOrders/pendingPos';
import combinedOrders from './combinedOrders/combinedOrders';
import poInvoices from './newPurchaseOrders/poInvoices';
import purchasingInvoices from './newPurchaseOrders/purchasingInvoices';
import journal from './journal';
import ordersFulfillment from './ordersFulfillment';

import paymentsReducer from '../../reducers/payment';

export default combineReducers({
  ordersFulfillment,
  journal,
  pendingPoIndices,
  uploadPurchaseOrder,
  currentUser,
  simplePurchaseOrders,
  pendingPurchaseOrders,
  purchaseOrderDetails,
  pendingPos,
  allOrders,
  combinedOrders,
  poInvoices,
  purchasingInvoices,
  user: (state = {}) => state,
  paymentsReducer
});
