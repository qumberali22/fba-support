import React from 'react';
import { Modal } from 'antd';
import { Elements, StripeProvider } from 'react-stripe-elements';

import CardPayment from './CardPayment.jsx';

const NewCardModal = (props) => {
  const { 
    drawerExtras,
    isAddNewCard,
    closeModal,
    confirmPaymentForSalesConfirmationInvoice,
    addNewCard,
    fetchingForNewCard,
    fetchingForCharging
  } = props;
  return (
    <div>
      <Modal
        width='50%'
        title="Add New Card"
        destroyOnClose
        maskClosable={false}
        footer={[]}
        visible={isAddNewCard}
        onCancel={() => closeModal(false)}
      >
        <div>
          <StripeProvider apiKey={process.env.DISTRO_STRIPE_PUBLISHABLE_KEY}>
            <div className="example" style={{ height:'100%' }}>
              <Elements>
                <CardPayment
                  closeModal={closeModal}
                  drawerExtras={drawerExtras}
                  fetchingForCharging={fetchingForCharging}
                  fetchingForNewCard={fetchingForNewCard}
                  addNewCard={addNewCard}
                  confirmPaymentForSalesConfirmationInvoice={confirmPaymentForSalesConfirmationInvoice}
                />
              </Elements>
            </div>
          </StripeProvider>
        </div>
      </Modal>
    </div>
  );
};

export default NewCardModal;