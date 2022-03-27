import React, { Component } from 'react'
import { Steps, Button, Icon, Modal } from 'antd';
import CreatePlanForm from './CreatePlanForm.jsx';
import ChoosePlanForm from './ChoosePlanForm.jsx';
import UpdateQuantityForm from './UpdateQuantityForm.jsx';

const { Step } = Steps;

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

export default class CreateNewShipmentModal extends Component {
  state = {
    current: 0,
    transportContent: {}
  };

  submitCreatePlan = () => {
    const { getShipplan, pendingPoItemsHash, selectedNode, updateNumberOfBoxes } = this.props;
    const { CREATE_SHIPMENT } = stepTypes;

    const { data } = selectedNode;
    const { id, bundle_quantity, case_quantity } = data || {};
    const { validateFieldsAndScroll } = this.currentForm;

    const caseQty = Math.ceil(case_quantity / bundle_quantity);

    validateFieldsAndScroll((err, values) => {
      if (!err) {
        const { looseQty, shippingMethod, isDeliveredByAmazon = false, carrier, name, email, phone, fax, bundlesInABox, labelType, numberOfBoxes } = values;

        updateNumberOfBoxes(numberOfBoxes);

        let qty = looseQty;
        if (pendingPoItemsHash?.switchValue) {
          qty = numberOfBoxes * caseQty
        }

        const transportContent = {
          delivery_by_amazon: isDeliveredByAmazon,
          shipment_type: shippingMethod,
          carrier,
          name,
          email,
          fax,
          phone
        };

        this.setState({ transportContent });

        getShipplan({ id, qty, labelType }).then(({ shipplan }) => {
          if (!shipplan) return;
          this.setState({ current: CREATE_SHIPMENT });
        });
      }
    });
  }

  submitCreateShipment = () => {
    const { createShipmentForPO, selectedNode, getPoIndex, poItems } = this.props;
    const { data } = selectedNode || {};
    const { id } = data || {};

    const { transportContent } = this.state;
    const { UPDATE_QUANTITY } = stepTypes;

    const { pendingPoIndex } = poItems || {}
    const { id: poIndexId } = pendingPoIndex || {};

    createShipmentForPO({
      poId: id,
      transportContent
    })
      .then(({ pendingPo }) => {
        if (!pendingPo) return;
        this.setState({ current: UPDATE_QUANTITY });
        getPoIndex({ poIndexId })
      });
  }

  handleNext = (e) => {
    e.preventDefault();

    let { current } = this.state;
    const { CREATE_SHIPMENT, CREATE_PLAN } = stepTypes;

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
        this.handleClose();
      }
    }
  }

  handleClose = () => {
    const { onClose } = this.props;
    const { CREATE_PLAN } = stepTypes;

    onClose();
    this.setState({ current: CREATE_PLAN });
  }

  handleBack = () => {
    let { current } = this.state;
    this.setState({ current: --current });
  }

  footer = () => {
    const { createBulkShipment, fetching: rootFetching } = this.props;
    const { fetching } = createBulkShipment || {};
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
      <div style={{ height: '32px' }}>
        <div style={{ float: 'right' }}>
          <Button.Group>
            <Button
              disabled={current <= 0 || current === UPDATE_QUANTITY}
              onClick={this.handleBack}
              type="primary"
              icon='left'>
              Back
          </Button>
            <Button
              type="primary"
              loading={loading}
              hidden={current === UPDATE_QUANTITY}
              onClick={this.handleNext}>
              {nextBtnText}
              <Icon type="right" />
            </Button>
          </Button.Group>
        </div>
        <div style={{ float: 'left' }}>
          <Button
            onClick={this.handleClose}>
            Close
          </Button>
        </div>
      </div>
    );
  }

  render() {
    const { isCreateShipmentModalOpen } = this.props;
    const { current } = this.state;
    const stepsOptions = steps.map(({ title }, index) => <Step key={index} title={title} />);
    const CurrentStep = steps[current].content

    return (
      <Modal
        width='70%'
        title='Create New Shipment'
        visible={isCreateShipmentModalOpen}
        destroyOnClose={true}
        footer={this.footer()}
        closable={false}
        onCancel={this.handleClose}>
        <div>
          <Steps current={current}>{stepsOptions}</Steps>
          <div style={{ marginTop: '30px' }}>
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
