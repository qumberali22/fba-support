import { Modal, Table } from 'antd';
import React, { Fragment } from 'react';

const ShippedQuantityErrorModal = ({
  openShippedQuantityErrorModal,
  closeShippedQuantityErrorModal,
  errorList,
  continuePOConfirmation
}) => {

  const columns = [{
    title: 'Storage Type',
    dataIndex: 'storageType',
    key: 'storageType',
  },
  {
    title: 'Order Quantity',
    dataIndex: 'orderQuantity',
    key: 'orderQuantity',
  },
  {
    title: 'Remaining Ship Quantity',
    dataIndex: 'availableStorage',
    key: 'availableStorage',
  },];

  return (
    <Modal
      visible={openShippedQuantityErrorModal}
      destroyOnClose
      width='40%'
      title='Order Quantity Error'
      destroyOnClose={true}
      closable={true}
      cancelText='Close'
      okText='Continue'
      onCancel={closeShippedQuantityErrorModal}
      onOk={continuePOConfirmation}
    >
      <Fragment>
        <Table
          columns={columns}
          dataSource={errorList}
          size="small"
          bordered
          pagination={false}
          style={{ overflowY: 'auto', height: '100%' }}
        />
        <p style={{ color: 'crimson', marginTop: 25, textAlign: 'center', fontWeight: 'bolder' }}>So Please adjust your quantities before confirming a PO.</p>
      </Fragment>
    </Modal>
  )
}

export default ShippedQuantityErrorModal;
