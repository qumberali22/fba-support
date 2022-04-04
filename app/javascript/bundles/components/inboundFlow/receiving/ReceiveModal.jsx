import React, { Component } from 'react'
import { Form, Modal, InputNumber, Select, Switch, DatePicker, notification, Avatar, Button, Typography, Divider, Tooltip, Icon, Input, Tag } from 'antd';

import NewLocationForm from './NewLocation.jsx';
import getProductInfoLabel from '../../../actions/utils/ProductInfoLabelPdf';
import moment from 'moment';

const { Text } = Typography;
const { Option } = Select;
const { Group } = Input;

const formItemLayout = {
  labelCol: {
    xs: { span: 24 },
    sm: { span: 9 },
  },
  wrapperCol: {
    xs: { span: 24 },
    sm: { span: 15 },
  }
};

const formItemStyle = {
  style: {
    marginBottom: '0px'
  }
};

class ReceiveModal extends Component {
  state = {
    isLooseQty: false,
    noOfStecker: 1,
    packcount: '',
    expiryDate: '',
    isLocationPanelOpen: false,
    labelType: 'Zebra Labels',
    isConfirmModalOpen: false,
    isReceivedForShipment: false
  }
  componentDidMount() {
    const { handleChildInstance } = this.props;
    handleChildInstance({ instance: this });
  }

  componentWillReceiveProps(nextProps) {
    const { newReceived, isReceivedForShipment, newWorkOrder, setUpdatePackcount } = nextProps;
    const { clearNewReceived, getSticker, openAddToShipmentModal, setSelectedValuesForAddToShipment, getShipmentsForWorkOrder, form, setCasePackFilter } = this.props;
    const { noOfStecker, isLooseQty, expiryDate, labelType } = this.state;

    if (newReceived) {
      const pendingPo = newReceived;
      const { id } = pendingPo || {};

      getSticker(id, noOfStecker, expiryDate, labelType);
      clearNewReceived();

      if (!isReceivedForShipment) {
        return this.handleClose();
      }

      const { id: selectedWorkOrderId } = newWorkOrder || {};

      if (isLooseQty) {
        setSelectedValuesForAddToShipment({ selectedWorkOrder: newWorkOrder, isCasePack: false });
      }

      const isCasePack = form.getFieldValue('shipmentType');
      if (isCasePack) {
        setSelectedValuesForAddToShipment({ selectedWorkOrder: newWorkOrder, isCasePack: isCasePack === '1' });
      }

      openAddToShipmentModal();
      getShipmentsForWorkOrder({ stageId: selectedWorkOrderId });
      form.resetFields();
      return this.handleClose();
    }
  }

  submitConfirmModal = e => {
    this.handleReceivingSubmit()
    this.setState({
      isConfirmModalOpen: false,
    });
  };

  handleCancel = e => {
    this.setState({
      isConfirmModalOpen: false,
    });
  };

  handleReceivingConfirm = (e, isReceivedForShipment) => {
    e.preventDefault();
    const { form, receiving, selectedId } = this.props;
    const { isLooseQty } = this.state;
    const pending_po_obj = receiving.find((pending_po) => pending_po.id === selectedId) || {};
    const { order_quantity, received_quantity } = pending_po_obj || {};

    const { validateFields, validateFieldsAndScroll } = form;
    validateFields();
    validateFieldsAndScroll((err, values) => {
      if (!err) {
        const { boxQty, boxInQty, looseQty } = values;
        const totalReceivedQuantity = isLooseQty? received_quantity + looseQty: received_quantity + (boxQty * boxInQty);
        this.setState({
          isReceivedForShipment
        })
        if(totalReceivedQuantity > order_quantity) this.setState({ isConfirmModalOpen: true}) 
        else this.handleReceivingSubmit()
      }
    });
  }

  handleReceivingSubmit = () => {
    const { isReceivedForShipment } = this.state;
    const { form, submitReceiving, receiving, selectedId } = this.props;
    const { isLooseQty } = this.state;
    const pending_po_obj = receiving.find((pending_po) => pending_po.id === selectedId) || {};
    const { id, bundle_quantity } = pending_po_obj || {};

    form.validateFields();
    form.validateFieldsAndScroll((err, values) => {
      if (!err) {
        const { boxQty, boxInQty, expiry, looseQty, location, labelType } = values;

        submitReceiving({
          boxQty,
          boxInQty: boxInQty ? boxInQty / (bundle_quantity || 1) : undefined,
          expiry,
          looseQty: looseQty ? looseQty / (bundle_quantity || 1) : undefined,
          isLooseQty,
          id,
          isReceivedForShipment,
          location: location
        })
          .then(({ newWorkOrder, newReceived, error }) => {
            if (error) return;
            const { pending_po } = newReceived || {};
            if (!pending_po || !newWorkOrder) return;

            const { vendoritem, bundle_quantity } = pending_po;
            const { seller_sku, title } = vendoritem || {};
            const { fnsku, user, sku_status } = seller_sku || {};
            const { full_name } = user || {};

            const { location_item } = newWorkOrder;
            const { location, sellable_quantity, updated_at } = location_item || {};
            const { row, pallet } = location || {};

            if (sku_status !== 'OK') {
              getProductInfoLabel({
                userName: full_name,
                qty: sellable_quantity,
                fnsku,
                productName: title,
                row,
                pallet,
                dateCreated: moment(updated_at).format('MM/DD/YYYY'),
                skuStatus: `Reason: ${sku_status}`
              });
            }
          });

        const noOfStecker = isLooseQty ? looseQty : (boxQty * boxInQty);
        this.setState({ noOfStecker, expiryDate: expiry, labelType });
      }
    });
  }

  validatePositiveQty = (rule, value, callback) => {
    if (value && value < 1) {
      callback('Quantity must be positive number.');
    } else {
      callback();
    }
  }

  validateDivisible = (rule, value, callback, packcount) => {
    if (value % packcount) {
      callback(`Quantity must be divisible by ${packcount}.`);
    } else {
      callback();
    }
  }

  handleOnChangePack = ({ id }) => {
    const { setUpdatePackcount } = this.props;
    const packcount = this.packcountBox.state.value;

    if (!/^\d+$/.test(packcount)) {
      return notification.error({
        message: 'PACK COUNT',
        description: 'Invalid pack count',
        top: 65
      });
    };
    setUpdatePackcount({ id, packcount: Number(packcount) });
  };

  modalTitle = (user) => {
    return (
      <div>
        <span>Receive</span>
        <Switch
          checkedChildren="Loose Box"
          unCheckedChildren='Complete Box'
          onChange={(isLooseQty) => this.setState({ isLooseQty })}
          defaultChecked={this.state.isLooseQty}
          style={{
            marginLeft: '5px',
            marginRight: '7px',
            width: '113px'
          }}
        />
        <span style={{ fontSize: '13px', color: 'gray' }}>
          <Icon type='user' /> {user}
        </span>
      </div>
    );
  }

  fixQtyFormItems = (getFieldDecorator, packcount) => (
    <React.Fragment>
      <Form.Item label="How many Boxes?" {...formItemStyle}>
        {
          getFieldDecorator('boxQty', {
            rules: [
              { required: true, message: 'Enter Box Quantity' },
              { validator: this.validatePositiveQty }
            ]
          })
            (
              <InputNumber
                style={{ width: '100%' }}
                placeholder="How many Boxes?"
              />
            )
        }
      </Form.Item>
      <Form.Item label="How many in a Box?" {...formItemStyle}>
        {
          getFieldDecorator('boxInQty', {
            rules: [
              { required: true, message: 'Enter Quantity in a box' },
              { validator: this.validatePositiveQty },
              { validator: (rule, value, callback) => this.validateDivisible(rule, value, callback, packcount) }
            ]
          })
            (
              <InputNumber
                style={{ width: '100%' }}
                placeholder="How many in a Box?"
              />
            )
        }
      </Form.Item>
    </React.Fragment>
  );

  looseQtyFormItems = (getFieldDecorator, packcount) => (
    <Form.Item label="How many Quantity?" {...formItemStyle}>
      {
        getFieldDecorator('looseQty', {
          rules: [
            { required: true, message: 'Enter loose quantitiy' },
            { validator: this.validatePositiveQty },
            { validator: (rule, value, callback) => this.validateDivisible(rule, value, callback, packcount) }
          ]
        })
          (
            <InputNumber
              style={{ width: '100%' }}
              placeholder="How many Quantity?"
            />
          )
      }
    </Form.Item>
  );

  shipmentTypeFormItem = (getFieldDecorator) => (
    <Form.Item label="Type of Shipment" {...formItemStyle}>
      {
        getFieldDecorator('shipmentType', {
          initialValue: '0'
        })
          (
            <Select
              style={{ width: '100%' }}
              disabled={true}
              getPopupContainer={trigger => trigger.parentNode}
              placeholder="Select the type of Shipment">
              <Option value='1'>Case Pack</Option>
              <Option value='0'>Loose Pack</Option>
            </Select>
          )
      }
    </Form.Item>
  );

  locationFormItem = (getFieldDecorator, locationOptions) => (
    <Form.Item label="Select Location" {...formItemStyle}>
      <Group compact>
        {getFieldDecorator('location', {
          rules: [
            { required: true, message: 'Select Location' }
          ]
        })
          (
            <Select
              style={{ width: "calc(100% - 33px)" }}
              getPopupContainer={trigger => trigger.parentNode}
              placeholder="Select Location">
              {locationOptions}
            </Select>
          )
        }
        <Tooltip title='Add Location'>
          <Button
            onClick={() => this.setState({ isLocationPanelOpen: true })}
            icon='plus'
          />
        </Tooltip>
      </Group>
    </Form.Item>
  );

  receiveForm = ({ packcount, sku_status }) => {
    const { form, internalStorage } = this.props;
    const { locations } = internalStorage || {};

    const { getFieldDecorator } = form;
    const { isLooseQty } = this.state;

    const locationOptions = locations.map(({ id, pallet, row }) => <Option key={id} value={id}>{`Row: ${row}, Pallet: ${pallet}`}</Option>);
    const labelTypes = ['Zebra Labels', '30 Up Labels'].map((type, index) => <Option key={index} value={type}>{type}</Option>)
    return (
      <Form
        {...formItemLayout}
        layout="horizontal"
        colon={false}
        hideRequiredMark={true}
        onSubmit={this.handleReceivingConfirm}>
        {
          isLooseQty
            ? this.looseQtyFormItems(getFieldDecorator, packcount)
            : this.fixQtyFormItems(getFieldDecorator, packcount)
        }
        <Form.Item label="Date Expiry" {...formItemStyle}>
          {getFieldDecorator('expiry')(
            <DatePicker
              style={{ width: '100%' }}
              format='LL'
              placeholder='Expired Date (optional)'
            />
          )}
        </Form.Item>
        {!isLooseQty && this.shipmentTypeFormItem(getFieldDecorator)}
        {sku_status != 'OK' && this.locationFormItem(getFieldDecorator, locationOptions)}
        <Form.Item label="Label Type" {...formItemStyle}>
          {
            getFieldDecorator('labelType', {
              rules: [
                { required: true, message: 'Please Select Label Type' },
              ],
              initialValue: `${this.state.labelType}`
            })(
              <Select
                style={{ width: "calc(100% - 33px)" }}
                getPopupContainer={trigger => trigger.parentNode}
                placeholder="Select Location"
              >
                {labelTypes}
              </Select>
            )
          }
        </Form.Item>
      </Form>
    );
  }

  handleClose = () => {
    const { onClose, form, setSelectedValuesForAddToShipment } = this.props;
    form.resetFields();
    onClose();

    this.setState({
      noOfStecker: 1,
      isLooseQty: false,
      isLocationPanelOpen: false
    });
  }


  footerContent = ({ sku_status }) => {
    const { fetching, selectedNode } = this.props || {};
    const { data } = selectedNode || {};
    const { hold_for_pictures, pending_po } = data || {};
    const { are_images_exist } = pending_po || {};
    console.log({ data });
    return (
      <div style={{ height: '33px' }}>
        <div style={{ float: 'left' }}>
          <Button
            onClick={this.handleClose}>
            Cancel
          </Button>
        </div>
        <div style={{ float: 'right' }}>
          {
            fetching
            && (
              <Icon
                type='loading'
                style={{
                  margin: '0px 20px 0px 0px',
                  fontSize: '24px'
                }}
              />
            )
          }
          <Button
            disabled={fetching}
            type="primary"
            onClick={this.handleReceivingConfirm}>
            {sku_status == 'OK' ? 'Receive' : 'Receive and Put to Storage'}
          </Button>
          {
            (sku_status == 'OK')
            && (
              <Tooltip title={(hold_for_pictures && !are_images_exist) && 'Please Upload Images first'}>
                <Button
                  disabled={fetching || (hold_for_pictures && !are_images_exist)}
                  onClick={(e) => {
                    this.handleReceivingConfirm(e, true);
                  }}
                  type="primary">
                  Receive and Add to Shipment
                </Button>
              </Tooltip>
            )
          }
        </div>
      </div>
    );
  }

  handleGetFieldValue = (key) => {
    if (key == 'user') {
      const { selectedId, receiving = [] } = this.props;
      const pending_po_obj = receiving.find((pending_po) => pending_po.id === selectedId) || {};
      const { vendoritem } = pending_po_obj;
      const { seller_sku } = vendoritem || {};
      const { user_id } = seller_sku || {};
      return user_id;
    }
  }

  render() {
    const { isLocationPanelOpen, isConfirmModalOpen } = this.state
    const { isModalOpen, selectedId, receiving = [], updatePackcount, form, ...rest } = this.props;

    const selectedReceiving = receiving.find((pending_po) => pending_po.id === selectedId);
    const { id, vendoritem, bundle_quantity = 1, order_quantity } = selectedReceiving || {};
    const { vendorasin, asin, seller_sku } = vendoritem || {};
    const { small_image, name } = vendorasin || {};
    const imgURL = small_image || '/assets/no-image.png';
    const { item_name, prepinstruction, user, sku_status } = seller_sku || {};
    const { full_name } = user || {};

    const { fetching } = updatePackcount || {};
    (this.packcountBox && !fetching) && (this.packcountBox.state.value = bundle_quantity);

    const { setFieldsValue } = form;

    return (
      <>
      <Modal
          title="Receive Confirmation:"
          visible={isConfirmModalOpen}
          onOk={this.submitConfirmModal}
          onCancel={this.handleCancel}
          okText="Confirm"
        >
          <p>Are you sure you want to receive quantity more than the Ordered Quantity({order_quantity}) ?</p>
      </Modal>
      <Modal
        title={this.modalTitle(full_name)}
        visible={isModalOpen}
        footer={this.footerContent({ sku_status })}
        onCancel={this.handleClose}
        destroyOnClose={true}>
        <div
          style={{
            display: 'flex',
            flexDirection: 'row',
            marginBottom: '24px'
          }}>
          <div>
            <a href={`https://www.amazon.com/gp/product/${asin}`} target="_blank">
              <Avatar
                shape='square'
                size={150}
                src={imgURL}
                icon="inbox"
              />
            </a>
            <div style={{ textAlign: 'center' }}>
              <Group compact>
                <Input
                  size='small'
                  style={{ width: '117px' }}
                  ref={(ref) => this.packcountBox = ref}
                  addonBefore='Pack of'
                  defaultValue={bundle_quantity}
                />
                <Button
                  size='small'
                  icon={fetching ? 'loading' : 'edit'}
                  type='primary'
                  onClick={() => this.handleOnChangePack({ id })}
                />
              </Group>
            </div>
          </div>
          <div
            style={{
              margin: '24px',
              fontSize: 'unset'
            }}>
            <a target='_blank' href={`https://www.amazon.com/gp/product/${asin}`}>{name || item_name}</a>
            <p>Prep. Instructions: {prepinstruction || 'N/A'}</p>
            {sku_status != 'OK' && <p style={{ width: '306px' }}>Gated: {sku_status}</p>}
          </div>
        </div>
        <Divider />
        {this.receiveForm({ packcount: bundle_quantity, sku_status })}
        {isLocationPanelOpen
          && (
            <NewLocationForm
              {...rest}
              getParentFields={this.handleGetFieldValue}
              setParentFields={setFieldsValue}
              setIsLocationPanelOpen={(flag) => this.setState({ isLocationPanelOpen: flag })}
            />
          )}
      </Modal>
    </>
    )
  }
}

const wrappedReceiveModal = Form.create({ name: 'receivingForm' })(ReceiveModal);

export default wrappedReceiveModal;
