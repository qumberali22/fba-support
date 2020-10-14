import React, { useState } from 'react';
import { Drawer, Button, notification, Modal, Alert, Icon } from 'antd';
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { library } from "@fortawesome/fontawesome-svg-core";
import { faEnvelope } from "@fortawesome/free-solid-svg-icons";
import { round } from 'lodash';
import moment from 'moment';

library.add(faEnvelope);
const { confirm } = Modal;

import NewCardModal from './NewCardModal.jsx';

const formatAmount = (amount) => {
  let value = '$0.00';
  if (amount || amount === 0) {
    value = round(amount, 2).toFixed(2);
    value = `$${value}`;
  }
  return value;
}

const confirmInvoicePayment = (amount, pendingPoIndexId, savePaymentData, confirmPayment, distroStripeId, closeDrawer, creditAmount) => {
  confirm({
    width: '50%',
    icon: <Icon style={{ color: '#40A9FF' }} theme='filled' type="exclamation-circle" />,
    content: <div style={{ textAlign: 'center' }}>
        <Alert
          message={`User Credit: ${formatAmount(creditAmount)}`}
          description='Your credit amount will be given first priority while charging'
          type='info'
        />
        <div style={{ marginTop: '20px' }}>
          You will be charged total of <b>{formatAmount(amount)}</b>
        </div>
    </div>,
    cancelText: 'Close',
    okText: 'Confirm',
    onOk() {
      confirmPayment({
        amount: round(amount, 2),
        pendingPoIndexId
      }).then(({ payload }) => {
        const { success, pendingPoIndex } = payload;
        const { charged, vendor } = pendingPoIndex;
        const { user } = vendor;
        const { credit_amount: creditAmount } = user;
        if (success) {
          savePaymentData(distroStripeId, charged, creditAmount);
        } else {
          closeDrawer(false);
        }
      });
    },
  });
};

const handleSendEmail = (sendEmailForSalesConfirmation, pendingPoIndexId, invoicePdf, drawerExtras) => {
  const {
    order_id: orderId,
    po_name: poName,
    user
  } = drawerExtras;
  const { full_name: userName } = user;
  confirm({
    title: 'Are you sure you want to send email for this PO ?',
    content: <div>
      <p style={{ color: 'black', marginTop: '15px', marginBottom: 0 }}>PO#: <b>{poName || 'N/A'}</b></p>
      <p style={{ color: 'black' }}>OrderID: <b>{orderId || 'N/A'}</b></p>
    </div>,
    okText: 'Yes',
    cancelText: 'No',
    onOk() {
      const emailAttachmentName = `${orderId} -- ${poName} -- ${userName.trim() ? userName : 'N/A'}`;
      sendEmailForSalesConfirmation(pendingPoIndexId, invoicePdf, emailAttachmentName);
    }
  });
};

const handleCharge = (distroStripeId, pendingPoIndexId, setisAddNewCard, confirmPayment, savePaymentData, closeDrawer, balanceDue, creditAmount) => {
  const amount = Number(balanceDue);
  if (!isNaN(amount)) {
    if (distroStripeId) {
      confirmInvoicePayment(amount, pendingPoIndexId, savePaymentData, confirmPayment, distroStripeId, closeDrawer, creditAmount);
    } else {
      setisAddNewCard(true);
    }
  } else {
    notification.warning({
      message: 'CHARGE INVOICE',
      description: `${balanceDue} is not a valid amount !`,
      duration: 6,
      top: 65
    });
  }
};

const handleApproveInvoice = (approveInvoice, pendingPoIndexId) => {
  approveInvoice(pendingPoIndexId);
};

const handleChargeForCredit = (pendingPoIndexId, userId, confirmCreditPayment, savePaymentDataForCreditMemo, closeDrawer, balanceDue) => {
  const amount = Number(balanceDue);
  if (!isNaN(amount)) {
    confirmCreditPayment({
      amount: round(amount, 2),
      userId,
      pendingPoIndexId
    }).then(({ payload }) => {
      const { status } = payload;
      if (status) {
        const { pendingPoIndex, user } = payload;
        const { credit_amount: creditAmount } = user;

        const { is_credit_added: isCreditAdded } = pendingPoIndex;
        savePaymentDataForCreditMemo(creditAmount, isCreditAdded);
      } else {
        closeDrawer(false);
      }
    });
  } else {
    notification.warning({
      message: 'CHARGE CREDIT INVOICE',
      description: `${balanceDue} is not a valid amount !`,
      duration: 6,
      top: 65
    });
  }
};

const InvoicePdfPreview = (props) => {
  const {
    closeDrawer,
    isPdfDrawerVisible,
    invoicePdf,
    addNewCard,
    confirmPayment,
    confirmCreditPayment,
    drawerExtras,
    fetchingForNewCard,
    fetchingForApprove,
    fetchingForCharging,
    fetchingForEmail,
    savePaymentData,
    savePaymentDataForCreditMemo,
    approveInvoice,
    sendEmailForSalesConfirmation
  } = props;
  const {
    balanceDue,
    charged: isInvoiceAlreadyCharged,
    user,
    pending_po_index_id: pendingPoIndexId,
    pdfType,
    is_credit_added: isCreditAdded,
    sales_confirmation_sent_at: salesConfirmationEmailSentAt,
    invoice_approved_at: invoiceApprovedAt
  } = drawerExtras || {};
  const { distro_stripe_id: distroStripeId, credit_amount: creditAmount, id: userId } = user || {};
  const [isAddNewCard, setisAddNewCard] = useState(false);
  return (
    <div>
      <Drawer
        style={{
          marginTop: '55px',
        }}
        maskClosable={false}
        bodyStyle={{ height: 'calc(100% - 55px)' }}
        title={pdfType === 'credit' ? 'Credit Memo Invoice' : (pdfType === 'simple' ? 'Invoice' : 'Sales Confirmation')}
        width='60%'
        onClose={closeDrawer}
        visible={isPdfDrawerVisible}>
          <div id='mainDivForCombinedOrderInvoicePdfPreview' style={{ height: 'calc(100% - 110px)' }}>
            <iframe src={ invoicePdf } type='application/pdf' style={{
                overflow: 'auto',
                width: '100%',
                height: '100%'
              }} internalinstanceid='30' >
            </iframe>
          </div>
          <div
            style={{
              height: '110px',
              position: 'absolute',
              right: 0,
              bottom: 0,
              width: '100%',
              borderTop: '1px solid #e9e9e9',
              padding: '10px 16px',
              background: '#fff',
              textAlign: 'right',
            }}>
            {
              (pdfType === 'salesOrder' && Number(balanceDue) > 0) ?
              <div>
                {
                  salesConfirmationEmailSentAt && 
                  <p style={{ float: 'left', marginTop: '8px' }}>
                    <b>Last Email Sent At: </b>
                    {moment(salesConfirmationEmailSentAt).format('LL - hh:mm A')}
                  </p>
                }
                <Button loading={fetchingForEmail} disabled={fetchingForEmail} type='primary' onClick={() => handleSendEmail(sendEmailForSalesConfirmation, pendingPoIndexId, invoicePdf, drawerExtras)}>
                  <FontAwesomeIcon
                    style={{ marginLeft: 7, marginRight: 5 }}
                    icon='envelope'
                  />
                  {fetchingForEmail ? 'Sending Email' : 'Send Email' }
                </Button>
                <Button
                  style={{ marginLeft: 5 }}
                  onClick={() => handleCharge(distroStripeId, pendingPoIndexId, setisAddNewCard, confirmPayment, savePaymentData, closeDrawer, balanceDue, creditAmount)} 
                  disabled={fetchingForCharging || isInvoiceAlreadyCharged || fetchingForEmail} 
                  icon='dollar' 
                  loading={fetchingForCharging}
                  type="primary">
                    {fetchingForCharging ? 'Charging' : (isInvoiceAlreadyCharged ? 'Already Charged'  : 'Charge') }
                </Button>
              </div> : 
              ((pdfType === 'credit' && Number(balanceDue) > 0) ?
              <Button
                onClick={() => handleChargeForCredit(pendingPoIndexId, userId, confirmCreditPayment, savePaymentDataForCreditMemo, closeDrawer, balanceDue)} 
                disabled={fetchingForCharging || isCreditAdded} 
                icon='dollar' 
                loading={fetchingForCharging}
                type="primary">
                  {fetchingForCharging ? 'Adding Credit' : (isCreditAdded ? 'Credit Added' : 'Add Credit') }
              </Button> : 
              pdfType === 'simple' &&
              <Button loading={fetchingForApprove} disabled={invoiceApprovedAt} onClick={() => handleApproveInvoice(approveInvoice, pendingPoIndexId)} type='primary' icon='check-circle'>
                {invoiceApprovedAt ? 'Approved' : fetchingForApprove ? 'Approving' : 'Approve' }
              </Button>)
            }
          </div>
          <NewCardModal
            drawerExtras={drawerExtras}
            fetchingForCharging={fetchingForCharging}
            fetchingForNewCard={fetchingForNewCard}
            confirmPayment={confirmPayment}
            addNewCard={addNewCard}
            closeModal={(close, distroStripeId, charged) => {
              if (distroStripeId) {
                savePaymentData(distroStripeId, charged);
              }
              setisAddNewCard(false)
            }} 
            isAddNewCard={isAddNewCard}
          />
        </Drawer>
    </div>
  );
};

export default InvoicePdfPreview
