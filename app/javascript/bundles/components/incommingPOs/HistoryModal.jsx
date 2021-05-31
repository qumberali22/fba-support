import React, { Component } from 'react';
import { Modal, Form, Input, Divider } from 'antd';
import HistoryLowerGrid from './HistoryGrid';



class HistoryModal extends Component {

  render() {
    const { closeHistoryModal, seeHistoryButton, form } = this.props;
    const { getFieldDecorator } = form;

    return (
      <Modal
        width="70%"
        title="History Modal"
        destroyOnClose={true}
        visible={seeHistoryButton}
        okText="Add To History"
        onOk={() => console.log("This record is saved in the history Grid")}
        onCancel={closeHistoryModal}
      >
        <div >
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <div style={{ width: '40%', marginLeft: '0.5rem' }}>
              <Input
                addonBefore="Sellable Quantity"
                width="90%"
              />

            </div>
            <div style={{ width: '40%', marginLeft: '0.5rem' }}>
              <Input
                addonBefore="Un-Sellable Quantity"
                width="90%"
              />
            </div>
            <div style={{ width: '40%', marginLeft: '0.5rem' }}>
              <Input
                addonBefore="Locations"
                width="90%"
              />
            </div>
          </div>
        </div>
        <Divider />
        <HistoryLowerGrid
          {...this.state}
          {...this.props}

        />
      </Modal>
    )
  }
}

export default Form.create({ name: 'see_history-form' })(HistoryModal);