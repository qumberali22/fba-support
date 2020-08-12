import React, { useEffect, useState, useImperativeHandle, forwardRef } from 'react';
import { Button, Input, Alert } from 'antd';

const { Group } = Input;

let video;
let canvas;
export default forwardRef(({ height, width, onCaptured, onRemoved }, ref) => {
  const [image, setImage] = useState('');
  const [streamError, setStreamError] = useState('')

  useImperativeHandle(ref, () => ({
    getImage: () => image
  }))
  
  const startStream = () => {
    if (!navigator.mediaDevices) {
      return setStreamError({
        message: 'Connection is not Secure',
        description: 'Please use secure connnection in order to access media services'
      });
    }
  
    navigator.mediaDevices
      .getUserMedia({
        video: {
          height,
          width
        },
        audio: false
      })
      .then((stream) => {
        video && (video.srcObject = stream)
      })
      .catch((err) => {
        setStreamError({
          message: err.message,
          description: 'Please allow Sales.Support to access your Camera.'
        });
      })
  }

  const stopStream = () => {
    video && video.srcObject
      .getTracks()
      .forEach((track) => track.stop())
  }

  useEffect(() => {
    startStream();

    return () => stopStream()
  }, [])

  const handeCaptureImage = () => {
    const context = canvas.getContext('2d')
    context.drawImage(video, 0, 0, width, height)
    canvas.toBlob((blob) => {
      setImage(blob);
      stopStream();
      onCaptured && onCaptured(blob);
    })
  }

  return (
    <div>
      <video
        ref={(v) =>  video = v}
        autoPlay
        width={width}
        height={height}
        style={{ display: image ? 'none' : 'block' }}
      />
      {streamError
        && (
          <div
            style={{
              position: 'absolute',
              width: 'calc(100% - 48px)',
              top: '100px',
            }}>
            <Alert
              message={streamError.message}
              description={streamError.description}
              type='error'
            />
          </div>
        )}
      <canvas
        ref={(c) => canvas = c}
        width={width}
        height={height}
        style={{ display: image ? 'block' : 'none' }}
      />
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          marginTop: '20px'
        }}>
        <div>
          <Group compact>
            <Button
              disabled={streamError || image}
              onClick={handeCaptureImage}
              icon='camera'
              type='primary'>
              Capture
            </Button>
            <Button
              disabled={!image}
              onClick={() => {
                setImage('');
                startStream();
                onRemoved && onRemoved();
              }}
              icon='delete'
              type='danger'>
              Remove
            </Button>
          </Group>
        </div>
      </div>
    </div>
  )
})