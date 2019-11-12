import React from "react";
import {
  Upload, 
  Icon,
  Typography,
  PageHeader,
  Input,
  Col,
  Row,
  Carousel,
  Button
} from "antd";

const { Text } = Typography;

class FbaRemovalShipmentDetails extends React.Component {
  constructor(props) {
    super(props);
    this.carousel = React.createRef();
  }
 

  componentDidMount(){
    const skusList = [
      {id:1, sku: 'ghjfdk', order_id: '645645',tracking_no:'423',disposition:'sellable',sellerID: '63-gs-6345'},
      {id:2, sku: 'vcxvxcvxc',order_id: '645645',tracking_no:'423',disposition:'unsellable',sellerID: 'hgf-534'},
      {id:3, sku: '42423423',order_id: '645645',tracking_no:'423',disposition:'sellable',sellerID: 'hd5'},
      {id:4, sku: '978978',order_id: '645645',tracking_no:'423',disposition:'unsellable',sellerID: 'ghsd-f-534'},
      {id:5, sku: 'ghjghkgjkg',order_id: '645645',tracking_no:'423',disposition:'sellable',sellerID: '6gdf-543fds5'},
      {id:6, sku: 'bdfgbdfgbdf',order_id: '645645',tracking_no:'423',disposition:'sellable',sellerID: '63gdf-543'},
      {id:7, sku: 'jghjghjgfhjf',order_id: '645645',tracking_no:'423',disposition:'unsellable',sellerID: 'gfd564345'},
      {id:8, sku: 'mdd',order_id: '645645',tracking_no:'423',disposition:'unsellable',sellerID: '63-54365'},
      {id:9, sku: 'k',order_id: '645645',tracking_no:'423',disposition:'sellable',sellerID: '3-gs-66345'},
      {id:10, sku: 'sbgs',order_id: '645645',tracking_no:'423',disposition:'unsellable',sellerID: '543g-5634'},
      {id:11, sku: 'yuyiiu',order_id: '645645',tracking_no:'423',disposition:'unsellable',sellerID: '53345g-54fs'}
    ];

    const { getSkusForTrackingID } = this.props;
    getSkusForTrackingID('1Z2929AE0330093739');

    if (skusList && skusList.length){
      this.setState({list: skusList, selectedSKU: skusList[0]});
    }
  }
  state = {
    previewVisible: false,
    list: [],
    numberOfUploadedImages: 0,
    base64Images: [],
    selectedSKU: {},
    quantityValue: '',
    productStatusValue: ''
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

  getImageAsBase64 = (file) => {
    this.getBase64(file).then((base64Image) => {
      const { base64Images, numberOfUploadedImages } = this.state;
      let imagesCount = numberOfUploadedImages;
      imagesCount += 1;

      base64Images.push({image: base64Image,file_name:imagesCount});
      this.setState({ base64Images, numberOfUploadedImages: imagesCount });
    });
  };

  handleChange = (uploadedFile) => {
    const { fileList, file } = uploadedFile;
    this.setState({ fileList });
    this.getImageAsBase64(file);
  };

  render() {
    const { base64Images, fileList, selectedSKU, list, quantityValue, productStatusValue } = this.state;
    return (
        <div style={{ height: '100%', marginLeft: '-20px', marginRight: '-20px' }}>
            <PageHeader
              style={{height:'54px',marginTop:'50px',marginBottom:'-60px',backgroundColor:'#6B6B6B'}}
              extra={[
                <Text style={{color:'white'}} key={1}><b>OrderID: </b>{selectedSKU.order_id}</Text>,
                <Text style={{color:'white'}} key={2}><b>Tracking#: </b>{selectedSKU.tracking_no}</Text>
              ]}
            />
            <div style={{textAlign:'center',marginTop:70,whiteSpace:'nowrap',overflowX:'auto'}}>
              {
                (list && list.length) && (list.map((orderSku) => {
                  return <Button key={orderSku.id} type={selectedSKU.sku === orderSku.sku ? 'primary' : 'default'} onClick={() => this.setState({selectedSKU:orderSku,quantityValue:'',productStatusValue:''})} style={{marginRight:5}}>{orderSku.sku}</Button>
                }))
              }
            </div>
            <div style={{textAlign:'center',marginTop:15}}>
              <Row gutter={8}>
                <Col span={12}><b>Disposition: </b>{selectedSKU.disposition}</Col>
                <Col span={12}><b>Seller skuID: </b>{selectedSKU.sellerID}</Col>
              </Row>
            </div>
            <div style={{textAlign:'center',marginTop:10}}>
              <Carousel ref={node => (this.carousel = node)}>
                {(base64Images && base64Images.length) ? base64Images.map(({image, file_name}) => {
                    return <img key={file_name} src={image}></img>
                }) : <h3>No Image Uploaded</h3>}
              </Carousel>
            </div>
            <div style={{display:'none'}}>
              {(base64Images && base64Images.length) && this.carousel.goTo(base64Images.length - 1, false)}
            </div>
            <div style={{textAlign:'center',marginTop:5}}>
              <Upload
                showUploadList={false}
                action='https://www.mocky.io/v2/5cc8019d300000980a055e76'
                fileList={fileList}
                beforeUpload={() => {return false}}
                onChange={this.handleChange}>
                {
                  <Button disabled={(fileList && fileList.length >= 6) ? true : false}>
                    <Icon type='upload'/> Upload
                  </Button>
                }
              </Upload>
            </div>
            <div style={{textAlign:'center',marginTop:10}}>
              <Input addonBefore='Quantity' size='small' style={{width:'70%',marginTop:5}} value={quantityValue} onChange={(event) => this.setState({quantityValue:event.target.value})}></Input>
              <Input addonBefore='Product status' size='small' style={{width:'70%',marginTop:5}} value={productStatusValue} onChange={(event) => this.setState({productStatusValue:event.target.value})}></Input>
            </div>
            <div style={{textAlign:'center',marginTop:25}}>
                <Button type='primary'>
                  Submit
                </Button>
            </div>
        </div>
    );
  }
}

export default FbaRemovalShipmentDetails;
