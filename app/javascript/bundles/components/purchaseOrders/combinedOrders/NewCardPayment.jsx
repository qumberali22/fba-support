import React, { useState } from 'react';
import { Card, Button, notification, Alert } from 'antd';
import { CardElement, injectStripe } from 'react-stripe-elements';

let stripeElement;

const saveCard = (props, stripe, setLoading) => {
  const {
    drawerExtras,
    setDrawerExtras,
    addNewCard,
    getUserCards,
    closeModal,
    nodeReference,
    subGridApi
  } = props;
  const { user } = drawerExtras;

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
      stripeElement.clear();
      const { success } = payload;
      if (success) {
        const { user: updatedUser } = payload;
        getUserCards({ userId: user.id });

        nodeReference.data.user = { 
          ...updatedUser
        };

        setDrawerExtras({
          ...drawerExtras,
          user: {
            ...updatedUser
          }
        });
        subGridApi.refreshCells({
          rowNodes: [nodeReference],
          force: true
        });
      } else {
        closeModal(false);
      }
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

const renderAddNewCardView = (props, loading, setLoading) => {
  const {
    drawerExtras,
    fetchingForNewCard,
    fetchingForCharging,
    stripe
  } = props;
  return (
    <div className="steps-content" style={{ height: '100%', width: '100%', marginTop: 10 }}>
      <div className="example" style={{ height:'100%' }}>
        <Card
            style={{ width: '100%' }}
            actions={[
              <Button
                type='primary'
                loading={loading || fetchingForNewCard || fetchingForCharging}
                onClick={() => saveCard(props, stripe, setLoading)}>
                  {(fetchingForNewCard || loading) ? 'Adding Card' : 'Add Card'}
              </Button>
            ]}>
            <Card.Grid style={{ 'width': '100%' }}>
              <div className='checkout'>
                <CardElement 
                  onReady={e => stripeElement = e}
                />
              </div>
            </Card.Grid>
        </Card>
      </div>
    </div>
  );
};

const NewCardPayment = (props) => {
  const [loading, setLoading] = useState(false);
  return (
    <div>
      {renderAddNewCardView(props, loading, setLoading)}
    </div>
  );
};

export default injectStripe(NewCardPayment);