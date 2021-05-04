import React from 'react';
import { round } from 'lodash';
import { Modal, InputNumber, Button, Form } from 'antd';


const handleSubmit = (e, props, setMarkAsChargedInvoiceModal) => {
  e.preventDefault();
  props.form.validateFields((err, values) => {
    if (!err) {
      const { markInvoiceAsCharged, drawerExtras, subGridApi, nodeReference, setDrawerExtras, mainGridNodeReference, gridApi } = props;
      const { pending_po_index_id: pendingPoIndexId } = drawerExtras;
      const { amount } = values;

      // conso
      console.log('this is the node reference row: ', nodeReference);

      setMarkAsChargedInvoiceModal(false);
      markInvoiceAsCharged({
        amount: round(Number(amount), 2),
        pendingPoIndexId
      }).then(({ payload }) => {
        const { success } = payload;
        if (success) {
          const { pendingPoIndex, orderData } = payload;
          // const { charged_cost: amountCharged } = orderData;
          const { charged_amount, charged, charged_at } = pendingPoIndex;

          // mainGridNodeReference.data.charged_amount = amountCharged;
          // gridApi.refreshCells({
          //   rowNodes: [mainGridNodeReference],
          //   force: true
          // });


          nodeReference.data.charged = charged;
          nodeReference.data.charged_amount = charged_amount;
          nodeReference.data.charged_at = charged_at;
          setDrawerExtras({
            ...drawerExtras,
            charged,
            charged_amount,
            charged_at
          });

          subGridApi.refreshCells({
            rowNodes: [nodeReference],
            force: true
          });
        }
      });
    }
  });
};

const InvoiceModal = (props) => {
  const { isMarkAsChargedInvoiceModalOpen, setMarkAsChargedInvoiceModal } = props;
  const { drawerExtras, form } = props;
  const { getFieldDecorator } = form || {};
  const { po_name: poName } = drawerExtras || {};
  return (
    <div>
      <Modal
        title={
          <p style={{ marginBottom: '-4px' }}>
            Mark Invoice for <b>{poName}</b> as Charged
          </p>
        }
        width='40%'
        destroyOnClose={true}
        footer={null}
        maskClosable={false}
        visible={isMarkAsChargedInvoiceModalOpen}
        onCancel={() => {
          setMarkAsChargedInvoiceModal(false);
        }}
      >
        <div>
          <Form onSubmit={(e) => handleSubmit(e, props, setMarkAsChargedInvoiceModal)}>
            <Form.Item style={{ marginBottom: '20px' }} label='Amount' required>
              {getFieldDecorator('amount', {
                rules: [{
                  min: 1, type: 'number', required: true, message: 'Please input a valid amount!'
                }]
              })(
                <InputNumber
                  style={{ width: '100%' }}
                  placeholder='Enter an amount'
                />
              )}
            </Form.Item>
            <Form.Item>
              <Button type="primary" htmlType="submit">
                Mark as Charged
              </Button>
            </Form.Item>
          </Form>
        </div>
      </Modal>
    </div>
  );
};

const WrappedComponentWithForm = Form.create({ name: 'simple_form' })(InvoiceModal);

export default WrappedComponentWithForm;