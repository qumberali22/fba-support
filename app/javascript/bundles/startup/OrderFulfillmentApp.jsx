import React from 'react';
import { Provider } from 'react-redux';
import { BrowserRouter, Route, Switch } from 'react-router-dom';
import configureStore from '../store/purchaseOrdersStore';
import { PageHeader, Button } from 'antd';
import OrderFulfillmentContainer from '../containers/purchaseOrders/OrderFulfillmentContainer';

// See documentation for https://github.com/reactjs/react-redux.
// This is how you get props from the Rails view into the redux store.
// This code here binds your smart component to the redux store.
const OrderFulfillmentApp = (props) => (
  <Provider store={configureStore(props)}>
    <AO />
  </Provider>
);
const url = new URL(window.location.href);
const tab = url.searchParams.get('tab');
class AO extends React.Component {

  render() {
    const activeStyle = { backgroundColor: '#23b7e5', color: 'white' };
    return (
      <BrowserRouter>
        <Switch>
          <Route exact path="/react/orders_fulfillment" render={() =>
            <div id='orders_fulfillment-tabs' style={{ height: '100%' }}>
              <PageHeader
                style={{ height: '56px', width: '103%', marginLeft: '-20px', backgroundColor: '#d5dbe3' }}
                title='Orders Fulfillment'
              />
              <div style={{ height: "calc(100% - 56px)"}}>
                <OrderFulfillmentContainer />
              </div>
            </div>
          } />
        </Switch>
      </BrowserRouter>
    );
  }
}

export default OrderFulfillmentApp;
