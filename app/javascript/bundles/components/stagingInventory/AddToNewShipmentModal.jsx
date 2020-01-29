import React, { Component } from 'react'
import { Modal, PageHeader, Steps, Spin, Tooltip, Button, Icon, Form, DatePicker, Select, Input } from 'antd';
const { Step } = Steps;
const { Option } = Select;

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

export default class AddToNewShipmentModal extends Component {
  state = {
    current: 0
  };

  handleNext = () => {
    let { current } = this.state;
    this.setState({ current: ++current });
  }

  handleBack = () => {
    let { current } = this.state;
    this.setState({ current: --current });
  }

  footer = () => {
    const { handleAddToNewShipmentModelClose } = this.props;
    const { current } = this.state;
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
            disabled={current >= (steps.length - 1)}
            type="primary"
            onClick={this.handleNext}>
            Next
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
            <CurrentStep { ...this.props }/>
          </div>
        </div>
      </Modal>
    );
  }
}
