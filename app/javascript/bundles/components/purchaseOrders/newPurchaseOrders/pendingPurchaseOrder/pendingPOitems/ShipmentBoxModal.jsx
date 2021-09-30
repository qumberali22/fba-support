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
      console.log('this is the editable data: ', {editableData});
      const { dimenstion_unit, length, width, height, weight_unit, weight } = editableData;
      setFieldsValue({ dimenstion_unit, length, width, height, weight_unit, weight });
    }
  }, [isDataEditable, editableData])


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

  const updateNewShipmentBox = () => {
    validateFieldsAndScroll((err, values) => {
      if (!err) {
        updateBoxDimensions(values);
        // resetFields();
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
        <Form>
          <div style={{ display: 'flex', justifyContent: 'start' }}>
            <Form.Item style={{ margin: '0 5px 3rem 0', display: 'inline' }}>
              {getFieldDecorator('dimenstion_unit', {
                rules: [
                  { required: true, message: 'Select Dimension Unit' },
                  { validator: validateUnit }
                ],
              })(
                <Select style={{ width: '20rem' }} placeholder="Select Dimension Unit">
                  <Option value="inches">inches</Option>
                  <Option value="centimeters">centimeters</Option>
                </Select>
              )}
            </Form.Item>
            <Form.Item style={{ margin: '0 5px 3rem 0', display: 'inline' }}>
              {getFieldDecorator('length', {
                rules: [
                  { required: true, message: 'Enter Length' },
                  { validator: validateAmount }
                ],
              })(
                <Input
                  style={{ width: '15rem' }}
                  placeholder='Enter Length ...'
                  type='number' />
              )}
            </Form.Item>
            <Form.Item style={{ margin: '0 5px 3rem 0', display: 'inline' }}>
              {getFieldDecorator('width', {
                rules: [
                  { required: true, message: 'Enter Width' },
                  { validator: validateAmount }
                ],
              })(
                <Input
                  style={{ width: '15rem' }}
                  placeholder='Enter Width ...'
                  type='number' />
              )}
            </Form.Item>
            <Form.Item style={{ margin: '0 5px 3rem 0', display: 'inline' }}>
              {getFieldDecorator('height', {
                rules: [
                  { required: true, message: 'Enter Height' },
                  { validator: validateAmount }
                ],
              })(
                <Input
                  style={{ width: '15rem' }}
                  placeholder='Enter Height ...'
                  type='number' />
              )}
            </Form.Item>
          </div>
          <div style={{ display: 'flex', justifyContent: 'start' }}>
            <Form.Item style={{ margin: '0 5px 3rem 0', display: 'inline' }}>
              {getFieldDecorator('weight_unit', {
                rules: [
                  { required: true, message: 'Select Weight Unit' },
                  { validator: validateUnit }
                ],
              })(
                <Select style={{ width: '20rem' }} placeholder="Select Weight Unit">
                  <Option value="pounds">pounds</Option>
                  <Option value="kilograms">kilograms</Option>
                </Select>
              )}
            </Form.Item>
            <Form.Item style={{ margin: '0 5px 3rem 0', display: 'inline' }}>
              {getFieldDecorator('weight', {
                rules: [
                  { required: true, message: 'Enter Weight' },
                  { validator: validateAmount }
                ],
              })(
                <Input
                  style={{ width: '15rem' }}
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
