import React from 'react';
import { Provider } from 'react-redux';
import { BrowserRouter, Route, Switch } from 'react-router-dom';
import configureStore from '../store/listerStore';
import InvoicesContainer from '../containers/lister/ListerContainer';
import InventoryContainer from '../containers/lister/listerInventoryContainer';
import ProfitableMatches from '../containers/lister/ProfitableMatches'
import RestrictedBrands from '../containers/lister/RestrictedBrands'
import ApproveMatches from '../containers/lister/ApproveMatches'
import ListingSkuContainer from '../containers/lister/ListingSkuContainer'

// See documentation for https://github.com/reactjs/react-redux.
// This is how you get props from the Rails view into the redux store.
// This code here binds your smart component to the redux store.
const InvoicesApp = (props) => (
  <Provider store={configureStore(props)}>
    <BrowserRouter>
      <Switch>
        <Route exact path="/react/lister/upload" component={InvoicesContainer} />
        <Route exact path="/react/lister/inventory" component={InventoryContainer} />
        <Route exact path="/react/lister/restricted_brands" component={RestrictedBrands} />
        <Route exact path="/react/lister/profitable_matches" component={ProfitableMatches} />
        <Route exact path="/react/lister/approve_matches" component={ApproveMatches} />
        <Route exact path="/react/lister/listing_sku" component={ListingSkuContainer} />
      </Switch>
    </BrowserRouter>
  </Provider>
);

export default InvoicesApp;
