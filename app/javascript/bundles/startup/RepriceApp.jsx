import React from 'react';
import { Provider } from 'react-redux';
import { BrowserRouter, Switch,  Route } from 'react-router-dom'

import configureStore from '../store/repriceStore';
import RepriceContainer from '../containers/reprice/RepriceContainer';
import StrategyListingContainer from '../containers/reprice/StrategyListingContainer';
import SettingsContainer from '../containers/reprice/SettingsContainer';
import PriceHistoryContainer from '../containers/reprice/PriceHistoryContainer';
import DashboardContainer from '../containers/reprice/DashboardContainer';
import UserGuideContainer from '../containers/reprice/UserGuideContainer';
import ProductListingContainer from '../containers/reprice/ProductListingContainer';

import "ag-grid-community/dist/styles/ag-grid.css";
import "ag-grid-community/dist/styles/ag-theme-balham.css";

import { LicenseManager } from "ag-grid-enterprise";
LicenseManager.setLicenseKey(null);

const RepriceApp = (props) => {
  let fbaConfig = localStorage.getItem('fba_config');
  if (fbaConfig) fbaConfig = JSON.parse(fbaConfig);

  if (!fbaConfig?.visitRepricerGuide && !['/react/reprice/user-guide', '/react/reprice/walk-through'].includes(window.location.pathname)) {
    window.location = '/react/reprice/walk-through';
    return <div>Loading...</div>;
  }

  return (
    <Provider store={configureStore(props)}>
      <BrowserRouter>
        <Switch>
          <ContainerRoute exact path="/react/reprice/user-guide" component={UserGuideContainer} />
          <ContainerRoute exact path="/react/reprice/walk-through" component={UserGuideContainer} />
          <ContainerRoute exact path="/react/reprice/dashboard" component={DashboardContainer} />
          <ContainerRoute exact path="/react/reprice/strategy/:id" component={RepriceContainer} />
          <ContainerRoute exact path="/react/reprice/strategies" component={StrategyListingContainer} />
          <ContainerRoute exact path="/react/reprice/price-history" component={PriceHistoryContainer} />
          <ContainerRoute exact path="/react/reprice/settings" component={SettingsContainer} />
          <ContainerRoute exact path="/react/reprice/products" component={ProductListingContainer} />
        </Switch>
      </BrowserRouter>
    </Provider>
  )
};

const ContainerRoute = ({ component: Component, ...rest }) => (
  <Route {...rest} render={props => (
    <Component {...props} />
  )} />
);

export default RepriceApp;
