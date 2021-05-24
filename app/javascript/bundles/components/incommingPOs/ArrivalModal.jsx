import React, { Component, Fragment } from 'react';
import { Modal, Form, Input, Tooltip, Button, Divider } from 'antd';

const { Group } = Input;
const formItemLayout = {
  labelCol: {
    sm: { span: 24 }
  },
  wrapperCol: {
    sm: { span: 24 }
  }
};

class ArrivalModal extends Component {

  state = {
    addShipFromFields: false
  }



  render() {
    const { addShipFromFields } = this.state;
    const { form, visible, close } = this.props;
    const { getFieldDecorator } = form;
    return (
      <Modal
        title="Add Arrival Details"
        destroyOnClose={true}
        visible={visible}
        // onOk={() => this.addLocation(userId, rowId)}
        onCancel={close}
        closable={false}
        okText="Add To Arrivals"
      >
        <div style={{ marginTop: '3rem' }}>
          <Form
            {...formItemLayout}
            layout="vertical"
            colon="false"
          >

            <Form.Item>
              {getFieldDecorator('trackingNumber', {
                rules: [
                  { required: true, message: 'Enter the Tracking Number' }
                ]
              })(
                <Input
                  addonBefore="Tracking Number"
                  // placeholder="Tracking Number"
                  style={{ width: '100%' }}
                />
              )}
            </Form.Item>

            <Form.Item >
              <Group compact>
                {getFieldDecorator('shipFrom', {
                  rules: [
                    { required: true, message: 'Enter the Ship From Address' }
                  ]
                })(
                  <Input
                    addonBefore="Ship From"
                    // placeholder="Tracking Number"
                    style={{ width: '93%' }}
                  />
                )}
                <Tooltip title="Add Ship From Address">
                  <Button
                    icon="plus"
                    onClick={() => this.setState({ addShipFromFields: true })}
                    style={{ marginTop: '-1px' }}
                  />
                </Tooltip>

              </Group>
            </Form.Item>

            <Form.Item>
              {getFieldDecorator('User ', {
                rules: [
                  { required: true, message: 'Enter the Ship From Address' }
                ]
              })(
                <Input
                  addonBefore="User"
                  placeholder="Optional"
                  style={{ width: '100%' }}
                />
              )}
            </Form.Item>
            {
              addShipFromFields ?
                <Fragment>
                  <Divider />
                  <div className="ant-modal-title" style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
                    Add Ship From
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <div style={{ width: '48%' }}>
                      <Form.Item>
                        {
                          getFieldDecorator('shipFromStart', {
                            rules: [
                              { required: false }
                            ]
                          })(
                            <Input
                              // style={{ width: '45%' }}
                              addonBefore="Ship From"
                            />
                          )
                        }
                      </Form.Item>
                    </div>
                    <div style={{ width: '48%' }}>
                      <Form.Item>
                        {
                          getFieldDecorator('shipFromStart', {
                            rules: [
                              { required: false }
                            ]
                          })(
                            <Input
                              // style={{ width: '45%' }}
                              addonBefore="Ship From"
                            />
                          )
                        }
                      </Form.Item>
                    </div>
                  </div>
                </Fragment> : null
            }
          </Form>
        </div>


      </Modal>

    )
  }
}

export default Form.create({ name: 'arrival-modal' })(ArrivalModal);