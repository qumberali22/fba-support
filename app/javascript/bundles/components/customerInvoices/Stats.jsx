import React from 'react';
import { Table } from 'antd';
import { round } from 'lodash';

const formatAmount = (amount) => {
  let value = 'N/A';
  if (amount || amount === 0) {
    value = round(amount, 2).toFixed(2);
    value = `$${value}`;
  }
  return value;
}

const columns = [
  {
    title: 'Approved Declined',
    dataIndex: 'approved_but_declined'
  },
  {
    title: 'Amount Approved Declined',
    dataIndex: 'charge_approved_but_declined'
  },
  {
    title: 'Approved Uncharged',
    dataIndex: 'approved_but_not_charged'
  },
  {
    title: 'Amount Approved but not Charged',
    dataIndex: 'charge_approved_but_not_charged'
  },
  {
    title: 'Cash in Next 5 Days',
    dataIndex: 'cash_coming_in_5_days'
  }
];


export default ({ customerInvoices }) => {
  const { invoiceStats } = customerInvoices || {};
  const { fetching, stats } = invoiceStats || {};
  const {
    cash_coming_in_5_days,
    charge_cash_coming_in_5_days,
    charge_approved_but_declined,
    charge_approved_but_not_charged,
    ...rest
  } = stats || {};

  const tableHead = {
    approved_but_declined: 'Approved but Declined',
    charge_approved_but_declined: 'Approved but Declined Amount',
    approved_but_not_charged: 'Approved but Uncharged',
    charge_approved_but_not_charged: 'Approved but not Charged Amount',
    cash_coming_in_5_days: 'Cash in Coming 5 Days'
  }

  const data = [
    tableHead,
    {
      ...rest,
      charge_approved_but_declined: formatAmount(charge_approved_but_declined),
      charge_approved_but_not_charged: formatAmount(charge_approved_but_not_charged),
      charge_cash_coming_in_5_days: formatAmount(charge_cash_coming_in_5_days),
      cash_coming_in_5_days: formatAmount(cash_coming_in_5_days)
    }
  ];

  return (
    <Table
      loading={fetching}
      bordered={true}
      showHeader={false}
      size='small'
      pagination={false}
      pagination={false}
      columns={columns}
      dataSource={data}
    />
  )
}