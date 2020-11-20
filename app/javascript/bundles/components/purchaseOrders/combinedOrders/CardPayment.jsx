import React, { useState } from 'react';
import { Card, Button, notification, Steps, Alert } from 'antd';
import { round } from 'lodash';
import { CardElement, injectStripe } from 'react-stripe-elements';

const { Step } = Steps;

const formatAmount = (amount) => {
  let value = '$0.00';
  if (amount || amount === 0) {
    value = round(amount, 2).toFixed(2);
    value = `$${value}`;
  }
  return value;
}

const saveCard = (stripe, addNewCard, getUserCards, confirmPaymentForSalesConfirmationInvoice, setLoading, drawerExtras, closeModal) => {
  const { pending_po_index_id, balanceDue, user } = drawerExtras;
  setLoading(true);
  stripe.createToken().then((response) => {
    setLoading(false);
    if (!response || !response.token) {
      return notification.error({
        message: 'TOKEN GENERATION',
        top: 65,
        description: 'Invalid Card. Please try different card !',
        duration: 5
      });
    }
    const token = response.token.id;
    addNewCard({
      userId: user.id,
      token
    }).then(({ payload }) => {
      getUserCards({ userId: user.id })
      // const { success, user } = payload;
      // const { distro_stripe_id: distroStripeId } = user;
      // if (success) {
      //   confirmPaymentForSalesConfirmationInvoice({
      //     amount: round(Number(balanceDue), 2),
      //     pendingPoIndexId: pending_po_index_id
      //   }).then(({ payload }) => {
      //     const { success, pendingPoIndex } = payload;
      //     const { charged } = pendingPoIndex;
      //     if (success) {
      //       closeModal(false, distroStripeId, charged);
      //     } else {
      //       closeModal(false);
      //     }
      //   }).catch(() => {
      //     closeModal(false);
      //   });
      // }
    });
  }).catch((err) => {
    setLoading(false);
    notification.error({
      message: 'TOKEN GENERATION',
      description: err.message,
      top: 65
    });
  })
};

const renderAddAndViewCards = (props, loading) => {
  const {
    drawerExtras,
    addNewCard,
    getUserCards,
    confirmPaymentForSalesConfirmationInvoice,
    fetchingForNewCard,
    fetchingForCharging,
    stripe,
    closeModal
  } = props;
  const {
    balanceDue: amountToBeCharged,
    user
  } = drawerExtras || {};
  const { credit_amount: creditAmount } = user;
  return (
    <div className="steps-content" style={{ height: '100%', width: '100%', marginTop: 10 }}>
      <div className="example" style={{ height:'100%' }}>
        <Card
            style={{ width: '100%' }}
            actions={[
              <Button
                type='primary'
                loading={loading || fetchingForNewCard || fetchingForCharging}
                onClick={() => saveCard(stripe, addNewCard, getUserCards, confirmPaymentForSalesConfirmationInvoice, setLoading, drawerExtras, closeModal)}>
                  {(fetchingForNewCard || loading) ? 'Adding Card' : 'Add Card'}
              </Button>
            ]}>
            <Card.Grid style={{ 'width': '100%' }}>
              <div className='checkout'>
                <CardElement />
              </div>
            </Card.Grid>
        </Card>
      </div>
    </div>
  );
};

const renderPaymentData = (props, loading) => {
  const {
    drawerExtras,
    addNewCard,
    getUserCards,
    confirmPaymentForSalesConfirmationInvoice,
    fetchingForNewCard,
    fetchingForCharging,
    stripe,
    closeModal
  } = props;
  const {
    balanceDue: amountToBeCharged,
    user
  } = drawerExtras || {};
  const { credit_amount: creditAmount } = user;
  return (
    <div className="steps-content" style={{ height: '100%', width: '100%', marginTop: 10 }}>
      <Card.Grid style={{ 'width': '100%' }}>
        <div style={{ textAlign: 'center' }}>
          <Alert
            style={{ marginBottom: '20px' }}
            message={`User Credit: ${formatAmount(creditAmount)}`}
            description='Your credit amount will be given first priority while charging'
            type='info'
            showIcon
          />
          You will be charged total of <b>${round(Number(amountToBeCharged), 2)}</b> amount after adding card.
        </div>
      </Card.Grid>
    </div>
  );
};

const CardPayment = (props) => {
  const [loading, setLoading] = useState(false);
  const [selectedStep, setStep] = useState(0);
  return (
    <div style={{ marginTop: '19px' }}>
      <Steps current={selectedStep}>
        <Step title="Add and View Cards" />
        <Step title="Charge Payment" />
      </Steps>
      {selectedStep === 0 && renderAddAndViewCards(props, loading)}
      {selectedStep === 1 && renderPaymentData(props)}
    </div>
  );
};

export default injectStripe(CardPayment);