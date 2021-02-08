import React from 'react';
import { Provider } from 'react-redux';
import { BrowserRouter, Route, Switch } from 'react-router-dom';
import configureStore from '../store/listerStore';
import InvoicesContainer from '../containers/lister/ListerContainer';
import InventoryContainer from '../containers/lister/listerInventoryContainer';

// See documentation for https://github.com/reactjs/react-redux.
// This is how you get props from the Rails view into the redux store.
// This code here binds your smart component to the redux store.
const InvoicesApp = (props) => (
  <Provider store={configureStore(props)}>
    <BrowserRouter>
      <Switch>
        <Route exact path="/react/lister/upload" component={InvoicesContainer} />
        <Route exact path="/react/lister/inventory" component={InventoryContainer} />
      </Switch>
    </BrowserRouter>
  </Provider>
);

export default InvoicesApp;
