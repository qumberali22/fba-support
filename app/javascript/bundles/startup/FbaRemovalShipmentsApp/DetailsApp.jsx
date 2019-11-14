import React from 'react';
import { Provider } from 'react-redux';
import { BrowserRouter, Switch, Route } from 'react-router-dom'

import configureStore from '../../store/fbaRemovalShipmentsStore/Details';
import DetailsContainer from '../../containers/fbaRemovalShipments/Details'

// See documentation for https://github.com/reactjs/react-redux.
// This is how you get props from the Rails view into the redux store.
// This code here binds your smart component to the redux store.
const FbaRemovalShipmentDetailsApp = (props) => (
  <Provider store={configureStore(props)}>
    <BrowserRouter>
      <Switch>
        <ContainerRoute exact path="/react/fba_removal_shipments/:id" component={DetailsContainer} />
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
