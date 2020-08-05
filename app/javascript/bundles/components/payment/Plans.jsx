import React, { useEffect } from 'react';
import { Card, Button, Icon, Spin } from 'antd';
import { round } from 'lodash';

const basicPlanAttributes = ['Catalog Analyzer'];
const fbaPlanAttributes = ['Catalog Analyzer', 'Inbound Flow', 'Sales', 'Inventory', 'Purchase Orders', 'Invoices'];

export default ({ selectedPlan, onChangePlan, getPlans, payment }) => {
  const { plans, loading } = payment || {};

  useEffect(() => {
    getPlans();
  }, []);

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        margin: '10px'
      }}>
      <Spin spinning={loading}>
        <div style={{ textAlign: 'center' }}><strong>PLANS</strong></div>
        <div
          style={{ display: 'flex' }}
          id='plans-cards'>
          {
            plans.map(({ amount, interval, product, plan_id }) => (
              <Card
                key={plan_id}
                actions={[
                  <Button
                    onClick={selectedPlan == plan_id ? null : () => onChangePlan(plan_id)}
                    type={selectedPlan == plan_id ? 'primary' : 'default'}>
                    {selectedPlan == plan_id ? 'Subscribed' : `Subscribe $${round((amount / 100), 2).toFixed(2)}`}
                  </Button>
                ]}
                title={
                  <div>
                    <span>{product.name}</span>
                    <div style={{ fontSize: 11, color: '#808080' }}>${round((amount / 100), 2).toFixed(2)}/{interval}</div>
                  </div>
                }
                style={{
                  width: 300,
                  marginLeft: '10px',
                  border: selectedPlan == plan_id && '2px solid #1890ff'
                }}
                hoverable={true}>
                {
                  product.name == 'Basic Plan'
                    ? basicPlanAttributes.map((attributes) => <div key={attributes}><Icon type='check' />{' '} {attributes}</div>)
                    : fbaPlanAttributes.map((attributes) => <div key={attributes}><Icon type='check' />{' '} {attributes}</div>)
                }
              </Card>
            ))
          }
        </div>
      </Spin>
    </div>
  );
}