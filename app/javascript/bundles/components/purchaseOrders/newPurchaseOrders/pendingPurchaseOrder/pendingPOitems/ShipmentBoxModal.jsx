import { Modal, Input, Select, Form } from 'antd';
import React, { Fragment } from 'react';
const { Option } = Select;

const ShipmentBoxModal = ({
  openShipmentBoxModal,
  closeShipmentBoxModal,
  createNewShipmentBox,
  form
}) => {
  const { getFieldDecorator, validateFieldsAndScroll, getFieldValue, resetFields, setFieldsValue } = form;
  
  const validateAmount = (rule, value, callback) => {
    if (value && value <= 0) {
      callback('Invalid Amount');
    }
    else {
      callback();
    }
  }

  const addNewShipmentBox = () => {
    validateFieldsAndScroll((err, values) => {
      if (!err) {
        createNewShipmentBox(values);
      }
    })
  };

  const validateUnit = (rule, value, callback) => {
    if (value !== '') {
      callback();
    }
  }

  return (
    <Modal
      visible={openShipmentBoxModal}
      destroyOnClose
      width='50%'
      title='New Shipment Box'
      destroyOnClose={true}
      closable={true}

      okText='Add'
      onOk={addNewShipmentBox}
      cancelText='Cancel'
      onCancel={closeShipmentBoxModal}
    >
      <Fragment>
        <Form>
          <div>
            <Form.Item style={{ marginBottom: '2rem' }}>
              {getFieldDecorator('dimension_unit', {
                rules: [
                  { required: true, message: 'Select Dimension Unit' },
                  { validator: validateUnit }
                ],
              })(
                <Select style={{ width: '100%' }} placeholder="Select Dimension Unit ...">
                  <Option value="INCHES">inches</Option>
                  <Option value="CENTIMETERS">centimeters</Option>
                </Select>
              )}
            </Form.Item>
            <Form.Item style={{ marginBottom: '2rem' }}>
              {getFieldDecorator('length', {
                rules: [
                  { required: true, message: 'Enter Length' },
                  { validator: validateAmount }
                ],
              })(
                <Input
                  style={{ width: '100%' }}
                  placeholder='Enter Length ...'
                  type='number' />
              )}
            </Form.Item>
            <Form.Item style={{ marginBottom: '2rem' }}>
              {getFieldDecorator('width', {
                rules: [
                  { required: true, message: 'Enter Width' },
                  { validator: validateAmount }
                ],
              })(
                <Input
                  style={{ width: '100%' }}
                  placeholder='Enter Width ...'
                  type='number' />
              )}
            </Form.Item>
          </div>
          <hr />
          <div>
            <Form.Item style={{ marginBottom: '2rem' }}>
              {getFieldDecorator('weight_unit', {
                rules: [
                  { required: true, message: 'Select Weight Unit' },
                  { validator: validateUnit }
                ],
              })(
                <Select style={{ width: '100%' }} placeholder="Select Weight Unit ...">
                  <Option value="POUNDS">pounds</Option>
                  <Option value="KILOGRAMS">kilograms</Option>
                </Select>
              )}
            </Form.Item>
            <Form.Item style={{ marginBottom: '2rem' }}>
              {getFieldDecorator('height', {
                rules: [
                  { required: true, message: 'Enter Height' },
                  { validator: validateAmount }
                ],
              })(
                <Input
                  style={{ width: '100%' }}
                  placeholder='Enter Height ...'
                  type='number' />
              )}
            </Form.Item>
            <Form.Item style={{ marginBottom: '2rem' }}>
              {getFieldDecorator('weight', {
                rules: [
                  { required: true, message: 'Enter Weight' },
                  { validator: validateAmount }
                ],
              })(
                <Input
                  style={{ width: '100%' }}
                  placeholder='Enter Weight ...'
                  type='number' />
              )}
            </Form.Item>
          </div>
        </Form>
      </Fragment>
    </Modal>
  )
}

export default Form.create({ name: 'ShipmentBoxForm' })(ShipmentBoxModal);
