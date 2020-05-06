import React from 'react'
import { Drawer } from 'antd';

import PendingItemsGrid from './PendingItems/PendingItemsGrid';
import InboundShipmentGrid from './InboundShipmentGrid';

export default (props) => {
  const { isPendingItemsDrawerOpen, onClose } = props;

  return (
    <Drawer
      width={'80%'}
      visible={isPendingItemsDrawerOpen}
      onClose={onClose}
      style={{ marginTop: '50px' }}>
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          height: 'calc(100% - 40px)'
        }}>
        <div style={{ height: '70%' }}>
          <PendingItemsGrid {...props} />
        </div>
        <div style={{ height: '30%' }}>
          <InboundShipmentGrid {...props} />
        </div>
      </div>
    </Drawer>
  );
}
