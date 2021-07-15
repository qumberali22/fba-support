import React, { useState } from 'react';

import { Modal, Input, Button, Tooltip, Select } from 'antd';

const { Group } = Button;
const { Option } = Select


const RemoveItemModal = (props) => {
  const { openRemoveModal, onClose, removeForReasons, deleteItem, selectedListingSku, selectedUserId, currentUser, getDataForGrid } = props || {};
  const [reason, setReason] = useState('');
  const [inputAvailable, setInputAvailable] = useState(false);


  const reasonChangeHandler = ({ target: { value } }) => {
    setReason(value)
  }

  const setReasonHandler = (value) => {
    setReason(value)
  }

  const enableInputButton = () => {
    setReason('');
    setInputAvailable(!inputAvailable);
  }
  const closeModal = () => {
    setReason('');
    onClose();
  }
  const deleteListingSku = () => {
    deleteItem(selectedListingSku, selectedUserId, reason).then(() => {
      setReason('');
      onClose();
      getDataForGrid(currentUser?.id);
    })
  }


  return (
    <Modal
      visible={openRemoveModal}
      destroyOnClose={true}
      maskClosable={false}
      title="Remove Item"
      onOk={deleteListingSku}
      onCancel={closeModal}
      okButtonProps={{
        disabled: !reason
      }}
    >
      <div>
        <h5>Are you sure you want to delete this item? Please state the reason.</h5>
        <div style={{ display: 'flex' }}>
          {
            !inputAvailable ?
              <Select
                key='4'
                allowClear
                style={{ width: '90%', marginTop: '1rem' }}
                placeholder='Search Reason'
                optionFilterProp="label"
                onChange={setReasonHandler}
              >
                {
                  removeForReasons?.map((reason, index) => {
                    return <Option key={index} value={reason} label={reason} >{reason}</Option>
                  })
                }
              </Select> :
              <Input
                addonBefore="Reason"
                onChange={reasonChangeHandler}
                style={{ marginTop: '1rem' }}
              />
          }
          <Tooltip title='Add reason'>
            <Button
              style={{ margin: '1rem 0 0 0.2rem' }}
              type="primary"
              onClick={() => enableInputButton()}
            >
              {inputAvailable ? 'Search Reason' : 'Manually Add Reason'}
            </Button>
          </Tooltip>
        </div>
      </div>
    </Modal>
  )
}


export default RemoveItemModal;


