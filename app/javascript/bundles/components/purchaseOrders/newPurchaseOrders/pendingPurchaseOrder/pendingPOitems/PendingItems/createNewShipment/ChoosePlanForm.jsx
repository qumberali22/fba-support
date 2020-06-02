import React from 'react'
import { Table } from 'antd';

const columns = [
  {
    title: 'Shipment Id',
    dataIndex: 'plan_shipment_id'
  },
  {
    title: 'Destination',
    dataIndex: 'destination_fulfillment_center_id',
    render: (text) => {
      return {
        children: <a target='_blank' href={`https://www.google.com/search?q=${text}`}>{text}</a>,
        props: {}
      }
    }
  },
  {
    title: 'No. Of Bundle(s)',
    dataIndex: 'ship_qty',
  }
];

const ChoosePlanForm = ({ createBulkShipment }) => {
  const { shipplan = [] } = createBulkShipment || {};

  return (
    <Table
      columns={columns}
      dataSource={shipplan}
      rowKey='id'
      size='small'
      pagination={false}
    />
  )
};

export default ChoosePlanForm;