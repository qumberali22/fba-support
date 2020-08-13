import React from 'react';
import { Provider } from 'react-redux';
import { BrowserRouter, Switch,  Route } from 'react-router-dom'
import axios from 'axios';

import configureStore from '../store/allOrdersStore';
import AllOrdersContainer from '../containers/allOrders/allOrdersContainer';
import { pendingRsponseInterceptors, pendingRequestInterceptors } from '../../utils/interceptors';

axios.interceptors.request.use(...pendingRequestInterceptors);
axios.interceptors.response.use(...pendingRsponseInterceptors);

// See documentation for https://github.com/reactjs/react-redux.
// This is how you get props from the Rails view into the redux store.
// This code here binds your smart component to the redux store.
const AllOrdersApp = (props) => (
  <Provider store={configureStore(props)}>
    <BrowserRouter>
        <Switch>
          <ContainerRoute path="/react/all_orders" component={AllOrdersContainer} />
        </Switch>
     </BrowserRouter>
  </Provider>
);

const ContainerRoute = ({ component: Component, ...rest }) => (
  <Route {...rest} render={props => (
    <Component {...props} />
  )} />
);

export default AllOrdersApp;
