import React from 'react';
import { Modal, Card, Button } from 'antd';
import { Elements, StripeProvider, CardElement, injectStripe } from 'react-stripe-elements';

import CardPayment from './CardPayment.jsx';

const handleOk = (stripe, addNewCard) => {
  console.log({stripe});
};

const NewCardModal = (props) => {
  const { 
    drawerExtras,
    isAddNewCard,
    closeModal,
    confirmPayment,
    addNewCard,
    fetchingForNewCard,
    fetchingForCharging,
    stripe
  } = props;
  return (
    <div>
      <Modal
        title="Add New Card"
        destroyOnClose
        maskClosable={false}
        footer={[]}
        visible={isAddNewCard}
        onOk={() => handleOk(stripe, addNewCard)}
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
                  confirmPayment={confirmPayment}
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