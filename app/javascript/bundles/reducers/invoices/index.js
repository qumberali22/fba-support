import { combineReducers } from 'redux';
import invoices from './invoices';
import twoStepInvoices from './twoStepInvoices';

export default combineReducers({
  invoices,
	twoStepInvoices,
	currentUser: (state = '') => state
});
