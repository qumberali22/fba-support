import React, { Component } from 'react'
import { Modal } from 'antd';

import PlanListing from './PlanListing';
import TransportForm from './TransportForm'

export default class CreateShipmentModel extends Component {
  state = {
    transportContent: {}
  };

  submitCreatePlan = () => {
    const { createShipmentForPO, selectedNode, poItems, getPoIndex, onClose } = this.props;
    const { pendingPoIndex } = poItems || {}
    const { id: poIndexId } = pendingPoIndex || {};
  
    const { data } = selectedNode || {};
    const { id } = data || {};
    const { validateFieldsAndScroll } = this.TransportForm;

    validateFieldsAndScroll((err, values) => {
      if (!err) {
        const { shippingMethod, isDeliveredByAmazon = false, carrier, name, email, phone, fax } = values;

        const transportContent = {
          delivery_by_amazon: isDeliveredByAmazon,
          shipment_type: shippingMethod,
          carrier,
          name,
          email,
          fax,
          phone
        };

        createShipmentForPO({ poId: id, transportContent })
          .then(({ isShipmentCreated }) => {
            if (!isShipmentCreated) return;
            onClose();
            getPoIndex({ poIndexId });
          });
      }
    });
  }

  render() {
    const { isShipmentModalOpen, onClose, createBulkShipment } = this.props;
    const { fetching } = createBulkShipment || {};
  
    return (
      <Modal
        width='60%'
        title="Create New Shipment"
        visible={isShipmentModalOpen}
        destroyOnClose={true}
        onOk={this.submitCreatePlan}
        closable={false}
        confirmLoading={fetching}
        onCancel={onClose}>
        <div>
          <PlanListing {...this.props} />
          <TransportForm {...this.props} ref={(ref) => this.TransportForm = ref} />
        </div>
      </Modal>
    );
  }
}
