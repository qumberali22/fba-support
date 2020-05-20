import React from 'react'
import { Drawer } from 'antd';

import PendingItemsGrid from './PendingItems/PendingItemsGrid';
import InboundShipmentGrid from './InboundShipmentGrid';

let refPendingItemsGrid;

export default (props) => {
  const { isPendingItemsDrawerOpen, onClose } = props;

  return (
    <Drawer
      width={'80%'}
      visible={isPendingItemsDrawerOpen}
      closable={false}
      onClose={() => {
        onClose();
        refPendingItemsGrid.columnApi.setColumnVisible('error', false);
      }}
      style={{ marginTop: '50px' }}>
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          height: 'calc(100% - 40px)'
        }}>
        <div style={{ height: '70%' }}>
          <PendingItemsGrid {...props} ref={(ref) => refPendingItemsGrid = ref}/>
        </div>
        <div style={{ height: '30%' }}>
          <InboundShipmentGrid {...props} />
        </div>
      </div>
    </Drawer>
  );
}
