import React, { Component } from 'react'
import { Form, Modal, DatePicker} from 'antd';

const formItemLayout = {
  labelCol: {
    xs: { span: 24 },
    sm: { span: 24 },
  },
  wrapperCol: {
    xs: { span: 24 },
    sm: { span: 24 },
  }
};

const formItemStyle = {
  style: {
    marginBottom: '0px'
  }
};

class BoxContentModal extends Component {
  handleReceivingSubmit = (e) => {
    e.preventDefault();

    form.validateFieldsAndScroll((err, values) => {

    });
  }

  validatePositiveQty = (rule, value, callback) => {
    if (value && value < 1) {
      callback('Quantity must be positive number.');
    } else {
      callback();
    }
  }

  handleClose = () => {
    const { onClose, form } = this.props;
    form.resetFields();
    onClose();
  }

  render() {
    const { form, isBoxContentModelOpen } = this.props;
    const { getFieldDecorator } = form;
    return (
      <Modal
        title='Box Content'
        visible={isBoxContentModelOpen}
        onCancel={this.handleClose}>
        <Form
          {...formItemLayout}
          layout="vertical"
          colon={false}
          hideRequiredMark={true}>
          <Form.Item label="Date Expiry" {...formItemStyle}>
            {getFieldDecorator('expiry')(
              <DatePicker
                style={{ width: '100%' }}
                format='LL'
                placeholder='Expired Date (optional)'
              />
            )}
          </Form.Item>
        </Form>
      </Modal>
    )
  }
}

const wrappedBoxContentModal = Form.create({ name: 'boxContent' })(BoxContentModal);

export default wrappedBoxContentModal;
