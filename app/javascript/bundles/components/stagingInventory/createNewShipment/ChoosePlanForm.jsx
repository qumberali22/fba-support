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
  },
  {
    title: 'Estimated Location',
    dataIndex: 'expected_location.location_number',
    render: (text) => {
      return {
        children: text || 'All the available shipment locations are occupied. So we will create shipment without a location',
        props: {}
      }
    }
  }
];

const looseBoxCol = [
  {
    title: 'Bundle(s) Quantity',
    dataIndex: 'ship_qty',
  }
]

const completeBoxCols = (caseQty) => ([
  {
    title: 'Number of Box',
    dataIndex: 'ship_qty',
    render: (text) => {
      return {
        children: text / caseQty,
        props: {}
      }
    }
  },
  {
    title: 'Bundle(s) in a Box',
    render: () => {
      return {
        children: caseQty,
        props: {}
      }
    }
  }
]);

const ChoosePlanForm = ({ createNewShipment, isCasePack, selectedWorkOrder }) => {
  const { plans = [] } = createNewShipment || {};

  const { case_qty: caseQty } = selectedWorkOrder || {};
  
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
      rowKey='id'
      size='small'
      pagination={false}
    />
  )
};

export default ChoosePlanForm;