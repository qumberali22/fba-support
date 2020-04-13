import React, { Component } from 'react'
import { Drawer, Tooltip, Button } from 'antd';
import { round } from 'lodash';

import CreateShipmentModel from './createShipment/CreateShipmentModel';
import PendingItems from './PendingItems';
import InboundShipmentGrid from './InboundShipmentGrid';

export default class AddToShipmentModal extends Component {
  state = {
    isShipmentModalOpen: false,
    selectedPOItem: {}
  }

  handleOpenShipmentModal = ({ selectedPOItem }) => {
    this.setState({ isShipmentModalOpen: true, selectedPOItem });
  }

  handleCloseCreateModal = () => {
    this.setState({ isShipmentModalOpen: false });
  }


  render() {
    const { isPendingItemsDrawerOpen, onClose } = this.props;

    return (
      <div>
        <Drawer
          width={950}
          visible={isPendingItemsDrawerOpen}
          onClose={onClose}
          style={{
            marginTop: '50px',
          }}>
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              height: 'calc(100% - 40px)'
            }}>
              <div style={{ height: '60%' }}>
                <PendingItems {...this.props} onOpenShipmentModal={this.handleOpenShipmentModal}/>
              </div>
              <div style={{ height: '40%' }}>
                <InboundShipmentGrid {...this.props}/>
              </div>
          </div>
        </Drawer>

        <CreateShipmentModel
          {...this.props}
          {...this.state}
          onClose={this.handleCloseCreateModal}
        />
      </div>
    );
  }
}
