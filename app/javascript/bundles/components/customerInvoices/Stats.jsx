import React from 'react';
import { Table } from 'antd';
import { round } from 'lodash';

const nf = Intl.NumberFormat()
const formatAmount = (amount) => {
  let value = 'N/A';
  if (amount || amount === 0) {
    value = round(amount, 2).toFixed(2);
    value = `$${nf.format(value)}`;
  }
  return value;
}

const columns = [
  {
    title: 'Approved Declined',
    dataIndex: 'approved_but_declined',
    render: (text) => formatAmount(text)
  },
  {
    title: 'Approved Uncharged',
    dataIndex: 'approved_but_not_charged',
    render: (text) => formatAmount(text)
  },
  {
    title: 'Cash Received in Last 5 Days',
    children: [
      {
        title: 'Total',
        dataIndex: 'cash_received_in_5_days',
        render: (text) => formatAmount(text)
      },
      {
        title: 'Inventory Cost',
        dataIndex: 'cost_in_last_5_days',
        render: (text) => formatAmount(text)
      },
      {
        title: 'Prep Fee',
        dataIndex: 'prep_charged_in_last_5_days',
        render: (text) => formatAmount(text)
      },
      {
        title: 'Others',
        dataIndex: 'others_in_last_5_days',
        render: (text) => formatAmount(text)
      }
    ]
  },
  {
    title: 'Cash Coming in 5 Days',
    children: [
      {
        title: 'Total',
        dataIndex: 'cash_coming_in_5_days',
        render: (text) => formatAmount(text)
      },
      {
        title: 'Inventory Cost',
        dataIndex: 'cost_in_next_5_days',
        render: (text) => formatAmount(text)
      },
      {
        title: 'Prep Fee',
        dataIndex: 'prep_charge_in_next_5_days',
        render: (text) => formatAmount(text)
      },
      {
        title: 'Others',
        dataIndex: 'others_in_next_5_days',
        render: (text) => formatAmount(text)
      }
    ]
  },
];


export default ({ customerInvoices }) => {
  const { invoiceStats } = customerInvoices || {};
  const { fetching, stats } = invoiceStats || {};

  const data = [
    stats
  ];

  return (
    <Table
      loading={fetching}
      bordered={true}
      size='small'
      pagination={false}
      pagination={false}
      columns={columns}
      dataSource={data}
    />
  )
}