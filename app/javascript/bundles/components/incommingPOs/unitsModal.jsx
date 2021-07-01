import { Modal, Table } from 'antd';
import React from 'react';



const UnitsModal = (props) => {
  const { openUnitsModal, closeUnitsModal, units_record } = props;


  const columns = [
    {
      title: 'Arrived Units',
      dataIndex: 'arrived_units',
      key: '1',
    },
    {
      title: 'PO #',
      dataIndex: 'po_code',
      key: '2',
    },
    {
      title: 'Received Units',
      dataIndex: 'received_units',
      key: '3',
    },
    {
      title: 'Received At',
      dataIndex: 'received_at',
      key: '4',
      width: 100
    },
    {
      title: 'Units Arrived Not Received',
      dataIndex: 'units_arrived_not_recieved',
      key: '5',
      width: 200
    },
  ]

  return (
    <Modal
      visible={openUnitsModal}
      destroyOnClose
      width='50%'
      title='Units Records'
      destroyOnClose={true}
      footer={null}
      onCancel={closeUnitsModal}
    >
      <Table
        columns={columns}
        dataSource={units_record}
      />
    </Modal>
  )
}


export default UnitsModal;