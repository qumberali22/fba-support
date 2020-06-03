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
  Tag,
  notification,
  Form
} from "antd";
import moment from 'moment';

const { confirm } = Modal;

class Grid extends React.Component {
  constructor(props) {
    super(props);
    this.removeQuantityChange = this.removeQuantityChange.bind(this);
  }

  componentDidMount(){
    const { pathname } = location;
    const pathName = pathname.split('/');
    const shipment_id = pathName[3];
    this.shipmentId = shipment_id

    let fnskus = pathName[4];
    fnskus = fnskus.split(',');
    const { setScanFilter, getWorkOrders } = this.props;
    setScanFilter(shipment_id, fnskus);
    getWorkOrders().then(({ payload }) => {
      this.selectWorkOrder();
    });
  }

  state = {
    selectedWorkOrder: {},
    workOrderId: null,
    shipmentId: null,
    isRemoveModalOpen: false,
    removeQuantity: null,
    quantityLeftToRemove: null
  }

  handleWorkOrderSelection = (workOrder) => {
    const { id } = workOrder;
    this.setState({
      workOrderId: id,
      selectedWorkOrder: workOrder
    });
  }

  getLocations = (work_order) => {
    let locations = work_order.inbound_shipment_item.inbound_shipment.locations || [];
    locations = locations.map(({ location_number }) => (location_number));
    return locations.toString();
  }

  selectWorkOrder = () => {
    const { work_orders } = this.props;
    if (work_orders && work_orders.length) {
      const work_order = work_orders[0];
      this.setState({
        selectedWorkOrder: work_order,
        workOrderId: work_order.id
      });
    } else {
      this.setState({
        selectedWorkOrder: null,
        workOrderId: null
      });
    }
  }
  closeModalForStorage = () => {
    this.setState({ isRemoveModalOpen: false, removeQuantity: null })
  }

  removeBeltConfirm = () => {
    const { removeFromBelt, getWorkOrders } = this.props;
    const { workOrderId, selectedWorkOrder,removeQuantity } = this.state;
    
    const locations = this.getLocations(selectedWorkOrder);
    const ref = this;

    removeFromBelt(workOrderId, removeQuantity).then(({ payload }) => {
        if (payload && payload.success) {
          notification.success({
            message: 'REMOVE FROM BELT',
            description: (
              <div>
                Please Place This Box in Location
                {
                  locations
                    ? <Tag color="red" style={{ marginLeft: '5px' }}><b>{locations}</b></Tag>
                    : ' N/A'
                }
              </div>
            ),
            top: 90,
            duration: 0
          });
          getWorkOrders().then(() => {
            ref.selectWorkOrder();
        });
        }
    });
    this.closeModalForStorage();
  }
  removeQuantityChange = (e) => {
    const { selectedWorkOrder } = this.state;
    const {
      removed_quantity,
      loose_box,
      received_quantity,
      box_qty
    } = selectedWorkOrder || {};
    const removing = e.target.value.trim();
    let quantityLeftToRemove;
    if (loose_box){
      quantityLeftToRemove = received_quantity - removed_quantity;
         this.setState({ removeQuantity: removing, quantityLeftToRemove });
    }
    else{
      quantityLeftToRemove = box_qty - removed_quantity;
         this.setState({ removeQuantity: removing, quantityLeftToRemove });
    }
  }
  handleRemoveBelt = () => {

    const { isRemoveModalOpen, selectedWorkOrder, removeQuantity, quantityLeftToRemove } = this.state;

    const {
      removed_quantity,
      box_qty,
      loose_box,
      received_quantity
    } = selectedWorkOrder || {};

    return (
      <Modal
        title="Remove From Belt"
        visible={isRemoveModalOpen}
        closable={false}
        destroyOnClose={true}
        maskClosable={false}
        onOk={this.removeBeltConfirm}
        okText="Remove From Belt"
        okButtonProps={(removeQuantity && removeQuantity > 0 && removeQuantity <= quantityLeftToRemove) ? { disabled: false } : { disabled: true }}
        onCancel={this.closeModalForStorage}
        cancelText="Close"
      >
        <div style={{ textAlign: "center" }}>
          <List
            size="small"
            bordered>
            <List.Item>
              <List.Item.Meta
                title={loose_box ? `Total No. of Bundles` : `Total No. of Boxes`}
              />
              <div><b>{loose_box ? received_quantity : box_qty}</b></div>
            </List.Item>
            <List.Item>
            <List.Item.Meta
                title="Already Removed From Belt"
              />
              <div><b>{removed_quantity}</b></div>
            </List.Item>
          </List>
          <Form layout="vertical">
            <Row style={{ marginTop: 5 }}>
              <Col span={24}>
                <Form.Item
                  label={loose_box ? `Enter No of Bundles to Remove:` : `Enter No of Boxes to Remove:`}
                  help={(removeQuantity > quantityLeftToRemove)? `You can remove maximum ${quantityLeftToRemove}` : null}
                >
                  <Input
                    size="small"
                    type="number"
                    onChange={this.removeQuantityChange}
                  />
                </Form.Item>
              </Col>
              <Col span={2}></Col>
            </Row>
          </Form>
        </div>
      </Modal>
      );
  }

  showListOfWorkOrders = () => {
    const { selectedWorkOrder } = this.state;

    if (!selectedWorkOrder) {
      return (
        <List
        size="small"
        bordered>
          <List.Item>
            <List.Item.Meta
              title={<b>No Records Found:</b>}
            />
            <div><b>{title}</b></div>
          </List.Item>
        </List>
      );
    }

    const {
      vendoritem,
      inbound_shipment_item,
      box_qty,
      case_qty,
      loose_box,
      ppo_bundle_quantity,
      created_at,
      received_quantity,
      removed_quantity
    } = selectedWorkOrder || {};
    const { seller_sku } = vendoritem || {};

    const title = (seller_sku && seller_sku.item_name || 'N/A');
    const fnsku = (seller_sku && seller_sku.fnsku || 'N/A');

    let shipmentName = 'N/A';
    let shipmentId = 'N/A';
    let destination = 'N/A';
    let locations = 'N/A';

    if (inbound_shipment_item && inbound_shipment_item.inbound_shipment) {
      shipmentName = inbound_shipment_item.inbound_shipment.shipment_name;
      shipmentId = inbound_shipment_item.inbound_shipment.shipment_id;
      destination = inbound_shipment_item.inbound_shipment.destination_fulfillment_center_id;

      let loc = inbound_shipment_item.inbound_shipment.locations || [];
      loc = loc.map(({ location_number }) => (location_number));
      locations = loc.toString();
    }

    return(
    <List
      size="small"
      bordered>

      <List.Item>
        <List.Item.Meta
          title={<b>TITLE:</b>}
        />
        <div><b>{title}</b></div>
      </List.Item>
      <List.Item>
        <List.Item.Meta
          title={<b>FNSKU:</b>}
        />
        <div><b>{fnsku}</b></div>
      </List.Item>
      <List.Item>
        <List.Item.Meta
          title={<b>Shipment ID:</b>}
        />
        <div><b>{shipmentId}</b></div>
      </List.Item>
      <List.Item>
        <List.Item.Meta
          title={<b>Shipment Name:</b>}
        />
        <div><b>{shipmentName}</b></div>
      </List.Item>
      <List.Item>
        <List.Item.Meta
          title={<b>Destination:</b>}
        />
        <div><b>{destination}</b></div>
      </List.Item>
      <List.Item>
        <List.Item.Meta
          title={<b>Locations:</b>}
        />
        <div><b>{locations}</b></div>
      </List.Item>
      <List.Item>
        <List.Item.Meta
          title={<b>No. Of Boxes</b>}
        />
        <div><b>{loose_box ? 'N/A' : box_qty}</b></div>
      </List.Item>
      <List.Item>
        <List.Item.Meta
          title={<b>In a Box</b>}
        />
        <div><b>{loose_box ? 'N/A' : case_qty}</b></div>
      </List.Item>
      <List.Item>
        <List.Item.Meta
          title={<b>No. Of Bundles</b>}
        />
        <div><b>{loose_box ? received_quantity : 'N/A'}</b></div>
      </List.Item>

      <List.Item>
        <List.Item.Meta
          title={<b>Bundle Quantity</b>}
        />
        <div><b>{ppo_bundle_quantity}</b></div>
      </List.Item>

      <List.Item>
        <List.Item.Meta
          title={<b>Already Removed From Belt</b>}
        />
        <div><b>{removed_quantity}</b></div>
      </List.Item>

      <List.Item>
        <List.Item.Meta
          title={<b>Date Created</b>}
        />
        <div><b>{moment(created_at).format('LL HH:mm')}</b></div>
      </List.Item>
    </List>);
  }

  showListOfProducts = (work_orders) => {
    const { workOrderId, selectedWorkOrder } = this.state;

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
            type={(workOrderId === workOrder.id) ? 'primary' : 'default'}
            onClick={() => this.handleWorkOrderSelection(workOrder)}
            style={{marginRight:5, height: '60px'}}>
              <List.Item>
                <List.Item.Meta
                  avatar={<Avatar style={{borderRadius: '0px'}} src={imageUrl} />}
                  title={<div>{title}</div>}
                  description={<div  style={{ marginTop: '-5px' }}> {seller_sku ? `FNSKU: ${seller_sku.fnsku}` : 'N/A'} </div> }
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
    const { selectedWorkOrder, workOrderId, quantityLeftToRemove, removeQuantity} = this.state;
    const { inbound_shipment_item } = selectedWorkOrder || {};
    const { inbound_shipment } = inbound_shipment_item || {};
    const { user } = inbound_shipment || {};
    const { work_orders, fetching } = this.props;
    return (
        <div id='mainDivForBeltRemovalDetails' style={{ height: '100%', marginLeft: '-20px', marginRight: '-20px', overflowY: 'auto' }}>
            <Spin tip='Loading...' spinning={fetching} style={{ height: '100%' }}>
              <PageHeader
                title="Work Order /"
                subTitle={this.shipmentId ? this.shipmentId : 'N/A'}
                style={{ height: '90px', marginTop: '-10px', backgroundColor: '#07070833' }}>
                <div style={{ marginTop: '-12px', marginBottom: '-20px' }}>
                  <Row type='flex' justify='center'>
                  <Col span={24}><b>Customer:</b>{user ? user.full_name : 'N/A'}</Col> 
                  <Col span={24}><b>Email: </b>{user ? user.email : 'N/A'}</Col>
                  </Row>
                </div>
              </PageHeader>

              <Divider style={{ marginTop: '5px', marginBottom: '5px'}}>Select Work Order</Divider>
              <div style={{textAlign:'center',whiteSpace:'nowrap',overflowX:'auto'}}>
                {this.showListOfProducts(work_orders)}
              </div>
              <Divider style={{ marginTop: '5px', marginBottom: '5px'}}>Details</Divider>
              <div style={{ height:'calc(100% - 50px - 90px - 60px - 70px)', overflowY: 'auto' }}>
                {this.showListOfWorkOrders()}
              </div>
              <div style={{textAlign:'center'}}>
                <Button type="primary" disabled={!workOrderId} onClick={() => this.setState({isRemoveModalOpen: true})}>Remove From Belt</Button>
              </div>
            </Spin>
            {this.handleRemoveBelt()}
        </div>
    );
  }
}

export default Grid;
