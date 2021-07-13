import React, { useState } from 'react';

import { Modal, Input } from 'antd';




const RemoveItemModal = (props) => {
  const { openRemoveModal, onClose } = props || {};
  const [reason, setReason] = useState('');


  const reasonChangeHandler = ({ target: { value } }) => {
    console.log('this is the value of the input: ', value);
    setReason(value)
  }




  return (
    <Modal
      visible={openRemoveModal}
      destroyOnClose={true}
      maskClosable={false}
      title="Remove Item"
      onCancel={onClose}
      okButtonProps={{
        disabled: !reason
      }}
    >
      <div>
        <h5>Are you sure you want to delete this item? Please state the reason.</h5>
        <Input
          addonBefore="Reason"
          onChange={reasonChangeHandler}
          style={{ marginTop: '1rem' }}
        />
      </div>
    </Modal>
  )
}


export default RemoveItemModal;


