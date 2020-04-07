import React from 'react'
import { Descriptions } from 'antd';


const PlanListing = () => {
  const descriptionItems = [
    { title: 'Shipment ID', value: 'N/A' },
    { title: 'Destination', value: 'N/A' },
    { title: 'No. Of Bundle(s)', value: 'N/A' },
  ]
    .map(({ title, value }, key) =>
      <Descriptions.Item key={key} label={title}>{value}</Descriptions.Item>);

  return (
    <Descriptions>{descriptionItems}</Descriptions>
  )
};

export default PlanListing;