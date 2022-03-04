import React, { useState } from 'react';
import { Checkbox, Drawer, Button, notification, Modal, Tooltip, Popconfirm } from 'antd';
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { library } from "@fortawesome/fontawesome-svg-core";
import { faEnvelope } from "@fortawesome/free-solid-svg-icons";
import { round, extend } from 'lodash';
import moment from 'moment';
import axios from 'axios';
import PaymentModal from './PaymentModal.jsx';
import MarkAsChargedInvoiceModal from './MarkAsChargedInvoiceModal.jsx';

library.add(faEnvelope);
const { confirm } = Modal;

const handleSendEmail = (sendEmailForSalesConfirmation, pendingPoIndexId, invoicePdf, drawerExtras) => {
  const {
    order_id: orderId,
    po_name: poName,
    user
  } = drawerExtras;
  const { name: userName } = user;
  confirm({
    title: 'Are you sure you want to send email for this PO ?',
    content: <div>
      <p style={{ color: 'black', marginTop: '15px', marginBottom: 0 }}>PO#: <b>{poName || 'N/A'}</b></p>
    </div>,
    okText: 'Yes',
    cancelText: 'No',
    onOk() {
      const emailAttachmentName = `${orderId} -- ${poName} -- ${userName.trim() ? userName : 'N/A'}`;
      sendEmailForSalesConfirmation(pendingPoIndexId, invoicePdf, emailAttachmentName);
    }
  });
};

const handleCharge = (distroStripeId, pendingPoIndexId, setisAddNewCard, getUserCards, confirmPayment, savePaymentData, closeDrawer, balanceDue, creditAmount, userId) => {
  const amount = Number(balanceDue);
  if (!isNaN(amount)) {
    setisAddNewCard(true);
    getUserCards({ userId });
  } else {
    notification.warning({
      message: 'CHARGE INVOICE',
      description: `${balanceDue} is not a valid amount !`,
      duration: 6,
      top: 65
    });
  }
};

const getPreSignedUrl = (invoice_name, invoice_type) => {
  return axios({
    method: 'get',
    url: `/api/v2/pending_po_indices/presigned_url`,
    params: {
      file_name: invoice_name
    }
  })
    .then(({ data }) => {
      const { url } = data || {};
      const urls = url.split('?');

      if (!urls || !urls.length) {
        throw new Error('Presigned URL not found');
      }

      return { presignedUrl: urls[0] };
    })
}

const handleFileObjectToBuffer = (invoicePdf) => {
  const lts = invoicePdf.split(',')[1];
  const buffer = Buffer.from(lts, 'base64')
  return buffer;
}

const uploadToS3 = ({ url, buffer, type, name }) => {
  const { presignedUrl } = url || {};

  return axios({
    method: 'PUT',
    url: presignedUrl,
    data: buffer,
    headers: {
      'ContentEncoding': 'base64',
      'Content-Type': type
    },
  })
    .then(({ data }) => {
      return true
    })
    .catch((error) => {
      return false
    });
};

const handleApproveInvoice = (props, pendingPoIndexId, userId, po_name, invoice_urls, closeDrawer) => {
  const { drawerExtras, setDrawerExtras, nodeReference, approveInvoice, saveApprovedInvoiceUrl, subGridApi, gridApi, mainGridNodeReference, invoicePdf } = props;

  let type = 'application/pdf';
  let invoice_version = invoice_urls.length + 1;
  let name = `${userId}_${po_name}_${invoice_version}.pdf`;

  const { warehouse_received_cost_in_units, balanceDue } = drawerExtras || {};

  approveInvoice(pendingPoIndexId, balanceDue).then(({ payload }) => {
    const { poData, orderData } = payload || {};
    const { invoice_approved_at } = poData;
    const updatedDrawerExtras = {
      ...drawerExtras,
      invoice_approved_at
    };

    Promise.all([
      getPreSignedUrl(name, 'application/pdf'),
    ]).then(([url]) => {
      const buffer = handleFileObjectToBuffer(invoicePdf);
      uploadToS3({
        url,
        buffer,
        type,
        name
      });
      saveApprovedInvoiceUrl({ url, pendingPoIndexId, invoice_urls });
    }).catch(error => {
      console.log({ error })
    })

    setDrawerExtras(updatedDrawerExtras);

    const updatedSubGridNodeReference = nodeReference;
    extend(updatedSubGridNodeReference.data, {
      ...poData
    });
    subGridApi.refreshCells({
      rowNode: [updatedSubGridNodeReference],
      force: true
    });

    const updatedMainGridNodeReference = mainGridNodeReference;
    extend(updatedMainGridNodeReference.data, {
      ...orderData
    });
    gridApi.refreshCells({
      rowNode: [updatedMainGridNodeReference],
      force: true
    });
    closeDrawer()
  });
}

const handleChargeForCredit = (props) => {
  const {
    closeDrawer,
    confirmCreditPayment,
    drawerExtras,
    subGridApi,
    setDrawerExtras,
    nodeReference
  } = props;
  const {
    balanceDue,
    user,
    pending_po_index_id: pendingPoIndexId,
    warehouse_received_cost_in_units: warehouseReceivedCostInUnits
  } = drawerExtras || {};
  const { id: userId } = user || {};
  const amount = Number(balanceDue);
  if (!isNaN(amount)) {
    confirmCreditPayment({
      amount: round(amount, 2),
      userId,
      pendingPoIndexId,
      warehouseReceivedCostInUnits
    }).then(({ payload }) => {
      const { status } = payload;
      if (status) {
        const { pendingPoIndex, user: updatedUser } = payload;
        const {
          is_credit_added: isCreditAdded,
          credit_issued: creditIssued,
          credit_issued_at: creditIssuedAt
        } = pendingPoIndex;
        setDrawerExtras({
          ...drawerExtras,
          user: {
            ...updatedUser
          },
          credit_issued: creditIssued,
          credit_issued_at: creditIssuedAt,
          is_credit_added: isCreditAdded
        });
        nodeReference.data.is_credit_added = isCreditAdded;
        nodeReference.data.credit_issued_at = creditIssuedAt;
        nodeReference.data.credit_issued = creditIssued;
        nodeReference.data.user.credit_amount = updatedUser.credit_amount
        subGridApi.redrawRows({
          rowNodes: [nodeReference]
        });
      } else {
        closeDrawer();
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

const handleSkipCreditSubCharge = (skipCreditSubCharge, pendingPoIndexId, isChecked) => {
  skipCreditSubCharge(isChecked, pendingPoIndexId);
};

const openMarkAsChargedInvoiceModal = (setMarkAsChargedInvoiceModal) => {
  setMarkAsChargedInvoiceModal(true);
};

const InvoicePdfPreview = (props) => {
  const {
    closeDrawer,
    isPdfDrawerVisible,
    invoicePdf,
    getUserCards,
    confirmPaymentForSalesConfirmationInvoice,
    drawerExtras,
    fetchingForApprove,
    fetchingForCharging,
    fetchingForMarkingInvoice,
    fetchingForEmail,
    savePaymentData,
    sendEmailForSalesConfirmation,
    skipCreditSubCharge,
    fetchingForUpdate,
    subGridApi,
    nodeReference,
    disabledApproveButton,
    setConvertingImageToBase64
  } = props;
  const {
    po_name,
    balanceDue,
    charged: isInvoiceAlreadyCharged,
    user,
    pending_po_index_id: pendingPoIndexId,
    pdfType,
    is_credit_added: isCreditAdded,
    sales_confirmation_sent_at: salesConfirmationEmailSentAt,
    invoice_approved_at: invoiceApprovedAt,
    is_skip_surcharge: isSkipSurcharged,
    invoice_urls,
    disableApprovedButton,
    pending_pos
  } = drawerExtras || {};
  let markInvoiceTitle;

  const { distro_stripe_id: distroStripeId, credit_amount: creditAmount, id: userId } = user || {};
  const [isAddNewCard, setisAddNewCard] = useState(false);
  const [isMarkAsChargedInvoiceModalOpen, setMarkAsChargedInvoiceModal] = useState(false);
  if (isInvoiceAlreadyCharged) {
    markInvoiceTitle = "Invoice is already charged"
  }

  const validProducts = pending_pos && pending_pos.filter((invoiceItem) => {
    const { warehouse_received_quantity_in_units } = invoiceItem;
    if (warehouse_received_quantity_in_units > 0) {
      return invoiceItem;
    }
  });

  return (
    <div>
      <Drawer
        style={{
          marginTop: '55px',
        }}
        maskClosable={false}
        bodyStyle={{ height: 'calc(100% - 55px)' }}
        title={
          <div style={{ height: '22px' }}>
            <div style={{ float: 'left' }}>
              {pdfType === 'credit' ? 'Credit Memo Invoice' : (pdfType === 'simple' ? 'Invoice' : 'Sales Confirmation')}
            </div>
            {/* <div style={{ float: 'right', marginRight: '40px', marginTop: '2px' }}>
              {
                pdfType === 'salesOrder' &&
                <Checkbox disabled={(salesConfirmationEmailSentAt || isInvoiceAlreadyCharged || Number(balanceDue) <= 0) ? true : false} checked={isSkipSurcharged} onChange={({ target }) => handleSkipCreditSubCharge(skipCreditSubCharge, pendingPoIndexId, target.checked)}>
                  Skip credit surcharge
                </Checkbox>
              }
            </div> */}
          </div>
        }
        width='70%'
        onClose={closeDrawer}
        visible={isPdfDrawerVisible}>
        <div id='mainDivForCombinedOrderInvoicePdfPreview' style={{ height: 'calc(100% - 110px)' }}>
          <iframe src={invoicePdf} type='application/pdf' style={{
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
                <Button loading={fetchingForEmail} disabled={fetchingForEmail || fetchingForUpdate} type='primary' onClick={() => handleSendEmail(sendEmailForSalesConfirmation, pendingPoIndexId, invoicePdf, drawerExtras)}>
                  <FontAwesomeIcon
                    style={{ marginLeft: 7, marginRight: 5 }}
                    icon='envelope'
                  />
                  {fetchingForEmail ? 'Sending Email' : 'Send Email'}
                </Button>
                <Tooltip>
                  <Button
                    style={{ marginLeft: 5 }}
                    onClick={() => handleCharge(distroStripeId, pendingPoIndexId, setisAddNewCard, getUserCards, confirmPaymentForSalesConfirmationInvoice, savePaymentData, closeDrawer, balanceDue, creditAmount, userId)}
                    disabled={fetchingForCharging || isInvoiceAlreadyCharged || fetchingForEmail || fetchingForUpdate}
                    icon='dollar'
                    loading={fetchingForCharging}
                    type="primary">
                    {fetchingForCharging ? 'Charging' : (isInvoiceAlreadyCharged ? 'Already Charged' : 'Charge')}
                  </Button>
                </Tooltip>
                <Tooltip title={markInvoiceTitle}>
                  <Button
                    disabled={fetchingForMarkingInvoice || fetchingForCharging || isInvoiceAlreadyCharged || fetchingForEmail || fetchingForUpdate}
                    type='primary'
                    icon='check-circle'
                    loading={fetchingForMarkingInvoice}
                    onClick={() => openMarkAsChargedInvoiceModal(setMarkAsChargedInvoiceModal)}
                    style={{ marginLeft: 5 }}>
                    {fetchingForMarkingInvoice ? 'Marking Invoice' : 'Mark invoice as charged'}
                  </Button>
                </Tooltip>
              </div> :
              ((pdfType === 'credit' && Number(balanceDue) > 0) ?
                <Button
                  onClick={() => handleChargeForCredit(props)}
                  disabled={fetchingForCharging || isCreditAdded}
                  icon='dollar'
                  loading={fetchingForCharging}
                  type="primary">
                  {fetchingForCharging ? 'Adding Credit' : (isCreditAdded ? 'Credit Added' : 'Add Credit')}
                </Button> :
                pdfType === 'simple' &&
                <Popconfirm
                  placement="left"
                  title={`Are you sure you want to approve Invoice ${validProducts.length === 0 ? 'even if no items received' : ''} ?`}
                  onConfirm={() => handleApproveInvoice(props, pendingPoIndexId, userId, po_name, invoice_urls, closeDrawer)}
                  okText="Yes"
                  cancelText="No"
                >
                  <Tooltip title={((invoiceApprovedAt && disableApprovedButton) || disabledApproveButton) && 'No Items To Approve against this PO'}>
                    <Button loading={fetchingForApprove} disabled={(invoiceApprovedAt && disableApprovedButton) || disabledApproveButton} type='primary' icon='check-circle'>
                      {invoiceApprovedAt ? 'Approved' : fetchingForApprove ? 'Approving' : 'Approve'}
                    </Button>
                  </Tooltip>
                </Popconfirm>
              )
          }
        </div>
        <PaymentModal
          isAddNewCard={isAddNewCard}
          {...props}
          closeModal={(close, distroStripeId, charged) => {
            if (distroStripeId) {
              savePaymentData(distroStripeId, charged);
            }
            setisAddNewCard(false)
          }}
        />
        <MarkAsChargedInvoiceModal
          isMarkAsChargedInvoiceModalOpen={isMarkAsChargedInvoiceModalOpen}
          setMarkAsChargedInvoiceModal={setMarkAsChargedInvoiceModal}
          subGridApi={subGridApi}
          nodeReference={nodeReference}
          setConvertingImageToBase64={setConvertingImageToBase64}
          {...props}
        />
      </Drawer>
    </div>
  );
};

export default InvoicePdfPreview
