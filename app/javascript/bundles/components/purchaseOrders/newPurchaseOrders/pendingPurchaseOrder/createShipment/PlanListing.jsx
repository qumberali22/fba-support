import React from 'react'
import { Descriptions } from 'antd';


const PlanListing = ({ createBulkShipment }) => {
  const { newPendingPo } = createBulkShipment || {};
  const { inbound_shipplan_items } = newPendingPo || {};

  let descriptionItems;
  if (inbound_shipplan_items && inbound_shipplan_items.length) {
    const { plan_shipment_id, ship_qty, destination_fulfillment_center_id } = inbound_shipplan_items[0] || {};
    
    descriptionItems = [
      { title: 'Shipment ID', value: plan_shipment_id },
      { title: 'Destination', value: <a target='_blank' href={`https://www.google.com/search?q=${destination_fulfillment_center_id}`}>{destination_fulfillment_center_id}</a> },
      // { title: 'No. Of Bundle(s)', value: ship_qty },
    ]
      .map(({ title, value }, key) =>
        <Descriptions.Item key={key} label={title}>{value}</Descriptions.Item>);
  }

  return (
    <Descriptions>{descriptionItems || 'N/A'}</Descriptions>
  )
};

export default PlanListing;