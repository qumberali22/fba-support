import { combineReducers } from 'redux';
import invoices from './invoices';
import twoStepInvoices from './twoStepInvoices';
import twoStepMasterInvoices from './twoStepMasterInvoices';

export default combineReducers({
  invoices,
	twoStepInvoices,
	twoStepMasterInvoices,
	currentUser: (state = '') => state
});
