import React, { useState } from 'react';
import { Modal, Form, Input, Tag, Tooltip, Button, message } from 'antd';

import { email } from '../../../../../../../utils/regex';

message.config({ top: 50 });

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

let saveInputRef;

const RecipientForm = ({
  form,
  isRecipientModalOpen,
  onClose,
  sendLabels,
  poItems,
  pendingPoItemsHash
}) => {
  const { getFieldDecorator } = form;
  const { fetchingLabels, pendingPoIndex } = poItems || {};
  const { switchValue } = pendingPoItemsHash || {};

  let [tags, setTags] = useState([]);
  const [inputVisible, setInputVisible] = useState(false);
  const [inputValue, setInputValue] = useState('');

  const handleClose = (removedTag) => {
    setTags(tags.filter(tag => tag !== removedTag));
  }

  const showInput = () => {
    setInputVisible(true);
    setTimeout(() => saveInputRef.focus());
  }

  const handleInputChange = ({ target: { value } }) => {
    setInputValue(value);
  }

  const handleInputConfirm = () => {
    if (inputValue && !email.test(inputValue)) {
      return message.error('Invalid email address.');
    }

    if (inputValue && tags.indexOf(inputValue) === -1) {
      tags = [...tags, inputValue];
    }

    setTags(tags);
    setInputVisible(false);
    setInputValue('');
  }

  const handleSendLabel = () => {
    const { validateFieldsAndScroll, resetFields } = form;
    const { id: poIndexId } = pendingPoIndex || {};

    validateFieldsAndScroll((err, values) => {
      if (!err) {
        const { to } = values || {};
        sendLabels({
          poIndexId,
          to,
          cc: tags,
          switchValue
        })
          .then(({ sentLabels }) => {
            if (!sentLabels) return;

            handleCloseModal();
          });
      }
    });
  }

  const handleCloseModal = () => {
    const { resetFields } = form;
    resetFields();
    setTags([]);
    onClose();
  }

  return (
    <Modal
      visible={isRecipientModalOpen}
      title='Recipient'
      onOk={handleSendLabel}
      confirmLoading={fetchingLabels}
      okText='Send Labels'
      onCancel={handleCloseModal}>
      <Form
        {...formItemLayout}
        layout='horizontal'
        colon={false}
        hideRequiredMark={true}>
        <Form.Item {...formItemStyle}>
          {getFieldDecorator('to', {
            rules: [
              { required: true, message: 'Please input the Email of Recipient!' },
              { type: 'email', message: 'Please enter valid Email' }
            ],
          })(
            <Input
              style={{ width: '100%' }}
              type='email'
              placeholder='Enter Recipient Email'
            />
          )}
        </Form.Item>
      </Form>
      <div>
        {tags.map((tag) => {
          const isLongTag = tag.length > 20;
          const tagElem = (
            <Tag
              key={tag}
              closable={true}
              style={{ marginBottom: '3px' }}
              afterClose={() => handleClose(tag)}>
              {isLongTag ? `${tag.slice(0, 20)}...` : tag}
            </Tag>
          );
          return isLongTag ? <Tooltip title={tag} key={tag}>{tagElem}</Tooltip> : tagElem;
        })}
        {inputVisible && (
          <Input
            ref={(ref) => saveInputRef = ref}
            type="text"
            size="small"
            style={{ width: 150 }}
            value={inputValue}
            onChange={handleInputChange}
            placeholder="Enter CC"
            onBlur={handleInputConfirm}
            onPressEnter={handleInputConfirm}
          />
        )}
        {
          !inputVisible
          && (
            <Button
              style={{ width: '150px' }}
              size="small"
              type="dashed"
              onClick={showInput}>
              + Add CC
            </Button>
          )
        }
      </div>
    </Modal>
  );
}

export default Form.create({ name: 'recipientForm' })(RecipientForm);