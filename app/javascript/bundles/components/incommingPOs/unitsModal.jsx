import { Modal, Table } from 'antd';
import React from 'react';
import moment from 'moment';



const UnitsModal = (props) => {
  const { openUnitsModal, closeUnitsModal, units_record } = props;


  const columns = [
    {
      title: 'PO #',
      dataIndex: 'po_code',
      key: '2',
      width: 80
    },
    {
      title: 'Arrived Units',
      dataIndex: 'arrived_units',
      key: '1',
      width: 60
    },
    {
      title: 'Received Units',
      dataIndex: 'received_units',
      key: '3',
      width: 60
    },
    {
      title: 'Units Arrived Not Received',
      dataIndex: 'units_arrived_not_recieved',
      key: '5',
      width: 150
    },
    {
      title: 'Received At',
      dataIndex: 'received_at',
      key: '4',
      width: 100,
      render: (text) => {
        return moment(text).format('MMM, DD YYYY hh:mm')
      }
    },
  ]

  return (
    <Modal
      visible={openUnitsModal}
      destroyOnClose
      width='60%'
      title='Units Records'
      destroyOnClose={true}
      footer={null}
      onCancel={closeUnitsModal}
    >
      <Table
        columns={columns}
        dataSource={units_record}
        size="small"
      />
    </Modal>
  )
}


export default UnitsModal;