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
    },
    {
      title: 'Arrived Units',
      dataIndex: 'arrived_units',
      key: '1',
    },
    {
      title: 'Received Units',
      dataIndex: 'received_units',
      key: '3',
    },
    {
<<<<<<< HEAD
      title: 'Received At',
      dataIndex: 'received_at',
      key: '4',
      width: 100,
      render: (text) => {
        return moment(text).format('MMM, DD YYYY hh:mm')
      }
    },
    {
=======
>>>>>>> 5806a8092f6811399d65fd4bfb9f192264196887
      title: 'Units Arrived Not Received',
      dataIndex: 'units_arrived_not_recieved',
      key: '5',
      width: 200
    },
    {
      title: 'Received At',
      dataIndex: 'received_at',
      key: '4',
      width: 100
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