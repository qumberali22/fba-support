import React, { Fragment, useState, useEffect } from 'react';
import { List, Row, Col, Card, Icon, Spin, Button, Tooltip, Alert, PageHeader, Drawer } from 'antd';
import { round, isEmpty } from 'lodash';
import BankAccountModal from '../payment/BankAccountModal.jsx';
import { getPreviewForPDF } from '../../../utils/invoices/poInvoice';
import CreditCardModal from './CreditCardModal.jsx';

const formatAmount = (amount) => {
  let value = '$0.00';
  if (amount || amount === 0) {
    value = round(amount, 2).toFixed(2);
    value = `$${value}`;
  }
  return value;
}

const getMappedInvoiceItemsForSales = ({
  pendingPos,
  isPdfSimple,
  isSubChargeSkipped
}) => {
  let totalOrder = 0.0;
  let totalReceived = 0.0;
  let totalDifference = 0.0;

  if (pendingPos?.length > 0) {
    pendingPos.map((invoiceItem) => {
      const {
        order_cost: orderCost,
      } = invoiceItem;
      if (!isNaN(Number(orderCost))) {
        totalOrder += round(Number(orderCost), 2);
      } else {
        totalOrder += 0.0;
      }
    });

    if (!isPdfSimple) {
      if (isSubChargeSkipped) {
        return [totalOrder];
      }
      const cardSubCharge = totalOrder * 3.5 * 0.01;
      return [totalOrder, cardSubCharge];
    }
    totalDifference = totalOrder - totalReceived;
  }
  return [totalOrder, totalReceived, totalDifference];
};

const calculateDueBalance = (pendingPos, isSubChargeSkipped) => {
  const [subTotalOrder, cardSubCharge] = getMappedInvoiceItemsForSales({
    pendingPos,
    isPdfSimple: false,
    isSubChargeSkipped
  });
  let balanceDueForOrder = subTotalOrder || 0.0;
  if (!isSubChargeSkipped) {
    balanceDueForOrder += cardSubCharge || 0.0;
  }
  return { balanceDue: balanceDueForOrder };
};

const renderAddAndViewCards = (props, selectedCard, setSelectedCard, setIsAddNewCreditCardModalVisible, setIsAddBankModalOpen) => {
  const { combinedOrders } = props || {};
  const { cardsAndBanks, fetchingForCardsAndBanks } = combinedOrders || {};
  return (
    <div style={{ height: 'calc(30rem)', width: '100%' }}>
      <PageHeader
        style={{ height: '54px' }}
        title="Add and View Cards / Banks"
        extra={[
          <Fragment>
            <Button
              icon='bank'
              onClick={() => setIsAddBankModalOpen(true)}
            >
              Add Bank Account
            </Button>
            <Button
              type="primary"
              icon="plus-circle"
              onClick={() => setIsAddNewCreditCardModalVisible(true)}
            >
              Add New Credit Card
            </Button>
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

const renderPaymentInformation = (props, selectedCard, setCard, client, isPaymentCharged, setIsPaymentCharged, paymentStatus, setPaymentStatus) => {
  console.log({ paymentStatus });
  const { combinedOrders } = props || {};
  const { pending_po_index: pendingPos, pendingPoIndex, fetchingForCharging } = combinedOrders || {};
  const { is_skip_surcharge, charged, qb_source_type } = pendingPoIndex || {};
  const { balanceDue: amountToBeCharged } = calculateDueBalance(pendingPos, is_skip_surcharge) || {};
  const { credit_amount: creditAmount } = client || {};
  return (
    <div style={{ height: 'calc(28rem)', width: '100%', marginTop: '20px' }}>
      <PageHeader
        style={{ height: '54px' }}
        title="Charge Payment"
      />
      <p style={{ marginTop: '5px', fontSize: '16px', marginLeft: 20 }}>Selected Card / Bank: <b>XXXX XXXX XXXX {selectedCard.last4}</b></p>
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
        You will be charged total of <b style={{ color: 'turquoise' }}>${round(Number(amountToBeCharged - creditAmount), 2)}</b> amount after adding card.
      </div>
      <div style={{ textAlign: 'center', marginTop: '20px' }}>
        <Tooltip title={charged ? qb_source_type === 'bank' ? paymentStatus?.message : 'Charged' : isEmpty(selectedCard) ? 'Please Select Card / Bank' : null}>
          <Button onClick={() => chargePayment(props, selectedCard, setCard, amountToBeCharged - creditAmount, setIsPaymentCharged, setPaymentStatus)} loading={fetchingForCharging} disabled={isEmpty(selectedCard) || (charged || isPaymentCharged) || fetchingForCharging} type='primary'>{fetchingForCharging ? 'Charging' : 'Charge'}</Button>
        </Tooltip>
      </div>
    </div>
  );
};

const chargePayment = (props, selectedCard, setSelectedCard, amountToCharge, setIsPaymentCharged, setPaymentStatus) => {
  const {
    confirmPayment,
    combinedOrders,
    getPaymentStatus
  } = props || {};
  const { pendingPoIndex } = combinedOrders || {};
  const { id: pendingPoIndexId } = pendingPoIndex || {};
  confirmPayment({
    amount: round(Number(amountToCharge), 2),
    pendingPoIndexId,
    cardId: selectedCard?.id,
    source_type: selectedCard?.type,
    with_order_data: false
  }).then(({ data }) => {
    const { pending_po_index } = data || {};
    const { charged, id, qb_source_type } = pending_po_index || {};
    (charged && qb_source_type === 'bank') && getPaymentStatus({ poIndexId: id }).then(({ payload: { paymentStatus } = {} } = {}) => setPaymentStatus(paymentStatus));
    setIsPaymentCharged(charged);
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

const handleViewPdf = (props, setIsPdfDrawerVisible, setInvoicePdf, setConvertingImageToBase64) => {
  const { combinedOrders } = props || {};
  const { pending_po_index: pending_pos, pendingPoIndex } = combinedOrders || {};
  const { is_skip_surcharge: isSkipSurcharge, po_code, po_name, vendor, company } = pendingPoIndex || {};
  const { logo } = company || {};
  const { user } = vendor || {};

  let img64;
  setConvertingImageToBase64(true);
  convertImgToBase64(logo, (base_url) => { img64 = base_url })
    .then(() => {
      setConvertingImageToBase64(false);
      const pendingPoData = {
        user: {
          name: user?.full_name,
          company: user?.company?.name
        },
        po_name: po_code || po_name,
        pending_pos
      };
      const { previewPDF } = getPreviewForPDF({
        pendingPoData,
        isPdfSimple: false,
        isSkipSurcharge,
        logo: img64
      });

      setInvoicePdf(previewPDF);
      setIsPdfDrawerVisible(true);
    }).catch((error) => {
      setConvertingImageToBase64(false);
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
            company: user?.company?.name
          },
          po_name: po_code || po_name,
          pending_pos
        };
        const { previewPDF } = getPreviewForPDF({
          pendingPoData,
          isPdfSimple: false,
          isSkipSurcharge,
          logo: img64
        });

        setInvoicePdf(previewPDF);
        setIsPdfDrawerVisible(true);
      }
    });
}

const ChargeClientApp = (props) => {
  const { combinedOrders } = props || {};

  const [client, setClient] = useState({});
  const [isPaymentCharged, setIsPaymentCharged] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState({});
  const [selectedCard, setSelectedCard] = useState({});
  const [invoicePdf, setInvoicePdf] = useState(false);
  const [isPdfDrawerVisible, setIsPdfDrawerVisible] = useState(false);
  const [isAddBankModalOpen, setIsAddBankModalOpen] = useState(false);
  const [isAddNewCreditCardModalVisible, setIsAddNewCreditCardModalVisible] = useState(false);
  const [convertingImageToBase64, setConvertingImageToBase64] = useState(false);

  const url = new URL(window.location.href);
  const pending_po_index_id = url.pathname.split('/')[3];

  const { pendingPoIndex, fetching, fetchingForCardsAndBanks, fetchingPaymentStatus } = combinedOrders || {};
  const { po_code, po_name } = pendingPoIndex || {};

  useEffect(() => {
    const { getPendingPos, getUserCardsAndBanks, getPaymentStatus } = props || {};
    getPendingPos(pending_po_index_id).then((res) => {
      const { payload } = res || {};
      const { pendingPoIndex } = payload || {};
      const { vendor, id, charged, qb_source_type } = pendingPoIndex || {};
      const { user } = vendor || {};
      setClient(user);
      getUserCardsAndBanks({ userId: user?.id });
      (charged && qb_source_type === 'bank') && getPaymentStatus({ poIndexId: id }).then(({ payload: { paymentStatus } = {} } = {}) => setPaymentStatus(paymentStatus));
    }).catch((err) => console.log({ err }));
  }, [])

  return (
    <div id='ChargeClientApp-parent-component'>
      <Spin tip='Loading...' spinning={fetching || fetchingForCardsAndBanks || convertingImageToBase64 || fetchingPaymentStatus}>

        <PageHeader
          style={{ height: '54px' }}
          title={<span>PO#: <span style={{ color: 'turquoise' }}>{po_code || po_name || 'N/A'}</span></span>}
          extra={[
            <Fragment>
              <Button onClick={() => handleViewPdf(props, setIsPdfDrawerVisible, setInvoicePdf, setConvertingImageToBase64)} size='small'>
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
        {renderPaymentInformation(props, selectedCard, setSelectedCard, client, isPaymentCharged, setIsPaymentCharged, paymentStatus, setPaymentStatus)}
      </Spin>
    </div>
  );
};

export default ChargeClientApp;