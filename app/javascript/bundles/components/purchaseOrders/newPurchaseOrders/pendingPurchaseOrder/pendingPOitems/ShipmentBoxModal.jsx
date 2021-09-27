import { Modal, Input, Select, Form } from 'antd';
import React, { Fragment } from 'react';
const { Option } = Select;

const ShipmentBoxModal = ({
  openShipmentBoxModal,
  closeShipmentBoxModal,
  addNewShipmentBox,
  newShipmentBoxData,
  form
}) => {
  const { getFieldDecorator, validateFieldsAndScroll, getFieldValue, resetFields, setFieldsValue } = form;

  const validateAmount = (rule, value, callback) => {
    if (value <= 0) {
      callback('Invalid Amount');
    } else {
      callback();
    }
  }

  const addTemp = () => {
    validateFieldsAndScroll((err, values) => {
      if (!err) {
        let obj = newShipmentBoxData();
        console.log({ obj });
        const { dimension_unit, length, width, weight_unit, height, weight } = values;
        // obj.dimension_unit = dimension_unit;
        // obj.length = length;
        // obj.width = width;
        // obj.weight_unit = weight_unit;
        // obj.height = height;
        // obj.weight = weight;
        // console.log({ Updated: obj });

        // createMiscellaneousExpense({
        //   description,
        //   amount,
        //   charged_at: created_at,
        //   channel
        // })
        //   .then(({ success, message }) => {
        //     getMiscellaneousExpenses();
        //     closeExpenseModal();
        //   });
      }
    })
  };

  const validateUnit = (rule, value, callback) => {
    if (value !== '') {
      callback();
    }
  }

  const AddMiscellaneousExpense = () => {
    validateFieldsAndScroll((err, values) => {
      if (!err) {
        const { dimension_unit, length, width, weight_unit, height, weight } = values;

        createMiscellaneousExpense({
          description,
          amount,
          charged_at: created_at,
          channel
        })
          .then(({ success, message }) => {
            getMiscellaneousExpenses();
            closeExpenseModal();
          });
      }
    })
  };

  return (
    <Modal
      visible={openShipmentBoxModal}
      destroyOnClose
      width='50%'
      title='New Shipment Box'
      destroyOnClose={true}
      closable={true}

      okText='Add'
      onOk={addTemp}
      // onOk={addNewShipmentBox}
      cancelText='Cancel'
      onCancel={closeShipmentBoxModal}
    >
      <Fragment>
        <Form>
          <Fragment style={{ display: 'flex', justifyContent: 'space-between' }}>
            <Form.Item style={{ marginBottom: '2rem' }}>
              {getFieldDecorator('dimension_unit', {
                rules: [
                  { required: true, message: 'Select Dimension Unit' },
                  { validator: validateUnit }
                ],
              })(
                <Select style={{ width: '100%' }} placeholder="Select Dimension Unit">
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
          </Fragment>

          <hr />

          <Fragment style={{ display: 'flex', justifyContent: 'space-between' }}>
            <Form.Item style={{ marginBottom: '2rem' }}>
              {getFieldDecorator('weight_unit', {
                rules: [
                  { required: true, message: 'Select Weight Unit' },
                  { validator: validateUnit }
                ],
              })(
                <Select style={{ width: '100%' }} placeholder="Select Weight Unit">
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
          </Fragment>
        </Form>
      </Fragment>
    </Modal>
  )
}

export default Form.create({ name: 'ShipmentBoxForm' })(ShipmentBoxModal);
