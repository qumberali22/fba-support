import React from 'react';
import { Provider } from 'react-redux';
import { BrowserRouter, Switch, Route } from 'react-router-dom'

import configureStore from '../../store/fbaRemovalShipmentsStore/Details';
import ListContainer from '../../containers/fbaRemovalShipments/List';
import SearchContainer from '../../containers/fbaRemovalShipments/Search'
import DetailsContainer from '../../containers/fbaRemovalShipments/Details'

import "ag-grid-community/dist/styles/ag-grid.css";
import "ag-grid-community/dist/styles/ag-theme-balham.css";

import { LicenseManager } from "ag-grid-enterprise";
LicenseManager.setLicenseKey(null);

// See documentation for https://github.com/reactjs/react-redux.
// This is how you get props from the Rails view into the redux store.
// This code here binds your smart component to the redux store.
const FbaRemovalShipmentDetailsApp = (props) => (
  <Provider store={configureStore(props)}>
    <BrowserRouter>
      <Switch>
        <ContainerRoute exact path="/react/fba_removal_shipments" component={ListContainer} />
        <ContainerRoute exact path="/react/fba_removal_shipments/search" component={SearchContainer} />
        <ContainerRoute exact path="/react/fba_removal_shipments/details" component={DetailsContainer} />
      </Switch>
    </BrowserRouter>
  </Provider>
);

const ContainerRoute = ({ component: Component, ...rest }) => (
  <Route {...rest} render={props => (
    <Component {...props} />
   )} />
);

export default FbaRemovalShipmentDetailsApp;
