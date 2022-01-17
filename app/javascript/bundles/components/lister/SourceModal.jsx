import React, { Fragment } from 'react';
import { Modal, Form } from 'antd';

const SourceModal = (props) => {
  const { openModal, closeModal } = props;

  return (
    <Modal
      visible={openModal}
      destroyOnClose
      width='50%'
      title='Add Source'
      destroyOnClose={true}
      closable={true}

      okText={'Update'}
      onOk={closeModal}
      cancelText='Cancel'
      onCancel={closeModal}
    >
      <Fragment>

      </Fragment>
    </Modal >
  )
}

export default Form.create({ name: 'SourceModal' })(SourceModal);
