

import React, { Fragment } from 'react';
import { Modal, Input, Select, Form, Tooltip, Spin } from 'antd';
const { Option } = Select;

const DimensionsModal = (props) => {
  const { openDimensionModal, close, form, dimensionsHandler, selectedNode, currentUser, dimension_loading, getDataForGrid } = props;
  const { cunsumer_key, id } = currentUser || {}
  const { data } = selectedNode || {}
  const { fetch_dimension, listing_sku, } = data || {};
  const { item_width, item_length, item_height, item_weight } = fetch_dimension || {}
  const { getFieldDecorator, validateFieldsAndScroll, getFieldValue, resetFields, setFieldsValue } = form;

  const validate = ({ rule, value, callback, validatorType }) => {
    if (value && value <= 0) {
      callback(`Invalid ${validatorType}`);
    }
    else {
      callback();
    }
  }

  const addNewShipmentBox = () => {
    validateFieldsAndScroll((err, values) => {
      if (!err) {
        dimensionsHandler({ dimensions: values, sku: listing_sku, client_id: cunsumer_key }).then(() => {
          getDataForGrid(id);
          close()
        })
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
      visible={openDimensionModal}
      destroyOnClose
      width='50%'
      title='New Shipment Box'
      destroyOnClose={true}
      closable={true}

      okText={'Update'}
      onOk={addNewShipmentBox}
      cancelText='Cancel'
      onCancel={close}
    >
      <Fragment>
        <Spin spinning={dimension_loading}>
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
                      { validator: validateUnit },
                    ],
                    initialValue: 'mm'
                  })(
                    <Tooltip title="Dimensions Unit (Length, Width, Height)">
                      <Select placeholder="Select Dimension Unit" disabled value={"MilliMeter"}>
                        <Option value="inches">MilliMeter</Option>
                        {/* <Option value="centimeters">centimeters</Option> */}
                      </Select>

                    </Tooltip>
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
                      { validator: (rule, value, callback) => validate({ rule, value, callback, validatorType: 'Length' }) }
                    ],
                    initialValue: item_length ? item_length : null,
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
                      { validator: (rule, value, callback) => validate({ rule, value, callback, validatorType: 'Width' }) }
                    ],
                    initialValue: item_width ? item_width : null,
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
                      { validator: (rule, value, callback) => validate({ rule, value, callback, validatorType: 'Height' }) }
                    ],
                    initialValue: item_height ? item_height : null,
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
                    initialValue: 'g'
                  })(
                    <Tooltip title="Weight Unit">
                      <Select placeholder="Select Weight Unit" disabled value={"Gram"}>
                        <Option value="pounds">Gram</Option>
                        {/* <Option value="kilograms">kilograms</Option> */}
                      </Select>
                    </Tooltip>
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
                      { validator: (rule, value, callback) => validate({ rule, value, callback, validatorType: 'Weight' }) }
                    ],
                    initialValue: item_weight ? item_weight : null,
                  })(
                    <Input
                      placeholder='Enter Weight ...'
                      type='number' />
                  )}
                </Form.Item>
              </div>
            </div>
          </Form>
        </Spin>
      </Fragment>
    </Modal >
  )
}

export default Form.create({ name: 'DimensionsModal' })(DimensionsModal);


