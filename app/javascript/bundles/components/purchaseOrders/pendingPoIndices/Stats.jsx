import React from 'react';
import { round } from 'lodash';
import { Row, Col, Descriptions } from 'antd';

const formatAmount = (amount) => {
  let value = 'N/A';
  if (amount || amount === 0) {
    value = round(amount, 2).toFixed(2);
    value = `$${value}`;
  }
  return value;
}

const Stats = (props) => {
  const {
    amz_received_cost,
    amz_received_quantity,
    cost_on_invoice,
    order_cost,
    order_quantity,
    quantity_on_invoice,
    reimbursed_cost,
    reimbursed_quantity,
    shipped_to_amz_cost,
    shipped_to_amz_quantity,
    warehouse_pending_cost,
    warehouse_pending_quantity,
    warehouse_received_cost,
    warehouse_received_quantity
  } = props;
  return(
    <div id='pendingPoIndicesStatsDiv'>
      <Row>
        <Col span={8}>
          <Descriptions bordered title="@Vendor" size="small" column={1}>
            <Descriptions.Item label="Total Ordered">{order_quantity ? `${order_quantity} Units,  `: `0 Units  ,`}{order_cost ? `${formatAmount(order_cost)}`: `$0.00`}</Descriptions.Item>
            <Descriptions.Item label="Total On Invoice">{quantity_on_invoice ? `${quantity_on_invoice} Units,  `: `0 Units  ,`}{cost_on_invoice ? `${formatAmount(cost_on_invoice)}`: `$0.00`}</Descriptions.Item>
          </Descriptions>
        </Col>
        <Col span={8}>
          <Descriptions bordered title="@3PL" size="small" column={1}>
            <Descriptions.Item label="Total Received">{warehouse_received_quantity ? `${warehouse_received_quantity} Units  ,`: `0 Units  ,`}{warehouse_received_cost ? `${formatAmount(warehouse_received_cost)}`: `$0.00`}</Descriptions.Item>
            <Descriptions.Item label="Total Shipped">{shipped_to_amz_quantity ? `${shipped_to_amz_quantity} Units,  `: `0 Units  ,`}{shipped_to_amz_cost ? `${formatAmount(shipped_to_amz_cost)}`: `$0.00`}</Descriptions.Item>
            <Descriptions.Item label="Total Pending">{warehouse_pending_quantity ? `${warehouse_pending_quantity} Units  ,`: `0 Units  ,`}{warehouse_pending_cost ? `${formatAmount(warehouse_pending_cost)}`: `$0.00`}</Descriptions.Item>
          </Descriptions>
        </Col>
        <Col span={8}>
          <Descriptions bordered title="@Amazon" size="small" column={1}>
            <Descriptions.Item label="Total Received">{amz_received_quantity ? `${amz_received_quantity} Units,  `: `0 Units  ,`}{amz_received_cost ? `${formatAmount(amz_received_cost)}`: `$0.00`}</Descriptions.Item>
            <Descriptions.Item label="Total Reimbursed">{reimbursed_quantity ? `${reimbursed_quantity} Units,  `: `0 Units  ,`}{reimbursed_cost ? `${formatAmount(reimbursed_cost)}`: `$0.00`}</Descriptions.Item>
          </Descriptions>
        </Col>
      </Row>
    </div> 
  );
};

export default Stats;