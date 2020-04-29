import React from 'react'
import { Table, Icon, Tooltip } from 'antd';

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
  //   title: 'Estimated Location',
  //   dataIndex: 'expected_location.location_number',
  //   render: (text) => {
  //     return {
  //       children: text || <Tooltip title='All the available shipment locations are occupied. So we will create shipment without a location'><Icon type='close-circle'/> </Tooltip>,
  //       props: {}
  //     }
  //   }
  // },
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