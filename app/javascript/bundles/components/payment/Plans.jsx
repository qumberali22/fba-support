import React from 'react';
import { Card, Typography, Button } from 'antd';

const { Title } = Typography;
const { Meta } = Card;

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
        <Card
          actions={[
            <Button
              type='primary'>
              Subscribe
            </Button>
          ]}
          title={
            <div>
              <span>Basic</span>
              <div style={{ fontSize: 11, color: '#808080' }}>$20/month</div>
            </div>
          }
          style={{ width: 300, marginLeft: '10px' }}
          hoverable={true}>
          <div>Card content</div>
          <div>Card content</div>
          <div>Card content</div>
          <div>Card content</div>
          <div>Card content</div>
          <div>Card content</div>
          <div>Card content</div>
          <div>Card content</div>
          <div>Card content</div>
          <div>Card content</div>
          <div>Card content</div>
          <div>Card content</div>
          <div>Card content</div>
          <div>Card content</div>
          <div>Card content</div>
          <div>Card content</div>
        </Card>

        <Card
          actions={[
            <Button
              type='primary'>
              Subscribe
            </Button>
          ]}
          title={
            <div>
              <span>Basic</span>
              <div style={{ fontSize: 11, color: '#808080' }}>$20/month</div>
            </div>
          }
          style={{ width: 300, marginLeft: '10px' }}
          hoverable={true}>
          <div style={{ height: '100%' }}>
            <p>Card content</p>
            <p>Card content</p>
            <p>Card content</p>
          </div>
        </Card>
      </div>
    </div>
  );
}