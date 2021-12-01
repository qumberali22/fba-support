import React, { Component } from 'react';
import { Tabs, Tooltip } from 'antd';

import DropShipApp from './DropShipApp.jsx';
import AutoOrderingApp from './AutoOrderingApp.jsx';
import ListerApp from './ListerApp.jsx';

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
const currentTab = splitedURL[2] === 'auto_ordering' ? 'Walmart' : splitedURL[2] === 'lister' ? 'Lister' : 'Amazon';
class DropShipAndAOCombinedApp extends Component {

  state = {
    currentComponent: currentTab
  }

  tabChanges = (tab) => {
    this.setState({ currentComponent: tab });
  }

  render() {
    const { authToken } = this.props?.currentUser || {};
    return (
      <div id='DropShipAndAOCombinedApp-parent-component' style={{ height: 'calc(100% + 10px)', marginLeft: '-15px' }}>
        <Tabs onChange={this.tabChanges} type="card" defaultActiveKey={currentTab} style={{ height: '100%' }}>
          <TabPane tab="Amazon" key="Amazon" id='amazon' style={{ height: (this.state.currentComponent === 'Amazon') ? '100%' : '0px', marginTop: '-16px' }}>
            {this.state.currentComponent === 'Amazon' ? <DropShipApp {...this.props} /> : null}
          </TabPane>
          <TabPane disabled={!(authToken)} tab={
            <Tooltip title={!authToken ? 'Please provide Walmart credentials over Profile Page to view this tab!' : ''}>
              Walmart
            </Tooltip>
          } key="Walmart" id='walmart' style={{ height: (this.state.currentComponent === 'Walmart') ? '100%' : '0px', marginTop: '-2px' }}>
            {this.state.currentComponent === 'Walmart' ? <AutoOrderingApp {...this.props} /> : null}
          </TabPane>
          <TabPane tab="Lister" key="Lister" id='lister' style={{ height: (this.state.currentComponent === 'Lister') ? '100%' : '0px', marginTop: '-2px' }}>
            {this.state.currentComponent === 'Lister' ? <ListerApp {...this.props} /> : null}
          </TabPane>
        </Tabs>
      </div>
    )
  }
}

export default DropShipAndAOCombinedApp;
