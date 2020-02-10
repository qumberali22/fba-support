import React from 'react'
import { Table } from 'antd';

const columns = [
  {
    title: 'Shipment Id',
    dataIndex: 'shipplan_id',
  },
  {
    title: 'Destination',
    dataIndex: 'destination_fulfillment_center_id',
  },
  {
    title: 'Shipment Quantity',
    dataIndex: 'ship_qty',
  }
];

const ChoosePlanForm = ({ createNewShipment }) => {
  const { plans = [] } = createNewShipment || {};

  return (
    <Table
      columns={columns}
      dataSource={plans}
      size='small'
      pagination={false}
    />
  )
};

export default ChoosePlanForm;