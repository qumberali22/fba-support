import React, { Component } from 'react'
import { Divider, Steps, Button, Icon, Drawer } from 'antd';
const { Step } = Steps;

import CreatePlanForm from './CreatePlanForm';
import ChoosePlanForm from './ChoosePlanForm';
import UpdateQuantityForm from './UpdateQuantityForm';

const steps = [
  {
    title: 'Create Plan',
    content: CreatePlanForm,
  },
  {
    title: 'Create Shipment',
    content: ChoosePlanForm,
  },
  {
    title: 'Update Quantity',
    content: UpdateQuantityForm,
  }
];

const stepTypes = {
  CREATE_PLAN: 0,
  CREATE_SHIPMENT: 1,
  UPDATE_QUANTITY: 2
}

export default class AddToNewShipmentModal extends Component {
  state = {
    current: 0
  };

  componentWillReceiveProps(nextProps) {
    const { setCreatePlanFalse, setChoosePlanFalse, getShipmentPlans, selectedWorkOrderId, getStagingInventory } = this.props;
    const { createNewShipment } = nextProps;
    const { createPlan, choosePlan, plans } = createNewShipment || {};
    const { CREATE_SHIPMENT, UPDATE_QUANTITY, CREATE_PLAN } = stepTypes;
    const { current } = this.state;

    if (plans && plans.length && current === CREATE_PLAN) {
      this.setState({ current: CREATE_SHIPMENT });
    }

    if (createPlan) {
      setCreatePlanFalse();
      getShipmentPlans({ stageId: selectedWorkOrderId })
        .then(() => this.setState({ current: CREATE_SHIPMENT }));
    }

    if (choosePlan) {
      setChoosePlanFalse();
      getStagingInventory()
        .then(() => this.setState({ current: UPDATE_QUANTITY }));
    }
  }

  submitCreatePlan = () => {
    const { createPlan, selectedWorkOrderId, workOrders } = this.props;
    const workOrder = workOrders.find(({ id }) => id === selectedWorkOrderId);
    const {
      loose_box: isLooseBox,
      case_qty: caseQty
    } = workOrder || {};
    const { validateFieldsAndScroll } = this.currentForm;

    validateFieldsAndScroll((err, values) => {
      if (!err) {
        const { warehouse, looseQty, isSingle, boxQty } = values;
        let qty = isSingle ? 1 : (looseQty || boxQty);
        if (!isLooseBox) {
          qty = caseQty * qty;
        }

        createPlan({
          stageId: selectedWorkOrderId,
          qty,
          warehouseId: warehouse
        });
      }
    });
  }

  submitCreateShipment = () => {
    const { choosePlan, selectedWorkOrderId } = this.props;
    choosePlan({
      stageId: selectedWorkOrderId
    });
  }

  submitUpdateQty = () => {
    const { updateQty, selectedWorkOrderId, inboundShipmentItems } = this.props;
    const { validateFieldsAndScroll } = this.currentForm;
    let shipmentItemsId;

    if (inboundShipmentItems && inboundShipmentItems.length) {
      shipmentItemsId = inboundShipmentItems[0].id
    }

    validateFieldsAndScroll((err, values) => {
      if (!err) {
        const { qty } = values;
        updateQty({
          qty,
          stageId: selectedWorkOrderId,
          shipmentItemsId
        });
      }
    });
  }

  handleNext = (e) => {
    e.preventDefault();

    let { current } = this.state;
    const { CREATE_SHIPMENT, CREATE_PLAN, UPDATE_QUANTITY } = stepTypes;

    switch (current) {
      case CREATE_PLAN: {
        this.submitCreatePlan();
        break;
      }
      case CREATE_SHIPMENT: {
        this.submitCreateShipment();
        break;
      }
      default: {
        this.submitUpdateQty();
      }
    }
  }

  handleClose = () => {
    const { handleAddToNewShipmentModelClose, resetPlans, setChoosePlanFalse, setCreatePlanFalse } = this.props;
    const { resetFields } = this.currentForm || {};
    const { CREATE_PLAN } = stepTypes;

    resetPlans();
    setChoosePlanFalse();
    setCreatePlanFalse();
    this.setState({ current: CREATE_PLAN });
    if (resetFields) resetFields();
    handleAddToNewShipmentModelClose();
  }

  handleBack = () => {
    let { current } = this.state;
    const { resetPlans } = this.props;
    
    resetPlans();
    this.setState({ current: --current });
  }

  footer = () => {
    const { handleAddToNewShipmentModelClose, createNewShipment, fetching: rootFetching } = this.props;
    const { fetching } = createNewShipment || {};
    const { current } = this.state;
    const { CREATE_SHIPMENT, CREATE_PLAN, UPDATE_QUANTITY } = stepTypes;

    const loading = fetching || rootFetching;

    let nextBtnText;
    switch (current) {
      case CREATE_PLAN: {
        nextBtnText = 'Create Plan';
        break;
      }
      case CREATE_SHIPMENT: {
        nextBtnText = 'Create Shipment';
        break;
      }
      default: {
        nextBtnText = 'Done';
      }
    }

    return (
      <div
        style={{
          position: 'absolute',
          width: '100%',
          bottom: '68px',
          paddingRight: '48px'
        }}
      >
        <Divider/>
        <Button.Group style={{ float: 'right' }}>
          <Button
            disabled={current <= 0 || current === UPDATE_QUANTITY}
            onClick={this.handleBack}
            type="primary">
            <Icon type="left" />
            Back
          </Button>
          <Button
            type="primary"
            loading={loading}
            onClick={this.handleNext}>
            {nextBtnText}
            <Icon type="right" />
          </Button>
        </Button.Group>
        <div style={{ float: "left" }}>
          <Button
            onClick={this.handleClose}>
            Cancel
          </Button>
        </div>
      </div>
    );
  }

  render() {
    const { isAddToNewShipmentModalOpen } = this.props;
    const { current } = this.state;
    const stepsOptions = steps.map(({ title }, index) => <Step key={index} title={title} />);
    const CurrentStep = steps[current].content

    return (
      <Drawer
        width='40%'
        title="Create New Shipment"
        style={{ marginTop: '55px' }}
        visible={isAddToNewShipmentModalOpen}
        closable={false}
        onCancel={this.handleClose}
      >
        <div style={{ height: '300px' }}>
          <Steps current={current}>
            {stepsOptions}
          </Steps>
          <div style={{ marginTop: '30px '}}>
            <CurrentStep
              {...this.props}
              ref={form => this.currentForm = form}
            />
          </div>
          {this.footer()}
        </div>
      </Drawer>
    );
  }
}
