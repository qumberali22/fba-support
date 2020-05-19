import React from "react";
import { Spin, PageHeader, Icon, Radio, Button, Alert, notification, Upload, Card, Modal } from 'antd';

import adapter from 'webrtc-adapter';
import Quagga from 'quagga';

class Search extends React.Component {
  state = {
    fileList: [],
    result: '',
    scanMode: 'live'
  }

  componentDidMount() {
    const { scanMode } = this.state;
    if (scanMode === 'live') {
      this.startLiveStreamQuaga();
    }
  }

  startLiveStreamQuaga = () => {
    this.setState({ scanMode: 'live' });

    Quagga.init({
      inputStream: {
        type: 'LiveStream',
        constraints: {
          facingMode: "environment"
        }
      },
      locator: {
        patchSize: "medium",
        halfSample: true
      },
      numOfWorkers: 2,
      frequency: 10,
      decoder: {
        readers : [ "code_128_reader"]
      },
      locate: true,
    }, (err) =>  {
      if (err) {
        return console.log(err);
      }
      Quagga.start();

      this.scanning = true;
    });

    Quagga.onDetected(this.onDetectCallback);
    Quagga.onProcessed(this.onProcessedCallback);
  }

  startFileStreamQuaga = (imageUrl) => {
    this.setState({ scanMode: 'file' });

    const screenWidth = this.container.offsetWidth;
    const screenHeight = this.container.offsetHeight;

    this.scanning = true;

    Quagga.decodeSingle({
      inputStream: {
        constraints: {
          width: screenWidth,
          height: screenHeight
        }
      },
      decoder: {
        readers: ["code_128_reader"]
      },
      locate: true,
      src: imageUrl
    }, (result) => {
      this.onDetectCallback(result);
    });
  }

  clearQuaga = () => {
    Quagga.offDetected();
    Quagga.offProcessed();
    document.getElementById('interactive').innerHTML = '';
    Quagga.stop();
  }

  onProcessedCallback = (result, ctx, canvas) => {
    let drawingCtx = ctx || Quagga.canvas.ctx.overlay;
    let drawingCanvas = canvas || Quagga.canvas.dom.overlay;

    if (result) {
      if (result.boxes) {
        drawingCtx.clearRect(0, 0, parseInt(drawingCanvas.getAttribute("width")), parseInt(drawingCanvas.getAttribute("height")));
        result.boxes.filter(function (box) {
            return box !== result.box;
        }).forEach(function (box) {
          Quagga.ImageDebug.drawPath(box, {x: 0, y: 1}, drawingCtx, {color: "green", lineWidth: 2});
        });
      }

      if (result.box) {
        Quagga.ImageDebug.drawPath(result.box, {x: 0, y: 1}, drawingCtx, {color: "#00F", lineWidth: 2});
      }

      if (result.codeResult && result.codeResult.code) {
        Quagga.ImageDebug.drawPath(result.line, {x: 'x', y: 'y'}, drawingCtx, {color: 'red', lineWidth: 3});
      }
    }
  }

  onDetectCallback = (result) => {
    const { getRemovalShipment } = this.props;
    const { scanMode } = this.state;

    const trackingId = (result && result.codeResult && result.codeResult.code);

    if (!trackingId && (scanMode === 'file')) {
      notification['error']({
        placement: 'bottomRight',
        message: 'Scan Image',
        description: 'Unable to scan image !',
        top: 100
      });

      this.scanning = false;
      return;
    }

    const isValid = /^[a-zA-Z\d]+$/.test(trackingId);
    if ((trackingId && [10, 18, 22].includes(trackingId.length) && isValid) || (scanMode === 'file')) {
      this.setState({ result: trackingId });

      if (scanMode === 'file') {
        this.onProcessedCallback(result);
      } else {
        const canvas = Quagga.canvas.dom.image;
        this.clearQuaga();
        document.getElementById('interactive').innerHTML = `<embed class="imgBuffer" src=${canvas.toDataURL()}> </embed>`;
      }

      this.scanning = false;
      getRemovalShipment(trackingId);
    }
  };

  componentWillReceiveProps(nextProps, nextState) {
    if (!this.scanning) {
      const { fetched } = nextProps;
      if (fetched === 'error') {
        this.scanning = true;
        const { scanMode } = this.state;
        if (scanMode === 'live') {
          document.getElementById('interactive').innerHTML = '';
          this.startLiveStreamQuaga();
        }
      }
    }
  }

  handleFileChange = ({ fileList }) => {
    const index = fileList.length - 1;
    const currentFile = fileList[index];

    this.setState({ fileList: [currentFile] })

    if (currentFile && currentFile.originFileObj) {
      const file = currentFile.originFileObj;
      const imageUrl = URL.createObjectURL(file);

      this.clearQuaga();
      this.startFileStreamQuaga(imageUrl);
    }
  }

  handleScanModeChange = (e) => {
    const scanMode = e.target.value;
    this.setState({ scanMode });

    if (scanMode === 'live') {
      this.clearQuaga();
      this.startLiveStreamQuaga();
    } else {
      this.clearQuaga();
    }
  }

  render() {
    const { fileList, scanMode } = this.state;
    const { fetching } = this.props;

    const isFileScanMode = (scanMode === 'file');

    return (
      <div className="scanParent" style={{ height: '100%', marginLeft: '-20px', marginRight: '-20px' }}>
        <Spin tip='Searching...' spinning={fetching} style={{ height: '100%' }}>
          <PageHeader
            style={{ backgroundColor: '#07070833', marginTop: '-2px', height:'100px' }}
            title="Removal SCAN"
            subTitle={
              <span>
                <Radio.Group onChange={this.handleScanModeChange} defaultValue={scanMode}>
                  <Radio value={"live"}>Live Scan</Radio>
                  <Radio value={"file"}>Image</Radio>
                </Radio.Group>
                <a href="/react/belt_removal/scan" key='1'> <Icon type="caret-right" /> 2D SCAN</a>
              </span>
            }
          />
          <div style={{ height: "calc(100% - 100px)"}}>
            {
              isFileScanMode
              ? (<div style={{ height: '32px' }}>
                  <Upload
                    listType='picture'
                    className="upload-list-inline"
                    fileList={fileList}
                    onChange={this.handleFileChange}
                    beforeUpload={() => (false)}
                    showUploadList={false}
                    >
                    <Button block>
                      <Icon type="upload" /> Upload Image
                    </Button>
                  </Upload>
                </div>)
              : null
            }

            <div id="interactive" className={isFileScanMode ? 'viewport fileScanDiv' : 'viewport liveScanDiv' } ref={el => (this.container = el)} style={{ height: isFileScanMode ? 'calc(100% - 32px)' : '100%' }} >
            </div>
          </div>
        </Spin>
      </div>
    );
  }
}

export default Search;
