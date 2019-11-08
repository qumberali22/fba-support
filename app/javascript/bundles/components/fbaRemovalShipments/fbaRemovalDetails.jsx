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
            <div id='SkusDiv' style={{textAlign:'center',marginTop:20}}>
                <Button type='primary' style={{marginRight:5}}>SKU 32454234</Button>
                <Button style={{marginRight:5}}>SKU 32454234</Button>
                <Button style={{marginRight:5}}>SKU 32454234</Button>
                <Button style={{marginRight:5}}>SKU 32454234</Button>
                <Button style={{marginRight:5}}>SKU 32454234</Button>
                <Button style={{marginRight:5}}>SKU 32454234</Button>
                <Button style={{marginRight:5}}>SKU 32454234</Button>
                <Button style={{marginRight:5}}>SKU 32454234</Button>
                <Button style={{marginRight:5}}>SKU 32454234</Button>
                <Button style={{marginRight:5}}>SKU 32454234</Button>
            </div>
        </div>
    );
  }
}

export default FbaRemovalShipmentDetails;
