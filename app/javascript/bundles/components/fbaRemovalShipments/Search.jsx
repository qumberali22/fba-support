import React from "react";
import { Row, Col, Spin, PageHeader, Divider, Icon, Input, Radio, Checkbox, Button, Alert, notification, Upload, Card } from 'antd';

import adapter from 'webrtc-adapter';
import Quagga from 'quagga';
import moment from 'moment';

class Search extends React.Component {
  state = {
    showChargeModal: false,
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

    const screenWidth = this.container.offsetWidth;
    const screenHeight = this.container.offsetHeight;

    // console.log('Height: ', this.container, screenHeight, this.container.scrollHeight, this.container.clientHeight);
    // console.log('Width: ', screenWidth, this.container.scrollWidth,  this.container.clientWidth);

    Quagga.init({
      inputStream: {
        type: 'LiveStream',
        constraints: {
          // height: screenHeight,
          // width: screenWidth,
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

    const { getRemovalShipment  } = this.props;
    const ref = this;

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
  };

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
    if ((trackingId && (trackingId.length === 18) && isValid) || (scanMode === 'file')) {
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
    if (['error'].includes(nextProps.fetched) && !this.scanning) {
      this.scanning = true;
      const { scanMode } = this.state;
      if (scanMode === 'live') {
        document.getElementById('interactive').innerHTML = '';
        this.startLiveStreamQuaga();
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

  showAlert = () => {
    let { result } = this.state;
    const { removal_shipment, fetched } = this.props;

    if (fetched === 'no') {
      return (<div/>);
    } else if (fetched === 'success') {
      return (<Card
          type="inner"
          title={<div><Icon type="dropbox"/> Tracking ID: {result} </div>}
          extra={<a href="#"> Go <Icon type="caret-right" /> </a>}
        >

          <p>Order ID: {removal_shipment.order_id}</p>
          <p>Carrier: {removal_shipment.carrier}</p>
        </Card>);
    }

    return (<Alert
      message={`Tracking Number: ${result}`}
      type="error"
      description="No relative shipment found !"
    />);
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
        <PageHeader
          style={{ backgroundColor: '#07070833', marginTop: '-2px', height:'56px' }}
          title="Scan Mode:"
          subTitle={<Radio.Group onChange={this.handleScanModeChange} defaultValue={scanMode}>
              <Radio value={"live"}>Live Scan</Radio>
              <Radio value={"file"}>Image</Radio>
            </Radio.Group>
          }
        />

        <div style={{ height: "calc(100% - 56px - 25%)"}}>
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

        <div style={{ height: '25%', marginTop: '5px'}}>
          {this.showAlert()}
        </div>
      </div>
    );
  }
}

export default Search;
