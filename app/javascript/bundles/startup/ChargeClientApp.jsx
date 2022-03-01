
import React from 'react';
import { Provider } from 'react-redux';
import configureStore from '../store/purchaseOrdersStore';
import ChargeClientGridContainer from '../containers/chargeClient/chargeClientGridContainer';
import { BrowserRouter, Switch, Route } from 'react-router-dom';

const ChargeClientApp = (props) => (
  <Provider store={configureStore(props)}>
    <BrowserRouter>
      <Switch>
        <Route exact path="/react/charge_client/:id" render={() => <ChargeClientGridContainer />} />
      </Switch>
    </BrowserRouter>
  </Provider>
)

export default ChargeClientApp;
