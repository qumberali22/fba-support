import React, { Component } from 'react';
import { Form, Modal, Divider, Icon, Avatar, Input, Button, InputNumber, Select, Tooltip, Switch } from 'antd';
import NewLocation from './NewLocationForm';

const { Group } =Input;
const { Option } = Select;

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

class AddtoStorageModal extends Component{
  state = {
    isLooseQty: false,
    noOfStecker: 1,
    packcount: '',
    expiryDate: '',
    isLooseQty: false,
    isLocationPanelOpen: false
  }

  componentDidMount(){
    const { handleChildInstance } =this.props;
    handleChildInstance({ instance: this });
  }

  modalTitle = (full_name) => (
    <div>
      <span>Receive</span>
      <span style={{ fontSize: '13px', color: 'gray', marginLeft: '15px' }}>
        <Icon type='user' /> { full_name }
      </span>
    </div>
  );


  validatePositiveQty = (rule, value, callback) => {
    if (value && value < 1) {
      callback('Quantity must be positive number.');
    } else {
      callback();
    }
  }

  validateDivisible = (rule, value, callback, packcount) => {
    if (value % packcount) {
      callback(`Quantity must be divisible by ${ packcount }.`);
    } else {
      callback();
    }
  }

  fixQtyFormItems = (getFieldDecorator, packcount, box_qty, case_qty, loose_box, received_quantity) => {
    if(loose_box){
      return <React.Fragment>
        <Form.Item label="No. of Bundles" { ...formItemStyle }>
        {
          getFieldDecorator('boxInQty', {
            rules: [
              { required: true, message: 'Enter Quantity in a box' },
              // { validator: this.validatePositiveQty },
              // { validator: (rule, value, callback) => this.validateDivisible(rule, value, callback, packcount) },
            ],
            initialValue: received_quantity
          })
            (
              <InputNumber
                disabled
                style={{ width: '100%' }}
                placeholder="Bundles in a Box"
              />
            )
        }
      </Form.Item>
      </React.Fragment>
    }else if(!loose_box){
      return <React.Fragment>
        <Form.Item label="Number of Boxes" { ...formItemStyle }>
        {
          getFieldDecorator('boxQty', {
            rules: [
              { required: true, message: 'Enter Box Quantity' },
              // { validator: this.validatePositiveQty }
            ],
            initialValue: box_qty
          })
            (
              <InputNumber
                style={{ width: '100%' }}
                placeholder="How many Boxes?"
                disabled
              />
            )
        }
      </Form.Item>
      <Form.Item label="Bundles in a Box" { ...formItemStyle }>
        {
          getFieldDecorator('boxInQty', {
            rules: [
              { required: true, message: 'Enter Quantity in a box' },
              // { validator: this.validatePositiveQty },
              // { validator: (rule, value, callback) => this.validateDivisible(rule, value, callback, packcount) },
            ],
            initialValue: case_qty
          })
            (
              <InputNumber
                disabled
                style={{ width: '100%' }}
                placeholder="How many in a Box?"
              />
            )
        }
      </Form.Item>
      </React.Fragment>
    }
  }

  locationFormItem = (getFieldDecorator, locationOptions) => (
    <Form.Item label="Select Location" { ...formItemStyle }>
      <Group compact>
        {getFieldDecorator('location', {
          rules: [
            { required: true, message: 'Select Location' }
          ]
        })
          (
            <Select
              style={{ width: "calc(100% - 33px)" }}
              placeholder="Select Location"
              allowClear
            >
              { locationOptions }
            </Select>
          )
        }
        <Tooltip title='Add Location' >
          <Button
            onClick={() => this.setState({ isLocationPanelOpen: !this.state.isLocationPanelOpen })}
            icon='plus'
          />
        </Tooltip>
      </Group>
    </Form.Item>
  );

  looseQtyFormItems = (getFieldDecorator, packcount) => (
    <Form.Item label="How many Quantity?" { ...formItemStyle }>
      {
        getFieldDecorator('looseQty', {
          rules: [
            { required: true, message: 'Enter loose quantitiy' },
            { validator: this.validatePositiveQty },
            { validator: (rule, value, callback) =>  this.validateDivisible(rule, value, callback, packcount) }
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



  receiveForm = ({ packcount, sku_status, selectedNod }) => {
    const { form, locations } = this.props;
    const { workable,box_qty, case_qty,loose_box } = selectedNod || {};
    const { received_quantity } = workable || {};
    const { getFieldDecorator } = form;

    const locationOptions = locations.map(({ id, pallet, row }) => <Option key={id} value={id}>{`Row: ${ row }, Pallet: ${ pallet  }`}</Option>) ;
    
    return (
      <Form
        { ...formItemLayout }
        layout="horizontal"
        colon={ false }
        hideRequiredMark={ true }
      >
        { this.fixQtyFormItems(getFieldDecorator, packcount, box_qty, case_qty, loose_box, received_quantity) }
        { sku_status != 'OK' && this.locationFormItem(getFieldDecorator, locationOptions) }
      </Form>
    )
  }


  handleGetFieldValue = (key) => {
    if(key === 'user') {
      const { selectedId, workOrders } =this.props; 
      const selectedNod = workOrders.find(({ id }) => id === selectedId) || {};
      const { vendoritem } = selectedNod;
      const { seller_sku } = vendoritem;
      const { user_id } = seller_sku;
      return user_id;
    }
  }

  handleClose = () => {
    const { onClose, form, setSelectedValuesForAddToShipment } = this.props;
    form.resetFields();
    onClose();

    this.setState({
      // noOfStecker: 1,
      isLooseQty: false,
      isLocationPanelOpen: false
    });
  }

  footerContent = ({ sku_status }) => {
    const { fetching } = this.props;
    return (
      <div style={{ height: '33px' }}>
        <div style={{ float: 'left' }}>
          <Button
            onClick={ this.handleClose }>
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
            onClick={ this.handleReceivingSubmit }
          >
            {sku_status == 'OK' ? 'Receive' : 'Put to Storage'}
          </Button>
          {
            (sku_status == 'OK')
            && (
              <Button
                disabled={ fetching }
                onClick={(e) => {
                  this.handleReceivingSubmit(e, true);
                }}
                type="primary">
                Put to Storage
              </Button>
            )
          }
        </div>
      </div>
    );
  }


  handleReceivingSubmit = (e, isReceivedForShipment) => {
    e.preventDefault();

    const { form, workOrders, selectedId, putToStorage, onClose, getStagingInventory } = this.props;
    const storage_workOrder_item  = workOrders.find(({ id }) => id === selectedId) || {};
    const { id } = storage_workOrder_item || {};

    form.validateFields(); 
    form.validateFieldsAndScroll((err, values) => {
      if (!err) {
        const { location } = values;

        putToStorage({ location_id: location, id })
        .then(()=>{
          onClose();
          getStagingInventory();
        })
      }
    });
  }

  render(){

    const { isModalOpen, selectedId, selectedNode, workOrders, form, ...rest } =this.props;
    const { data }= selectedNode;
    const { full_name } = data ? data.vendoritem : '';

    const selectedNod = workOrders.find(({ id }) => id === selectedId);
    const { vendoritem, bundle_quantity } = selectedNod || {};
    const { vendorasin, asin, seller_sku } = vendoritem || {};
    const { small_image, name } = vendorasin || {};
    const { item_name, prepinstruction, sku_status } =seller_sku || {};
    const { imgURL } = small_image || '/assets/no-image.png';

    const { setFieldsValue } = form;



    return (
      <Modal
        title={ this.modalTitle(full_name) }
        visible={ this.props.isModalOpen }
        onCancel={ this.handleClose }
        destroyOnClose={ true }
        footer={this.footerContent({ sku_status })}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'row',
            marginBottom: '24px'
          }}
        >
          <div>
            <a href={`https://www.amazon.com/gp/product/${asin}`} target="_blank">
              <Avatar
                shape='square'
                size={ 150 }
                src={ imgURL }
                icon="inbox"
              />
            </a>
          </div>
          <div
            style={{
              margin: '24px',
              fontSize: 'unset'
            }}>
              <a target='_blank' href={`https://www.amazon.com/gp/product/${asin}`}>{ name || item_name }</a>
              <p>Prep. Instructions: { prepinstruction || 'N/A' }</p>
              { sku_status != 'OK' && <p style={{ width: '306px' }}>Gated: { sku_status }</p> }
          </div>
        </div>
        <Divider />
        {this.receiveForm({ packcount: bundle_quantity, sku_status, selectedNod })}
        {
          this.state.isLocationPanelOpen &&
          <NewLocation
            { ...rest }
            getParentFields={ this.handleGetFieldValue }
            setParentFields={ setFieldsValue }
            setIsLocationPanelOpen={(flag) => this.setState({ isLocationPanelOpen: flag })}
          />
        }
      </Modal>
    )
  }
}


const wrappedWorkOrderForm = Form.create({ name: 'workOrderForm' })(AddtoStorageModal)


export default wrappedWorkOrderForm;