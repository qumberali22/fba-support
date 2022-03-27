import React from 'react';
import { Modal, Card, Tag } from 'antd';
import moment from 'moment';

const PaymentStatusModal = (props) => {
  const {
    viewModal,
    closeModal,
    paymentStatusInfo
  } = props || {};

  const { status, bankAccount, description, id, amount, created, message } = paymentStatusInfo || {};
  const { phone, routingNumber, name, accountNumber } = bankAccount || {};

  return (
    <Modal
      title="Payment Status Information"
      width='45%'
      destroyOnClose
      maskClosable={true}
      closable={true}
      okButtonProps={{ hidden: true }}
      cancelText='Close'
      visible={viewModal}
      onCancel={closeModal}
    >
      <Card>
        <h4 style={{ fontWeight: 'bolder' }}>Bank Account Details:</h4>
        <ul style={{ margin: '2px 35px' }}>
          <li>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ fontWeight: 'bolder' }}>Phone #:</span>
              <span>{phone || 'N/A'}</span>
            </div>
          </li>
          <li>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ fontWeight: 'bolder' }}>Account Number:</span>
              <span>{accountNumber || 'N/A'}</span>
            </div>
          </li>
          <li>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ fontWeight: 'bolder' }}>Name:</span>
              <span>{name || 'N/A'}</span>
            </div>
          </li>
          <li>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ fontWeight: 'bolder' }}>Routing Number:</span>
              <span>{routingNumber || 'N/A'}</span>
            </div>
          </li>
        </ul>

        <hr />

        <p style={{ display: 'flex', justifyContent: 'space-between', margin: 0, padding: 2 }}>
          <span style={{ fontWeight: 'bolder', fontSize: 20 }}>Status:</span>
          {status === 'SUCCEEDED' && <span><Tag color='green'>{status || 'N/A'}</Tag></span>}
          {status === 'DECLINED' && <span><Tag color='red'>{status || 'N/A'}</Tag></span>}
          {status === 'PENDING' && <span><Tag color='yellow'>{status || 'N/A'}</Tag></span>}
          {status === 'VOIDED' && <span><Tag color='blue'>{status || 'N/A'}</Tag></span>}
          {status === 'REFUNDED' && <span><Tag color='orange'>{status || 'N/A'}</Tag></span>}
        </p>
        <p style={{ display: 'flex', justifyContent: 'space-between', margin: 0, padding: 2 }}>
          <span style={{ marginRight: 20, fontWeight: 'bolder', fontSize: 20 }}>Description:</span>
          <span>{description || 'N/A'}</span>
        </p>
        <p style={{ display: 'flex', justifyContent: 'space-between', margin: 0, padding: 2 }}>
          <span style={{ fontWeight: 'bolder', fontSize: 20 }}>Amount:</span>
          <span>{(amount && `$${amount}`) || 'N/A'}</span>
        </p>
        <p style={{ display: 'flex', justifyContent: 'space-between', margin: 0, padding: 2 }}>
          <span style={{ fontWeight: 'bolder', fontSize: 20 }}>ID:</span>
          <span>{id || 'N/A'}</span>
        </p>
        <p style={{ display: 'flex', justifyContent: 'space-between', margin: 0, padding: 2 }}>
          <span style={{ marginRight: 20, fontWeight: 'bolder', fontSize: 20 }}>Message:</span>
          <span>{message || 'N/A'}</span>
        </p>
        <p style={{ display: 'flex', justifyContent: 'space-between', margin: 0, padding: 2 }}>
          <span style={{ fontWeight: 'bolder', fontSize: 20 }}>Date:</span>
          <span>{created ? moment(created).format('DD, MMMM YYYY hh:mm') : 'N/A'}</span>
        </p>

      </Card>
    </Modal>
  );
};

export default PaymentStatusModal;