import React from 'react';
import { Provider } from 'react-redux';
import { BrowserRouter, Route, Switch } from 'react-router-dom';
import configureStore from '../store/listerStore';
import { PageHeader, Tabs, Radio, Button } from 'antd';
const { TabPane } = Tabs;
import OrdersContainer from '../containers/autoOrdering/OrdersContainer';
import BuyingCredentialsContainer from '../containers/autoOrdering/BuyingCredentialsContainer';
import CreditCardsContainer from '../containers/autoOrdering/CreditCardsContainer';
import SuppliersContainer from '../containers/autoOrdering/SuppliersContainer';

// See documentation for https://github.com/reactjs/react-redux.
// This is how you get props from the Rails view into the redux store.
// This code here binds your smart component to the redux store.
const AutoOrderingApp = (props) => (
  <Provider store={configureStore(props)}>
    <AO />
    {/* <BrowserRouter>
      <Switch>
        <Route exact path="/react/auto_ordering" render={() =>
          <div id='auto-ordering-tabs' style={{ height: '100%' }}>
            <PageHeader
              style={{ height: '98px', width: '103%', marginLeft: '-20px' }}
              title={
                <div>
                  <h4 style={{ marginBottom: '19px'}}>Auto Ordering</h4>
                  <Button.Group value='large' onChange={handleChange}>
                    <Button value="large">Large</Button>
                    <Button value="default">Default</Button>
                    <Button value="small">Small</Button>
                  </Button.Group>
                </div>
              }
            />
          </div>
        } /> */}

        {/* <Route exact path="/react/lister/inventory" component={InventoryContainer} />
        <Route exact path="/react/lister/profitable_matches" component={ProfitableMatches} /> */}

      {/* </Switch>
    </BrowserRouter> */}
  </Provider>
);

class AO extends React.Component {
  state = {
    activeTab: 'orders',
  }

  getContainer = () => {
    const { activeTab } = this.state;
    if (activeTab === 'orders') return <OrdersContainer key='1' />;
    if (activeTab === 'buyingAccounts') return <BuyingCredentialsContainer key='2' />;
    if (activeTab === 'creditCard') return <CreditCardsContainer key='3' />;
    if (activeTab === 'supplier') return <SuppliersContainer key='4' />;
  }

  render() {
    const { activeTab } = this.state;
    const activeStyle = { backgroundColor: '#23b7e5', color: 'white' };
    return (
      <BrowserRouter>
        <Switch>
          <Route exact path="/react/auto_ordering" render={() =>
            <div id='auto-ordering-tabs' style={{ height: '100%' }}>
              <PageHeader
                style={{ height: '56px', width: '103%', marginLeft: '-20px', backgroundColor: '#d5dbe3' }}
                title='Auto Ordering'
                extra={
                  <div>
                    <Button.Group value='orders' onClick={(e) => this.setState({ activeTab: e.target.value}) }>
                      <Button style={activeTab === 'orders' ? activeStyle : {}} value="orders">Orders</Button>
                      <Button style={activeTab === 'buyingAccounts' ? activeStyle : {}} value="buyingAccounts">Purchasing Site Credentials</Button>
                      <Button style={activeTab === 'creditCard' ? activeStyle : {}} value="creditCard">Credit Card and Address</Button>
                      <Button style={activeTab === 'supplier' ? activeStyle : {}} value="supplier">Supplier Details</Button>
                    </Button.Group>
                  </div>
                }
              />
              <div style={{ height: '100%' }}>
                {this.getContainer()}
              </div>
            </div>
          } />
        </Switch>
      </BrowserRouter>
    );
  }
}

export default AutoOrderingApp;
