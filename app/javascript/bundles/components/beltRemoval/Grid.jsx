import React from "react";
import {
  Row,
  Col,
  Upload,
  Icon,
  PageHeader,
  Input,
  Select,
  Divider,
  Descriptions,
  Spin,
  Carousel,
  Button,
  List,
  Avatar,
  Modal,
  DatePicker,
  notification
} from "antd";
import moment from 'moment';

class Grid extends React.Component {
  constructor(props) {
    super(props);
    this.carousel = React.createRef();
  }

  componentDidMount(){
    const { pathname } = location;
    const pathName = pathname.split('/');
    const shipment_id = pathName[3];
    let fnskus = pathName[4];
    fnskus = fnskus.split();
    const { setScanFilter, getWorkOrders } = this.props;
    setScanFilter(shipment_id, fnskus);
    getWorkOrders().then(({payload})=>{
      const { work_orders } = payload;

      if (work_orders && work_orders.length){
      const selectedWorkOrder = work_orders[0];
      const { id }  = selectedWorkOrder;

      this.setState({
        selectedWorkOrder,
        workOrderId: id,
        shipmentId: shipment_id
      });
    }
    });
  }
  state = {
    selectedWorkOrder: {},
    workOrderId: null,
    shipmentId: null
  }
  handleWorkOrderSelection = (workOrder) => {
    const { id } = workOrder;
    this.setState({ workOrderId: id , selectedWorkOrder: workOrder });
  }
  handleRemoveBelt = () => {
    const { removeFromBelt } = this.props;
    const { workOrderId } = this.state;
    removeFromBelt(workOrderId);
  }
  showListOfWorkOrders = () => {
    const { selectedWorkOrder } = this.state;
    // var selectedOrder = [];
    // selectedOrder.push(selectedWorkOrder["0"]);
    // console.log("selectedOrder", selectedOrder);
    //    return(
    //     <List
    //       size="small"
    //       header={<div>Header</div>}
    //       footer={<div>Footer</div>}
    //       bordered
    //       dataSource={selectedOrder}
    //       renderItem={item =>  <List.Item>
    //         <List.Item.Meta
    //         title={<b>NAME OF ITEM:</b>}
    //         description={<b>{item.sku ? item.sku : 'N/A'}</b>}
    //       />
    //         <List.Item.Meta
    //         title={<b>FNSKU:</b>}
    //         description={<b>{item.vendoritem.seller_sku.fnsku ? item.vendoritem.seller_sku.fnsku : 'N/A'}</b>}
    //       />
    //       <List.Item.Meta
    //         title={<b>CLIENT NAME:</b>}
    //         description={<b>{item.sku ? item.sku : 'N/A'}</b>}
    //       />
    //       <List.Item.Meta
    //         title={<b>DESTINATION:</b>}
    //         description={<b>{item.sku}</b>}
    //       />

    //       <List.Item.Meta
    //         title={<b>ShipmentID:</b>}
    //         description={<b>{item.shipment_id ? item.shipment_id : 'N/A' }</b>}
    //       />
    //       <List.Item.Meta
    //         title={<b># in Box</b>}
    //         description={<b>{item.ppo_bundle_quantity ? item.ppo_bundle_quantity : 'N/A'}</b>}
    //       />
    //       <List.Item.Meta
    //         title={<b>Bundle Quantity</b>}
    //         description={<b>{item.sku ? item.sku : 'N/A'}</b>}
    //       />
    //       <List.Item.Meta
    //         title={<b>Add To Location</b>}
    //         description={<b>{item.sku ? item.sku : 'N/A'}</b>}
    //       />
    //       <List.Item.Meta
    //         title={<b># of Boxes</b>}
    //         description={<b>{item.boxed_quantity ? item.boxed_quantity : 'N/A'}</b>}
    //       />
    //       <List.Item.Meta
    //         title={<b>Date Created</b>}
    //         description={<b>{item.created_at ? item.created_at : 'N/A'}</b>}
    //       />
    //   </List.Item>}
    //     />
    //    ); 
  }

  showListOfProducts = (work_orders) => {
    const { workOrderId } = this.state;
    if (work_orders && work_orders.length) {
      return work_orders.map((workOrder) => {
        const { vendoritem } = workOrder;
        const { seller_sku } = vendoritem;

        let title = 'N/A';
        if (seller_sku && seller_sku.item_name) {
          if (seller_sku.item_name.length > 15) {
            title = `${seller_sku.item_name.substring(0, 15)} ...`
          } else {
            title = seller_sku.item_name;
          }
        }
        const imageUrl = ((vendoritem && vendoritem.vendorasin && vendoritem.vendorasin.small_image) ? vendoritem.vendorasin.small_image : '/assets/no-image.png'); 

        return (
          <Button
            key={workOrder.id}
            type={workOrderId ? 'primary' : 'default'}
            onClick={() => this.handleWorkOrderSelection(workOrder)}
            style={{marginRight:5, height: '60px'}}>
              <List.Item>
                <List.Item.Meta
                  avatar={<Avatar style={{borderRadius: '0px'}} src={imageUrl} />}
                  title={<div>{title}</div>}
                  description={<div  style={{ marginTop: '-5px' }}> {seller_sku ? `SKU: ${seller_sku.sku}` : 'N/A'} </div> }
                />
              </List.Item>
          </Button>
        )
      });
    }
    else{
      return (
        <div style={{ textAlign:'center', padding:'20px', height:'70px', maxHeight: '100px', backgroundColor: 'grey'}}>
          <b><h4>NO PRODUCT TO SHOW</h4></b>
        </div>
      )
    }

    return null;
  }

  render() {
    const { selectedWorkOrder, workOrderId, shipmentId } = this.state;
    const { vendoritem, inbound_shipment_item } = selectedWorkOrder;
    const { inbound_shipment } = inbound_shipment_item || {};
    const { user } = inbound_shipment || {};
    const { seller_sku } = vendoritem || {};
    const { item_name } = seller_sku || {};
    const { work_orders, fetching } = this.props;

    return (
        <div id='mainDivForFbaRemovalDetails' style={{ height: '100%', marginLeft: '-20px', marginRight: '-20px', overflowY: 'auto' }}>
            <Spin tip='Loading...' spinning={fetching} style={{ height: '100%' }}>
              <PageHeader
                title="Work Order /"
                subTitle={shipmentId ? shipmentId : 'N/A'}
                style={{ height: '90px', marginTop: '-10px', backgroundColor: '#07070833' }}>
                <div style={{ marginTop: '-12px', marginBottom: '-20px' }}>
                  <Row type='flex' justify='center'>
                  <Col span={24}><b>Customer:</b>{user ? user.full_name : 'N/A'}</Col> 
                    <Col style={{textAlign:'center'}} span={24}><b>Email: </b>{user ? user.email : 'N/A'}</Col>
                  </Row>
                </div>
              </PageHeader>

              <Divider style={{ marginTop: '5px', marginBottom: '5px'}}>Select Product</Divider>
              <div style={{textAlign:'center',whiteSpace:'nowrap',overflowX:'auto'}}>
                {this.showListOfProducts(work_orders)}
              </div>
              <Divider style={{ marginTop: '5px', marginBottom: '5px'}}>Work Orders</Divider>
                {this.showListOfWorkOrders()}
              <Divider style={{ marginTop: '5px', marginBottom: '5px'}}></Divider>
              <div style={{textAlign:'center',whiteSpace:'nowrap',overflowX:'auto'}}>
                <Button type="primary" disabled={!workOrderId} onClick={this.handleRemoveBelt}>Remove Belt</Button>
              </div>
            </Spin>

        </div>
    );
  }
}

export default Grid;
