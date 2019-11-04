import PropTypes from "prop-types";
import React from "react";
import { round } from "lodash";
import moment from "moment";
import {
  Upload, 
  Icon,
  Modal,
  PageHeader,
  Input,
  Row,
  Col,
  Statistic,
  Button
} from "antd";

class FbaRemovalShipmentDetails extends React.Component {
  componentDidMount(){
    this.props.getFbaremovalshipments();
  }
  state = {
    previewVisible: false,
    previewImage: ''
  }

  getBase64 = file => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result);
      reader.onerror = error => reject(error);
    });
  }

  handleCancel = () => this.setState({ previewVisible: false });

  handlePreview = (file) => {
    if (!file.url && !file.preview) {
      this.getBase64(file.originFileObj).then((res) => {
        file.preview = res;
      });
    }

    this.setState({
      previewImage: file.url || file.preview,
      previewVisible: true,
    });
  };

  handleChange = ({ fileList }) => this.setState({ fileList });
  
  uploadButton = (
    <div>
      <Icon type="plus" />
      <div className="ant-upload-text">Upload</div>
    </div>
  );
  render() {
    const { previewVisible, previewImage, fileList } = this.state;
    return (
        <div id='FbaremovalshipmentsDetailsApp' style={{ height: '100%', marginLeft: '-20px', marginRight: '-20px' }}>
            <PageHeader 
                style={{height: '54px', marginTop: '-15px'}}
                title='Removal Shipment Details'
            />
            <div style={{textAlign:'center',marginTop:20}}>
                <Row gutter={8}>
                    <Col span={8}><Statistic title="Active Users" value={112893} /></Col>
                    <Col span={8}><Statistic title="Active Users" value={112893} /></Col>
                    <Col span={8}><Statistic title="Active Users" value={112893} /></Col>
                </Row>
                <Row gutter={8}>
                    <Col span={8}><Statistic title="Active Users" value={112893} /></Col>
                    <Col span={8}><Statistic title="Active Users" value={112893} /></Col>
                    <Col span={8}><Statistic title="Active Users" value={112893} /></Col>
                </Row>
                <div className='clearfix'>
                  <Upload
                    action='https://www.mocky.io/v2/5cc8019d300000980a055e76'
                    listType='picture-card'
                    fileList={fileList}
                    onPreview={this.handlePreview}
                    onChange={this.handleChange}>
                    {fileList && fileList.length >= 8 ? null : this.uploadButton}
                  </Upload>
                  <Modal visible={previewVisible} footer={null} onCancel={this.handleCancel}>
                    <img alt='example' style={{ width: '100%' }} src={previewImage} />
                  </Modal>
                </div>
            </div>
        </div>
    );
  }
}

export default FbaRemovalShipmentDetails;
