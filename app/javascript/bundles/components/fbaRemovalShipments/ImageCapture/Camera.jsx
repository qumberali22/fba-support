import React, { useEffect, useState, useImperativeHandle, forwardRef } from 'react';
import { Button, Input } from 'antd';

const { Group } = Input;

let video;
let canvas;
export default ({ height, width }) => {
  const [image, setImage] = useState('');

  useEffect(() => {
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
  }, [])

  const handeCaptureImage = () => {
    const context = canvas.getContext('2d')
    context.drawImage(video, 0, 0, width, height)
    const image = canvas.toDataURL('image/jpeg', 0.5)
    setImage(image);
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
              onClick={handeCaptureImage}
              icon='camera'
              type='primary'>
              Capture
            </Button>
            <Button
              disabled={!image}
              onClick={() => setImage('')}
              icon='delete'
              type='danger'>
              Remove
            </Button>
          </Group>
        </div>
      </div>
    </div>
  )
}