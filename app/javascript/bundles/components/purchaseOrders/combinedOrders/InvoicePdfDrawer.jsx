import React, { useState } from 'react';
import { Drawer, Button } from 'antd';

import NewCardModal from './NewCardModal.jsx';

const handleCharge = (distroStripeId, pendingPoIndexId, setisAddNewCard, confirmPayment, savePaymentData, closeDrawer) => {
  if (distroStripeId) {
    confirmPayment({
      amount: 5.5,
      pendingPoIndexId
    }).then(({ payload }) => {
      const { success, pendingPoIndex } = payload;
      const { charged } = pendingPoIndex;
      if (success) {
        savePaymentData(distroStripeId, charged);
      } else {
        closeDrawer(false);
      }
    });
  } else {
    setisAddNewCard(true);
  }
};

const InvoicePdfPreview = (props) => {
  const {
    closeDrawer,
    isPdfDrawerVisible,
    invoicePdf,
    addNewCard,
    confirmPayment,
    drawerExtras,
    fetchingForNewCard,
    fetchingForCharging,
    savePaymentData
  } = props;
  const {
    charged: isInvoiceAlreadyCharged,
    user,
    pending_po_index_id: pendingPoIndexId
  } = drawerExtras || {};
  const { distro_stripe_id: distroStripeId } = user || {};
  const [isAddNewCard, setisAddNewCard] = useState(false);
  return (
    <div>
      <Drawer
        style={{
          marginTop: '55px',
        }}
        maskClosable={false}
        bodyStyle={{ height: 'calc(100% - 55px)' }}
        title='Sales Order'
        width='50%'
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
            <Button
              onClick={() => handleCharge(distroStripeId, pendingPoIndexId, setisAddNewCard, confirmPayment, savePaymentData, closeDrawer)} 
              disabled={fetchingForCharging || isInvoiceAlreadyCharged} 
              icon='dollar' 
              loading={fetchingForCharging}
              type="primary">
                {fetchingForCharging ? 'Charging' : (isInvoiceAlreadyCharged ? 'Already Charged' : 'Charge') }
            </Button>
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
