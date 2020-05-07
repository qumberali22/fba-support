import React from 'react'
import { Table, Tag } from 'antd';

const columns = [
  {
    title: 'Shipment Id',
    dataIndex: 'inbound_shipment.shipment_id'
  },
  {
    title: 'Shipment Name',
    dataIndex: 'inbound_shipment.shipment_name'
  },
  {
    title: 'Dest',
    dataIndex: 'inbound_shipment.destination_fulfillment_center_id',
    render: (text) => {
      return {
        children: <a target='_blank' href={`https://www.google.com/search?q=${text}`}>{text}</a>,
        props: {}
      }
    }
  },
  {
    title: 'Status',
    dataIndex: 'inbound_shipment.status',
    render: (text) => {
      return {
        children: <Tag color='red'>{text}</Tag>,
        props: {}
      }
    }
  },
  {
    title: 'Quantity Shipped',
    dataIndex: 'quantity_shipped'
  }
];

const ShipmentContent = ({ inbound_shipment_items }) => {
  return (
    <Table
      columns={columns}
      dataSource={inbound_shipment_items}
      rowKey='id'
      size='small'
      pagination={false}
    />
  )
};

export default ShipmentContent;