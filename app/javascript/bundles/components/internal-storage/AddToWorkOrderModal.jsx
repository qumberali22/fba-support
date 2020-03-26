import React, { Component } from 'react'
import { Form, Modal, InputNumber, Switch, DatePicker, notification, Avatar, Button, Typography, Divider, Alert, Icon, Input } from 'antd';
const { Text } = Typography;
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

class AddToWorkOrderModal extends Component {
  state = {
    isLooseQty: true,
    noOfStecker: 1,
    packcount: ''
  }

  handleAddToWorkOrder = (e) => {
    e.preventDefault();

    const { form, submitAddToWorkOrder, selectedRow, onAddToWorkOrder } = this.props;
    const { isLooseQty } = this.state;

    const { id, stored_item } = selectedRow || {};
    const { packcount: bundleQuantity } = stored_item || {};

    form.validateFieldsAndScroll((err, values) => {
      if (!err) {
        const { boxQty, boxInQty, expiry, looseQty } = values;

        submitAddToWorkOrder({
          boxQty,
          boxInQty: boxInQty ? boxInQty / (bundleQuantity || 1) : undefined,
          expiry,
          looseQty: looseQty ? looseQty / (bundleQuantity || 1) : undefined,
          isLooseQty,
          id,
          bundleQuantity
        })
          .then((data) => {
            const { locationItem } = data || {};
            if (!locationItem) return;

            this.handleClose();
            onAddToWorkOrder({ locationItem });
          });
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

  handleOnChangePack = _.debounce(({ target: { value }}, id) => {
    const { setUpdatePackcount } = this.props;

    if (!/^\d+$/.test(value)) {
      return notification.error({
        message: 'PACK COUNT',
        description: 'Invalid pack count',
        top: 65
      });
    };
    setUpdatePackcount({ id, packcount: Number(value) });
  }, 1000);

  modalTitle = () => {
    const { isLooseQty } = this.state;
    return (
      <div>
        <span>Add to Work Order</span>
        <span
          style={{
            marginLeft: '20px',
            fontSize: '12px'
          }}>
        </span>
        <Switch
          checkedChildren="Loose Box"
          unCheckedChildren='Complete Box'
          onChange={(isLooseQty) => this.setState({ isLooseQty })}
          checked={isLooseQty}
          style={{
            marginLeft: '5px',
            width: '113px'
          }}
        />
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

  receiveForm = ({ packcount }) => {
    const { form } = this.props;
    const { getFieldDecorator } = form;
    const { isLooseQty } = this.state;
    return (
      <Form
        {...formItemLayout}
        layout="horizontal"
        colon={false}
        hideRequiredMark={true}>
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
      </Form>
    );
  }

  handleClose = () => {
    const { onClose, form } = this.props;
    form.resetFields();
    onClose();

    this.setState({
      noOfStecker: 1,
      isLooseQty: true
    });
  }

  footerContent = () => {
    const { addToWorkOrder } = this.props;
    const { fetching } = addToWorkOrder || {};
    return (
      <div style={{ height: '33px' }}>
        <div style={{ float: 'left' }}>
          <Button
            onClick={this.handleClose}>
            Cancel
          </Button>
        </div>
        <div style={{ float: 'right' }}>
          <Button
            loading={fetching}
            type="primary"
            onClick={this.handleAddToWorkOrder}>
            Add to Work Order
          </Button>
        </div>
      </div>
    );
  }

  render() {
    const { isAddToWorkOrderOpen, selectedRow } = this.props;
    const { stored_item } = selectedRow || {};
    const { asin, vendortitle, vendorasin, packcount } = stored_item || {};
    const { medium_image, prep_instructions } = vendorasin || {};
    const imgURL = medium_image || '/assets/no-image.png';

    (this.packcountBox) && (this.packcountBox.state.value = packcount);
    
    return (
      <Modal
        title={this.modalTitle()}
        visible={isAddToWorkOrderOpen}
        footer={this.footerContent()}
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
                  style={{ width: '150px' }}
                  onChange={(e) => {
                    e.persist();
                    this.handleOnChangePack(e, id);
                  }}
                  ref={(ref) => this.packcountBox = ref}
                  defaultValue={packcount}
                  addonBefore='Pack of'
                  addonAfter={<Icon type='edit'/>}
                />
              </Group>
            </div>
          </div>
          <div
            style={{
              margin: '24px',
              fontSize: 'unset'
            }}>
              <a target='_blank' href={`https://www.amazon.com/gp/product/${asin}`}>{vendortitle}</a>
              <p>Prep. Instructions: {prep_instructions || 'N/A'}</p>
          </div>
        </div>
        <Divider/>
        {
          this.receiveForm({ packcount })
        }
      </Modal>
    )
  }
}

const wrappedAddToWorkOrderModal = Form.create({ name: 'receivingForm' })(AddToWorkOrderModal);

export default wrappedAddToWorkOrderModal;
