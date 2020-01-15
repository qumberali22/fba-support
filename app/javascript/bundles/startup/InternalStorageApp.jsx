import React from 'react';
import { Provider } from 'react-redux';
import { BrowserRouter, Switch,  Route } from 'react-router-dom'

import configureStore from '../store/internalStorageStore';
import MasterInternalStorageContainer from '../containers/internal-storage/MasterInternalStorageContainer';
import CurrentUserInternalStorageContainer from '../containers/internal-storage/CurrentUserInternalStorageContainer';

import "ag-grid-community/dist/styles/ag-grid.css";
import "ag-grid-community/dist/styles/ag-theme-balham.css";

import { LicenseManager } from "ag-grid-enterprise";
LicenseManager.setLicenseKey(null);

// See documentation for https://github.com/reactjs/react-redux.
// This is how you get props from the Rails view into the redux store.
// This code here binds your smart component to the redux store.
const InternalStorageApp = (props) => (
  <Provider store={configureStore(props)}>
    <BrowserRouter>
      <Switch>
        <ContainerRoute exact path="/react/master-internal-storage" component={MasterInternalStorageContainer} />
        <ContainerRoute exact path="/react/internal-storage" component={CurrentUserInternalStorageContainer} />
      </Switch>
    </BrowserRouter>
  </Provider>
);

const ContainerRoute = ({ component: Component, ...rest }) => (
  <Route {...rest} render={props => (
    <Component {...props} />
   )} />
);

export default InternalStorageApp;
