import React, { Component } from 'react';
import { Provider } from 'react-redux';
import { BrowserRouter, Switch, Route } from 'react-router-dom'
import { Tabs, PageHeader, Button, notification } from 'antd';

import configureStore from '../store/dropShipStore';
import UploadDropShipContainer from '../containers/dropShip/uploadDropShipContainer';
import DropShipsGridContainer from '../containers/dropShip/dropShipsGridContainer';
import OrdersDropShip from '../containers/dropShip/ordersDropShipContainer';

import "ag-grid-community/dist/styles/ag-grid.css";
import "ag-grid-community/dist/styles/ag-theme-balham.css";

import { LicenseManager } from "ag-grid-enterprise";
LicenseManager.setLicenseKey(null);

const { TabPane } = Tabs;
let notificationKey = `open${Date.now()}`;

// See documentation for https://github.com/reactjs/react-redux.
// This is how you get props from the Rails view into the redux store.
// This code here binds your smart component to the redux store.
class DropShipApp extends Component {

  state = {
    activeTab: 'Upload'
  }

  componentDidMount() {
    const { currentUser: { is_repricer_data_synced }, currentComponent } = this.props || {};
    if (!is_repricer_data_synced && currentComponent === 'Amazon') {
      notificationKey = `open${Date.now()}`
      notification.warning({
        message: `Warning`,
        description: `Currently, Repricer hasn't been enabled on your account.`,
        top: 65,
        duration: 0,
        btn: (
          <a href="/react/reprice/user-guide" className="btn btn-primary">Click here. Go to Setting Up Repricer.</a>
        ),
        key: notificationKey
      });
    }
  }

  componentWillUnmount() {
    notification.close(notificationKey)
  }

  getContainer = () => {
    const { activeTab } = this.state;
    if (activeTab === 'Products') return <DropShipsGridContainer {...this.props} key='1' />;
    if (activeTab === 'Orders') return <OrdersDropShip {...this.props} key='2' />;
    if (activeTab === 'Upload') return <UploadDropShipContainer {...this.props} key='3' />;
  }

  render() {
    const { activeTab } = this.state;
    const activeStyle = { backgroundColor: '#23b7e5', color: 'white' };
    return (
      <Provider store={configureStore(this.props)}>
        <BrowserRouter>
          <Switch>
            <div id='dropShip-tabs' style={{ height: '100%' }}>
              <PageHeader
                style={{ height: '54px', width: '103%', marginLeft: '-20px', backgroundColor: '#d5dbe3' }}
                title={<div style={{ paddingLeft: 10 }}>FBM</div>}
                extra={
                  <div> 
                    <Button.Group onClick={(e) => this.setState({ activeTab: e.target.value })}>
                      <Button style={activeTab === 'Products' ? activeStyle : {}} value="Products">Listings</Button>
                      <Button style={activeTab === 'Orders' ? activeStyle : {}} value="Orders">Orders</Button>
                      <Button style={activeTab === 'Upload' ? activeStyle : {}} value="Upload">Product Research</Button>
                    </Button.Group>
                  </div>
                }
              />
              <div style={{ height: "calc(100% - 56px)" }}>
                {this.getContainer()}
              </div>
            </div>
          </Switch>
        </BrowserRouter>
      </Provider>
    )
  }
}

export default DropShipApp;
