import React from 'react';
import { Table } from 'antd';
import { round } from 'lodash'

const formatAmount = (amount) => {
  let value = 'N/A';
  if (amount || amount === 0) {
    value = `$${round(amount, 2).toFixed(2)}`;
  }
  return value;
}

const columns = [
  {
    title: 'Credit Card Surcharge Record',
    dataIndex: 'credit_card_surcharge_records',
    render: (text) => formatAmount(text)
  },
  {
    title: 'Credit Record',
    dataIndex: 'credit_records',
    render: (text) => formatAmount(text)
  },
  {
    title: 'Pallet Cost',
    dataIndex: 'pallet_cost_records',
    render: (text) => formatAmount(text)
  },
  {
    title: 'Prep Total',
    dataIndex: 'prep_total_records',
    render: (text) => formatAmount(text)
  },
  {
    title: 'Product Total',
    dataIndex: 'product_total_records',
    render: (text) => formatAmount(text)
  },
  {
    title: 'Shipped Cost',
    dataIndex: 'shipped_cost_records',
    render: (text) => formatAmount(text)
  },
  {
    title: 'Tax Record',
    dataIndex: 'tax_records',
    render: (text) => formatAmount(text)
  },
  {
    title: 'Total Invoices',
    dataIndex: 'total_invoices_records',
    render: (text) => formatAmount(text)
  },

]


export default ({ customerInvoices }) => {

  const { fetchingAggregateStats, aggregated_record } = customerInvoices || {};
  const data = [
    aggregated_record
  ];

  return (
    <Table
      loading={fetchingAggregateStats}
      size="small"
      bordered={true}
      pagination={false}
      dataSource={data}
      columns={columns}
    />
  )
} 