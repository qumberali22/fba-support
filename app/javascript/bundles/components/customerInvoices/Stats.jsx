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
    title: 'Approved/Declined',
    dataIndex: 'approved_but_declined'
  },
  {
    title: 'Approved/Uncharged',
    dataIndex: 'approved_but_not_charged'
  },
  {
    title: 'Cash in Next 5 Days',
    dataIndex: 'cash_coming_in_5_days'
  },
  {
    title: 'Charge Approved but Declined',
    dataIndex: 'charge_approved_but_declined'
  },
  {
    title: 'Charge Approved but not Charged',
    dataIndex: 'charge_approved_but_not_charged'
  },
  {
    title: 'CCharge Cash Coming in 5 Days',
    dataIndex: 'charge_cash_coming_in_5_days'
  }
];


export default ({ customerInvoices }) => {
  const { invoiceStats } = customerInvoices || {};
  const { fetching, stats } = invoiceStats || {};
  const { cash_coming_in_5_days, charge_cash_coming_in_5_days, ...rest } = stats || {};

  const tableHead = {
    approved_but_declined: 'Approved but Declined',
    approved_but_not_charged: 'Approved but Uncharged',
    cash_coming_in_5_days: 'Cash in Coming 5 Days',
    charge_approved_but_declined: 'Charge Approved but Declined',
    charge_approved_but_not_charged: 'Charge Approved but not Charged',
    charge_cash_coming_in_5_days: 'Charge Cash Coming in 5 Days'
  }

  const data = [
    tableHead,
    {
      ...rest,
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
      size="small"
    />
  )
}