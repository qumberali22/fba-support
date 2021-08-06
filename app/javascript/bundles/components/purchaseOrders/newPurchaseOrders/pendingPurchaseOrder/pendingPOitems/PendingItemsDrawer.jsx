import React, { useEffect, useState } from 'react'
import { Drawer } from 'antd';
import PendingItemsGrid from './PendingItems/PendingItemsGrid';
import InboundShipmentGrid from './InboundShipmentGrid';

let refPendingItemsGrid;


export default (props) => {


  const { isPendingItemsDrawerOpen, onClose } = props;
  const [casePacked, setCasePacked] = useState(true)

  useEffect(() => {
    const query = window.location.pathname.split("/");

    const { getPoIndex, getLabelStatus } = props;
    getPoIndex({ poIndexId: query[query.length - 1] }).then(({ pendingPoIndex }) => {
      const { case_packed } = pendingPoIndex || {}
      case_packed == true || case_packed == false ? setCasePacked(case_packed) : setCasePacked(true)
    })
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
          case_packed={casePacked}
          {...props}
          ref={(ref) => refPendingItemsGrid = ref}
        />
      </div>
      <div style={{ height: '30%' }}>
        <InboundShipmentGrid
          {...props}
        />
      </div>
    </div>
  );
}
