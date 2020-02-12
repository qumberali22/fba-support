import React from 'react';
import { Provider } from 'react-redux';

import configureStore from '../store/profitCalculationManagerStore';
import ProfitCalculationManagerDashboardContainer from '../containers/profitCalculationManager/DashboardGridContainer';
import ProfitCalculationManagerInvoicesContainer from '../containers/profitCalculationManager/InvoicesContainer';


import "ag-grid-community/dist/styles/ag-grid.css";
import "ag-grid-community/dist/styles/ag-theme-balham.css";

import { BrowserRouter, Switch,  Route } from 'react-router-dom'

import { LicenseManager } from "ag-grid-enterprise";
LicenseManager.setLicenseKey(null);

// See documentation for https://github.com/reactjs/react-redux.
// This is how you get props from the Rails view into the redux store.
// This code here binds your smart component to the redux store.
const ProfitCalculationManagersApp = (props) => (
  <Provider store={configureStore(props)}>
    <BrowserRouter>
        <Switch>
          <ContainerRoute exact path="/react/profit_calculation_manager/dashboard" component={ProfitCalculationManagerDashboardContainer} />
          <ContainerRoute exact path="/react/profit_calculation_manager/invoices" component={ProfitCalculationManagerInvoicesContainer} />
        </Switch>
     </BrowserRouter>
  </Provider>
);

const ContainerRoute = ({ component: Component, ...rest }) => (
  <Route {...rest} render={props => (
    <Component {...props} />
   )} />
);

export default ProfitCalculationManagersApp;