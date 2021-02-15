import React, { Component } from 'react';
import { Modal, Card, Input, Form, Button, Spin } from 'antd';
import { round, extend } from 'lodash';

class DimensionModal extends Component {

  enableInputFeilds = () => {
    this.setState({ enableInput: !this.state.enableInput })
  }

  submit = (e) => {
    const { form, addDimensions, vendorItemId, onCancel, rerender } = this.props || {};
    const { validateFieldsAndScroll, resetFields } = form || {};

    validateFieldsAndScroll((err, values) => {
      if (err) {
        return
      }
      const { item_length, item_width, item_height, item_weight, package_length, package_width, package_height, package_weight } = values || {};
      let dimension_url_params = {};
      if (package_width && package_weight && package_length && package_height) {
        const package_dimensions = {
          length: package_length,
          width: package_width,
          height: package_height,
          weight: package_weight
        }
        extend(dimension_url_params, { package_dimensions })
      }
      if (item_length && item_width && item_weight && item_height) {
        const item_dimensions = {
          length: item_length,
          width: item_width,
          height: item_height,
          weight: item_weight
        }
        extend(dimension_url_params, { item_dimensions })
      }
      addDimensions(dimension_url_params, vendorItemId).then((response) => {
        const { payload, } = response || {};
        const { success } = payload || {};
        if (success) {
          resetFields();
          onCancel();
          rerender();
        }
      });
    })
  }
  validate = (rule, value, callback) => {
    if (!(value >= 0)) {
      callback(`Please Enter the valid Value !`)
    } else {
      callback()
    }
  }

  render() {
    const { showDimensionModal, form, fetchingDimensions } = this.props || {};
    const { getFieldDecorator } = form || {};

    return (

      <Modal
        visible={showDimensionModal}
        onCancel={this.props.onCancel}
        width={window.innerWidth > 750 ? "40%" : "80%"}
        title="Product Dimensions"
        onCancel={() => this.props.onCancel()}
        footer={null}
        maskClosable={false}

      >
        <Spin tip="Loading ..." spinning={fetchingDimensions}>
          <div>
            <Card actions={[<Button type='primary' onClick={() => this.submit()}>Add Dimensions</Button>]}>
              <Card.Grid style={{ 'width': '100%' }}>
                <div>
                  <h5>Package Dimensions</h5>
                </div>
                <Form
                  layout="vertical"
                  name="basic"
                  hideRequiredMark={true}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <div style={{ width: '24%' }}>
                      <Form.Item
                        name="package_length"

                      >
                        {getFieldDecorator('package_length', {
                          rules: [
                            { required: true, message: 'Please Enter the Package Length' },
                            { validator: this.validate }
                          ],
                        })(
                          <Input type="Number" min={0} step="0.01" placeholder="Length (inch) (0.00)" />
                        )}
                      </Form.Item>
                    </div>
                    <div style={{ width: "24%" }}>
                      <Form.Item
                        name="package_width"
                      >
                        {getFieldDecorator('package_width', {
                          rules: [
                            { required: true, message: 'Please enter the Package Width' },
                            { validator: this.validate }
                          ]
                        })(
                          <Input type="Number" step="0.01" placeholder="Width (inch) (0.00)" />
                        )}
                      </Form.Item>
                    </div>
                    <div style={{ width: '24%' }}>
                      <Form.Item
                        name="package_height"
                      >
                        {getFieldDecorator('package_height', {
                          rules: [
                            { required: true, message: 'Please enter the Package Height' },
                            { validator: this.validate }
                          ],
                        })(
                          <Input type="Number" step="0.01" placeholder="Height (inch) (0.00)" />
                        )}
                      </Form.Item>
                    </div>
                    <div style={{ width: '24%' }}>
                      <Form.Item
                        name="package_weight"
                      >
                        {
                          getFieldDecorator('package_weight', {
                            rules: [
                              { required: true, message: 'Please enter the Package Weight' },
                              { validator: this.validate }
                            ],
                          })(
                            <Input type="Number" step="0.01" placeholder="Weight (lb) (0.00)" />
                          )
                        }
                      </Form.Item>
                    </div>
                  </div>
                </Form>
              </Card.Grid>

              <Card.Grid style={{ 'width': '100%' }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
                    <h5>Item Dimentions</h5>
                  </div>
                  <Form
                    layout="vertical"
                    name="basic"
                    hideRequiredMark={true}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <div style={{ width: '24%' }}>
                        <Form.Item
                          name="item_length"
                        >
                          {getFieldDecorator('item_length', {
                            rules: [
                              { message: 'Please Enter the Package Length' },
                            ]

                          })(
                            <Input type="Number" step="0.01" placeholder="Length (inch) (0.00)" />
                          )}
                        </Form.Item>
                      </div>
                      <div style={{ width: "24%" }}>
                        <Form.Item
                          name="item_width"
                        >
                          {getFieldDecorator('item_width', {
                            rules: [
                              { message: 'Please enter the Package Width' },
                            ]
                          })(
                            <Input type="Number" step="0.01" placeholder="Width (inch) (0.00)" />
                          )}
                        </Form.Item>
                      </div>
                      <div style={{ width: '24%' }}>
                        <Form.Item
                          name="item_height"
                        >
                          {getFieldDecorator('item_height', {
                            rules: [
                              { message: 'Please enter the Package Height' },
                            ]
                          })(
                            <Input type="Number" step="0.01" placeholder="Height (inch) (0.00)" />
                          )}
                        </Form.Item>
                      </div>
                      <div style={{ width: '24%' }}>
                        <Form.Item
                          name="item_weight"
                        >
                          {
                            getFieldDecorator('item_weight', {
                              rules: [
                                { message: 'Please enter the Package Weight' },
                              ]
                            })(
                              <Input type="Number" step="0.01" placeholder="Weight (lb) (0.00)" />
                            )
                          }
                        </Form.Item>
                      </div>
                    </div>
                  </Form>
                </div>
              </Card.Grid>
            </Card>
          </div>
        </Spin>
      </Modal >
    )
  }
}


export default Form.create({ name: 'dimention_form' })(DimensionModal);