import React, { useState } from 'react';
import { round } from 'lodash';
import { Modal, InputNumber, Button, Form, Table, Input, Select, List, notification, Tooltip } from 'antd';

const { Option } = Select;


const handleSubmit = (e, props, setMarkAsChargedInvoiceModal, balanceDue, credit_amount, sourceCharge, notes) => {
  e.preventDefault();
  if (sourceCharge && notes) {
    const { markInvoiceAsCharged, drawerExtras, subGridApi, nodeReference, setDrawerExtras, mainGridNodeReference, gridApi } = props;
    const { pending_po_index_id: pendingPoIndexId } = drawerExtras;

    setMarkAsChargedInvoiceModal(false);
    markInvoiceAsCharged({
      amount: round(Number(balanceDue), 2),
      pendingPoIndexId,
      credit: credit_amount,
      source: sourceCharge,
      note: notes
    }).then(({ payload }) => {
      const { success } = payload;
      if (success) {
        const { pendingPoIndex, orderData } = payload;
        const { charged_amount, charged, charged_at } = pendingPoIndex;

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
  } else {
    notification.error({
      message: 'Validation Error',
      description: 'Please Fill the fields',
      top: 65
    })
  }
};

const InvoiceModal = (props) => {
  const [chargeSources, setChargeSources] = useState(['Credit Card', 'ACH', 'Wire', 'Credit Used']);
  const [notes, setNotes] = useState('');
  const [sourceCharge, setSourceCharge] = useState('');

  const { isMarkAsChargedInvoiceModalOpen, setMarkAsChargedInvoiceModal } = props;
  const { drawerExtras, form } = props;
  const { po_name: poName, user, balanceDue } = drawerExtras || {};
  const { credit_amount } = user || {};
  let qb_chargement = balanceDue - credit_amount

  const notesChangeHandler = ({ target: { value } }) => {
    setNotes(value);
  }

  const chargeSourceChangeHandler = (selectedOptionValue) => {
    setSourceCharge(selectedOptionValue);
  }

  const chargeMethodSelection = chargeSources.map((text, index) => {
    return (
      <Option key={index} value={text} label={text}>{text}</Option>
    )
  })


  return (
    <div>
      <Modal
        title={
          <p style={{ marginBottom: '-4px' }}>
            Mark Invoice for <b>{poName}</b> as Charged
          </p>
        }
        width='60%'
        destroyOnClose={true}
        footer={null}
        maskClosable={false}
        visible={isMarkAsChargedInvoiceModalOpen}
        onCancel={() => {
          setMarkAsChargedInvoiceModal(false);
        }}
      >
        <List size="small" >
          <List.Item>
            <List.Item.Meta
              title={`Current User Credit: ${credit_amount ? `${credit_amount}` : `${0}`}`}
            />
          </List.Item>
          <List.Item>
            <List.Item.Meta
              title={`Total Sales Confirmation Amount: ${balanceDue ? `$${balanceDue?.toFixed(2)}` : `$${0}`}`}
            />
          </List.Item>
          <List.Item>
            <List.Item.Meta
              title={`Amount needs to be Charged from QB: ${credit_amount ? (qb_chargement > 0 ? `$${qb_chargement?.toFixed(2)}` : `$${0}`) : `$${balanceDue?.toFixed(2)}`}`}
            />
          </List.Item>
          <List.Item style={{ display: 'flex', justifyContent: 'space-between' }}>
            <div>
              <Select
                getPopupContainer={trigger => trigger.parentNode}
                showSearch
                allowClear
                style={{ width: '20rem', marginLeft: '0.3rem' }}
                optionFilterProp="label"
                placeholder='Select Source Charge'
                onChange={chargeSourceChangeHandler}
              >
                {chargeMethodSelection}
              </Select>
            </div>
            <div style={{ display: 'inline-block' }}>
              <Input
                addonBefore="Charge Note"
                onChange={notesChangeHandler}
              />
            </div>
          </List.Item>
        </List>
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1rem' }}>
          <Tooltip title={!notes || !sourceCharge ? 'Please Fill the Inputs' : ""}>
            <Button type="primary" disabled={!notes || !sourceCharge} onClick={(e) => handleSubmit(e, props, setMarkAsChargedInvoiceModal, balanceDue, credit_amount, sourceCharge, notes)}>
              Mark as Charged
            </Button>

          </Tooltip>
        </div>
      </Modal>
    </div>
  );
};

const WrappedComponentWithForm = Form.create({ name: 'simple_form' })(InvoiceModal);

export default WrappedComponentWithForm;