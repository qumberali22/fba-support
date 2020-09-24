import React, { useState } from 'react';
import { Card, Button, notification } from 'antd';
import { CardElement, injectStripe } from 'react-stripe-elements';

const saveCard = (stripe, addNewCard, confirmPayment, setLoading, drawerExtras, closeModal) => {
    const { pending_po_index_id } = drawerExtras;
    setLoading(true);
    stripe.createToken()
      .then((response) => {
        setLoading(false);
        if (!response || !response.token) {
          return notification.error({
            message: 'TOKEN GENERATION',
            top: 65,
            description: 'Invalid Card. Please try different card !',
          });
        }
        const token = response.token.id;
        addNewCard({ token }).then(({ payload }) => {
          // const { success } = payload || {};
          // console.log({ payload });
          // confirmPayment({
          //   amount: 2.4,
          //   pendingPoIndexId: pending_po_index_id
          // }).then(() => {
          //   closeModal(false);
          // }).catch(() => {
          //   closeModal(false);
          // });
        });
      })
      .catch((err) => {
        setLoading(false);
        notification.error({
          message: 'TOKEN GENERATION',
          description: err.message,
          top: 65
        });
      })
  };

const CardPayment = (props) => {
  const {
    drawerExtras,
    addNewCard,
    confirmPayment,
    fetchingForNewCard,
    fetchingForCharging,
    stripe,
    closeModal
  } = props;
  const [loading, setLoading] = useState(false);
  return (
    <div>
      <div className="example" style={{ height:'100%' }}>
        <Card
            style={{ width: '100%' }}
            actions={[
              <Button
                type='primary'
                loading={loading || fetchingForNewCard}
                onClick={() => saveCard(stripe, addNewCard, confirmPayment, setLoading, drawerExtras, closeModal)}>
                  {(fetchingForNewCard || loading) ? 'Adding Card' : fetchingForCharging ? 'Charging' : 'Add Card and Charge'}
              </Button>
            ]}>
            <Card.Grid style={{ 'width': '100%' }}>
              <div style={{ textAlign: 'center' }}>
                You will be charged <b></b> amount after adding card.
              </div>
            </Card.Grid>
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

export default injectStripe(CardPayment);