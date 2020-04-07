import React, { Component } from 'react'
import { Divider, Button, Icon, Modal } from 'antd';

import PlanListing from './PlanListing';
import TransportForm from './TransportForm'

export default class CreateShipmentModel extends Component {
  state = {
    transportContent: {}
  };

  // submitCreatePlan = () => {
  //   const { createPlan, isCasePack, selectedWorkOrder } = this.props;

  //   const { case_qty: caseQty, id } = selectedWorkOrder || {};
  //   const { validateFieldsAndScroll } = this.currentForm;

  //   validateFieldsAndScroll((err, values) => {
  //     if (!err) {
  //       const { warehouse, looseQty, isSingle, boxQty, shippingMethod, isDeliveredByAmazon = false, carrier, name, email, phone, fax } = values;
  //       let qty = isSingle ? 1 : (looseQty || boxQty);

  //       if (isCasePack) {
  //         qty = caseQty * qty;
  //       }

  //       const transportContent = {
  //         delivery_by_amazon: isDeliveredByAmazon,
  //         shipment_type: shippingMethod,
  //         carrier,
  //         name,
  //         email,
  //         fax,
  //         phone
  //       };

  //       this.setState({ transportContent });

  //       createPlan({
  //         stageId: id,
  //         qty,
  //         warehouseId: warehouse,
  //         isCasePack
  //       });
  //     }
  //   });
  // }

  // handleClose = () => {
  //   const { handleAddToNewShipmentModelClose, resetPlans, setChoosePlanFalse, setCreatePlanFalse } = this.props;
  //   const { resetFields } = this.currentForm || {};

  //   handleAddToNewShipmentModelClose();
  //   resetPlans();
  //   setChoosePlanFalse();
  //   setCreatePlanFalse();
  //   this.setState({ current: CREATE_PLAN });
  //   if (resetFields) resetFields();
  // }

  // footer = () => {
  //   return (
  //     <div>
  //       <Button
  //         type="primary">
  //         {nextBtnText}
  //         <Icon type="right" />
  //       </Button>
  //       <div style={{ float: "left" }}>
  //         <Button
  //           onClick={this.handleClose}>
  //           Close
  //         </Button>
  //       </div>
  //     </div>
  //   );
  // }

  render() {
    const { isShipmentModalOpen } = this.props;
  
    return (
      <Modal
        width='60%'
        title="Create New Shipment"
        visible={isShipmentModalOpen}
        destroyOnClose={true}
        closable={false}
        onCancel={this.handleClose}>
        <div>
          <div>
            <PlanListing/>
            <TransportForm/>
          </div>
        </div>
      </Modal>
    );
  }
}
