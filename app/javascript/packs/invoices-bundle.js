import ReactOnRails from 'react-on-rails';
import InvoicesApp from '../bundles/startup/InvoicesApp';
import CustomerinvoicesApp from '../bundles/startup/CustomerinvoicesApp';
import TwoStepInvoicesApp from '../bundles/startup/TwoStepInvoicesApp';
import TwoStepMasterInvoicesApp from '../bundles/startup/TwoStepMasterInvoicesApp';

ReactOnRails.register({
  InvoicesApp,
  CustomerinvoicesApp,
  TwoStepInvoicesApp,
  TwoStepMasterInvoicesApp
});
