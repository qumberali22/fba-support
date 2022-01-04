import { Modal, Input, Form, Spin } from 'antd';
import React, { Fragment, useState } from 'react';

const IpiStorageInfoModal = ({
  openIpiStorageModal,
  closeIpiStorageModal,
  form,
  updateIpiLimitsForStorage,
  ipiStorageInformation: {
    total_standard_storage: prev_total_standard_storage,
    total_oversize_storage: prev_total_oversize_storage,
    total_clothing_storage: prev_total_clothing_storage,
    total_footwear_storage: prev_total_footwear_storage
  } = {}
}) => {
  const { getFieldDecorator, validateFieldsAndScroll, getFieldValue, resetFields, setFieldsValue } = form;

  const [isTotalStandardStorageUpdated, setIsTotalStandardStorageUpdated] = useState(false);
  const [isTotalOversizeStorageUpdated, setIsTotalOversizeStorageUpdated] = useState(false);
  const [isTotalClothingStorageUpdated, setIsTotalClothingStorageUpdated] = useState(false);
  const [isTotalFootwearStorageUpdated, setIsTotalFootwearStorageUpdated] = useState(false);

  const [isStorageLimitsUpdating, setIsStorageLimitsUpdating] = useState(false);

  const validateIpiLimit = (rule, value, callback, error_field) => {
    if (value && value <= 0) {
      callback(`Invalid ${error_field} Storage Limit`);
    } else {
      callback();
    }
  }

  const updateIpiStorageLimitsInfo = () => {
    validateFieldsAndScroll((err, values) => {
      if (!err) {
        setIsStorageLimitsUpdating(true);
        const { total_standard_storage, total_oversize_storage, total_clothing_storage, total_footwear_storage } = values;

        updateIpiLimitsForStorage({
          total_standard_storage,
          total_oversize_storage,
          total_clothing_storage,
          total_footwear_storage
        }).then(() => {
          setIsTotalStandardStorageUpdated(false);
          setIsTotalOversizeStorageUpdated(false);
          setIsTotalClothingStorageUpdated(false);
          setIsTotalFootwearStorageUpdated(false);
          setIsStorageLimitsUpdating(false);
          closeIpiStorageModal();
        }).catch(() => setIsStorageLimitsUpdating(false));
      }
    })
  };

  return (
    <Modal
      visible={openIpiStorageModal}
      destroyOnClose
      width='40%'
      title='IPI Storage Limits'
      destroyOnClose={true}
      closable={true}

      okText='Edit'
      onOk={updateIpiStorageLimitsInfo}
      okButtonProps={{ disabled: !(isTotalStandardStorageUpdated || isTotalOversizeStorageUpdated || isTotalClothingStorageUpdated || isTotalFootwearStorageUpdated) }}
      cancelText='Cancel'
      onCancel={closeIpiStorageModal}
    >
      <Spin tip='Updating...' spinning={isStorageLimitsUpdating}>
        <h4>Instructions for Restock Limits over Amazon: </h4>
        <div style={{ padding: '8px', margin: '5px 0px 20px' }}>
          <p>Go to 'Seller Central' {'-->'} 'Inventory' {'-->'} 'Inventory Planning' {'-->'} 'Performance' OR <a href='https://sellercentral.amazon.com/inventory-performance/dashboard' target='_blank'>Click Here</a></p>
          <p>Then Expand 'Restock Limit' from left bottom.</p>
        </div>
        <Form>
          <Form.Item style={{ marginBottom: '2rem' }}>
            {getFieldDecorator('total_standard_storage', {
              rules: [{ validator: (rule, value, callback) => validateIpiLimit(rule, value, callback, 'Standard') }],
              initialValue: prev_total_standard_storage
            })(
              <Input
                style={{ width: '100%' }}
                onChange={(e) => e.target.value != (prev_total_standard_storage || '') ? setIsTotalStandardStorageUpdated(true) : setIsTotalStandardStorageUpdated(false)}
                placeholder='Enter Total Standard Storage Limit ...'
                type='number' addonBefore='Total Standard Storage Limit: ' />
            )}
          </Form.Item>
          <Form.Item style={{ marginBottom: '2rem' }}>
            {getFieldDecorator('total_oversize_storage', {
              rules: [{ validator: (rule, value, callback) => validateIpiLimit(rule, value, callback, 'Oversize') }],
              initialValue: prev_total_oversize_storage
            })(
              <Input
                style={{ width: '100%' }}
                onChange={(e) => e.target.value != (prev_total_oversize_storage || '') ? setIsTotalOversizeStorageUpdated(true) : setIsTotalOversizeStorageUpdated(false)}
                placeholder='Enter Total Oversize Storage Limit ...'
                type='number' addonBefore='Total Oversize Storage Limit: ' />
            )}
          </Form.Item>
          {/* <Form.Item style={{ marginBottom: '2rem' }}>
            {getFieldDecorator('total_clothing_storage', {
              rules: [{ validator: (rule, value, callback) => validateIpiLimit(rule, value, callback, 'Clothing') }],
              initialValue: prev_total_clothing_storage
            })(
              <Input
                style={{ width: '100%' }}
                onChange={(e) => e.target.value != (prev_total_clothing_storage || '') ? setIsTotalClothingStorageUpdated(true) : setIsTotalClothingStorageUpdated(false)}
                placeholder='Enter Total Clothing Storage Limit ...'
                disabled={true}
                type='number' addonBefore='Total Clothing Storage Limit: ' />
            )}
          </Form.Item>
          <Form.Item style={{ marginBottom: '2rem' }}>
            {getFieldDecorator('total_footwear_storage', {
              rules: [{ validator: (rule, value, callback) => validateIpiLimit(rule, value, callback, 'Footwear') }],
              initialValue: prev_total_footwear_storage
            })(
              <Input
                style={{ width: '100%' }}
                onChange={(e) => e.target.value != (prev_total_footwear_storage || '') ? setIsTotalFootwearStorageUpdated(true) : setIsTotalFootwearStorageUpdated(false)}
                placeholder='Enter Total Footwear Storage Limit ...'
                disabled={true}
                type='number' addonBefore='Total Footwear Storage Limit: ' />
            )}
          </Form.Item> */}
        </Form>
      </Spin>
    </Modal>
  )
}

export default Form.create({ name: 'IpiStorageInformationForm' })(IpiStorageInfoModal);
