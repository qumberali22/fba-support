import React from "react";
import {
  Upload, 
  Icon,
  Modal,
  PageHeader,
  Input,
  Row,
  Carousel,
  Button
} from "antd";

class FbaRemovalShipmentDetails extends React.Component {
  constructor(props) {
    super(props);
    this.carousel = React.createRef();
  }
 

  componentDidMount(){
    const skusList = [
      {id:1, sku: 'ghjfdk'},
      {id:2, sku: 'vcxvxcvxc'},
      {id:3, sku: '42423423'},
      {id:4, sku: '978978'},
      {id:5, sku: 'ghjghkgjkg'},
      {id:6, sku: 'bdfgbdfgbdf'},
      {id:7, sku: 'jghjghjgfhjf'},
      {id:8, sku: 'mdd'},
      {id:9, sku: 'k'},
      {id:10, sku: 'sbgs'},
      {id:11, sku: 'yuyiiu'}
    ];
    if (skusList && skusList.length){
      this.setState({list: skusList, selectedSKU: skusList[0].sku});
    }
  }
  state = {
    previewVisible: false,
    list: [],
    base64Images: [],
    selectedSKU: 'SKU 32454234'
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
      const { base64Images } = this.state;
      base64Images.push(base64Image);

      this.setState({ base64Images });
      // this.carousel.goTo(base64Images.length-1, false);
    });
  };

  handleChange = (uploadedFile) => {
    const { fileList, file } = uploadedFile;
    this.setState({ fileList });
    this.getImageAsBase64(file);
  };

  render() {
    const { base64Images, fileList, selectedSKU, list } = this.state;
    return (
        <div id='FbaremovalshipmentsDetailsApp' style={{ height: '100%', marginLeft: '-20px', marginRight: '-20px' }}>
            <div style={{textAlign:'center',marginTop:70,whiteSpace:'nowrap',overflowX:'auto'}}>
              {
                (list && list.length) && (list.map(({id,sku}) => {
                  return <Button key={id} type={selectedSKU === sku ? 'primary' : 'default'} onClick={() => this.setState({selectedSKU:sku})} style={{marginRight:5}}>{sku}</Button>
                }))
              }
            </div>
            <div style={{textAlign:'center',marginTop:20}}>
              <Carousel ref={node => (this.carousel = node)}>
                {(base64Images && base64Images.length) ? base64Images.map((image,index) => {
                    return <img key={index} src={image}></img>
                }) : <h3>No Image Uploaded</h3>}
              </Carousel>
            </div>
            <div style={{textAlign:'center',marginTop:20}}>
              <Upload
                showUploadList={false}
                action='https://www.mocky.io/v2/5cc8019d300000980a055e76'
                fileList={fileList}
                beforeUpload={() => {return false}}
                onChange={this.handleChange}>
                {(fileList && fileList.length >= 6) ? <Button disabled>
                    <Icon type='upload' /> Upload
                  </Button> : 
                  (<Button>
                    <Icon type='upload' /> Upload
                  </Button>)
                }
              </Upload>
            </div>
            <div style={{textAlign:'center'}}>
              <Input size='small' style={{width:'70%',marginTop:5}} placeholder='ASIN'></Input>
              <Input size='small' style={{width:'70%',marginTop:5}} placeholder='FNSKU'></Input>
              <Input size='small' style={{width:'70%',marginTop:5}} placeholder='Quantity'></Input>
              <Input size='small' style={{width:'70%',marginTop:5}} placeholder='Product status'></Input>
            </div>
        </div>
    );
  }
}

export default FbaRemovalShipmentDetails;
