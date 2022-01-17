import React from 'react';
import { Modal, Card, Tag } from 'antd';

const PaymentStatusModal = (props) => {
  const {
    viewModal,
    closeModal,
    paymentStatusInfo
  } = props || {};

  const { status, bankAccount, description, checkNumber, id, amount, created } = paymentStatusInfo || {};
  const { phone, routingNumber, name, accountNumber } = bankAccount || {};

  return (
    <Modal
      title="Payment Status Information"
      width='40%'
      destroyOnClose
      maskClosable={true}
      closable={true}
      okButtonProps={{ hidden: true }}
      cancelText='Close'
      visible={viewModal}
      onCancel={closeModal}
    >
      <Card>
        <h4>Bank Account Details:</h4>
        <ul style={{ margin: '2px 35px' }}>
          <li>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Phone #:</span>
              <span>{phone || 'N/A'}</span>
            </div>
          </li>
          <li>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Account Number:</span>
              <span>{accountNumber || 'N/A'}</span>
            </div>
          </li>
          <li>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Name:</span>
              <span>{name || 'N/A'}</span>
            </div>
          </li>
          <li>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Routing Number:</span>
              <span>{routingNumber || 'N/A'}</span>
            </div>
          </li>
        </ul>

        <hr />

        <h4 style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>Status:</span>
          {status === 'SUCCEEDED' && <span><Tag color='green'>{status || 'N/A'}</Tag></span>}
          {status === 'DECLINED' && <span><Tag color='red'>{status || 'N/A'}</Tag></span>}
          {status === 'PENDING' && <span><Tag color='yellow'>{status || 'N/A'}</Tag></span>}
          {status === 'VOIDED' && <span><Tag color='blue'>{status || 'N/A'}</Tag></span>}
          {status === 'REFUNDED' && <span><Tag color='orange'>{status || 'N/A'}</Tag></span>}
        </h4>
        <h4 style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>Check Number:</span>
          <span>{checkNumber || 'N/A'}</span>
        </h4>
        <h4 style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>Description:</span>
          <span>{description || 'N/A'}</span>
        </h4>
        <h4 style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>Amount:</span>
          <span>{amount || 'N/A'}</span>
        </h4>
        <h4 style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>ID:</span>
          <span>{id || 'N/A'}</span>
        </h4>
        <h4 style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>Date:</span>
          <span>{created ? moment(created).format('DD, MMMM YYYY hh:mm') : 'N/A'}</span>
        </h4>

      </Card>
    </Modal>
  );
};

export default PaymentStatusModal;