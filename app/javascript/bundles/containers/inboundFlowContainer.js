import React, { Component } from 'react'
import { connect } from 'react-redux';
import { PageHeader, Row, Col } from 'antd';
import GridReceiving from '../components/inboundFlow/Grid';
import GridShipment from '../components/fbaRemovalShipments/Grid';
import GridWorkOrder from '../components/stagingInventory/Grid';
import * as actions from '../actions/inboundFlow';

class inboundFlowContainer extends Component {
  render() {
    return (
      <div style={{ height: '100%', marginLeft: '-20px', marginRight: '-20px' }}>
        <PageHeader title='Inbound Flow' />
        <div style={{ height: 'calc(100% - 74px)' }}>
          <div
            style={{
              display: 'flex',
              flexDirection: 'row',
              height: '50%',
              marginTop: '5px'
            }}>
            <div style={{ width: '50%' }}>
              <GridReceiving />
            </div>
            <div style={{ width: '50%' }}>
              <GridReceiving/>
            </div>
          </div>

          <div
          style={{
            height: '50%',
            margin: '20px'
          }}>
            <GridWorkOrder />
          </div>
        </div>
      </div>
    );
  }
}

export default inboundFlowContainer;
