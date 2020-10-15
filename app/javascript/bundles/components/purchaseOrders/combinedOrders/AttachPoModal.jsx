import React, { useState } from 'react';
import { Modal, Input } from 'antd';

const handleOk = (props, orderId, pos) => {
  const {
    saveAttachedPosWithOrderId
  } = props;
  const poList = pos.replace(/\s*,\s*/g, ",");
  saveAttachedPosWithOrderId(orderId, poList.split(','));
};

const AttachPoModal = (props) => {
  const { 
    isAttachPoModalOpen,
    closeModal,
    fetchingForSaving
  } = props;

  const [orderId, setOrderId] = useState('');
  const [pos, setPos] = useState('');

  return (
    <div>
      <Modal
        title="Attach Multiple POs"
        destroyOnClose
        maskClosable={false}
        closable={false}
        okButtonProps={
          (orderId.length && pos.length) ? { disabled: false, loading: fetchingForSaving } : { disabled: true }
        }
        cancelText='Close'
        okText={fetchingForSaving ? 'Attaching' : 'Attach'}
        visible={isAttachPoModalOpen}
        onOk={() => handleOk(props, orderId, pos)}
        onCancel={() => closeModal(false)}
      >
        <h5 style={{ marginBottom: '6px' }}>OrderId</h5>
        <Input onChange={({ target }) => setOrderId(target.value.trim())} style={{ marginBottom: '30px' }}/>

        <h5 style={{ marginBottom: '6px' }}>POs (separated by commas)</h5>
        <Input onChange={({ target }) => setPos(target.value.trim())}/>
      </Modal>
    </div>
  );
};

export default AttachPoModal;