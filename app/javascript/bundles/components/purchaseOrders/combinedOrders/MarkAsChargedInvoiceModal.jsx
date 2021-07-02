import React, { useState } from 'react';
import { round } from 'lodash';
import { Modal, InputNumber, Button, Form, Table, Input, Select, List } from 'antd';

const { Option } = Select;


const handleSubmit = (e, props, setMarkAsChargedInvoiceModal) => {
  e.preventDefault();
  props.form.validateFields((err, values) => {
    if (!err) {
      const { markInvoiceAsCharged, drawerExtras, subGridApi, nodeReference, setDrawerExtras, mainGridNodeReference, gridApi } = props;
      const { pending_po_index_id: pendingPoIndexId } = drawerExtras;
      const { amount } = values;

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
  const [chargeSources, setChargeSources] = useState(['Credit Card', 'ACH', 'Wire']);

  const { isMarkAsChargedInvoiceModalOpen, setMarkAsChargedInvoiceModal } = props;
  const { drawerExtras, form } = props;
  const { getFieldDecorator } = form || {};
  const { po_name: poName } = drawerExtras || {};



  const TableCoulumns = [
    {
      title: 'Current User Credit',
      dataIndex: 'current_user_credit'
    },
    {
      title: 'Total Amount',
      dataIndex: 'total_sales_confirmation_amount'
    },
    {
      title: 'Charged From QB',
      dataIndex: 'amount_charged_from_qb'
    },
    {
      title: 'Charge Source',
      dataIndex: 'charge_source',
      editable: true,
      render: (text, record, index) => {
        console.log({ text, record, index });
        const chargeMethodSelection = chargeSources.map((text, index) => {
          return (
            <Option key={index} value={text} label={text}>{text}</Option>
          )
        })
        return (
          <Select
            getPopupContainer={trigger => trigger.parentNode}
            showSearch
            allowClear
            style={{ width: '100%' }}
            optionFilterProp="label"
            placeholder='Select Source Charge'
            defaultValue={text}
            onChange={chargeSourceChangeHandler}
          >
            {chargeMethodSelection}
          </Select>
        )
      }
    },
    {
      title: 'Charge Note',
      dataIndex: 'charge_note',
      render: (text, record, index) => {
        return (
          <Input
            defaultValue={text}
            onChange={notesChangeHandler}
          />
        )
      }
    }
  ]


  const notesChangeHandler = ({ target: { value } }) => {
    console.log('this is the event.target.value of the notes: ', value);
  }

  const chargeSourceChangeHandler = (selectedOptionValue) => {
    console.log('this is the selected option value: ', selectedOptionValue)
  }

  const dataSource = [
    {
      current_user_credit: '121',
      total_sales_confirmation_amount: '150',
      amount_charged_from_qb: '29',
      charge_source: 'Wire',
      charge_note: 'Something Else'
    },
    // {
    //   current_user_credit: '120',
    //   total_sales_confirmation_amount: '150',
    //   amount_charged_from_qb: '30',
    //   charge_source: 'Wire',
    //   charge_note: 'Something Else is'
    // },
    // {
    //   current_user_credit: '122',
    //   total_sales_confirmation_amount: '150',
    //   amount_charged_from_qb: '28',
    //   charge_source: 'Wire',
    //   charge_note: 'Something Else is going to happen'
    // }
  ]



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
              title={`Current User Credit: 120`}
            />
          </List.Item>
          <List.Item>
            <List.Item.Meta
              title={`Total Sales Confirmation Amount: 150`}
            />
          </List.Item>
          <List.Item>
            <List.Item.Meta
              title={`Amount needs to be Charged from QB: 20`}
            />
          </List.Item>
          <List.Item style={{ display: 'flex', justifyContent: 'space-between' }}>
            {/* <div style={{ display: 'flex', justifyContent: 'space-between' }}> */}
            <div>
              <b>Select Source Charge:</b>
              <Select
                getPopupContainer={trigger => trigger.parentNode}
                showSearch
                size="small"
                allowClear
                style={{ width: '20rem', marginLeft: '0.3rem' }}
                optionFilterProp="label"
                placeholder='Select Source Charge'
                // defaultValue={text}
                onChange={chargeSourceChangeHandler}
              >
                {chargeMethodSelection}
              </Select>
            </div>
            <div style={{ display: 'inline-block' }}>
              {/* <b>Charge Note: </b> */}
              <Input
                // placeholder="Charge Note"
                addonBefore="Charge Note:"
                size="small"
              />
            </div>
          </List.Item>
        </List>
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1rem' }}>
          <Button type="primary">
            Mark as Charged
        </Button>

        </div>




        {/* <Table
          columns={TableCoulumns}
          dataSource={dataSource}
          bordered
          size="small"
          pagination={false}
        />
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1rem' }}>
          <Button type="primary">
            Mark as Charged
        </Button>

        </div> */}
        {/* <div>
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
        </div> */}
      </Modal>
    </div>
  );
};

const WrappedComponentWithForm = Form.create({ name: 'simple_form' })(InvoiceModal);

export default WrappedComponentWithForm;