import { Modal, Table, Alert } from 'antd';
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
    title: 'Max Limit Over Amazon',
    dataIndex: 'maxLimitOverAmazon',
    key: 'maxLimitOverAmazon',
  },
  {
    title: 'Utilized Limit',
    dataIndex: 'utilizedLimit',
    key: 'utilizedLimit',
  },
  {
    title: 'Remaining Limit',
    dataIndex: 'remainingLimit',
    key: 'remainingLimit',
  },
  {
    title: 'Order Quantity',
    dataIndex: 'orderQuantity',
    key: 'orderQuantity',
  }];

  return (
    <Modal
      visible={openShippedQuantityErrorModal}
      destroyOnClose
      width='50%'
      title='REVIEW RESTOCK LIMITS'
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
          style={{ overflowY: 'auto', height: '100%', marginTop: 15 }}
        />
        <Alert
          message="Warning !!"
          description="Your Order Quantity is exceeding Max Storage limit over Amazon under Restock Limits, So please review / adjust quantity. Choose 'Continue' if you still want to continue with it."
          type="warning"
          showIcon
          style={{ marginTop: 35 }}
        />
      </Fragment>
    </Modal>
  )
}

export default ShippedQuantityErrorModal;
