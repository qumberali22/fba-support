

import React, { Fragment, useEffect, useState } from 'react';
import { Modal, Input, Select, Form, Tooltip, Spin, InputNumber, Divider, Typography } from 'antd';
const { Text } = Typography;
const { Option } = Select;

const DimensionsModal = (props) => {
  const { openDimensionModal, close, form, dimensionsHandler, selectedNode, currentUser, dimension_loading, getDataForGrid } = props;
  const { cunsumer_key, email, id } = currentUser || {}
  const { data } = selectedNode || {}
  const { fetch_dimension, listing_sku, } = data || {};
  const [localDimensions, setLocalDimensions] = useState({});
  const [weightUnit, setWeightUnit] = useState('oz');
  const [dimensionValidation, setDimensionValidation] = useState(false);

  useEffect(() => {
    if (fetch_dimension) {
      setLocalDimensions(fetch_dimension);
    }
  }, [fetch_dimension]);

  const validate = ({ rule, value, callback, validatorType }) => {
    if (value && value <= 0) {
      callback(`Invalid ${validatorType}`);
    }
    else {
      callback();
    }
  }

  const addNewShipmentBox = () => {
    const { item_width, item_length, item_height, item_weight } = localDimensions;

    if ((!item_width && !item_length && !item_height && item_weight) || (item_width && item_length && item_height && !item_weight) || (item_width && item_length && item_height && item_weight)) {
      setDimensionValidation(false);
      dimensionsHandler({ dimensions: localDimensions, sku: listing_sku, email }).then(() => {
        getDataForGrid(id);
        close()
      })
    } else {
      setDimensionValidation(true);
    }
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
            <div>
              <Text strong>Please input dimensions or weight, make sure input at least one field.</Text>
            </div>
            <Divider />
            <div style={{ display: 'flex', justifyContent: 'space-between' }} >
              <div style={{ width: '25%', marginRight: '0.4rem' }} >
                <Form.Item >
                  <Tooltip title="Dimensions Unit (Length, Width, Height)">
                    <Select placeholder="Select Dimension Unit" disabled value={"inches"}>
                      <Option value="inches">Inches</Option>
                      {/* <Option value="centimeters">centimeters</Option> */}
                    </Select>

                  </Tooltip>
                </Form.Item>
              </div>

              <div style={{ width: '25%', marginRight: '0.4rem' }} >
                <Form.Item >
                  <InputNumber
                    style={{width: '180px'}}
                    placeholder='Enter Length...'
                    type='number'
                    value={localDimensions.item_length && localDimensions.item_length}
                    onChange={(value) => handleDimentionsChange('item_length', 'length_unit', value, 'inches')}
                  />
                </Form.Item>
              </div>

              <div style={{ width: '25%', marginRight: '0.4rem' }} >
                <Form.Item >
                  <InputNumber
                    style={{width: '180px'}}
                    placeholder='Enter Width...'
                    type='number'
                    value={localDimensions.item_width && localDimensions.item_width}
                    onChange={(value) => handleDimentionsChange('item_width', 'width_unit', value, 'inches')}
                  />
                </Form.Item>
              </div>

              <div style={{ width: '25%', marginRight: '0.4rem' }} >
                <Form.Item >
                  <InputNumber
                    style={{width: '180px'}}
                    placeholder='Enter Height...'
                    type='number'
                    value={localDimensions.item_height && localDimensions.item_height}
                    onChange={(value) => handleDimentionsChange('item_height', 'height_unit', value, 'inches')}
                  />
                </Form.Item>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '2rem' }} >
              <div style={{ width: '30%', marginRight: '0.4rem' }} >
                <Form.Item >
                  <Tooltip title="Weight Unit">
                    <Select placeholder="Select Weight Unit" defaultValue="oz" value={weightUnit} onChange={(unit) => handleUnitChange(localDimensions.item_weight, localDimensions.weight_unit, unit)}>
                      <Option value="oz">OZ</Option>
                      <Option value="lb">LB</Option>
                    </Select>
                  </Tooltip>
                </Form.Item>
              </div>

              <div style={{ width: '30%', marginRight: 'auto' }} >
                <Form.Item >
                  <InputNumber
                    style={{width: '180px'}}
                    placeholder='Enter Weight ...'
                    type='number'
                    value={localDimensions.item_weight && localDimensions.item_weight}
                    onChange={(value) => handleDimentionsChange('item_weight', 'weight_unit', value, weightUnit)}
                  />
                </Form.Item>
              </div>
            </div>
            { dimensionValidation ?
              <div>
                <Text type="danger">Make sure input at least Dimensions or Weight field.</Text>
              </div>
              : <></>
            }
          </Form>
        </Spin>
      </Fragment>
    </Modal >
  )
}

export default Form.create({ name: 'DimensionsModal' })(DimensionsModal);


