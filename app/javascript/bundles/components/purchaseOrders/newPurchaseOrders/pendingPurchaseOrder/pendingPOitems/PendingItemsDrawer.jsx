import React, { useEffect, useState } from 'react'
import { Drawer } from 'antd';
import PendingItemsGrid from './PendingItems/PendingItemsGrid';
import InboundShipmentGrid from './InboundShipmentGrid';

let refPendingItemsGrid;


export default (props) => {


  const { isPendingItemsDrawerOpen, onClose } = props;

  useEffect(() => {
    const query = window.location.pathname.split("/");

    const { getPoIndex, getLabelStatus } = props;
    getPoIndex({ poIndexId: query[query.length - 1] })
    getLabelStatus({ poIndexId: query[query.length - 1] });
  }, [])

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: 'calc(100% - 40px)'
      }}>
      <div style={{ height: '70%' }}>
        <PendingItemsGrid
          {...props}
          ref={(ref) => refPendingItemsGrid = ref}
        // onRef={ref => (this.pendingItemsGrid = ref)}
        />
      </div>
      <div style={{ height: '30%' }}>
        <InboundShipmentGrid
          {...props}
        // onRef={ref => (this.inboundShipmentGrid = ref)}
        />
      </div>
    </div>
  );
}
