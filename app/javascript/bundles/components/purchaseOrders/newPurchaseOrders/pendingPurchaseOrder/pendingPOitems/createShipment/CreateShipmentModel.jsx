import React, { Component } from 'react'
import { Modal } from 'antd';

import PlanListing from './PlanListing';
import TransportForm from './TransportForm'

export default class CreateShipmentModel extends Component {
  state = {
    transportContent: {}
  };

  submitCreatePlan = () => {
    const { createShipmentForPO, selectedNode, onCreateShipment, pendingPoItem } = this.props;
    const { id: poIndexId } = pendingPoItem || {};
  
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

        createShipmentForPO({ poId: id, transportContent, poIndexId }).then(({ isShipmentCreated, pendingPo }) => {
          if (!isShipmentCreated) return;
          onCreateShipment({ pendingPo });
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
