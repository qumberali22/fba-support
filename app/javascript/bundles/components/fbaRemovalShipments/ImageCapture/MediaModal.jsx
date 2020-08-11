import React from 'react';
import { Modal } from 'antd';

import Camera from './Camera';
const cameraHeight = 500;
const cameraWidth = 700;

export default () => {
  return (
    <Modal
      width={`${cameraWidth + (24 * 2)}px`}
      visible={true}
      closable={false}
      destroyOnClose>
      <Camera
        height={cameraHeight}
        width={cameraWidth}
      />
    </Modal>
  )
}