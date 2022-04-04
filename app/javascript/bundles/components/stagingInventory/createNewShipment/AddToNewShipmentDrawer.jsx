import React, { Component } from 'react'
import { Divider, Steps, Button, Icon, Drawer } from 'antd';
import CreatePlanForm from './createPlan/CreatePlanForm.jsx';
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

export default class AddToNewShipmentDrawer extends Component {
  state = {
    current: 0,
    transportContent: {}
  };

  componentWillReceiveProps(nextProps) {
    const { setCreatePlanFalse, setChoosePlanFalse, getShipmentPlans, selectedWorkOrder, getStagingInventory, getShipments } = this.props;
    const { createNewShipment } = nextProps;
    const { createPlan, choosePlan } = createNewShipment || {};
    const { CREATE_SHIPMENT, UPDATE_QUANTITY, CREATE_PLAN } = stepTypes;
    const { id } = selectedWorkOrder || {};

    if (createPlan) {
      setCreatePlanFalse();
      getShipmentPlans({ stageId: id })
        .then(() => this.setState({ current: CREATE_SHIPMENT }));
    }

    if (choosePlan) {
      setChoosePlanFalse();
      getStagingInventory()
        .then(() => this.setState({ current: UPDATE_QUANTITY }));
      getShipments();
    }
  }

  submitCreatePlan = () => {
    const { createPlan, isCasePack, selectedWorkOrder } = this.props;

    const { case_qty: caseQty, id } = selectedWorkOrder || {};
    const { validateFieldsAndScroll } = this.currentForm;

    validateFieldsAndScroll((err, values) => {
      if (!err) {
        const { warehouse, looseQty, isSingle, boxQty, shippingMethod, isDeliveredByAmazon = false, carrier, name, email, phone, fax } = values;
        let qty = isSingle ? 1 : (looseQty || boxQty);

        if (isCasePack) {
          qty = caseQty * qty;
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

        createPlan({
          stageId: id,
          qty,
          warehouseId: warehouse,
          isCasePack
        });
      }
    });
  }

  submitCreateShipment = () => {
    const { choosePlan, selectedWorkOrder, isCasePack } = this.props;
    const { transportContent } = this.state;
    const { id } = selectedWorkOrder || {};
    const { CREATE_PLAN } = stepTypes;
    choosePlan({
      stageId: id,
      isCasePack,
      transportContent
    })
      .then(({ payload }) => {
        if (payload && payload.goToBackStep) {
          this.setState({ current: CREATE_PLAN })
        }
      })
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
    const { handleAddToNewShipmentModelClose, resetPlans, setChoosePlanFalse, setCreatePlanFalse } = this.props;
    const { resetFields } = this.currentForm || {};
    const { CREATE_PLAN } = stepTypes;

    handleAddToNewShipmentModelClose();
    resetPlans();
    setChoosePlanFalse();
    setCreatePlanFalse();
    this.setState({ current: CREATE_PLAN });
    if (resetFields) resetFields();
  }

  handleBack = () => {
    let { current } = this.state;
    const { resetPlans } = this.props;
    
    resetPlans();
    this.setState({ current: --current });
  }

  footer = () => {
    const { createNewShipment, fetching: rootFetching } = this.props;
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
          width: 'calc(100% - 47px)',
          bottom: '55px',
          right: '26px',
          backgroundColor: '#fff',
          paddingBottom: '10px'
        }}
      >
        <Divider style={{ margin: '10px 0px' }}/>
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
            hidden={current === UPDATE_QUANTITY}
            onClick={this.handleNext}>
            {nextBtnText}
            <Icon type="right" />
          </Button>
        </Button.Group>
        <div style={{ float: "left" }}>
          <Button
            onClick={this.handleClose}>
            Close
          </Button>
        </div>
      </div>
    );
  }

  render() {
    const { isAddToNewShipmentDrawerOpen, selectedWorkOrder } = this.props;
    const { current } = this.state;
    const stepsOptions = steps.map(({ title }, index) => <Step key={index} title={title} />);
    const CurrentStep = steps[current].content
    const { vendoritem } = selectedWorkOrder || {};
    const { full_name } = vendoritem || {};

    return (
      <Drawer
        width='70%'
        title={
          <div>
            <span>Create New Shipment</span>
            <span style={{
                fontSize: '13px',
                color: 'gray',
                marginLeft: '7px',
                fontWeight: 'normal'
              }}>
              <Icon type='user' /> {full_name}
            </span>
          </div>
        }
        style={{ marginTop: '54px' }}
        visible={isAddToNewShipmentDrawerOpen}
        destroyOnClose={true}
        closable={false}
        onCancel={this.handleClose}
      >
        <div style={{ height: '300px' }}>
          <Steps current={current}>
            {stepsOptions}
          </Steps>
          <div style={{
            marginTop: '30px',
            paddingBottom: '138px'
          }}>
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
