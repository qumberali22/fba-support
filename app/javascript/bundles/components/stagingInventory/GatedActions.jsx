import React from 'react';
import { Tooltip, Button, Input } from 'antd';

const { Group } = Input;

export default ({
  onClickUpload,
  onClickRecheckSKU,
  recheckingSKU
}) => {
  return (
    <Group compact>
      <Tooltip title='Upload Pictures'>
        <Button
          style={{ width: 35 }}
          icon='upload'
          size='small'
          onClick={onClickUpload}
        />
      </Tooltip>

      <Tooltip title={recheckingSKU ? 'Checking...' : 'ReCheck SKU'}>
        <Button
          style={{ width: 35 }}
          icon={recheckingSKU ? 'loading' : 'sync'}
          size='small'
          onClick={onClickRecheckSKU}
        />
      </Tooltip>
    </Group>
  )
}