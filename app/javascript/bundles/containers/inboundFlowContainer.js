import React, { Component } from 'react'
import { connect } from 'react-redux';
import { PageHeader, Row, Col } from 'antd';
import GridReceiving from '../components/inboundFlow/Receiving';
import GridShipment from '../components/inboundFlow/Shipment';
import GridWorkOrder from '../components/stagingInventory/Grid';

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
            <div style={{ width: '60%' }}>
              <GridReceiving/>
            </div>
            <div style={{ width: '40%' }}>
              <GridShipment/>
            </div>
          </div>

          <div
          style={{
            height: '50%',
            margin: '20px'
          }}>
            <GridWorkOrder/>
          </div>
        </div>
      </div>
    );
  }
}

export default inboundFlowContainer;
