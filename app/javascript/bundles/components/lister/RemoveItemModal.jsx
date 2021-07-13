import React, { useState } from 'react';

import { Modal, Input } from 'antd';




const RemoveItemModal = (props) => {
  const { openRemoveModal, onClose } = props || {};
  return (
    <Modal
      visible={openRemoveModal}
      destroyOnClose={true}
      maskClosable={false}
      title="Remove Item"
      onCancel={onClose}
    >
      <div>
        <h5>Are You Sure, You Want to delete this item</h5>
        <Input />
      </div>
    </Modal>
  )
}


export default RemoveItemModal;


