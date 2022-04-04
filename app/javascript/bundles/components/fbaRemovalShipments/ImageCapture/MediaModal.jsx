import React, { useState } from 'react';
import { Modal, Progress } from 'antd';
import Compressor from 'compressorjs';

import Camera from './Camera.jsx';
import uploadFile from '../../../actions/utils/uploadFile';
const cameraHeight = 500;
const cameraWidth = 700;

export default ({ isMediaModalOpen, onClose, onUploaded, selectedSKU }) => {
  const [image, setImage] = useState('');
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');
  const [isUploading, setIsUploading] = useState(false);

  const { seller_sku, tracking_number } = selectedSKU || {};
  const { sku } = seller_sku || {};

  const compressImage = ({ file }) => {
    return new Promise((resolve, reject) => {
      const options = {
        strict: true,
        checkOrientation: true,
        maxWidth: undefined,
        maxHeight: undefined,
        minWidth: 0,
        minHeight: 0,
        width: 1000,
        quality: 0.8,
        mimeType: '',
        convertSize: 5000000,
        success: (result) => resolve({ file: result }),
        error: (err) => reject(err)
      };

      new Compressor(file, options);
    })
  }

  const uploadImage = () => {
    const { type } = image;
    setIsUploading(true);
    image.name = `${tracking_number}_${sku}_${Date.now()}.${type.split('/')[1]}`
    compressImage({ file: image }).then(({ file }) => {
      uploadFile({
        url: '/api/v2/fba_removal_shipments/presigned_urls',
        file,
        onSuccess: (url) => {
          setIsUploading(false);
          onUploaded(url);
          onClose();
          setError('');
          setProgress(0);
        },
        onProgress: ({ percent }) => setProgress(percent),
        onError: (error) => {
          setError(error);
          setIsUploading(false);
        }
      });
    });
  }

  return (
    <Modal
      okText='Upload'
      onOk={uploadImage}
      okButtonProps={{
        disabled: !image,
        icon: 'cloud-upload',
        loading: isUploading
      }}
      width={`${cameraWidth + (24 * 2)}px`}
      visible={isMediaModalOpen}
      closable={false}
      onCancel={onClose}
      destroyOnClose>
      <Camera
        height={cameraHeight}
        width={cameraWidth}
        onCaptured={(image) => setImage(image)}
        onRemoved={() => setImage('')}
      />
      <Progress
        percent={Math.round(progress).toFixed(0)}
      />
    </Modal>
  )
}