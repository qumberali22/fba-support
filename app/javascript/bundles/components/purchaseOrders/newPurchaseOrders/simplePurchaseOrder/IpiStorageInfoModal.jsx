import { Modal, Input, Form } from 'antd';
import React, { Fragment } from 'react';

const IpiStorageInfoModal = ({
  openIpiStorageModal,
  closeIpiStorageModal,
  form,
  updateIpiLimitsForStorage,
  getIpiStorageInformation,
  ipiStorageLimits: {
    total_standard_storage,
    total_oversize_storage,
    total_clothing_storage,
    total_footwear_storage
  } = {}
}) => {
  const { getFieldDecorator, validateFieldsAndScroll, getFieldValue, resetFields, setFieldsValue } = form;

  const validateIpiLimit = (rule, value, callback) => {
    if (value && value <= 0) {
      callback('Invalid IPI Storage Limit');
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
        })
          .then((res) => {
            console.log(res);
            getIpiStorageInformation();
            closeIpiStorageModal();
          });
      }
    })
  };

  return (
    <Modal
      visible={openIpiStorageModal}
      destroyOnClose
      width='35%'
      title='IPI Storage Limits'
      destroyOnClose={true}
      closable={true}

      okText='Create/Update'
      onOk={updateIpiStorageLimitsInfo}
      cancelText='Cancel'
      onCancel={closeIpiStorageModal}
    >
      <Fragment>
        <Form>
          <Form.Item style={{ marginBottom: '2rem' }}>
            {getFieldDecorator('total_standard_storage', {
              rules: [{ validator: validateIpiLimit }],
              initialValue: total_standard_storage
            })(
              <Input
                style={{ width: '100%' }}
                placeholder='Enter Total Standard Storage Limit ...'
                type='number' />
            )}
          </Form.Item>
          <Form.Item style={{ marginBottom: '2rem' }}>
            {getFieldDecorator('total_oversize_storage', {
              rules: [{ validator: validateIpiLimit }],
              initialValue: total_oversize_storage
            })(
              <Input
                style={{ width: '100%' }}
                placeholder='Enter Total Oversize Storage Limit ...'
                type='number' />
            )}
          </Form.Item>
          <Form.Item style={{ marginBottom: '2rem' }}>
            {getFieldDecorator('total_clothing_storage', {
              rules: [{ validator: validateIpiLimit }],
              initialValue: total_clothing_storage
            })(
              <Input
                style={{ width: '100%' }}
                placeholder='Enter Total Clothing Storage Limit ...'
                type='number' />
            )}
          </Form.Item>
          <Form.Item style={{ marginBottom: '2rem' }}>
            {getFieldDecorator('total_footwear_storage', {
              rules: [{ validator: validateIpiLimit }],
              initialValue: total_footwear_storage
            })(
              <Input
                style={{ width: '100%' }}
                placeholder='Enter Total Footwear Storage Limit ...'
                type='number' />
            )}
          </Form.Item>
        </Form>
      </Fragment>
    </Modal>
  )
}

export default Form.create({ name: 'IpiStorageInformationForm' })(IpiStorageInfoModal);
