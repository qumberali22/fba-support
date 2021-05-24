import React, { Component } from 'react';
import { Modal, Form, Input } from 'antd';


const formItemLayout = {
  labelCol: {
    sm: { span: 24 }
  },
  wrapperCol: {
    sm: { span: 24 }
  }
};

class ArrivalModal extends Component {



  render() {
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

            <Form.Item>
              {getFieldDecorator('shipFrom', {
                rules: [
                  { required: true, message: 'Enter the Ship From Address' }
                ]
              })(
                <Input
                  addonBefore="Ship From"
                  // placeholder="Tracking Number"
                  style={{ width: '100%' }}
                />
              )}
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

          </Form>

        </div>


      </Modal>

    )
  }
}

export default Form.create({ name: 'arrival-modal' })(ArrivalModal);