import React, { Component } from 'react';
import { Modal, Card, Input, Form, Button, Icon, Tooltip } from 'antd';




class DimensionModal extends Component {

  enableInputFeilds = () => {
    this.setState({ enableInput: !this.state.enableInput })
  }

  submit = (e) => {
    const { form, addDimensions } = this.props || {};
    const { validateFieldsAndScroll, resetFields } = form || {};
    let package_keys = ['package_length', 'package_width', 'package_height', 'package_weight']
    let item_keys = ['item_length', 'item_width', 'item_height', 'item_weights'];

    validateFieldsAndScroll((err, values) => {
      if (err) {
        return
      }
      let itemObj = {};
      let packageObj = {};
      item_keys.forEach((key) => {
        itemObj[key] = values[key]
      });
      package_keys.forEach((k) => {
        packageObj[k] = values[k]
      })
      addDimensions(itemObj, packageObj);
      resetFields();
    })
  }

  render() {
    const { showDimensionModal, form } = this.props || {};
    const { enableInput } = this.state || {};
    const { getFieldDecorator } = form || {};

    return (
      <Modal
        visible={showDimensionModal}
        onCancel={this.props.onCancel}
        width="35%"
        title="Product Dimensions"
        onCancel={() => this.props.onCancel()}
        footer={null}
        maskClosable={false}

      >
        <div>
          <Card actions={[<Button type='primary' onClick={() => this.submit()}>Add something</Button>]}>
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
                          { required: true, message: 'Please Enter the Package Length' }
                        ]
                      })(
                        <Input type="Number" placeholder="Length (inch)" />
                      )}
                    </Form.Item>
                  </div>
                  <div style={{ width: "24%" }}>
                    <Form.Item
                      name="package_width"
                    >
                      {getFieldDecorator('package_width', {
                        rules: [
                          { required: true, message: 'Please enter the Package Width' }
                        ]
                      })(
                        <Input type="Number" placeholder="Width (inch)" />
                      )}
                    </Form.Item>
                  </div>
                  <div style={{ width: '24%' }}>
                    <Form.Item
                      name="package_height"
                    >
                      {getFieldDecorator('package_height', {
                        rules: [
                          { required: true, message: 'Please enter the Package Height' }
                        ]
                      })(
                        <Input type="Number" placeholder="Height (inch)" />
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
                          ]
                        })(
                          <Input type="Number" placeholder="Weight (lb)" />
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
                            { message: 'Please Enter the Package Length' }
                          ]
                        })(
                          <Input type="Number" placeholder="Length (inch)" />
                        )}
                      </Form.Item>
                    </div>
                    <div style={{ width: "24%" }}>
                      <Form.Item
                        name="item_width"
                      >
                        {getFieldDecorator('item_width', {
                          rules: [
                            { message: 'Please enter the Package Width' }
                          ]
                        })(
                          <Input type="Number" placeholder="Width (inch)" />
                        )}
                      </Form.Item>
                    </div>
                    <div style={{ width: '24%' }}>
                      <Form.Item
                        name="item_height"
                      >
                        {getFieldDecorator('item_height', {
                          rules: [
                            { message: 'Please enter the Package Height' }
                          ]
                        })(
                          <Input type="Number" placeholder="Height (inch)" />
                        )}
                      </Form.Item>
                    </div>
                    <div style={{ width: '24%' }}>
                      <Form.Item
                        name="item_weight"
                      >
                        {
                          getFieldDecorator('item_weights', {
                            rules: [
                              { message: 'Please enter the Package Weight' },
                            ]
                          })(
                            <Input type="Number" placeholder="Weight (lb)" />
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
      </Modal>
    )
  }
}


export default Form.create({ name: 'dimention_form' })(DimensionModal);