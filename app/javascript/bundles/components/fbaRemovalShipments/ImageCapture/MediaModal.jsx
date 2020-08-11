import React, { useState } from 'react';
import axios from 'axios';
import { Modal, Progress } from 'antd';
import Compressor from 'compressorjs';

import Camera from './Camera';
const cameraHeight = 500;
const cameraWidth = 700;

export default ({ isMediaModalOpen, onClose }) => {
  const [image, setImage] = useState('');


  const handleFileObjectToBuffer = ({ file }) => {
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
        success: (result) => {
          const reader = new FileReader();
          reader.readAsArrayBuffer(result);
          reader.onload = () => resolve(reader.result);
          reader.onerror = (error) => reject(error);
        },
        error: (err) => reject(err)
      };

      new Compressor(file, options);
    });
  }

  const uploadToS3 = ({ url, buffer, type, onProgress, onSuccess, onError, name }) => {
    return axios({
      method: 'PUT',
      url,
      data: buffer,
      headers: { 'Content-Type': type },
      onUploadProgress: ({ loaded, total }) => onProgress({ percent: (loaded / total) * 100 })
    })
      .then(() => onSuccess({
        url: url.split(/[?#]/)[0],
        name
      }))
      .catch((error) => onError(error));
  };

  const getPresignedURL = ({ name, type }) => {
    return axios({
      method: 'POST',
      url: '/api/v2/fba_removal_shipments/presigned_urls',
      data: {
        file_list: JSON.stringify([
          {
            file_name: name,
            content_type: type
          }
        ])
      }
    })
      .then(({ data }) => {
        const { urls } = data || {};

        if (!urls || !urls.length) {
          throw new Error('Presigned URL not found');
        }
        return { presignedUrl: urls[0] };
      });
  };

  const handleUploadImages = ({ file, onError, onProgress, onSuccess }) => {
    const { name, type } = file;

    Promise.all([
      getPresignedURL({ name, type }),
      handleFileObjectToBuffer({ file })
    ])
      .then(([{ presignedUrl }, buffer]) => {
        const { url } = presignedUrl || {};

        uploadToS3({
          url,
          buffer,
          type,
          onProgress,
          onError,
          onSuccess,
          name
        });
      })
      .catch((error) => onError(error));
  }



  return (
    <Modal
      okText='Upload'
      okButtonProps={{
        disabled: !image,
        icon: 'cloud-upload'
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
      <Progress/>
    </Modal>
  )
}