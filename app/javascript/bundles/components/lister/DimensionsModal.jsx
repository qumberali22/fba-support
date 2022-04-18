

import React, { Fragment, useEffect, useState } from 'react';
import { Modal, Input, Select, Form, Tooltip, Spin, InputNumber } from 'antd';
const { Option } = Select;

const DimensionsModal = (props) => {
  const { openDimensionModal, close, form, dimensionsHandler, selectedNode, currentUser, dimension_loading, getDataForGrid } = props;
  const { cunsumer_key, email, id } = currentUser || {}
  const { data } = selectedNode || {}
  const { fetch_dimension, listing_sku, } = data || {};
  const { getFieldDecorator, validateFieldsAndScroll, getFieldValue, resetFields, setFieldsValue } = form;
  const [localDimensions, setLocalDimensions] = useState({});
  const [weightUnit, setWeightUnit] = useState('oz');

  useEffect(() => {
    if (fetch_dimension) {
      const { item_width, item_length, item_height, item_weight, weight_unit, height_unit } = fetch_dimension || {}
      setFieldsValue({
        item_width,
        item_length,
        item_height,
        item_weight,
        weight_unit,
        height_unit
      });
      setLocalDimensions(fetch_dimension);
    }
  }, [fetch_dimension]);

  useEffect(() => {
    const { item_width, item_length, item_height, item_weight, weight_unit, height_unit } = localDimensions || {}
    setFieldsValue({
      item_width,
      item_length,
      item_height,
      item_weight,
      weight_unit,
      height_unit
    });
  }, [localDimensions]);

  const { item_width, item_length, item_height, item_weight, weight_unit } = localDimensions || {}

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
        dimensionsHandler({ dimensions: localDimensions, sku: listing_sku, email }).then(() => {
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

  const handleDimentionsChange = (itemKey, unitKey, itemValue, unitValue) => {
    setLocalDimensions({
      ...localDimensions,
      [itemKey]: itemValue,
      [unitKey]: unitValue
    });
  }

  const handleUnitChange = (value, oldUnit, newUnit) => {
    if (oldUnit === 'oz' && newUnit === 'lb') {
      setLocalDimensions({
        ...localDimensions,
        item_weight: value / 16,
        weight_unit: 'lb'
      });
      setWeightUnit('lb');
    }
    else if (oldUnit === 'lb' && newUnit === 'oz') {
      setLocalDimensions({
        ...localDimensions,
        item_weight: value * 16,
        weight_unit: 'oz'
      });
      setWeightUnit('oz');
    }
  }

  return (
    <Modal
      visible={openDimensionModal}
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
          <Form layout="vertical" >
            <div style={{ display: 'flex', justifyContent: 'space-between' }} >
              <div style={{ width: '25%', marginRight: '0.4rem' }} >
                <Form.Item >
                  {getFieldDecorator('height_unit', {
                    rules: [
                      { required: true, message: 'Select Dimension Unit' },
                      { validator: validateUnit },
                    ],
                  })(
                    <Tooltip title="Dimensions Unit (Length, Width, Height)">
                      <Select placeholder="Select Dimension Unit" disabled value={"inches"}>
                        <Option value="inches">Inches</Option>
                        {/* <Option value="centimeters">centimeters</Option> */}
                      </Select>

                    </Tooltip>
                  )}
                </Form.Item>
              </div>

              <div style={{ width: '25%', marginRight: '0.4rem' }} >
                <Form.Item >
                  {getFieldDecorator('item_length', {
                    rules: [
                      { required: true, message: 'Enter Length' },
                      { validator: (rule, value, callback) => validate({ rule, value, callback, validatorType: 'Length' }) }
                    ],
                  })(
                    <InputNumber
                      placeholder='Enter Length ...'
                      type='number'
                      onChange={(value) => handleDimentionsChange('item_length', 'length_unit', value, 'inches')}
                    />
                  )}
                </Form.Item>
              </div>

              <div style={{ width: '25%', marginRight: '0.4rem' }} >
                <Form.Item >
                  {getFieldDecorator('item_width', {
                    rules: [
                      { required: true, message: 'Enter Width' },
                      { validator: (rule, value, callback) => validate({ rule, value, callback, validatorType: 'Width' }) }
                    ],
                  })(
                    <InputNumber
                      placeholder='Enter Width ...'
                      type='number'
                      onChange={(value) => handleDimentionsChange('item_width', 'width_unit', value, 'inches')}
                    />
                  )}
                </Form.Item>
              </div>

              <div style={{ width: '25%', marginRight: '0.4rem' }} >
                <Form.Item >
                  {getFieldDecorator('item_height', {
                    rules: [
                      { required: true, message: 'Enter Height' },
                      { validator: (rule, value, callback) => validate({ rule, value, callback, validatorType: 'Height' }) }
                    ],
                  })(
                    <InputNumber
                      placeholder='Enter Height ...'
                      type='number'
                      onChange={(value) => handleDimentionsChange('item_height', 'height_unit', value, 'inches')}
                    />
                  )}
                </Form.Item>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '2rem' }} >
              <div style={{ width: '30%', marginRight: '0.4rem' }} >
                <Form.Item >
                  {getFieldDecorator('weight_unit', {
                    // rules: [
                    //   { required: true, message: 'Select Weight Unit' },
                    //   { validator: validateUnit }
                    // ],
                  })(
                    <Tooltip title="Weight Unit">
                      <Select placeholder="Select Weight Unit" defaultValue="oz" value={weightUnit} onChange={(unit) => handleUnitChange(item_weight, weight_unit, unit)}>
                        <Option value="oz">OZ</Option>
                        <Option value="lb">LB</Option>
                      </Select>
                    </Tooltip>
                  )}
                </Form.Item>
              </div>

              <div style={{ width: '30%', marginRight: 'auto' }} >
                <Form.Item >
                  {getFieldDecorator('item_weight', {
                    rules: [
                      { required: true, message: 'Enter Weight' },
                      { validator: (rule, value, callback) => validate({ rule, value, callback, validatorType: 'Weight' }) }
                    ],
                  })(
                    <InputNumber
                      placeholder='Enter Weight ...'
                      type='number'
                      onChange={(value) => handleDimentionsChange('item_weight', 'weight_unit', value, weightUnit)}
                    />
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


