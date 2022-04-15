import React from 'react';
import { round } from 'lodash';
import { notification, Spin, Modal, PageHeader, InputNumber, Row, Col, Table, Tabs, Switch, Input, Button, Tooltip, Popover } from 'antd';
import ProductGrid from './grid/ProductList.jsx';
import InternalStorage from '../../containers/internal-storage/CurrentUserInternalStorageContainer';
import MasterInternalStorage from '../../containers/internal-storage/MasterInternalStorageContainer';
import ProductListingContainer from '../../components/reprice/ProductsListing.jsx';
import queryString from 'query-string';

const { TabPane } = Tabs;
const { Group } = Input;

const Description = ({ term, children, span = 7 }) => (
  <Col span={span}>
    <div className="description">
      <div className="term">{term}:<b>{children}</b></div>
    </div>
  </Col>
);

const formatAmount = (amount) => {
  let value = 'N/A';
  if ((amount || amount === 0) && (amount !== 'N/A')) {
    value = round(amount, 2).toFixed(2);
    value = `$${value}`;
  }
  return value;
}

const formatPercent = (amount) => {
  let value = 'N/A';
  if (amount || amount === 0) {
    value = round(amount, 2).toFixed(2);
    value = `${value}%`;
  }
  return value;
}

const formatValue = (data) => {
  let value = 'N/A';
  if (data || data === 0) {
    value = data;
  }
  return value;
}

const columnsForPO = [
  {
    title: 'Vendor',
    dataIndex: 'vendor_name',
    width: 190
  },
  {
    title: 'Vendor Title',
    dataIndex: 'vendor_title',
    width: 250,
    render: (text, record) => (
      <div style={{ wordWrap: 'break-word', wordBreak: 'break-word' }}>
        {text}
      </div>
    )
  },
  {
    title: 'Full name',
    dataIndex: 'full_name',
    width: 200
  },
  {
    title: 'Cost',
    dataIndex: 'cost',
    width: 90
  },
  {
    title: 'Bundle Cost',
    dataIndex: 'packcost',
    width: 100,
    sortable: false
  },
  {
    title: 'Bundle Quantity',
    dataIndex: 'packcount',
    width: 130
  },
  {
    title: 'Buy box profit',
    dataIndex: 'buy_box_profit',
    width: 150
  },
  {
    title: 'Sales price profit',
    dataIndex: 'sale_price_profit',
    width: 150
  },
  {
    title: 'Margin',
    dataIndex: 'margin',
    width: 100
  },
  {
    title: 'Break even',
    dataIndex: 'break_even',
    width: 100
  },
  {
    title: 'List Price',
    dataIndex: 'list_price',
    width: 100
  },
  {
    title: 'Max price',
    dataIndex: 'max_price',
    width: 100
  },
  {
    title: 'Min price',
    dataIndex: 'min_price',
    width: 100
  },
  {
    title: 'Net',
    dataIndex: 'net',
    width: 100
  },
  {
    title: 'Sales per month',
    dataIndex: 'salespermonth',
    width: 150
  },
  {
    title: 'SKU',
    dataIndex: 'sku',
    width: 150
  },
  {
    title: 'Vendor ID',
    dataIndex: 'vendor_id',
    className: 'hide'
  },
  {
    title: 'vendorasin_name',
    dataIndex: 'vendorasin_name',
    className: 'hide'
  },
  {
    title: 'small_image',
    dataIndex: 'small_image',
    className: 'hide'
  },
  {
    title: 'lowest_offer_price',
    dataIndex: 'lowest_offer_price',
    className: 'hide'
  },
  {
    title: 'lowest_fbm_offer',
    dataIndex: 'lowest_fbm_offer',
    className: 'hide'
  },
  {
    title: 'lowest_fba_offer',
    dataIndex: 'lowest_fba_offer',
    className: 'hide'
  },
  {
    title: 'fbafee',
    dataIndex: 'fbafee',
    className: 'hide'
  },
  {
    title: 'commissiionfee',
    dataIndex: 'commissiionfee',
    className: 'hide'
  },
  {
    title: 'buyboxprice',
    dataIndex: 'buyboxprice',
    className: 'hide'
  },
];
const columnsForAggregateData = [
  {
    dataIndex: 'Headers',
    title: 'Sales'
  },
  {
    title: 'Today',
    dataIndex: 'day1'
  },
  {
    title: 'Last 7 Days',
    dataIndex: 'day7'
  },
  {
    title: 'Last 15 Days',
    dataIndex: 'day15'
  },
  {
    title: 'Last 30 Days',
    dataIndex: 'day30'
  },
  {
    title: 'Last 60 Days',
    dataIndex: 'day60'
  },
  {
    title: 'Last 90 Days',
    dataIndex: 'day90'
  },
  {
    title: 'Last 360 Days',
    dataIndex: 'day360',
  },
  {
    title: 'Inbound',
    dataIndex: 'inbound',
  },
  {
    title: 'FBA Sellable',
    dataIndex: 'sellable_fba',
  },
  {
    title: 'FBM Sellable',
    dataIndex: 'sellable_fbm',
  }
];

class Grid extends React.Component {
  isVendorAvailable = false;
  unshiftedItem = {};

  state = {
    selectedVendorId: -1,
    selectedRowKey: -1,
    reorder_quantity: -1,
    selectedVendor: {},
    isModalVisible: false,
    isInventoryRendered: true,
    isReStockRendered: false,
    isSalesRendered: false,
    isStrandedRendered: false,
    missingCostText: 'Show Missing Cost Only',
    isAmazonTab: true,
    isProductsRendered: false,
  }

  componentDidMount() {
    const { error } = queryString.parse(window.location.search);
    if (error) {
      this.setState({
        isInventoryRendered: false,
        isSalesRendered: false,
        isReStockRendered: false,
        isStrandedRendered: false,
        isProductsRendered: true
      })
    }
  }

  saveReorderQuantity = (value) => {
    this.setState({ reorder_quantity: value });
  }

  refreshGrid = () => {
    const { getProducts } = this.props;
    getProducts();
  }

  closeModal = () => {
    this.setState({
      selectedVendorId: -1,
      isModalVisible: false,
      selectedVendor: {},
      reorder_quantity: -1,
      selectedRowKey: -1
    });
    this.isVendorAvailable = false;
    this.unshiftedItem = {};
    const { clearPOData } = this.props;
    clearPOData();
  }

  placeOrder = e => {
    const { reorder_quantity, selectedVendor, selectedVendorId } = this.state;

    const { placeOrder, clearPOData, vendor_items, getProducts } = this.props;
    const vendorItemForOrder = (Object.keys(selectedVendor).length !== 0) ? vendor_items.find((item) => (item.vendor_id === selectedVendor.vendor_id))
      : vendor_items.find((item) => (item.vendor_id === selectedVendorId));
    if (vendorItemForOrder) {
      const { id } = vendorItemForOrder;
      placeOrder({ id, reorder_quantity });
      clearPOData();
      getProducts();
      this.setState({
        isModalVisible: false,
        selectedVendor: {},
        selectedVendorId: -1,
        reorder_quantity: -1,
        selectedRowKey: -1
      });
    } else {
      this.setState({
        isModalVisible: false,
        selectedVendor: {},
        selectedVendorId: -1,
        reorder_quantity: -1,
        selectedRowKey: -1
      });
      notification['error']({
        message: 'Place Order',
        description: 'Could not find vendor item for selected vendor',
        top: 65
      });
    }
  };

  createDataListForPO = (vendor_items) => {
    const { selectedVendorId } = this.state;
    return vendor_items.map((vendor_item, index) => {
      if (vendor_item.vendor_id === selectedVendorId) {
        this.isVendorAvailable = true;
      }

      return {
        key: index,
        vendor_name: vendor_item && (vendor_item.vendor ? vendor_item.vendor : 'N/A'),
        vendor_title: vendor_item && (vendor_item.vendortitle ? vendor_item.vendortitle : 'N/A'),
        full_name: vendor_item && (vendor_item.full_name ? vendor_item.full_name : 'N/A'),
        cost: vendor_item && (vendor_item.cost ? formatAmount(vendor_item.cost) : 'N/A'),
        packcost: vendor_item && (vendor_item.packcost ? formatAmount(vendor_item.packcost) : 'N/A'),
        packcount: vendor_item && (vendor_item.packcount ? vendor_item.packcount : 'N/A'),
        sale_price_profit: vendor_item && ((vendor_item.seller_sku && vendor_item.seller_sku.sale_price_profit) ? formatAmount(vendor_item.seller_sku.sale_price_profit) : 'N/A'),
        buy_box_profit: vendor_item && ((vendor_item.seller_sku && vendor_item.seller_sku.buy_box_profit) ? formatAmount(vendor_item.seller_sku.buy_box_profit) : 'N/A'),
        margin: vendor_item && (vendor_item.margin ? formatPercent(vendor_item.margin) : 'N/A'),
        salespermonth: vendor_item && (vendor_item.salespermonth ? vendor_item.salespermonth : 'N/A'),
        storagefee: vendor_item && (vendor_item.storagefee ? vendor_item.storagefee : 'N/A'),
        sku: vendor_item && (vendor_item.sku ? vendor_item.sku : 'N/A'),
        break_even: vendor_item && ((vendor_item.seller_sku && vendor_item.seller_sku.break_even) ? vendor_item.seller_sku.break_even : 'N/A'),
        list_price: vendor_item && ((vendor_item.seller_sku && vendor_item.seller_sku.list_price) ? formatAmount(vendor_item.seller_sku.list_price) : 'N/A'),
        max_price: vendor_item && ((vendor_item.seller_sku && vendor_item.seller_sku.max_price) ? formatAmount(vendor_item.seller_sku.max_price) : 'N/A'),
        min_price: vendor_item && ((vendor_item.seller_sku && vendor_item.seller_sku.min_price) ? formatAmount(vendor_item.seller_sku.min_price) : 'N/A'),
        net: vendor_item && ((vendor_item.seller_sku && vendor_item.seller_sku.net) ? vendor_item.seller_sku.net : 'N/A'),
        vendor_id: vendor_item && (vendor_item.vendor_id ? vendor_item.vendor_id : 'N/A'),
        asin: vendor_item && (vendor_item.asin ? vendor_item.asin : 'N/A'),
        bbs: vendor_item && (vendor_item.bbs ? vendor_item.bbs : 'N/A'),
        vendor_id: vendor_item && (vendor_item.vendor_id ? vendor_item.vendor_id : 'N/A'),
        buyboxprice: vendor_item && (vendor_item.buyboxprice ? vendor_item.buyboxprice : 'N/A'),
        commissiionfee: vendor_item && (vendor_item.commissiionfee ? vendor_item.commissiionfee : 'N/A'),
        fbafee: vendor_item && (vendor_item.fbafee ? vendor_item.fbafee : 'N/A'),
        lowest_fba_offer: vendor_item && ((vendor_item.seller_sku && vendor_item.seller_sku.lowest_fba_offer) ? vendor_item.seller_sku.lowest_fba_offer : 'N/A'),
        lowest_fbm_offer: vendor_item && ((vendor_item.seller_sku && vendor_item.seller_sku.lowest_fbm_offer) ? vendor_item.seller_sku.lowest_fbm_offer : 'N/A'),
        lowest_offer_price: vendor_item && ((vendor_item.seller_sku && vendor_item.seller_sku.lowest_offer_price) ? vendor_item.seller_sku.lowest_offer_price : 'N/A'),
        small_image: vendor_item && ((vendor_item.vendorasin && vendor_item.vendorasin.small_image) ? vendor_item.vendorasin.small_image : 'N/A'),
        vendorasin_name: vendor_item && ((vendor_item.vendorasin && vendor_item.vendorasin.name) ? vendor_item.vendorasin.name : 'N/A')
      }
    })
  }

  render() {
    const { fetching, vendor_items, fetchingDataForPO, fetchingAggregateData, aggregateData, vendors, currentUser, isRepricerDataSynced } = this.props;
    const { income_data, inventory_cost_data, sales_data, total_inbound_cost, total_inbound_quantity, total_sellable_cost_by_fba, total_sellable_cost_by_fbm, total_sellable_quantity_by_fba, total_sellable_quantity_by_fbm, total_inbound_revenue, total_sellable_revenue_by_fba, total_sellable_revenue_by_fbm, inbound_receiving_quantity, inbound_shipped_quantity, total_inbound_working_revenue, inbound_working_quantity, total_inbound_shipped_revenue, total_inbound_receiving_revenue, total_inbound_receiving_cost, total_inbound_working_cost, total_inbound_shipped_cost } = aggregateData;
    const { isModalVisible, reorder_quantity, selectedVendorId, isAmazonTab, isInventoryRendered, isReStockRendered, isSalesRendered, isStrandedRendered, isProductsRendered } = this.state;
    const isAdmin = currentUser && (currentUser.owner_worker || currentUser.is_admin);
    const isAffiliateManager = currentUser && (currentUser.is_affiliate_manager || currentUser.worker_of_affiliate);
  
    const inboundUnitContent = (
      <div>
        <p>Receiving Units: {inbound_receiving_quantity}</p>
        <p>Working Units: {inbound_working_quantity}</p>
        <p>Shipped Units: {inbound_shipped_quantity}</p>
      </div>
    );
    const inboundRevenueContent = (
      <div>
        <p>Receiving Revenue: {total_inbound_receiving_revenue}</p>
        <p>Working Revenue: {total_inbound_working_revenue}</p>
        <p>Shipped Revenue: {total_inbound_shipped_revenue}</p>
      </div>
    );
    const inboundCostContent = (
      <div>
        <p>Receiving Cost: {total_inbound_receiving_cost}</p>
        <p>Working Cost: {total_inbound_working_cost}</p>
        <p>Shipped Cost: {total_inbound_shipped_cost}</p>
      </div>
    );
    const inboundUnitText = `Receiving Units: ${inbound_receiving_quantity}, Working Units: ${inbound_working_quantity}, Shipped Units: ${inbound_shipped_quantity}`;
    const inboundRevenueText = `Receiving Revenue: ${total_inbound_receiving_revenue}, Working Revenue: ${total_inbound_working_revenue}, Shipped Revenue: ${total_inbound_shipped_revenue}`;
    const inboundCostText = `Receiving Cost: ${total_inbound_receiving_cost}, Working Cost: ${total_inbound_working_cost}, Shipped Cost: ${total_inbound_shipped_cost}`;

    const salesData = [
      {
        key: '1',
        Headers: <h5>Units</h5>,
        day1: formatValue(sales_data && sales_data.last1daysales),
        day7: formatValue(sales_data && sales_data.last7daysales),
        day15: formatValue(sales_data && sales_data.last15daysales),
        day30: formatValue(sales_data && sales_data.last30daysales),
        day60: formatValue(sales_data && sales_data.last60daysales),
        day90: formatValue(sales_data && sales_data.last90daysales),
        day360: formatValue(sales_data && sales_data.last360daysales),
        inbound: <Popover content={inboundUnitContent} ><a>{formatValue(total_inbound_quantity && total_inbound_quantity)}</a></Popover>,
        sellable_fba: formatValue(total_sellable_quantity_by_fba && total_sellable_quantity_by_fba),
        sellable_fbm: formatValue(total_sellable_quantity_by_fba && total_sellable_quantity_by_fbm)
      },
      {
        key: '2',
        Headers: <h5>Revenue</h5>,
        day1: formatAmount(income_data && income_data.last1dayincome),
        day7: formatAmount(income_data && income_data.last7dayincome),
        day15: formatAmount(income_data && income_data.last15dayincome),
        day30: formatAmount(income_data && income_data.last30dayincome),
        day60: formatAmount(income_data && income_data.last60dayincome),
        day90: formatAmount(income_data && income_data.last90dayincome),
        day360: formatAmount(income_data && income_data.last360dayincome),
        inbound: <Popover content={inboundRevenueContent}><a>{formatAmount(total_inbound_revenue)}</a></Popover>,
        sellable_fba: formatAmount(total_sellable_revenue_by_fba),
        sellable_fbm: formatAmount(total_sellable_revenue_by_fbm),
      },
      {
        key: '3',
        Headers: <h5>Cost</h5>,
        day1: formatAmount(inventory_cost_data && inventory_cost_data.last1daycost),
        day7: formatAmount(inventory_cost_data && inventory_cost_data.last7daycost),
        day15: formatAmount(inventory_cost_data && inventory_cost_data.last15daycost),
        day30: formatAmount(inventory_cost_data && inventory_cost_data.last30daycost),
        day60: formatAmount(inventory_cost_data && inventory_cost_data.last60daycost),
        day90: formatAmount(inventory_cost_data && inventory_cost_data.last90daycost),
        day360: formatAmount(inventory_cost_data && inventory_cost_data.last360daycost),
        inbound: <Popover content={inboundCostContent}><a>{formatAmount(total_inbound_cost)}</a></Popover>,
        sellable_fba: formatAmount(total_sellable_cost_by_fba),
        sellable_fbm: formatAmount(total_sellable_cost_by_fbm),
      }
    ];
    let dataForPO = [];
    dataForPO = (vendor_items && vendor_items.length !== 0) ? this.createDataListForPO(vendor_items) : []

    if (this.isVendorAvailable) {
      dataForPO = dataForPO.filter(item => {
        if (item.vendor_id !== selectedVendorId) {
          return item;
        } else {
          this.unshiftedItem = item;
        }
      });
      dataForPO.unshift(this.unshiftedItem);
    }
    const rowSelection = {
      type: 'radio',
      onChange: (selectedRowKeys, selectedRows) => {
        if (!this.state.selectedVendorId) {
          const { key } = selectedRows[0];
          const { vendor_id } = selectedRows[0];
          this.setState({ selectedVendorId: vendor_id, selectedVendor: selectedRows[0], selectedRowKey: key });
        }
        else {
          const { key } = selectedRows[0];
          this.setState({ selectedVendor: selectedRows[0], selectedRowKey: key });
        }
      },
      selectedRowKeys: (!this.state.selectedVendorId) ? [] : (this.state.selectedRowKey === -1) ? (dataForPO && dataForPO.length !== 0) && [dataForPO[0].key] : [this.state.selectedRowKey]
    };
    const content = (
      <Row>
        <Description term="ASIN">{dataForPO.length !== 0 && dataForPO[0].asin}</Description>
        <Description term="Fullfillment by">{dataForPO.length !== 0 && dataForPO[0].bbs}</Description>
        <Description term="Buy box price">{dataForPO.length !== 0 && formatAmount(dataForPO[0].buyboxprice)}</Description>
        <Description term="Comission fee">{dataForPO.length !== 0 && formatAmount(dataForPO[0].commissiionfee)}</Description>
        <Description term="FBA fee">{dataForPO.length !== 0 && formatAmount(dataForPO[0].fbafee)}</Description>
        <Description term="Lowest FBA offer">{dataForPO.length !== 0 && formatAmount(dataForPO[0].lowest_fba_offer)}</Description>
        <Description term="Lowest FBM offer">{dataForPO.length !== 0 && formatAmount(dataForPO[0].lowest_fbm_offer)}</Description>
        <Description term="Lowest offer price">{dataForPO.length !== 0 && formatAmount(dataForPO[0].lowest_offer_price)}</Description>
        <Description term="Storage Fee">{dataForPO.length !== 0 && formatAmount(dataForPO[0].storagefee)}</Description>
        <Description term="Pack cost">{dataForPO.length !== 0 && dataForPO[0].packcost}</Description>
      </Row>
    );

    return (
      <div
        id='mainDivForProductsModule'
        style={{
          height: '100%',
          marginLeft: '-20px',
          marginRight: '-20px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between'
        }}>
        <div style={{ height: '100%' }}>
          <Tabs
            type='card'
            style={{ height: '100%' }}
            onChange={(activeKey) => {
              if (activeKey === '1') {
                this.setState({ isAmazonTab: true })
              }
              else {
                this.setState({ isAmazonTab: false })
              }
            }}
            tabBarExtraContent={[
              isAmazonTab &&
              <Group compact style={{ width: '420px', marginRight: '25px', float: 'left' }}>
                <Button
                  onClick={() => this.setState({
                    isInventoryRendered: false,
                    isSalesRendered: false,
                    isReStockRendered: false,
                    isStrandedRendered: true,
                    isProductsRendered: false
                  })}
                  disabled={fetching}
                  type={isStrandedRendered ? "primary" : "default"}>
                  Stranded
                </Button>
                <Button
                  onClick={() => this.setState({
                    isInventoryRendered: false,
                    isSalesRendered: false,
                    isStrandedRendered: false,
                    isReStockRendered: true,
                    isProductsRendered: false
                  })}
                  type={isReStockRendered ? "primary" : "default"}>
                  Restock
                </Button>
                <Button
                  onClick={() => this.setState({
                    isInventoryRendered: false,
                    isSalesRendered: true,
                    isReStockRendered: false,
                    isStrandedRendered: false,
                    isProductsRendered: false
                  })}
                  type={isSalesRendered ? "primary" : "default"}>
                  Sales
                </Button>
                <Button
                  onClick={() => this.setState({
                    isInventoryRendered: true,
                    isSalesRendered: false,
                    isReStockRendered: false,
                    isStrandedRendered: false,
                    isProductsRendered: false
                  })}
                  style={{ marginRight: 1 }}
                  type={isInventoryRendered ? "primary" : "default"}>
                  Inventory
                </Button>
                <Button
                  onClick={() => this.setState({
                    isInventoryRendered: false,
                    isSalesRendered: false,
                    isReStockRendered: false,
                    isStrandedRendered: false,
                    isProductsRendered: true
                  })}
                  disabled={!isRepricerDataSynced}
                  style={{ marginRight: 1 }}
                  type={isProductsRendered ? "primary" : "default"}>
                  Repricer
                </Button>
              </Group>
              , isAffiliateManager
              && (
                <Switch
                  key='1'
                  style={{ marginRight: '10px', width: '300px' }}
                  unCheckedChildren='MY INVENTORY'
                  checkedChildren="SHOW ALL OF MY AFFILIATES INVENTORY"
                  onChange={(allInventory) => this.InventoryGrid.handleOnChangeInventoryToggle(allInventory)}
                />
              )
            ]}>
            <TabPane tab="Amazon" key="1">
              <div id="something_else" style={{ height: `${isProductsRendered ? '100%' : 'calc(100% - 40px)'}` }}>
                {isProductsRendered ? <ProductListingContainer {...this.props} isProductsRendered={this.state.isProductsRendered} /> :
                  <ProductGrid
                    {...this.props}
                    {...this.state}
                    ref={(ref) => this.InventoryGrid = ref}
                    onSendToPo={() => this.setState({ isModalVisible: true })}
                  />
                }

              </div>
            </TabPane>
            <TabPane tab="Local" key="2">
              <div style={{ height: `calc(100% - 40px)`, margin: '-16px 20px 2px 20px' }}>
                {
                  currentUser?.is_warehouse_owner_admin
                    ? <MasterInternalStorage />
                    : <InternalStorage />
                }
              </div>
            </TabPane>
          </Tabs>
        </div>
        {!isProductsRendered ?
          <div style={{ marginBottom: '-20px' }} id='divForAggregateDataTable'>
            <Spin tip="Loading..." spinning={fetchingAggregateData}>
              <div style={{ height: '156px', backgroundColor: '#FAFAFA', borderTop: '1px', solid: '#DDDDDD', boxShadow: '0px 2px 3px rgba(0, 0, 0, 0.08) inset', marginRight: '8rem' }}>
                <Table 
                  bordered={true} 
                  pagination={false} 
                  columns={columnsForAggregateData} 
                  dataSource={salesData} 
                  size="small"
                />
              </div>
            </Spin>
          </div> : null}

        <Modal
          width="70%"
          bodyStyle={dataForPO.length ? { height: '50%' } : { height: '30%' }}
          title="Purchase Order"
          visible={isModalVisible}
          okText='Place order'
          cancelText='Close'
          okButtonProps={(this.isVendorAvailable) || (this.state.selectedRowKey !== -1) ? { disabled: false } : { disabled: true }}
          closable={false}
          destroyOnClose={true}
          maskClosable={false}
          onOk={this.placeOrder}
          onCancel={this.closeModal}>
          <Spin tip="Loading..." spinning={fetchingDataForPO} style={{ height: '100%' }}>
            <div>
              {dataForPO.length !== 0 &&
                <div>
                  <PageHeader
                    title={dataForPO[0].vendorasin_name}
                    extra={[
                      <img key={1} style={{ border: '1px solid' }} height={80} width={80} src={(dataForPO[0].small_image && dataForPO[0].small_image !== 'N/A') ? dataForPO[0].small_image : '/assets/no-image.png'} />
                    ]}>
                    <div className="wrap">
                      <div className="content padding">{content}</div>
                    </div>
                  </PageHeader>
                </div>
              }
              <Table scroll={{ x: 'max-content', y: 240 }} rowSelection={rowSelection} pagination={false} columns={columnsForPO} dataSource={dataForPO} size="small" />
              <InputNumber style={{ marginTop: 20 }} min={1} defaultValue={reorder_quantity} onChange={this.saveReorderQuantity} /> Reorder Quantity
            </div>
          </Spin>
        </Modal>
      </div>
    );
  }
}

export default Grid;
