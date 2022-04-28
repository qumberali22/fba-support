import React, { Component } from 'react';
import { Tabs, Tooltip, notification } from 'antd';

import DropShipApp from './DropShipApp.jsx';
import AutoOrderingApp from './AutoOrderingApp.jsx';
import ListerApp from './ListerApp.jsx';
import MarketPlaceSettingsApp from './MarketPlaceSettingsApp.jsx';

import "ag-grid-community/dist/styles/ag-grid.css";
import "ag-grid-community/dist/styles/ag-theme-balham.css";

import { LicenseManager } from "ag-grid-enterprise";
LicenseManager.setLicenseKey(null);

const { TabPane } = Tabs;

// See documentation for https://github.com/reactjs/react-redux.
// This is how you get props from the Rails view into the redux store.
// This code here binds your smart component to the redux store.
const url = new URL(window.location.href);
const splitedURL = url.pathname.split('/');
let currentTab = splitedURL[2] == 'auto_ordering' ? 'Walmart' : splitedURL[2] === 'lister' ? 'Lister' : 'Amazon';
let notificationKey;
class DropShipAndAOCombinedApp extends Component {
  state = {
    currentComponent: currentTab
  }

  repricerNotification = () => {
    notification.close(notificationKey);
    const { currentComponent } = this.state;
    const { is_repricer_data_synced } = this.props?.currentUser || {};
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

  componentDidMount() {
    const { authToken, refresh_token, walmart_consumer_key } = this.props?.currentUser || {};
    const { currentComponent } = this.state;
    if (refresh_token && authToken && currentTab === 'Amazon') {
      if (currentComponent !== 'Amazon') {
        currentTab = 'Amazon'
        this.setState({ currentComponent: 'Amazon' })
      }
      this.repricerNotification();
    } else {
      if (!authToken) {
        currentTab = 'Settings'
        this.setState({ currentComponent: 'Settings' })
      } else {
        if (currentTab === 'Walmart' && walmart_consumer_key && currentComponent !== 'Walmart') {
          currentTab = 'Walmart';
          this.setState({ currentComponent: 'Walmart' })
        } else if (currentTab === 'Amazon' && walmart_consumer_key) {
          currentTab = 'Walmart';
          this.setState({ currentComponent: 'Walmart' })
        } else if (currentTab === 'Lister' && currentComponent !== 'Lister') {
          currentTab = 'Lister';
          this.setState({ currentComponent: 'Lister' })
        } else {
          currentTab = 'Settings'
          this.setState({ currentComponent: 'Settings' })
        }
      }
    }
  }
  componentDidUpdate() {
    this.repricerNotification();
  }

  tabChanges = (tab) => {
    const { walmart_consumer_key, walmart_secret_key } = this.props?.currentUser || {};
    // if (tab === 'Lister') {
    //   notification.info({
    //     message: 'Please Enter Walmart Credentials',
    //     top: 65
    //   });
    // }

    this.setState({ currentComponent: tab });
  }

  render() {
    const { authToken, refresh_token, walmart_consumer_key } = this.props?.currentUser || {};
    const { currentComponent } = this.state || {};
    return (
      <div id='DropShipAndAOCombinedApp-parent-component' style={{ height: 'calc(100% + 10px)', marginLeft: '-15px' }}>
        <Tabs onChange={this.tabChanges} type="card" activeKey={currentComponent} style={{ height: '100%' }}>
          <TabPane disabled={!(refresh_token && authToken)} tab={
            <Tooltip title={!(refresh_token && authToken) ? 'Please provide MWS credentials over Profile Page to view this tab!' : ''}>
              Amazon
            </Tooltip>
          } key="Amazon" id='amazon' style={{ height: (currentComponent === 'Amazon') ? '100%' : '0px', marginTop: '-16px' }}>
            {currentComponent === 'Amazon' && authToken && refresh_token ? <DropShipApp {...this.props} currentComponent={currentComponent} /> : null}
          </TabPane>
          <TabPane disabled={!(authToken && walmart_consumer_key)} tab={
            <Tooltip title={!authToken ? 'Please provide Walmart credentials over Profile Page to view this tab!' : ''}>
              Walmart
            </Tooltip>
          } key="Walmart" id='walmart' style={{ height: (currentComponent === 'Walmart') ? '100%' : '0px', marginTop: '-2px' }}>
            {currentComponent === 'Walmart' && authToken && walmart_consumer_key ? <AutoOrderingApp {...this.props} /> : null}
          </TabPane>
          <TabPane tab="Create Listings HERE!" key="Lister" id='lister' style={{ height: (currentComponent === 'Lister') ? '100%' : '0px', marginTop: '-2px' }}>
            {currentComponent === 'Lister' ? <ListerApp {...this.props} /> : null}
          </TabPane>
          <TabPane tab="Settings" key="Settings" id='settings' style={{ height: (currentComponent === 'Settings') ? '100%' : '0px', marginTop: '-2px', overflow: 'scroll' }}>
            {currentComponent === 'Settings' ? <MarketPlaceSettingsApp {...this.props} /> : null}
          </TabPane>
        </Tabs>
      </div>
    )
  }
}

export default DropShipAndAOCombinedApp;
