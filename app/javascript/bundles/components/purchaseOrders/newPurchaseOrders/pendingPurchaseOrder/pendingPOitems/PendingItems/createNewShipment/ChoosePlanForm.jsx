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
  // {
  //   title: 'No. Of Bundle(s)',
  //   dataIndex: 'ship_qty',
  // }
];

const looseBoxCol = [
  {
    title: 'No. Of Bundle(s)',
    dataIndex: 'ship_qty',
  }
]

const completeBoxCols = () => {
  return ([
    {
      title: 'Number of Box',
      dataIndex: 'ship_qty',
      render: (text, record) => {
        const { case_qty } = record || {};
        return {
          children: text / case_qty,
          props: {}
        }
      }
    },
    {
      title: 'Bundle(s) in a Box',
      dataIndex: 'case_qty',
      render: (text) => {
        return {
          children: text,
          props: {}
        }
      }
    }
  ])
};



const ChoosePlanForm = (props) => {
  const { createBulkShipment, pendingPoItemsHash } = props;
  const { shipplan = [] } = createBulkShipment || {};

  let computedCols = [];

  if (pendingPoItemsHash?.switchValue) {
    computedCols = [
      ...columns,
      ...completeBoxCols(),
    ]
  } else {
    computedCols = [
      ...columns,
      ...looseBoxCol
    ]
  }

  return (
    <Table
      // columns={columns}
      columns={computedCols}
      dataSource={shipplan}
      rowKey='id'
      size='small'
      pagination={false}
    />
  )
};

export default ChoosePlanForm;