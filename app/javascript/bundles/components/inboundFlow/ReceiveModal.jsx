import React, { Component } from 'react'
import { Form, Modal, InputNumber, Switch, DatePicker, Avatar, Typography, Divider } from 'antd';
const { Text } = Typography;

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

class ReceiveModal extends Component {
  state = {
    isLooseQty: false,
    noOfStecker: 1
  }

  componentWillReceiveProps(nextProps) {
    const { newReceived } = nextProps;
    const { clearNewReceived, getSticker } = this.props;
    const { noOfStecker } = this.state;

    if (newReceived) {
      const { pending_po: pendingPo } = newReceived;
      const { id } = pendingPo || {};

      getSticker(id, noOfStecker);
      clearNewReceived();
    }
  }

  handleReceivingSubmit = (e) => {
    e.preventDefault();

    const { form, submitReceiving, receiving, selectedId } = this.props;
    const { isLooseQty } = this.state;
    const { pending_po } = receiving.find(({ pending_po }) => pending_po.id === selectedId) || {};

    form.validateFieldsAndScroll((err, values) => {
      if (!err) {
        const { boxQty, boxInQty, expiry, looseQty } = values;
        submitReceiving({
          boxQty,
          boxInQty,
          expiry,
          looseQty,
          isLooseQty,
          id: pending_po.id
        });

        const noOfStecker = isLooseQty ? looseQty : (boxQty * boxInQty);
        this.setState({ noOfStecker });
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

  validateDivisible = (rule, value, callback, packCount) => {
    debugger
    if (value % packCount) {
      callback(`Quantity must be divisible by ${packCount}.`);
    } else {
      callback();
    }
  }

  modalTitle = (
    <div>
      <span>Receive</span>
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
        style={{
          marginLeft: '5px',
          width: '113px'
        }}
      />
    </div>
  );

  fixQtyFormItems = (getFieldDecorator, packCount) => (
    <React.Fragment>
      <Form.Item label="How many Boxes?">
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
      <Form.Item label="How many in a Box?">
        {
          getFieldDecorator('boxInQty', {
            rules: [
              { required: true, message: 'Enter Quantity in a box' },
              { validator: this.validatePositiveQty },
              { validator: (rule, value, callback) => this.validateDivisible(rule, value, callback, packCount) }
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

  looseQtyFormItems = (getFieldDecorator) => (
    <Form.Item label="How many Quantity?">
      {
        getFieldDecorator('looseQty', {
          rules: [
            { required: true, message: 'Enter loose quantitiy' },
            { validator: this.validatePositiveQty },
            { validator: (rule, value, callback) => this.validateDivisible(rule, value, callback, packCount) }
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

  render() {
    const { fetching, form, isModalOpen, onClose, selectedId, receiving = [] } = this.props;
    const { getFieldDecorator } = form;
    const { isLooseQty } = this.state;

    const selectedReceiving = receiving.find(({ pending_po: { id } }) => id === selectedId);
    const { pending_po } = selectedReceiving || {};
    const { vendoritem } = pending_po || {};
    const { vendorasin, title, packcount } = vendoritem || {};
    const { large_image } = vendorasin || {};
    const imgURL = large_image ? large_image : '/assets/no-image.png';

    return (
      <Modal
        title={this.modalTitle}
        visible={isModalOpen}
        okText="Receive"
        onOk={this.handleReceivingSubmit}
        confirmLoading={fetching}
        onCancel={() => {
          const { form } = this.props;
          form.resetFields();
          onClose();
        }}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'row',
            marginBottom: '24px'
          }}>
          <div>
            <Avatar
              shape='square'
              size={150}
              src={imgURL}
              icon="inbox"
            />
          </div>
          <div
            style={{
              margin: '24px',
              fontSize: 'unset'
            }}>
            <Text>{title}</Text>
          </div>
        </div>
        <Divider/>
        <Form
          {...formItemLayout}
          layout="horizontal"
          colon={false}
          hideRequiredMark={true}
          onSubmit={this.handleReceivingSubmit}
        >
          {
            isLooseQty
              ? this.looseQtyFormItems(getFieldDecorator, packcount)
              : this.fixQtyFormItems(getFieldDecorator, packcount)
          }
          <Form.Item label="Date Expiry">
            {getFieldDecorator('expiry')(
              <DatePicker
                style={{ width: '100%' }}
                format='LL'
                placeholder='Expired Date (optional)'
              />
            )}
          </Form.Item>
        </Form>
      </Modal>
    )
  }
}

const wrappedReceiveModal = Form.create({ name: 'receivingForm' })(ReceiveModal);

export default wrappedReceiveModal;
