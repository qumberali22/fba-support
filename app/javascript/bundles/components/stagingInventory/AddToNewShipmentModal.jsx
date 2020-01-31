import React, { Component } from 'react'
import { Modal, Steps, Button, Icon } from 'antd';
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
    title: 'Choose Plan',
    content: ChoosePlanForm,
  },
  {
    title: 'Update Quantity',
    content: UpdateQuantityForm,
  }
];

const stepTypes = {
  CREATE_PLAN: 0,
  CHOOSE_PLAN: 1,
  UPDATE_QUANTITY: 2
}

export default class AddToNewShipmentModal extends Component {
  state = {
    current: 0
  };

  componentWillReceiveProps(nextProps) {
    const { setCreatePlanFalse, setChoosePlanFalse, getShipmentPlans, selectedWorkOrderId } = this.props;
    const { createNewShipment } = nextProps;
    const { createPlan, choosePlan, plans } = createNewShipment || {};
    const { CHOOSE_PLAN, UPDATE_QUANTITY } = stepTypes;

    if (plans && plans.length) {
      this.setState({ current: CHOOSE_PLAN });
    }

    if (createPlan) {
      setCreatePlanFalse();
      getShipmentPlans({ stageId: selectedWorkOrderId })
        .then(() => this.setState({ current: CHOOSE_PLAN }));
    }

    if (choosePlan) {
      setChoosePlanFalse();
      this.setState({ current: UPDATE_QUANTITY });
    }
  }

  submitCreatePlan = () => {
    const { createPlan, selectedWorkOrderId } = this.props;
    const { validateFieldsAndScroll } = this.currentForm;

    validateFieldsAndScroll((err, values) => {
      if (!err) {
        const { warehouse, qty } = values;

        createPlan({
          stageId: selectedWorkOrderId,
          qty,
          warehouseId: warehouse
        });
      }
    });
  }

  submitChoosePlan = () => {
    const { choosePlan, selectedWorkOrderId } = this.props;
    const { validateFieldsAndScroll } = this.currentForm;

    validateFieldsAndScroll((err, values) => {
      if (!err) {
        const { destination } = values;

        choosePlan({
          stageId: selectedWorkOrderId,
          planId: destination
        });
      }
    });
  }

  submitUpdateQty = () => {
    const { updateQty, selectedWorkOrderId } = this.props;
    const { validateFieldsAndScroll } = this.currentForm;

    validateFieldsAndScroll((err, values) => {
      if (!err) {
        const { qty } = values;
        updateQty({
          qty,
          stageId: selectedWorkOrderId
        });
      }
    });
  }

  handleNext = (e) => {
    e.preventDefault();

    let { current } = this.state;
    const { CHOOSE_PLAN, CREATE_PLAN, UPDATE_QUANTITY } = stepTypes;

    switch (current) {
      case CREATE_PLAN: {
        this.submitCreatePlan();
        break;
      }
      case CHOOSE_PLAN: {
        this.submitChoosePlan();
        break;
      }
      default: {
        this.submitUpdateQty();
      }
    }
  }

  handleBack = () => {
    let { current } = this.state;
    const { resetPlans } = this.props;

    resetPlans();
    this.setState({ current: --current });
  }

  footer = () => {
    const { handleAddToNewShipmentModelClose, createNewShipment } = this.props;
    const { fetching } = createNewShipment || {};
    const { current } = this.state;
    const { CHOOSE_PLAN, CREATE_PLAN, UPDATE_QUANTITY } = stepTypes;

    let nextBtnText;
    switch (current) {
      case CREATE_PLAN: {
        nextBtnText = 'Create Plan';
        break;
      }
      case CHOOSE_PLAN: {
        nextBtnText = 'Choose Plan';
        break;
      }
      default: {
        nextBtnText = 'Done';
      }
    }

    return (
      <div>
        <Button.Group>
          <Button
            disabled={current <= 0}
            onClick={this.handleBack}
            type="primary">
            <Icon type="left" />
            Back
          </Button>
          <Button
            type="primary"
            loading={fetching}
            onClick={this.handleNext}>
            {nextBtnText}
            <Icon type="right" />
          </Button>
        </Button.Group>
        <div style={{ float: "left" }}>
          <Button
            onClick={handleAddToNewShipmentModelClose}>
            Cancel
          </Button>
        </div>
      </div>
    );
  }

  render() {
    const { isAddToNewShipmentModalOpen, handleAddToNewShipmentModelClose } = this.props;
    const { current } = this.state;
    const stepsOptions = steps.map(({ title }, index) => <Step key={index} title={title} />);
    const CurrentStep = steps[current].content

    return (
      <Modal
        width='40%'
        visible={isAddToNewShipmentModalOpen}
        footer={this.footer()}
        closable={false}
        onCancel={handleAddToNewShipmentModelClose}
      >
        <div style={{ height: '250px' }}>
          <Steps current={current}>
            {stepsOptions}
          </Steps>
          <div style={{ marginTop: '30px '}}>
            <CurrentStep
              {...this.props}
              ref={form => this.currentForm = form}
            />
          </div>
        </div>
      </Modal>
    );
  }
}
