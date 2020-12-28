import React from 'react';
import { Tooltip, Button, Input, Icon } from 'antd';

const { Group } = Input;

export default ({
  onClickUpload,
  onClickRecheckSKU,
  recheckingSKU,
  onClickModal,
  allowDisable,
  onClickDownload
}) => {
  return (
    <Group compact>
      <Tooltip title='Upload Pictures'>
        <Button
          style={{ width: 35 }}
          icon='upload'
          size='small'
          onClick={ onClickUpload }
        />
      </Tooltip>
      <Tooltip title={ recheckingSKU ? 'Checking...' : 'ReCheck SKU' }>
        <Button
          style={{ width: 35 }}
          icon={ recheckingSKU ? 'loading' : 'sync' }
          size='small'
          onClick={ onClickRecheckSKU }
        />
      </Tooltip>
      <Tooltip title="Add to Storage">
        <Button 
          disabled={ allowDisable }
          style={{ width: 35 }}
          icon={ recheckingSKU ? 'loading' : 'inbox' }
          size="small"
          onClick={ onClickModal }
        />
      </Tooltip>
      <Tooltip
        title="Print Additional Units"
      >
        <Button
          style={{ width: 35 }}
          size="small"
          onClick= { onClickDownload }
        >
          <Icon type="barcode" />
        </Button>

      </Tooltip>
    </Group>
  )
}