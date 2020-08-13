import React from 'react';
import { Provider } from 'react-redux';
import { BrowserRouter, Switch,  Route } from 'react-router-dom'
import axios from 'axios';

import configureStore from '../store/customerInvoicesStore';
import CustomerInvoiceContainer from '../containers/CustomerInvoicesContainer';
import InvoiceSettingsPage from '../components/customerInvoices/Settings';
import { pendingRequestInterceptors, pendingRsponseInterceptors } from '../../utils/interceptors';

import "ag-grid-community/dist/styles/ag-grid.css";
import "ag-grid-community/dist/styles/ag-theme-balham.css";

import { LicenseManager } from "ag-grid-enterprise";
LicenseManager.setLicenseKey(null);

axios.interceptors.request.use(...pendingRequestInterceptors);
axios.interceptors.response.use(...pendingRsponseInterceptors);

// See documentation for https://github.com/reactjs/react-redux.
// This is how you get props from the Rails view into the redux store.
// This code here binds your smart component to the redux store.
const CustomerinvoicesApp = (props) => (
  <Provider store={configureStore(props)}>
    <BrowserRouter>
      <Switch>
        <ContainerRoute exact path="/react/invoices" component={CustomerInvoiceContainer} />
        <ContainerRoute exact path="/react/invoices/settings" component={InvoiceSettingsPage} />
      </Switch>
    </BrowserRouter>
  </Provider>
);

const ContainerRoute = ({ component: Component, ...rest }) => (
  <Route {...rest} render={props => (
    <Component {...props} />
   )} />
);

export default CustomerinvoicesApp;
