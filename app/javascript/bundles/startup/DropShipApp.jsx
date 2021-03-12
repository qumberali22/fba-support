import React, { Component } from 'react';
import { Provider } from 'react-redux';
import { BrowserRouter, Switch, Route } from 'react-router-dom'
import { Tabs } from 'antd';

import configureStore from '../store/dropShipStore';
import UploadDropShipContainer from '../containers/dropShip/uploadDropShipContainer';
import DropShipsGridContainer from '../containers/dropShip/dropShipsGridContainer';
import OrdersDropShip from '../containers/dropShip/ordersDropShipContainer';

import "ag-grid-community/dist/styles/ag-grid.css";
import "ag-grid-community/dist/styles/ag-theme-balham.css";

import { LicenseManager } from "ag-grid-enterprise";
LicenseManager.setLicenseKey(null);

const { TabPane } = Tabs;

// See documentation for https://github.com/reactjs/react-redux.
// This is how you get props from the Rails view into the redux store.
// This code here binds your smart component to the redux store.

class DropShipApp extends Component {

  state = {
    componentHeight: 'Upload'
  }

  tabChanges = (key) => {
    this.setState({ componentHeight: key });
  }

  render() {
    return (
      <Provider store={configureStore(this.props)}>
        <BrowserRouter>
          <Switch>
            <Tabs onChange={this.tabChanges} type="card" defaultActiveKey="Upload">
              <TabPane tab="LISTINGS" key="Products" forceRender={true} style={{ height: (this.state.componentHeight == 'Products') ? '100%' : '0px' }}>
                {this.state.componentHeight == 'Products' ? <DropShipsGridContainer {...this.props} /> : null}
              </TabPane>
              <TabPane style={{ height: (this.state.componentHeight == 'Orders') ? '100%' : 0 }} tab="ORDERS" key="Orders" forceRender={true} >
                {this.state.componentHeight == 'Orders' ? <OrdersDropShip {...this.props} /> : null}

              </TabPane>
              <TabPane tab="PRODUCT RESEARCH" key="Upload" forceRender={true} style={{ height: (this.state.componentHeight == 'Upload') ? '100%' : '0px' }}>
                {this.state.componentHeight == 'Upload' ? <UploadDropShipContainer {...this.props} /> : null}
              </TabPane>

            </Tabs>
            {/* <ContainerRoute exact path="/react/drop-ships/upload" component={UploadDropShipContainer} /> */}
            {/* <ContainerRoute exact path="/react/drop-ships" component={DropShipsGridContainer} /> */}
            {/* <ContainerRoute exact path="/react/drop-ships/orders" component={OrdersDropShip} /> */}
          </Switch>
        </BrowserRouter>
      </Provider>
    )
  }
}

export default DropShipApp;
