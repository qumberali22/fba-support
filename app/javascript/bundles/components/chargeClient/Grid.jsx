import React, { Fragment, useState, useEffect } from 'react';
import { List, Row, Col, Card, Icon, Spin, Button, Tooltip, Alert, PageHeader, Drawer, notification } from 'antd';
import { round, isEmpty } from 'lodash';
import BankAccountModal from '../payment/BankAccountModal.jsx';
import { getPreviewForPDF, getPaymentPDF } from '../../../utils/invoices/poInvoice';
import CreditCardModal from './CreditCardModal.jsx';
import moment from 'moment';
import axios from 'axios';

const formatAmount = (amount) => {
  let value = '$0.00';
  if (amount || amount === 0) {
    value = round(amount, 2).toFixed(2);
    value = `$${value}`;
  }
  return value;
}

const getMappedInvoiceItemsForSales = ({ pendingPos }) => {
  let totalOrder = 0.0;

  if (pendingPos?.length > 0) {
    pendingPos.map((invoiceItem) => {
      const { order_cost: orderCost } = invoiceItem;
      if (!isNaN(Number(orderCost))) {
        totalOrder += round(Number(orderCost), 2);
      }
    });
  }
  return [totalOrder];
};

const calculateDueBalance = (pendingPos) => {
  const [subTotalOrder] = getMappedInvoiceItemsForSales({ pendingPos });
  let balanceDueForOrder = subTotalOrder || 0.0;
  return { balanceDue: balanceDueForOrder };
};

const renderAddAndViewCards = (props, selectedCard, setSelectedCard, setIsAddNewCreditCardModalVisible, setIsAddBankModalOpen) => {
  const { combinedOrders } = props || {};
  const { cardsAndBanks, fetchingForCardsAndBanks } = combinedOrders || {};
  return (
    <div style={{ height: 'calc(30rem)', width: '100%' }}>
      <PageHeader
        style={{ height: '54px' }}
        title="Add and View Banks"
        extra={[
          <Fragment>
            <Button
              icon='bank'
              onClick={() => setIsAddBankModalOpen(true)}
            >
              Add Bank Account
            </Button>
            {/* <Button
              type="primary"
              icon="plus-circle"
              onClick={() => setIsAddNewCreditCardModalVisible(true)}
            >
              Add New Credit Card
            </Button> */}
          </Fragment>
        ]}
      />

      <div style={{ marginTop: 7, border: '1px solid black', height: 'calc(100% - 54px)', overflow: 'auto' }}>
        <Spin tip='Loading...' spinning={fetchingForCardsAndBanks}>
          <List
            style={{ height: '100%', overflow: 'auto' }}
            grid={{ column: 1 }}
            dataSource={cardsAndBanks}
            renderItem={(item, index) => {
              const { id, cardType, expYear, expMonth, accountNumber, number, accountType, bankName } = item || {};
              let last4 = accountNumber ? accountNumber?.substr(-4) : number?.substr(-4);
              return (
                <List.Item>
                  <Card id={`card_bank_${id}`}
                    headStyle={{ height: 0 }}
                    bodyStyle={{ padding: 10 }}
                    hoverable={true}
                    bordered={true}
                    title={<div>{index + 1}: <Icon style={{ fontSize: '20px', padding: '0 10px', color: 'black' }} type={cardType ? 'credit-card' : 'bank'} /> XXXX XXXX XXXX {last4}</div>}
                    extra={[
                      <div key='1' style={{ marginTop: '-7px' }}>
                        <Button
                          onClick={() => {
                            !isEmpty(selectedCard) && (document.getElementById(`card_bank_${selectedCard.id}`).style.backgroundColor = 'white');
                            setSelectedCard({
                              id,
                              last4,
                              type: cardType ? 'card' : 'bank'
                            });
                            document.getElementById(`card_bank_${id}`).style.backgroundColor = 'lightgray';
                          }}
                          size='small'
                          type='primary'>
                          Select {cardType ? 'Card' : 'Bank'}
                        </Button>
                      </div>
                    ]}
                  >
                    <Row type="flex" justify="start">
                      <Col span={6}><b>{`Type: `}</b>{cardType ? 'Credit Card' : 'Bank Account'}</Col>
                      {bankName ? <Col span={6}><b>Bank Name: </b>{bankName}</Col> : null}
                      {bankName ? <Col span={6}><b>Account Type: </b>{accountType}</Col> : null}
                      {cardType ? <Col span={6}><b>Card Brand: </b>{cardType}</Col> : null}
                      {cardType ? <Col span={6}><b>{`Expiry date: `}</b>{`${expMonth}/${expYear}`}</Col> : null}
                    </Row>
                  </Card>
                </List.Item>
              )
            }}
          />
        </Spin>
      </div>
    </div>
  );
};

const renderPaymentInformation = (props, selectedCard, setCard, client, isPaymentCharged, setIsPaymentCharged, setChargePaymentLoading, distributionHash) => {
  const { combinedOrders } = props || {};
  const { pending_po_index: pendingPos, pendingPoIndex, fetchingForCharging } = combinedOrders || {};
  const { charged } = pendingPoIndex || {};
  const { balanceDue: amountToBeCharged } = calculateDueBalance(pendingPos) || {};
  const { credit_amount: creditAmount } = client || {};
  let totalAmount = amountToBeCharged - creditAmount;
  let remainingCredit = totalAmount < 0 ? `${-totalAmount}` : '0';
  totalAmount <= 0 && (totalAmount = 0);

  const paymentData = {
    creditAmount: formatAmount(creditAmount),
    bankAccount: isEmpty(selectedCard) ? 'N/A' : `XXXX XXXX XXXX ${selectedCard?.last4}`,
    totalAmount: formatAmount(totalAmount),
    chargedTime: moment().format('DD, MMMM YYYY hh:mm'),
    remainingCredit
  };

  return (
    <div style={{ height: 'calc(28rem)', width: '100%', marginTop: '20px' }}>
      <PageHeader
        style={{ height: '54px' }}
        title="Charge Payment"
      />
      <p style={{ marginTop: '5px', fontSize: '16px', marginLeft: 20 }}>Selected Bank: <b>XXXX XXXX XXXX {selectedCard?.last4}</b></p>
      <div style={{ textAlign: 'center' }}>
        <Alert
          style={{ marginBottom: '12px' }}
          message={
            <div style={{ display: 'flex', justifyContent: 'center', margin: 0, padding: 0 }}>
              <p><b>User Credit: </b><span style={{ color: 'turquoise' }}>{formatAmount(creditAmount)}</span></p>
              <p style={{ marginLeft: 25 }}><b>PO Charges: </b><span style={{ color: 'turquoise' }}>{formatAmount(amountToBeCharged)}</span></p>
            </div>
          }
          description='Your credit amount will be given first priority while charging'
          type='info'
          showIcon
        />
        You will be charged total of <b style={{ color: 'turquoise' }}>${round(Number(totalAmount), 2)}</b> amount after adding bank.
      </div>
      <div style={{ textAlign: 'center', marginTop: '20px' }}>
        <Tooltip title={charged || isPaymentCharged ? 'Charged' : totalAmount === 0 ? 'Can be charged by user credit' : isEmpty(selectedCard) ? 'Please Select a Bank' : null}>
          <Button onClick={() => chargePayment(props, selectedCard, setCard, amountToBeCharged, setIsPaymentCharged, setChargePaymentLoading, paymentData, distributionHash)} loading={fetchingForCharging} disabled={(charged || isPaymentCharged) || (totalAmount !== 0 && isEmpty(selectedCard)) || fetchingForCharging} type='primary'>Confirm & Pay</Button>
        </Tooltip>
      </div>
    </div>
  );
};

const getPreSignedUrl = (invoice_name) => {
  return axios({
    method: 'get',
    url: `/api/v2/pending_po_indices/presigned_url`,
    params: {
      file_name: invoice_name
    }
  }).then(({ data }) => {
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
  }).then(({ data }) => {
    return true
  }).catch((error) => {
    return false
  });
};

const chargePayment = (props, selectedCard, setSelectedCard, amountToCharge, setIsPaymentCharged, setChargePaymentLoading, paymentData, distributionHash) => {
  const { confirmPayment, combinedOrders, saveApprovedInvoiceUrl } = props || {};
  const { pending_po_index: pending_pos, pendingPoIndex } = combinedOrders || {};
  const { id: pendingPoIndexId, vendor, po_code, po_name, invoice_urls } = pendingPoIndex || {};
  const { user } = vendor || {};
  const { company, id: userId } = user || {};
  const { distribution_logo, distribution_name, distribution_address, company_address } = distributionHash || {};

  const pendingPoData = {
    user: {
      name: user?.full_name,
      company: company?.name
    },
    po_name: po_code || po_name,
    pending_pos
  };

  let type = 'application/pdf';
  let invoice_version = invoice_urls.length + 1;
  let name = `Payment_Invoice_${userId}_${po_name || po_code}_${invoice_version}.pdf`;

  confirmPayment({
    amount: round(Number(amountToCharge), 2),
    pendingPoIndexId,
    cardId: selectedCard?.id,
    source_type: selectedCard?.type,
    with_order_data: false
  }).then(({ payload }) => {
    const { pendingPoIndex } = payload || {};
    const { charged } = pendingPoIndex || {};
    setIsPaymentCharged(charged);

    if (charged) {
      let img64;
      const distributionData = {
        distribution_logo: img64,
        distribution_name,
        distribution_address,
        company_address
      }
      setChargePaymentLoading(true);
      convertImgToBase64(distribution_logo, (base_url) => { img64 = base_url })
        .then(() => {
          distributionData.distribution_logo = img64;
          const { pdfDoc } = getPaymentPDF({ pendingPoData, distributionData, paymentData });
          const invoicePdf = pdfDoc.output('datauristring');

          getPreSignedUrl(name).then((url) => {
            const buffer = handleFileObjectToBuffer(invoicePdf);
            uploadToS3({ url, buffer, type, name })
              .then(() => {
                saveApprovedInvoiceUrl({ url, pendingPoIndexId, invoice_urls }).then(() => {
                  setChargePaymentLoading(false);
                  pdfDoc.output('save', `Payment_Invoice_${pendingPoData.po_name}.pdf`);
                });
              });
          }).catch((error) => {
            console.log({ error });
            setChargePaymentLoading(false);
          })
        }).catch((error) => {
          if (error) {
            notification.error({
              message: "Download Payment PDF",
              description: 'Something went wrong !!',
              top: 65,
            });
            console.log({ error })
            setChargePaymentLoading(false);
          }
          else {
            const { pdfDoc } = getPaymentPDF({ pendingPoData, distributionData, paymentData });
            const invoicePdf = pdfDoc.output('datauristring');

            getPreSignedUrl(name).then((url) => {
              const buffer = handleFileObjectToBuffer(invoicePdf);
              uploadToS3({ url, buffer, type, name })
                .then(() => {
                  saveApprovedInvoiceUrl({ url, pendingPoIndexId, invoice_urls }).then(() => {
                    setChargePaymentLoading(false);
                    pdfDoc.output('save', `Payment_Invoice_${pendingPoData.po_name}.pdf`);
                  });
                });
            }).catch((error) => {
              console.log({ error });
              setChargePaymentLoading(false);
            })
          }
        });
    }
    document.getElementById(`card_bank_${selectedCard.id}`).style.backgroundColor = 'white';
    setSelectedCard({});
  }).catch((err) => console.log({ err }));
}

function convertImgToBase64(url, callback, outputFormat) {
  return new Promise((resolve, reject) => {
    if (!url) {
      reject(url);
      return;
    }
    var canvas = document.createElement('canvas');
    var ctx = canvas.getContext('2d');
    var img = new Image;
    img.crossOrigin = 'Anonymous';
    img.onload = function () {
      canvas.height = img.height;
      canvas.width = img.width;
      ctx.drawImage(img, 0, 0);
      var dataURL = canvas.toDataURL(outputFormat || 'image/jpeg');
      callback.call(this, dataURL);
      // Clean up
      canvas = null;
      resolve(dataURL);
    };
    img.src = url;
  })
}

const handleViewPdf = (props, setIsPdfDrawerVisible, setInvoicePdf, setChargePaymentLoading, distribution) => {
  const { combinedOrders } = props || {};
  const { pending_po_index: pending_pos, pendingPoIndex } = combinedOrders || {};
  const { po_code, po_name, vendor } = pendingPoIndex || {};
  const { user } = vendor || {};
  const { company } = user || {};
  const { distribution_logo, distribution_name, distribution_address, company_address } = distribution || {};

  let img64;
  setChargePaymentLoading(true);
  const distributionData = {
    distribution_logo: img64,
    distribution_name,
    distribution_address,
    company_address
  }
  convertImgToBase64(distribution_logo, (base_url) => { img64 = base_url })
    .then(() => {
      distributionData.distribution_logo = img64;
      setChargePaymentLoading(false);
      const pendingPoData = {
        user: {
          name: user?.full_name,
          company: company?.name
        },
        po_name: po_code || po_name,
        pending_pos
      };
      const { previewPDF } = getPreviewForPDF({
        pendingPoData,
        isPdfSimple: false,
        isSkipSurcharge: true,
        distributionData
      });

      setInvoicePdf(previewPDF);
      setIsPdfDrawerVisible(true);
    }).catch((error) => {
      setChargePaymentLoading(false);
      if (error) {
        notification.error({
          message: "View Sales Confirmation PDF",
          description: 'Something went wrong !!',
          top: 65,
        });
        console.log({ error })
      }
      else {
        const pendingPoData = {
          user: {
            name: user?.full_name,
            company: company?.name
          },
          po_name: po_code || po_name,
          pending_pos
        };
        const { previewPDF } = getPreviewForPDF({
          pendingPoData,
          isPdfSimple: false,
          isSkipSurcharge: true,
          distributionData
        });

        setInvoicePdf(previewPDF);
        setIsPdfDrawerVisible(true);
      }
    });
}

const ChargeClientApp = (props) => {
  const { combinedOrders, getDistributionDetails } = props || {};

  const [client, setClient] = useState({});
  const [isPaymentCharged, setIsPaymentCharged] = useState(false);
  const [selectedCard, setSelectedCard] = useState({});
  const [invoicePdf, setInvoicePdf] = useState(false);
  const [isPdfDrawerVisible, setIsPdfDrawerVisible] = useState(false);
  const [isAddBankModalOpen, setIsAddBankModalOpen] = useState(false);
  const [isAddNewCreditCardModalVisible, setIsAddNewCreditCardModalVisible] = useState(false);
  const [chargePaymentLoading, setChargePaymentLoading] = useState(false);
  const [distributionHash, setDistributionHash] = useState({});

  const url = new URL(window.location.href);
  const pending_po_index_id = url.pathname.split('/')[3];

  const { pendingPoIndex, fetching, fetchingForCardsAndBanks, fetchingDistributionDetails } = combinedOrders || {};
  const { po_code, po_name } = pendingPoIndex || {};

  useEffect(() => {
    const { getPendingPos, getUserCardsAndBanks } = props || {};
    getDistributionDetails({ pending_po_index_id }).then(({ payload } = {}) => {
      const { distribution } = payload || {};
      setDistributionHash(distribution);
    });
    getPendingPos(pending_po_index_id).then((res) => {
      const { payload } = res || {};
      const { pendingPoIndex } = payload || {};
      const { vendor } = pendingPoIndex || {};
      const { user } = vendor || {};
      setClient(user);
      getUserCardsAndBanks({ userId: user?.id });
    }).catch((err) => console.log({ err }));
  }, [])

  return (
    <div id='ChargeClientApp-parent-component'>
      <Spin tip='Loading...' spinning={fetching || fetchingForCardsAndBanks || chargePaymentLoading || fetchingDistributionDetails}>

        <PageHeader
          style={{ height: '54px' }}
          title={<span>PO#: <span style={{ color: 'turquoise' }}>{po_code || po_name || 'N/A'}</span></span>}
          extra={[
            <Fragment>
              <Button onClick={() => handleViewPdf(props, setIsPdfDrawerVisible, setInvoicePdf, setChargePaymentLoading, distributionHash)} size='small'>
                <Icon theme='filled' style={{ color: '#FF3232' }} type='file-pdf' /> Sales Confirmation PDF
              </Button>
            </Fragment>
          ]}
        />

        <Drawer
          style={{ marginTop: '55px' }}
          maskClosable={false}
          bodyStyle={{ height: 'calc(100% - 55px)' }}
          title={
            <div style={{ height: '22px' }}>
              <div style={{ float: 'left' }}>
                Sales Confirmation
              </div>
            </div>
          }
          width='70%'
          onClose={() => setIsPdfDrawerVisible(false)}
          visible={isPdfDrawerVisible}>
          <div id='mainDivForCombinedOrderInvoicePdfPreview' style={{ height: 'calc(100% - 110px)' }}>
            <iframe src={invoicePdf} type='application/pdf' style={{
              overflow: 'auto',
              width: '100%',
              height: 'calc(100% + 50px)'
            }} />
          </div>
        </Drawer>

        <CreditCardModal
          {...props}
          isAddNewCreditCardModalVisible={isAddNewCreditCardModalVisible}
          closeCreditCardModal={() => setIsAddNewCreditCardModalVisible(false)}
        />

        <BankAccountModal
          {...{ isAddBankModalOpen }}
          {...{ ...props, current_user: client }}
          isClientCharge={true}
          onClose={() => setIsAddBankModalOpen(false)}
        />

        {renderAddAndViewCards(props, selectedCard, setSelectedCard, setIsAddNewCreditCardModalVisible, setIsAddBankModalOpen)}
        {renderPaymentInformation(props, selectedCard, setSelectedCard, client, isPaymentCharged, setIsPaymentCharged, setChargePaymentLoading, distributionHash)}
      </Spin>
    </div>
  );
};

export default ChargeClientApp;