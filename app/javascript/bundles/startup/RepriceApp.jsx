import React from 'react';
import { Provider } from 'react-redux';
import { BrowserRouter, Switch,  Route } from 'react-router-dom'

import configureStore from '../store/repriceStore';
import RepriceContainer from '../containers/reprice/RepriceContainer';
import StrategyListingContainer from '../containers/reprice/StrategyListingContainer';
import ProductListingContainer from '../containers/reprice/ProductListingContainer';

import "ag-grid-community/dist/styles/ag-grid.css";
import "ag-grid-community/dist/styles/ag-theme-balham.css";

import { LicenseManager } from "ag-grid-enterprise";
LicenseManager.setLicenseKey(null);

const RepriceApp = (props) => (
  <Provider store={configureStore(props)}>
    <BrowserRouter>
      <Switch>
        <ContainerRoute exact path="/react/reprice/strategy" component={RepriceContainer} />
        <ContainerRoute exact path="/react/reprice/strategy/listing" component={StrategyListingContainer} />
        <ContainerRoute exact path="/react/reprice/strategy/products" component={ProductListingContainer} />
      </Switch>
    </BrowserRouter>
  </Provider>
);

const ContainerRoute = ({ component: Component, ...rest }) => (
  <Route {...rest} render={props => (
    <Component {...props} />
  )} />
);

export default RepriceApp;
