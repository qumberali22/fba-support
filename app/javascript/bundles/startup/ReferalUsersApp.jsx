
import React from 'react';
import { Provider } from 'react-redux';
import configureStore from '../store/referalUsers';
import ReferalUsers from '../containers/ReferalUsers';
import { BrowserRouter, Switch, Route } from 'react-router-dom';

const ReferalUsersApp = (props) => (
  <Provider store={configureStore(props)}>
    <BrowserRouter>
      <Switch>
        <Route exact path="/react/referal_users" render={() => <ReferalUsers />} />
      </Switch>
    </BrowserRouter>
  </Provider>
);

export default ReferalUsersApp;