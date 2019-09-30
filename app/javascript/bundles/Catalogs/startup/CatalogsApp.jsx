import React from 'react';
import { Provider } from 'react-redux';

import configureStore from '../store/catalogsStore'

import CatalogJobContainer from '../containers/catalogJobContainer';
import ProcessedMainCatalogs from '../containers/processedCatalogMainContainer';

import CatalogInProcessingContainer from '../containers/catalogInProcessesContainer' 
import catalogWithErrorsContainer from '../containers/catalogWithErrorsContainer' 
import ProcessedCatalogsContainer from '../containers/processedCatalogsContainer' 

import centrailContainer from '../containers/CentralContainerForCatalogs'

import { BrowserRouter, Switch,  Route } from 'react-router-dom'
import "ag-grid-community/dist/styles/ag-grid.css";
import "ag-grid-community/dist/styles/ag-theme-balham.css";

import { LicenseManager } from "ag-grid-enterprise";
import processedCatalogMainContainer from '../containers/processedCatalogMainContainer';
LicenseManager.setLicenseKey(null);

// See documentation for https://github.com/reactjs/react-redux.
// This is how you get props from the Rails view into the redux store.
// This code here binds your smart component to the redux store.
const CatalogsApp = (props) => (
  <Provider store={configureStore(props)}>
    <BrowserRouter>
        <Switch>
          <ContainerRoute exact path="/react/catalog_jobs" component={centrailContainer} />
          <ContainerRoute exact path="/react/catalogs" component={centrailContainer} />
          <ContainerRoute exact path="/react/catalogs/processing" component={CatalogInProcessingContainer} />
          <ContainerRoute exact path="/react/catalogs/processed" component={ProcessedCatalogsContainer} />
          <ContainerRoute exact path="/react/catalogs/errors" component={catalogWithErrorsContainer} />
        </Switch>
     </BrowserRouter>
  </Provider>
);

const ContainerRoute = ({ component: Component, ...rest }) => (
  <Route {...rest} render={props => (
    <Component {...props} />
   )} />
);

export default CatalogsApp;
