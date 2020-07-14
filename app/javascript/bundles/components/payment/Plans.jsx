import React from 'react';
import { Card, Typography, Button, Icon } from 'antd';
import { plans } from './response.json';

const { Title } = Typography;
const { Meta } = Card;

const basicPlanAttributes = ['Catalog'];
const fbaPlanAttributes = ['Catalog', 'Inbound Flow', 'Sales', 'Inventory', 'Purchase Orders', 'Invoices'];

export default () => {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        margin: '10px'
      }}>
      <Title>Plans</Title>
      <div
        style={{ display: 'flex' }}
        id='plans-cards'>
        {
          plans.map(({ amount, interval, product }) => (
            <Card
              actions={[
                <Button
                  type='primary'>
                  Subscribe ${amount}
                </Button>
              ]}
              title={
                <div>
                  <span>{product.name}</span>
                  <div style={{ fontSize: 11, color: '#808080' }}>${amount}/{interval}</div>
                </div>
              }
              style={{ width: 300, marginLeft: '10px' }}
              hoverable={true}>
              {
                product.name == 'Basic Plan'
                ? basicPlanAttributes.map((attributes) => <div><Icon type='check'/>{' '} {attributes}</div>)
                : fbaPlanAttributes.map((attributes) => <div><Icon type='check'/>{' '} {attributes}</div>)
              }
            </Card>
          ))
        }
      </div>
    </div>
  );
}