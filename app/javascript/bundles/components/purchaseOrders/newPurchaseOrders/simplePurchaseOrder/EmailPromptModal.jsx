import React, { useState, useEffect } from 'react';
import { Modal, Input } from 'antd';

const handleOk = (props, emails) => {
  const { attachEmails } = props || {};
  const emailList = emails.trim().replace(/\s*,\s*/g, ",");
  attachEmails(emailList.split(','));
};

const EmailPromptModal = (props) => {
  const [emails, setEmails] = useState('');
  const {
    isModalVisible,
    closeModal,
    vendor
  } = props || {};
  const { user } = vendor || {};
  const { email } = user || {};

  useEffect(() => {
    setEmails(email);
  }, [email])

  return (
    <div>
      <Modal
        title="Attach Email(s)"
        destroyOnClose
        maskClosable={true}
        closable={true}
        cancelText='Close'
        okText='Attach'
        visible={isModalVisible}
        onOk={() => handleOk(props, emails)}
        onCancel={closeModal}
      >
        <p>You can add multiple comma separated emails</p>
        <Input onChange={({ target }) => setEmails(target.value)} value={emails} />
      </Modal>
    </div>
  );
};

export default EmailPromptModal;
