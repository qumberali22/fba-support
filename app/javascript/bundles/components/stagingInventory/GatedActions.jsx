import React from 'react';
import { Tooltip, Button, Input, Icon, Popconfirm, Popover } from 'antd';

const { Group } = Input;

export default ({
  data,
  onClickUpload,
  onClickRecheckSKU,
  recheckingSKU,
  onClickModal,
  allowDisable,
  onClickDownload,
  onClickDelete
}) => {


  const {
    inbound_shipment_item,
    workable_type,
    workable
  } = data;

  const { inbound_shipment } = inbound_shipment_item || {};
  const { shipment_id: shipmentId } = inbound_shipment || {};
  const { hold_for_pictures } = workable || {};
  return (
    <Group compact>
      {hold_for_pictures && <Tooltip title='Upload Pictures'>
        <Button
          style={{ width: 35 }}
          icon='upload'
          size='small'
          onClick={onClickUpload}
        />
      </Tooltip>}
      <Tooltip title={recheckingSKU ? 'Checking...' : 'ReCheck SKU'}>
        <Button
          style={{ width: 35 }}
          icon={recheckingSKU ? 'loading' : 'sync'}
          size='small'
          onClick={onClickRecheckSKU}
        />
      </Tooltip>
      <Tooltip title="Add to Storage">
        <Button
          disabled={allowDisable}
          style={{ width: 35 }}
          icon={recheckingSKU ? 'loading' : 'inbox'}
          size="small"
          onClick={onClickModal}
        />
      </Tooltip>
      <Popover
        placement="bottomLeft"
        trigger="click"
        content={
          <Group>
            <Button
              style={{ marginRight: '0.2rem' }}
              size="small"
              type="primary"
              onClick={() => onClickDownload('zebra')}
            >
              Zebra Labels
            </Button>
            <Button
              size="small"
              type="primary"
              onClick={() => onClickDownload('30 Up Labels')}
            >
              30 Up labels
            </Button>
          </Group>
        }
      >
        <Tooltip
          title="Print Additional Units"
        >
          <Button
            style={{ width: 35 }}
            size="small"
          >
            <Icon type="barcode" />
          </Button>
        </Tooltip>
      </Popover>
      <Popconfirm
        placement="left"
        disabled={!shipmentId}
        title="This product is already added to a shipment. Are you sure you want to remove it from the shipment?"
        onConfirm={onClickDelete}
        okText='Delete'
        okButtonProps={{
          type: 'danger',
          style: {
            backgroundColor: '#f5222d',
            color: '#fff'
          }
        }}>
        <Tooltip title='Delete'>
          <Button
            disabled={['LocationItem', 'FbaRemovalShipment'].includes(workable_type)}
            type='danger'
            style={{ width: 35 }}
            icon='delete'
            size='small'
            onClick={() => shipmentId ? null : onClickDelete()}
          />
        </Tooltip>
      </Popconfirm>
    </Group>
  )
}