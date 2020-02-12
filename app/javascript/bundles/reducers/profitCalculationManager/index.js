import { combineReducers } from 'redux';
import { profitCalculationManager, currentUser } from './dashboard';
import affiliateInvoices from './affiliateInvoices';

export default combineReducers({
  profitCalculationManager,
  currentUser,
  affiliateInvoices
});
