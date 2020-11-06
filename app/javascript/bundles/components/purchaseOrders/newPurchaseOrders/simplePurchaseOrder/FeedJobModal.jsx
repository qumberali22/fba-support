import React from 'react';
import { Modal, Input, Form } from 'antd';

const handleFeedJobSubmission = (props, closeFeedModal) => {
  const { form, selectedItems, vendorId, createFeedJob, getFeedJobs, getPurchaseOrderDetails } = props;
  form.validateFieldsAndScroll((err, values) => {
    if (!err) {
      const { email } = values;
      const purchaseOrderIds = selectedItems.map(({ poItem }) => poItem.id);
      createFeedJob(vendorId, email, purchaseOrderIds).then(({ payload: status }) => {
        closeFeedModal();
        if (status === 200) {
          getFeedJobs(vendorId);
          getPurchaseOrderDetails(false);
        }
      }).catch(() => {
        closeFeedModal();
      });
    };
  });
};

const FeedJobModal = (props) => {
  const { form, savingFeedJob, vendorUserEmail, isFeedModalVisible, closeFeedModal } = props;
  const { getFieldDecorator } = form;
  return (
    <Modal
      title='Create Feed'
      visible={isFeedModalVisible}
      destroyOnClose
      closable={false}
      maskClosable={false}
      okButtonProps={{ loading: savingFeedJob }}
      okText={savingFeedJob ? 'Saving' : 'Save'}
      onOk={() => handleFeedJobSubmission(props, closeFeedModal)}
      onCancel={closeFeedModal}
      cancelText='Close'>
        <div>
        <Form>
            <Form.Item style={{ marginBottom: 0 }}>
              {getFieldDecorator('email', {
                initialValue: vendorUserEmail,
                rules: [{
                  type: 'email', message: 'Please enter a valid email!',
                }, {
                  required: true, message: 'Please input the users email!'
                }],
              })(
                <Input placeholder="Enter users email" />
              )}
            </Form.Item>
          </Form>
        </div>
    </Modal>
  );
}

export default Form.create({ name: 'FeedJobModal' })(FeedJobModal);