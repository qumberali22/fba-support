import React, { Component } from 'react';
import { Modal, Form } from 'antd';


class ArrivalModal extends Component {



  render() {
    const { form } = this.props;
    const { getFieldDecorator } = form;
    return (
      <Modal
        title="Add Arrival Details"
        destroyOnClose={true}
        // visible={openModal}
        // onOk={() => this.addLocation(userId, rowId)}
        // onCancel={this.closeModal}
        closable={false}
        okText="Add To Arrivals"
      >


      </Modal>

    )
  }
}

export default Form.create({ name: 'arrival-modal' })(ArrivalModal);