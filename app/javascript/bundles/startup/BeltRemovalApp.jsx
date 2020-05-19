import React from 'react';
import { Provider } from 'react-redux';
import { BrowserRouter, Switch,  Route } from 'react-router-dom'

import configureStore from '../store/beltRemovalStore';
import BeltRemovalContainer from '../containers/beltRemovalContainer';
import Scan2DContainer from '../containers/fbaRemovalShipments/Scan2D';

// See documentation for https://github.com/reactjs/react-redux.
// This is how you get props from the Rails view into the redux store.
// This code here binds your smart component to the redux store.
const BeltRemovalApp = (props) => (
  <Provider store={configureStore(props)}>
    <BrowserRouter>
        <Switch>
          <ContainerRoute path="/react/belt_removal/:shipmentid/:fnskus" component={BeltRemovalContainer} />
          <ContainerRoute path="/react/belt_removal/scan" component={Scan2DContainer} />
        </Switch>
     </BrowserRouter>
  </Provider>
);

const ContainerRoute = ({ component: Component, ...rest }) => (
  <Route {...rest} render={props => (
    <Component {...props} />
  )} />
);

export default BeltRemovalApp;
