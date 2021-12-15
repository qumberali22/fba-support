import React from 'react';
import { Popover, Checkbox, InputNumber, Button, Popconfirm, Icon, Tooltip, Input } from 'antd';
const { Group } = Input

export default ({
  data,
  onClickGet2D,
  onClickGetAll2D,
  onClickCasePackShipment,
  onClickLoosePackShipment,
  onClickMix2DLabel,
  onClickDelete,
  onClickDownload,
  onClickUpload
}) => {
  const {
    loose_box: looseBox,
    box_qty,
    inbound_shipment_item,
    printed_labels_count,
    workable_type,
    workable,
    images
  } = data;

  const { inbound_shipment } = inbound_shipment_item || {};
  const { shipment_id: shipmentId } = inbound_shipment || {};
  const { hold_for_pictures } = workable || {};
  const maxLabels = box_qty - printed_labels_count;
  let userBoxQty = maxLabels;
  let printLocation = true;

  const popover2D = () => (
    <Popover
      placement="left"
      title="2D Label"
      trigger="click"
      content={
        <div>
          <Checkbox
            defaultChecked={printLocation}
            onChange={({ target: { checked } }) => printLocation = checked}
            style={{ marginBottom: '5px', fontWeight: 'normal' }}>
            Print Location on Label
          </Checkbox>
          <div style={{ display: 'flex', flexDirection: 'row' }}>
            <div>
              <span
                style={{
                  marginRight: '5px',
                  position: 'relative',
                  top: '3px'
                }}>
                Number of Labels
              </span>
            </div>
            <div>
              <Group compact>
                <InputNumber
                  autoFocus={true}
                  min={1}
                  max={maxLabels}
                  onChange={(qty) => userBoxQty = qty}
                  defaultValue={maxLabels}
                  size="small"
                  style={{ width: '60px' }}
                />
                <Button
                  type='primary'
                  disabled={printed_labels_count == box_qty}
                  onClick={() => onClickGet2D({ userBoxQty, printLocation })}
                  size="small">
                  Get
                </Button>
              </Group>
            </div>
            <div>
              <Button
                type='primary'
                onClick={() => onClickGetAll2D({ printLocation })}
                size="small">
                Get All
              </Button>
            </div>
          </div>
        </div>
      }>
      <Tooltip title='2D Label'>
        <Button
          disabled={!shipmentId || looseBox}
          style={{ width: 35 }}
          size='small'>
          2D
        </Button>
      </Tooltip>
    </Popover>
  );

  return (
    <Group compact={true}>
      {hold_for_pictures && <Tooltip title='Upload Pictures'>
        <Button
          style={{ width: 35 }}
          icon='upload'
          size='small'
          onClick={onClickUpload}
        />
      </Tooltip>}

      <Popconfirm
        disabled={true}
        placement="left"
        title="Please select the type of shipment you want to create?"
        onCancel={onClickLoosePackShipment}
        onConfirm={onClickCasePackShipment}
        icon={<Icon type="question-circle" />}
        okText="Case Pack"
        cancelText="Loose Pack">
        <Tooltip title={shipmentId ? 'Already Shipped' : (hold_for_pictures && !images.length) ? 'Please Upload Images first' : 'Add to Shipment'}>
          <Button
            disabled={shipmentId || (hold_for_pictures && !images?.length)}
            onClick={onClickLoosePackShipment}
            style={{ width: 35 }}
            icon='car'
            size='small'>
          </Button>
        </Tooltip>
      </Popconfirm>

      {
        !shipmentId || looseBox
          ? (
            <Tooltip title='2D Label'>
              <Button
                disabled={!shipmentId || looseBox}
                style={{ width: 35 }}
                size='small'>
                2D
              </Button>
            </Tooltip>
          )
          :
          popover2D()
      }

      <Tooltip title='Mix 2D Label'>
        <Button
          disabled={!shipmentId || !looseBox}
          onClick={onClickMix2DLabel}
          style={{ width: 35 }}
          size='small'>
          <Icon type='barcode' />
        </Button>
      </Tooltip>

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
    </Group>
  );
}