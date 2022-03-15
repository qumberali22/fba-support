import React, { Component } from 'react';
import { Provider } from 'react-redux';
import { BrowserRouter, Switch, Route } from 'react-router-dom'
import { Tabs, PageHeader, Button, Modal, Typography, Switch as AntdSwitch } from 'antd';
const { Text } = Typography;
import axios from 'axios';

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
    activeTab: 'Upload',
    isAuthorizationModalEnable: false,
    reason: ''
  }

  componentDidMount() {
    const { currentUser: { authToken, refresh_token } } = this.props;    
    console.log("🚀 ~ file: DropShipApp.jsx ~ line 34 ~ DropShipApp ~ componentDidMount ~ this.props", this.props)
    if (authToken) {
      if(refresh_token) {
        try{
          axios({
            method: 'GET',
            url: `${process.env.AO_API_URL}/supplier/check-supplier`,
            headers: {
              'Authorization': `Bearer ${authToken}`
            }
          }).then((payload) => {
            this.setState({isAuthorizationModalEnable: false})
          }).catch((error) => {
            const { response } = error || {};
            const { data } = response || {};
            const { message, success } = data || {};
            this.setState({isAuthorizationModalEnable: true, reason: message})
          })
        } catch (e) {}
      } else {
        this.setState({isAuthorizationModalEnable: true, reason: 'Refresh token not found'});
      }
    } else {
      this.setState({isAuthorizationModalEnable: true, reason: 'Auth token not found'});
    }
  }

  getContainer = () => {
    const { activeTab } = this.state;
    if (activeTab === 'Products') return <DropShipsGridContainer {...this.props} key='1' />;
    if (activeTab === 'Orders') return <OrdersDropShip {...this.props} key='2' />;
    if (activeTab === 'Upload') return <UploadDropShipContainer {...this.props} key='3' />;
  }

  closeAuthorizationModal = () => {
    this.setState({isAuthorizationModalEnable: false})
  }

  handleSwitchChange = () => {
    const { currentUser: { email, refresh_token, id } } = this.props;
    try{
      axios({
        method: 'POST',
        url: `${process.env.AO_API_URL}/unauthorized/add-amazon-supplier`,
        data: {
          email: 'tayyab@qbatch.com',
          refreshToken: refresh_token
        }
      }).then(({data}) => {
        console.log("🚀 ~ file: DropShipApp.jsx ~ line 83 ~ DropShipApp ~ data", data)
        const { authToken } = data.createRes;
        axios({
          method: 'PUT',
          url: `/api/v2/users/${id}`,
          data: {
            user: {
              auto_ordering_auth_token: authToken
            }
          }
        }).then(({ data }) => {
          const { status, message } = data;
          if (status === true) {
            notification.success({
              message: 'USER ACCOUNT UPDATION SUCCESSFUL',
              description: message,
              top: 65
            })
          }
        }).catch((error) => {
          notification.error({
            message: 'USER ACCOUNT UPDATION PLUS FAILED',
            description: error.message,
            top: 65
          })
        })
      }).catch((error) => {
        console.log("🚀 ~ file: DropShipApp.jsx ~ line 43 ~ DropShipApp ~ componentDidMount ~ error", error)
        const { response } = error || {};
        const { data } = response || {};
        const { message, success } = data || {};
        console.log("🚀 ~ file: DropShipApp.jsx ~ line 46 ~ DropShipApp ~ componentDidMount ~ message", message)
        if( message )
        this.setState({isAuthorizationModalEnable: true, reason: message})

      })
    } catch (e){}
  }

  render() {
    const { activeTab, isAuthorizationModalEnable, reason } = this.state;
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
              {isAuthorizationModalEnable &&
                <Modal
                  title="Amazon Supplier Authorization"
                  // okText="Submit"
                  maskClosable={false}
                  destroyOnClose={true}
                  width='612px'
                  visible={isAuthorizationModalEnable}
                  footer={false}
                  // onCancel={() => this.closeAuthorizationModal()}
                  // onOk={() => this.handleUserDeliveryModalChange(activeOrder)}
                >
                  <div>
                    {
                      ['Supplier not founds', 'Refresh token not found', 'Auth token not found', "wrong refresh token"].includes(reason) ?
                        <Text key='1' style={{ marginRight: 20, fontWeight: '800', fontSize: '15px' }}>
                          {'Your account is not setup with Amazon FBM yet. Please turn on here: '}
                          <AntdSwitch onChange={ () => this.handleSwitchChange() } />
                        </Text>
                      : ['Invalid refresh token'].includes(reason) ?
                        < Text key='1' style={{ marginRight: 20, fontWeight: '800', fontSize: '15px' }}>
                          {'You need to reauthorize Sales Support application over Seller Central. '}
                          <a href='https://sellercentral.amazon.com/apps/authorize/consent?application_id=amzn1.sellerapps.app.5ddb8e47-d21c-4ad4-b2d7-db98f8d2b613'>Click here to Re Authorize.</a>
                        </Text>
                        : <></>
                    }
                  </div>
                </Modal>
              }
            </div>
          </Switch>
        </BrowserRouter>
      </Provider>
    )
  }
}

export default DropShipApp;
