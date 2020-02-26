import React from 'react'
import { Table } from 'antd';

const columns = [
  {
    title: 'Shipment Id',
    dataIndex: 'shipplan_id'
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
  }
];

const looseBoxCol = [
  {
    title: 'Shipment Quantity',
    dataIndex: 'ship_qty',
  }
]

const completeBoxCols = (caseQty) => ([
  {
    title: 'Number of Box',
    dataIndex: 'ship_qty',
    render: (text, row, index) => {
      return {
        children: text / caseQty,
        props: {}
      }
    }
  },
  {
    title: 'Quantity in a Case',
    render: (text, row, index) => {
      return {
        children: caseQty,
        props: {}
      }
    }
  }
]);

const ChoosePlanForm = ({ createNewShipment, selectedWorkOrderId, workOrders, isCasePack }) => {
  const { plans = [] } = createNewShipment || {};

  const workOrder = workOrders.find(({ id }) => id === selectedWorkOrderId);
  const { case_qty: caseQty } = workOrder || {};
  
  let computedCols = [];

  if (isCasePack) {
    computedCols = [
      ...columns,
      ...completeBoxCols(caseQty)
    ]
  } else {
    computedCols = [
      ...columns, 
      ...looseBoxCol
    ]
  }

  return (
    <Table
      columns={computedCols}
      dataSource={plans}
      size='small'
      pagination={false}
    />
  )
};

export default ChoosePlanForm;