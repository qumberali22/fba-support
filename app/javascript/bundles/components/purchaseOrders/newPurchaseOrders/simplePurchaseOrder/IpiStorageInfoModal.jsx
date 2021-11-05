import { Modal, Input, Form } from 'antd';
import React, { Fragment } from 'react';

const IpiStorageInfoModal = ({
  openIpiStorageModal,
  closeIpiStorageModal,
  form,
  updateIpiLimitsForStorage,
  ipiStorageInformation: {
    total_standard_storage,
    total_oversize_storage,
    total_clothing_storage,
    total_footwear_storage
  } = {}
}) => {
  const { getFieldDecorator, validateFieldsAndScroll, getFieldValue, resetFields, setFieldsValue } = form;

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
        const { total_standard_storage, total_oversize_storage, total_clothing_storage, total_footwear_storage } = values;

        updateIpiLimitsForStorage({
          total_standard_storage,
          total_oversize_storage,
          total_clothing_storage,
          total_footwear_storage
        }).then(() => {
          closeIpiStorageModal();
        });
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
      cancelText='Cancel'
      onCancel={closeIpiStorageModal}
    >
      <Fragment>
        <Form>
          <Form.Item style={{ marginBottom: '2rem' }}>
            {getFieldDecorator('total_standard_storage', {
              rules: [{ validator: (rule, value, callback) => validateIpiLimit(rule, value, callback, 'Standard') }],
              initialValue: total_standard_storage
            })(
              <Input
                style={{ width: '100%' }}
                placeholder='Enter Total Standard Storage Limit ...'
                type='number' addonBefore='Total Standard Storage Limit: ' />
            )}
          </Form.Item>
          <Form.Item style={{ marginBottom: '2rem' }}>
            {getFieldDecorator('total_oversize_storage', {
              rules: [{ validator: (rule, value, callback) => validateIpiLimit(rule, value, callback, 'Oversize') }],
              initialValue: total_oversize_storage
            })(
              <Input
                style={{ width: '100%' }}
                placeholder='Enter Total Oversize Storage Limit ...'
                type='number' addonBefore='Total Oversize Storage Limit: ' />
            )}
          </Form.Item>
          <Form.Item style={{ marginBottom: '2rem' }}>
            {getFieldDecorator('total_clothing_storage', {
              rules: [{ validator: (rule, value, callback) => validateIpiLimit(rule, value, callback, 'Clothing') }],
              initialValue: total_clothing_storage
            })(
              <Input
                style={{ width: '100%' }}
                placeholder='Enter Total Clothing Storage Limit ...'
                type='number' addonBefore='Total Clothing Storage Limit: ' />
            )}
          </Form.Item>
          <Form.Item style={{ marginBottom: '2rem' }}>
            {getFieldDecorator('total_footwear_storage', {
              rules: [{ validator: (rule, value, callback) => validateIpiLimit(rule, value, callback, 'Footwear') }],
              initialValue: total_footwear_storage
            })(
              <Input
                style={{ width: '100%' }}
                placeholder='Enter Total Footwear Storage Limit ...'
                type='number' addonBefore='Total Footwear Storage Limit: ' />
            )}
          </Form.Item>
        </Form>
      </Fragment>
    </Modal>
  )
}

export default Form.create({ name: 'IpiStorageInformationForm' })(IpiStorageInfoModal);
