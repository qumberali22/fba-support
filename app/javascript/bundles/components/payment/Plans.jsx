import React, { useEffect } from 'react';
import { Card, Button, Icon, Spin, Tooltip } from 'antd';
import { round } from 'lodash';

const basicPlanAttributes = [{
  key: 'Catalog Analyzer',
  description: 'Scan through distributor catalogs 100k products an hour.'
}, {
  key: 'Purchase Order History',
  description: 'Keep track of all your POs with enables history which feeds to inbound flow, and repricer.'
}, {
  key: 'Vendor CRM',
  description: 'Vendors management.'
}, {
  key: 'Removals',
  description: 'Keep track of all removals from Amazon.'
}, {
  key: 'Invoices',
  description: 'Contains information about Prep & Pack and Storage Invoices.'
}];

const fbaPlanAttributes = [
  {
    key: 'Catalog Analyzer',
    description: 'Scan through distributor catalogs 100k products an hour.'
  },
  {
    key: 'Inventory View',
    description: 'Keep track of your products no matter their status or condition.'
  },
  {
    key: 'Suggested Reorders',
    description: 'Save time with automatically generated reorder predictions.'
  },
  {
    key: 'Inbound Flow',
    description: 'Automate your Warehouse production with ability to create ship plans, and download FNSKUs, prep instructions, 2D box content labels , shipment id labels, and pallet Labels.'
  },
  {
    key: 'Purchase Order History',
    description: 'Keep track of all your POs with enables history which feeds to inbound flow, and repricer.'
  },
  {
    key: 'Repricer',
    description: 'Instant real time repricing with up to the second AWS que. Set up strategy to match your skus and manage your data within one central hub.'
  },
  {
    key: 'Sale Profit',
    description: 'Graphical view of Sales and Profit.'
  },
  {
    key: 'Vendor CRM',
    description: 'Vendors management.'
  },
  {
    key: 'Removals',
    description: 'Keep track of all removals from Amazon.'
  },
  {
    key: 'Invoices',
    description: 'Contains information about Prep & Pack and Storage Invoices.'
  }
];

const getInterval = (interval) => {
  if (interval === 30) {
    return 'month';
  }
}

export default ({ selectedPlan, onChangePlan, getPlans, payment }) => {
  const { plans, loading, subscription } = payment || {};
  const { active_subscription } = subscription || {};
  const { qb_plan_id } = active_subscription || {};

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
            plans.map(({ amount, interval, name, id: plan_id }) => (
              <Card
                key={plan_id}
                actions={[
                  <Tooltip title={qb_plan_id == plan_id ? 'This Subscription is Currently Subscribed' : ''}>
                    <Button
                      disabled={qb_plan_id == plan_id}
                      onClick={selectedPlan == plan_id ? null : () => onChangePlan(plan_id)}
                      type={selectedPlan == plan_id ? 'primary' : 'default'}>
                      {selectedPlan == plan_id ? 'Subscribed' : `Subscribe $${round((amount), 2).toFixed(2)}`}
                    </Button>
                  </Tooltip>
                ]}
                title={
                  <div>
                    <span>{name}</span>
                    <div style={{ fontSize: 11, color: '#808080' }}>${round((amount), 2).toFixed(2)}/{getInterval(interval)}</div>
                  </div>
                }
                style={{
                  width: '85%',
                  marginLeft: '10px',
                  border: selectedPlan == plan_id && '2px solid #1890ff'
                }}
                hoverable={true}>
                {
                  name == 'Basic Plan'
                    ? basicPlanAttributes.map(({ key, description }) => <div key={key}><Icon type='check' />{' '} <strong> {key} </strong> - <span> {description} </span> </div>)
                    : fbaPlanAttributes.map(({ key, description }) => <div key={key}><Icon type='check' />{' '} <strong> {key} </strong> - <span> {description}</span> </div>)
                }
              </Card>
            ))
          }
        </div>
      </Spin>
    </div>
  );
}