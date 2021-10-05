import { Modal, Input, Select, Form } from 'antd';
import React, { Fragment, useEffect } from 'react';
const { Option } = Select;

const ShipmentBoxModal = ({
  openShipmentBoxModal,
  closeShipmentBoxModal,
  createNewShipmentBox,
  form,
  editableData,
  isDataEditable,
  updateBoxDimensions
}) => {
  const { getFieldDecorator, validateFieldsAndScroll, getFieldValue, resetFields, setFieldsValue } = form;

  useEffect(() => {
    if (isDataEditable && editableData) {
      const { dimenstion_unit, length, width, height, weight_unit, weight } = editableData;
      setFieldsValue({ dimenstion_unit, length, width, height, weight_unit, weight });
    }
  }, [isDataEditable, editableData])


  const validateLength = (rule, value, callback) => {
    if (value && value <= 0) {
      callback('Invalid Length');
    }
    else {
      callback();
    }
  }

  const validateWidth = (rule, value, callback) => {
    if (value && value <= 0) {
      callback('Invalid Width');
    }
    else {
      callback();
    }
  }

  const validateHeight = (rule, value, callback) => {
    if (value && value <= 0) {
      callback('Invalid Height');
    }
    else {
      callback();
    }
  }

  const validateWeight = (rule, value, callback) => {
    if (value && value <= 0) {
      callback('Invalid Weight');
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

  const updateNewShipmentBox = () => {
    validateFieldsAndScroll((err, values) => {
      if (!err) {
        updateBoxDimensions(values);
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

      okText={isDataEditable ? 'Update' : 'Add'}
      onOk={isDataEditable ? updateNewShipmentBox : addNewShipmentBox}
      cancelText='Cancel'
      onCancel={closeShipmentBoxModal}
    >
      <Fragment>
        <Form
          layout="vertical"
        >
          <div
            style={{ display: 'flex', justifyContent: 'space-between' }}
          >
            <div
              style={{ width: '25%', marginRight: '0.4rem' }}
            >
              <Form.Item >
                {getFieldDecorator('dimenstion_unit', {
                  rules: [
                    { required: true, message: 'Select Dimension Unit' },
                    { validator: validateUnit }
                  ],
                })(
                  <Select placeholder="Select Dimension Unit">
                    <Option value="inches">inches</Option>
                    <Option value="centimeters">centimeters</Option>
                  </Select>
                )}
              </Form.Item>
            </div>

            <div
              style={{ width: '25%', marginRight: '0.4rem' }}
            >
              <Form.Item >
                {getFieldDecorator('length', {
                  rules: [
                    { required: true, message: 'Enter Length' },
                    { validator: validateLength }
                  ],
                })(
                  <Input
                    placeholder='Enter Length ...'
                    type='number' />
                )}
              </Form.Item>
            </div>

            <div
              style={{ width: '25%', marginRight: '0.4rem' }}
            >
              <Form.Item >
                {getFieldDecorator('width', {
                  rules: [
                    { required: true, message: 'Enter Width' },
                    { validator: validateWidth }
                  ],
                })(
                  <Input
                    placeholder='Enter Width ...'
                    type='number' />
                )}
              </Form.Item>
            </div>

            <div
              style={{ width: '25%', marginRight: '0.4rem' }}
            >
              <Form.Item >
                {getFieldDecorator('height', {
                  rules: [
                    { required: true, message: 'Enter Height' },
                    { validator: validateHeight }
                  ],
                })(
                  <Input
                    placeholder='Enter Height ...'
                    type='number' />
                )}
              </Form.Item>
            </div>
          </div>

          <div
            style={{ display: 'flex', justifyContent: 'space-between', marginTop: '2rem' }}
          >
            <div
              style={{ width: '30%', marginRight: '0.4rem' }}
            >
              <Form.Item >
                {getFieldDecorator('weight_unit', {
                  rules: [
                    { required: true, message: 'Select Weight Unit' },
                    { validator: validateUnit }
                  ],
                })(
                  <Select placeholder="Select Weight Unit">
                    <Option value="pounds">pounds</Option>
                    <Option value="kilograms">kilograms</Option>
                  </Select>
                )}
              </Form.Item>
            </div>

            <div
              style={{ width: '30%', marginRight: 'auto' }}
            >
              <Form.Item >
                {getFieldDecorator('weight', {
                  rules: [
                    { required: true, message: 'Enter Weight' },
                    { validator: validateWeight }
                  ],
                })(
                  <Input
                    placeholder='Enter Weight ...'
                    type='number' />
                )}
              </Form.Item>
            </div>
          </div>
        </Form>
      </Fragment>
    </Modal >
  )
}

export default Form.create({ name: 'ShipmentBoxForm' })(ShipmentBoxModal);
