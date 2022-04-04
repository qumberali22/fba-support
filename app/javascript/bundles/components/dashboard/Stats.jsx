// import React from "react";
// import {
//   Row,
//   Tooltip,
//   Col,
//   Card,
//   PageHeader,
//   Select,
//   Spin,
//   DatePicker
// } from "antd";

// import Highcharts from 'highcharts/highstock'
// import HighchartsReact from 'highcharts-react-official'
// import { round } from 'lodash'

// const { Option } = Select;
// const { RangePicker } = DatePicker;

// class Stats extends React.Component {
//   componentDidMount() {
//     const { getUsersForFilter, getSaleStats, getInventoryStats, getPoStats, currentUser } = this.props;

//     if (currentUser.isOwner) {
//       getUsersForFilter(currentUser.isOwner).then(({ payload }) => {
//         const { affiliate_managers } = payload;
//         if (affiliate_managers.length) {
//           const affiliate_manager_id = affiliate_managers[0].id
//           this.onAffiliateManagerChange(affiliate_manager_id);
//         }
//       });
//     } else {
//       getUsersForFilter(currentUser.isOwner).then(({ payload }) => {
//         const { users } = payload;
//         if (users.length) {
//           const user_id = users[0].id;
//           this.onUserDropDownChange(user_id);
//         } else {
//           this.onUserDropDownChange(null);
//         }
//       });
//     }
//   }

//   onDateChange = ([startDate, endDate]) => {
//     const { setDateRange, getSaleStats } = this.props;
//     setDateRange(startDate, endDate);
//     getSaleStats();
//   }

//   onUserDropDownChange = (value) => {
//     const { setSelectedUser, getSaleStats, getInventoryStats, getPoStats } = this.props;
//     setSelectedUser(value);
//     getSaleStats();
//     getInventoryStats();
//     getPoStats();
//   }

//   priceFormate = (amount) => {
//     return `$${round(amount).toFixed(2)}`;
//   }

//   onAffiliateManagerChange = (affiliate_manager_id) => {
//     const { getUsersForFilter, setAffiliateManagerId, setSelectedUser, getSaleStats, getInventoryStats, getPoStats } = this.props;
//     setAffiliateManagerId(affiliate_manager_id);
//     getUsersForFilter().then(({ payload }) => {
//       const { users } = payload;
//       if (users.length) {
//         const user_id = users[0].id;

//         this.onUserDropDownChange(user_id);
//       } else {
//         this.onUserDropDownChange(null);
//       }
//     });
//   }

//   showAffiliateManagerDropdown = () => {
//     let { affiliate_managers, affiliate_manager_id, currentUser } = this.props;
//     const { isOwner } = currentUser;

//     affiliate_managers = affiliate_managers || [];

//     const managerOptions = affiliate_managers.map(({ id, name, email }) => {
//       name = ((name === '' || name === ' ') ? null : name);

//       let label = email;
//       if (name) label = `${name}${email}`;

//       return (<Option label={label} key={id} value={id}>
//         <div>{name}</div>
//         <div style={{ fontSize: '13px' }}>{email}</div>
//       </Option>);
//     });

//     if (isOwner) {
//       return (
//         <Tooltip key="2" title='Select Affiliate Manager:'>
//           <Select
//             key='affiliate_manager'
//             getPopupContainer={trigger => trigger.parentNode}
//             showSearch
//             optionFilterProp="label"
//             style={{ width: '200px', marginRight: 10 }}
//             placeholder='Select Affiliate Manager'
//             onChange={this.onAffiliateManagerChange}
//             value={affiliate_manager_id}
//           >
//             {managerOptions}
//           </Select>
//         </Tooltip>
//       );
//     }

//     return null;
//   }

//   render() {
//     const { users, selectedUser, dateRange, saleStats, fetching, inventoryStats, poStats, currentUser } = this.props;
//     const { startDate, endDate } = dateRange;
//     const { total_pending_pos, received_pending_pos } = poStats;
//     const {
//       total_orders,
//       total_units_sold,
//       total_sale_amount,
//       total_sale_cost_price,
//       total_amazon_fee,
//       total_taxes,
//       total_promotions,
//       total_other_finances,
//       total_gross_profit,
//       total_net_profit
//     } = saleStats;

//     const {
//       inventory_count,
//       active_inventory_count,
//       total_sellable_quantity,
//       total_sellable_cost,
//       fba_inventory_count,
//       fbm_inventory_count
//     } = inventoryStats;

//     const saleData = [
//       { key: 0, name: 'Orders', y: total_orders },
//       { key: 1, name: 'Unit Sold', y: total_units_sold },
//       { key: 2, name: 'Sale Amount', y: total_sale_amount },
//       { key: 3, name: 'Sale Cost Price', y: total_sale_cost_price },
//       { key: 4, name: 'Amazon Fee', y: total_amazon_fee },
//       { key: 5, name: 'Taxes', y: total_taxes },
//       { key: 6, name: 'Promotions', y: total_promotions },
//       { key: 7, name: 'Other Finance', y: total_other_finances },
//       // { key: 8, name: 'Gross Profit', y: total_gross_profit },
//       { key: 9, name: 'Net Profit', y: total_net_profit }
//     ];

//     const userOptions = users.map(({ id, name, email }) => {
//       name = ((name === '' || name === ' ') ? null : name);

//       let label = email;
//       if (name) label = `${name}${email}`;

//       return (<Option label={label} key={id} value={id}>
//         <div>{name}</div>
//         <div style={{ fontSize: '13px' }}>{email}</div>
//       </Option>);
//     });

//     return (
//       <div id='mainDivForAffiliate' style={{ height: '100%', marginLeft: '-20px', marginRight: '-20px', overflowY: 'auto' }}>
//         <Spin tip='Loading...' spinning={fetching} style={{ height: '100%' }}>
//           <PageHeader
//             title="Dashboard"
//             style={{ height: '60px' }}
//             extra={[
//               this.showAffiliateManagerDropdown(),
//               <Tooltip key={1} title='Select User:'>
//                 <Select
//                   showSearch
//                   optionFilterProp="label"
//                   getPopupContainer={trigger => trigger.parentNode}
//                   placeholder="Select a User"
//                   style={{ width: '200px' }}
//                   defaultActiveFirstOption={true}
//                   onChange={this.onUserDropDownChange}
//                   value={selectedUser}
//                 >
//                   {userOptions}
//                 </Select>
//               </Tooltip>
//             ]}
//           >
//           </PageHeader>
//           <div style={{ padding: '16px' }}>
//             <Row gutter={16}>
//               <Col span={12}>
//                 <Card
//                   size="large"
//                   title="Sales"
//                   extra={[
//                     <RangePicker
//                       style={{ marginLeft: '20px' }}
//                       defaultValue={[startDate, endDate]}
//                       format={'DD/MM/YYYY'}
//                       onChange={this.onDateChange}
//                       key={1}
//                     />
//                   ]}
//                 >
//                   <HighchartsReact
//                     highcharts={Highcharts}
//                     options={{
//                       title: '',
//                       tooltip: {
//                         formatter: (params) => {
//                           let i, temp = '';
//                           const data = saleData;
//                           for (i = 0; i < data.length; ++i) {
//                             if (i === data[i].key) {
//                               if (i < 2) {
//                                 temp += '<span style="color:' + data[i].color + '">' + data[i].name + ': </span>' + data[i].y + '<br>';
//                               } else {
//                                 temp += '<span style="color:' + data[i].color + '">' + data[i].name + ': </span>$' + data[i].y + '<br>';
//                               }
//                             }
//                           }
//                           return temp;
//                         }
//                       },
//                       plotOptions: {
//                         pie: {
//                           allowPointSelect: true,
//                           cursor: 'pointer',
//                           dataLabels: {
//                             enabled: true,
//                             format: '<b>{point.name}</b>: {point.y}'
//                           }
//                         }
//                       },
//                       series: [{
//                         name: 'Inventory',
//                         type: 'pie',
//                         data: saleData
//                       }],
//                       credits: {
//                         enabled: false
//                       }
//                     }}
//                   />
//                 </Card>
//               </Col>
//               <Col span={12}>
//                 <Card
//                   size="large"
//                   title="Inventory/POs"
//                   headStyle={{
//                     height: '65px',
//                     paddingTop: '5px'
//                   }}
//                 >
//                   <HighchartsReact
//                     highcharts={Highcharts}
//                     options={{
//                       title: '',
//                       xAxis: {
//                         categories: [
//                           'Inventory Count',
//                           'Active Inventory',
//                           'Sellable Quantity',
//                           'Sellable Cost',
//                           'FBA Inventory',
//                           'FBM Inventory',
//                           'Pending POs',
//                           'Received Pending POs'
//                         ]
//                       },
//                       series: [{
//                         name: 'Inventory/POs',
//                         type: 'column',
//                         data: [
//                           inventory_count,
//                           active_inventory_count,
//                           total_sellable_quantity,
//                           total_sellable_cost,
//                           fba_inventory_count,
//                           fbm_inventory_count,
//                           total_pending_pos,
//                           received_pending_pos,
//                         ]
//                       }],
//                       credits: {
//                         enabled: false
//                       }
//                     }}
//                   />
//                 </Card>
//               </Col>
//             </Row>
//           </div>
//         </Spin>
//       </div>
//     );
//   }
// }

// export default Stats;
import React, { useState, useEffect } from 'react'
import {
  Row,
  Col,
  PageHeader,
  Select,
  Spin,
  Steps,
  Icon,
  Progress,
  DatePicker
} from "antd";
import Highcharts from 'highcharts/highstock'
import HighchartsReact from 'highcharts-react-official'
import LocalShippingOutlinedIcon from '@material-ui/icons/LocalShippingOutlined';
import AutorenewOutlinedIcon from '@material-ui/icons/AutorenewOutlined';
import InboxOutlinedIcon from '@material-ui/icons/InboxOutlined';
import CheckCircleOutlineOutlinedIcon from '@material-ui/icons/CheckCircleOutlineOutlined';

const Stats = (props) => {

  const { 
    summaryLoading,
    panelLoading,
    shippedGraphLoading,
    arrivedGraphLoading,
    arrived_units_graph,
    totalShippedUnits,
    totalArrivedUnits,
    shipped_units_graph,
    summary_for_dashboard,
    four_panels_summary,
    getArrivedShipmentGraphData,
    getDashboardSummaryData,
    getSummaryDataForPanel,
    getShippedShipmentGraphData
  } = props;
   
const getDashboardData = ( ) => {
  getArrivedShipmentGraphData();
  getShippedShipmentGraphData();
  getDashboardSummaryData();
  getSummaryDataForPanel();
}

  const { 
    order_quantity = 0,
    warehouse_pending_quantity = 0,
    warehouse_received_quantity = 0,
    amz_received_quantity = 0,
    shipped_to_amz_quantity = 0 } = summary_for_dashboard[0] || {};
    
  const {
    arriving_shipment = 0,
    arriving_unit = 0,
    id = null,
    in_progress_shipment = 0,
    in_progress_unit = 0,
    received_unit_percentage = 0,
    recent_shipment_percentage = 0,
    recieved_shipment = 0,
    recieved_unit = 0,
    shipped_shipment = 0,
    shipped_unit = 0
  } = four_panels_summary[0] || {};

  useEffect(() => {
    getDashboardData();
  }, [])

  const checkPercentage = () => {
    let value = 0;
    if(order_quantity) value = 10;
    if(warehouse_pending_quantity) value = 25;
    if(warehouse_received_quantity) value = 50;
    if(shipped_to_amz_quantity) value = 75;
    if(amz_received_quantity) value = 100;
    return value;
  }

  const arrivedUnits = arrived_units_graph.map((item) => item.arriving_unit);
  const arrivedDates = arrived_units_graph.map((item) => item.dashboard_date);

  const shippedUnits = shipped_units_graph.map(item => item.recieved_unit);
  const shippedDates = shipped_units_graph.map(item => item.dashboard_date);
  
  return (
    <div className="affilateDashboard">
      <PageHeader
        title="Dashboard"
        // extra={[
        //   <Select defaultValue="paul@gmail.com" style={{ width: 170 }}>
        //     <Option value="paul@gmail.com">paul@gmail.com</Option>
        //   </Select>
        // ]}
      />
      <div className="add-scroll">
        <div className="summary">
          <div className="text-center">
            <h4>Summary</h4>
          </div>
          <Spin tip='Fetching...' spinning={summaryLoading}>
          <div className="inner-content">
            <div className="icons-portion">
              <div className={order_quantity ? "active" : ""}>
                <AutorenewOutlinedIcon fontSize="large" />
              </div>
              <div className={warehouse_pending_quantity ? "active" : ""}>
                <LocalShippingOutlinedIcon fontSize="large" />
              </div>
              <div className={warehouse_received_quantity ? "active" : ""}>
                <InboxOutlinedIcon fontSize="large" />
              </div>
              <div className={shipped_to_amz_quantity ? "active" : ""}>
                <LocalShippingOutlinedIcon fontSize="large" />
              </div>
              <div className={amz_received_quantity ? "active" : ""}>
                <CheckCircleOutlineOutlinedIcon fontSize="large" />
              </div>
            </div>
            <Progress percent={checkPercentage} status="active" />
            <div className="info-portion">
              <div className={order_quantity ? "active" : ""}>
                <span>in Progress</span>
                <span>{order_quantity? order_quantity: 0}</span>
                <span>Units</span>
              </div>
              <div className={warehouse_pending_quantity ? "active" : ""}>
                <span>In transit</span>
                <span>{warehouse_pending_quantity? warehouse_pending_quantity: 0}</span>
                <span>Units</span>
              </div>
              <div className={warehouse_received_quantity ? "active" : ""}>
                <span>At Warehous</span>
                <span>{warehouse_received_quantity? warehouse_received_quantity: 0}</span>
                <span>Units</span>
              </div>
              <div className={shipped_to_amz_quantity ? "active" : ""}>
                <span>At transit</span>
                <span>{shipped_to_amz_quantity? shipped_to_amz_quantity: 0}</span>
                <span>Units</span>
              </div>
              <div className={amz_received_quantity ? "active" : ""}>
                <span>Completed</span>
                <span>{amz_received_quantity? amz_received_quantity: 0}</span>
                <span>Units</span>
              </div>
            </div>

          </div>
          </Spin>
        </div>
        

        <div className="date-picker">
          <h4>Shipment to Demo Center</h4>
          {/* <div>
            <DatePicker />
          </div> */}
        </div>
        <Spin tip='Fetching...' spinning={panelLoading}>
        <Row className="m-0" gutter={20}>
          <Col md={12} sm={24}>
            <div className="arriving-today">
              <span>Arriving Today</span>
              <div className="shipped-detail">
                <div className="shipment">
                  <span><LocalShippingOutlinedIcon fontSize="large" /></span>
                  <span>{arriving_shipment? arriving_shipment: 0}</span>
                  <span>Shipments</span>
                </div>
                <div className="units">
                  <span><InboxOutlinedIcon fontSize="large" /></span>
                  <span>{arriving_unit? arriving_unit: 0}</span>
                  <span>Units</span>
                </div>
              </div>
            </div>
          </Col>
          <Col md={12} sm={24}>
            <div className="arriving-today">
              <span>Received Today</span>
              <div className="shipped-detail">
                <div className="shipment">
                  <span><LocalShippingOutlinedIcon fontSize="large" /></span>
                  <span>{recieved_shipment? recieved_shipment: 0}</span>
                  <span>Shipments</span>
                </div>
                <div className="units">
                  <span><InboxOutlinedIcon fontSize="large" /></span>
                  <span>{recieved_unit? recieved_unit: 0}</span>
                  <span>Units</span>
                </div>
              </div>
            </div>
          </Col>
        </Row>
        </Spin>
        <Spin tip='Loading...' spinning={arrivedGraphLoading}>
        <div className="unit_received">
          <HighchartsReact
            highcharts={Highcharts}

            options={{
              title: {
                text: 'Units Arrived',

              },
              subtitle: {
                text: totalArrivedUnits
              },
              chart: {
                type: 'area',
              },
              xAxis: {
                categories: arrivedDates,
              },
              tooltip: {
                shared: true,
                valueSuffix: ' units'
              },
              credits: {
                enabled: false
              },
              plotOptions: {
                areaspline: {
                  fillOpacity: 0.5
                }
              },
              series: [{
                name: 'Arrived',
                data: arrivedUnits,
                color: '#b5e6f7',
              }],
              credits: {
                enabled: false
              }
            }}
          />
        </div>
        </Spin>
        <div className="date-picker">
          <h4>Amazon</h4>
          {/* <div>
            <DatePicker />
          </div> */}
        </div>
        <Spin tip='Fetching...' spinning={panelLoading}>
        <Row className="m-0" gutter={20}>
          <Col md={12} sm={24}>
            <div className="shipped_today">
              <span>Shipped Today</span>
              <div className="shipped-detail">
                <div className="shipment">
                  <span><LocalShippingOutlinedIcon fontSize="large" /></span>
                  <span>{shipped_shipment? shipped_shipment: 0}</span>
                  <span>Shipments</span>
                </div>
                <div className="units">
                  <span><InboxOutlinedIcon fontSize="large" /></span>
                  <span>{shipped_unit? shipped_unit: 0}</span>
                  <span>Units</span>
                </div>
              </div>
            </div>
          </Col>
          <Col md={12} sm={24}>
            <div className="shipped_today">
              <span>In progress</span>
              <div className="shipped-detail">
                <div className="shipment">
                  <span><LocalShippingOutlinedIcon fontSize="large" /></span>
                  <span>{in_progress_shipment? in_progress_shipment: 0}</span>
                  <span>Shipments</span>
                </div>
                <div className="units">
                  <span><InboxOutlinedIcon fontSize="large" /></span>
                  <span>{in_progress_unit? in_progress_unit: 0}</span>
                  <span>Units</span>
                </div>
              </div>
            </div>
          </Col>
        </Row>
        </Spin>
        <Spin tip='Fetching...' spinning={shippedGraphLoading}>
        <div className="unit_received">
          <HighchartsReact
            highcharts={Highcharts}

            options={{
              title: {
                text: 'Units Shipped',

              },
              subtitle: {
                text: totalShippedUnits
              },
              chart: {
                type: 'area',
              },
              xAxis: {
                categories: shippedDates,
              },
              tooltip: {
                shared: true,
                valueSuffix: ' units'
              },
              credits: {
                enabled: false
              },
              plotOptions: {
                areaspline: {
                  fillOpacity: 0.5
                }
              },
              series: [{
                name: 'Shipped',
                data: shippedUnits,
                color: '#cef2c5',
              }],
              credits: {
                enabled: false
              }
            }}
          />
        </div>
      </Spin>
      </div>
    </div>
  )
}

export default Stats
