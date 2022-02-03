

import React, { Fragment } from 'react';
import { Modal, Input, Select, Form, Tooltip, Spin } from 'antd';
const { Option } = Select;

const DimensionsModal = (props) => {
  const { openDimensionModal, close, form, handleDimensionsChange, selectedNode } = props;
  const { packagewidth, packagelength, packageheight, packageweight, amazon_identifier } = selectedNode || {}
  const { getFieldDecorator, validateFieldsAndScroll, getFieldValue, resetFields, setFieldsValue } = form;

  const validate = ({ rule, value, callback, validatorType }) => {
    if (value && value <= 0) {
      callback(`Invalid ${validatorType}`);
    }
    else {
      callback();
    }
  }

  const hanldeOk = () => {
    validateFieldsAndScroll((err, values) => {
      const { packageheight, packagelength, packageweight, packagewidth } = values;
      if (!err) {
        handleDimensionsChange({ 
          dimensions: {
            packageheight,
            packagelength,
            packageweight,
            packagewidth
          },
          sku: amazon_identifier 
        }).then(() => {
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
      title='Dimensions'
      destroyOnClose={true}
      closable={true}
      okText={'Update'}
      onOk={hanldeOk}
      cancelText='Cancel'
      onCancel={close}
    >
      <Fragment>
        <Spin spinning={false}>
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
                    initialValue: 'inches'
                  })(
                    <Tooltip title="Dimensions Unit (Length, Width, Height)">
                      <Select placeholder="Select Dimension Unit" disabled value={"Inches"}>
                        <Option value="inches">Inches</Option>
                      </Select>

                    </Tooltip>
                  )}
                </Form.Item>
              </div>

              <div
                style={{ width: '25%', marginRight: '0.4rem' }}
              >
                <Form.Item >
                  {getFieldDecorator('packagelength', {
                    rules: [
                      { required: true, message: 'Enter Length' },
                      { validator: (rule, value, callback) => validate({ rule, value, callback, validatorType: 'Length' }) }
                    ],
                    initialValue: packagelength ? packagelength : null,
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
                  {getFieldDecorator('packagewidth', {
                    rules: [
                      { required: true, message: 'Enter Width' },
                      { validator: (rule, value, callback) => validate({ rule, value, callback, validatorType: 'Width' }) }
                    ],
                    initialValue: packagewidth ? packagewidth : null,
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
                  {getFieldDecorator('packageheight', {
                    rules: [
                      { required: true, message: 'Enter Height' },
                      { validator: (rule, value, callback) => validate({ rule, value, callback, validatorType: 'Height' }) }
                    ],
                    initialValue: packageheight ? packageheight : null,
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
                    initialValue: 'lb'
                  })(
                    <Tooltip title="Weight Unit">
                      <Select placeholder="Select Weight Unit" disabled value={"OZ"}>
                        <Option value="pounds">LB</Option>
                      </Select>
                    </Tooltip>
                  )}
                </Form.Item>
              </div>

              <div
                style={{ width: '30%', marginRight: 'auto' }}
              >
                <Form.Item >
                  {getFieldDecorator('packageweight', {
                    rules: [
                      { required: true, message: 'Enter Weight' },
                      { validator: (rule, value, callback) => validate({ rule, value, callback, validatorType: 'Weight' }) }
                    ],
                    initialValue: packageweight ? packageweight : null,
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


