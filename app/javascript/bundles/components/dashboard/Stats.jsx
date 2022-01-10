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
import React, { useState } from 'react'
import {
  Row,
  Tooltip,
  Col,
  Card,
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
import { Subtitles } from '@material-ui/icons';

const Stats = () => {

  const [summary, setSummary] = useState(25)
  const { Step } = Steps;
  return (
    <div className="affilateDashboard">
      <PageHeader
        title="Dashboard"
        extra={[
          <Select defaultValue="paul@gmail.com" style={{ width: 170 }}>
            <Option value="paul@gmail.com">paul@gmail.com</Option>
          </Select>
        ]}
      />
      <div className="add-scroll">
        <div className="summary">
          <div className="text-center">
            <h4>Summary</h4>
          </div>
          <div className="inner-content">
            <div className="icons-portion">
              <div className={summary >= 0 ? "active" : ""}>
                <AutorenewOutlinedIcon fontSize="large" />
              </div>
              <div className={summary >= 25 ? "active" : ""}>
                <LocalShippingOutlinedIcon fontSize="large" />
              </div>
              <div>
                <InboxOutlinedIcon fontSize="large" />
              </div>
              <div>
                <LocalShippingOutlinedIcon fontSize="large" />
              </div>
              <div>
                <CheckCircleOutlineOutlinedIcon fontSize="large" />
              </div>
            </div>
            <Progress percent={summary} status="active" />
            <div className="info-portion">
              <div className={summary >= 0 ? "active" : ""}>
                <span>in Progress</span>
                <span>18K</span>
                <span>Units</span>
              </div>
              <div className={summary >= 25 ? "active" : ""}>
                <span>In transit</span>
                <span>16k</span>
                <span>Units</span>
              </div>
              <div>
                <span>At Warehous</span>
                <span>0k</span>
                <span>Units</span>
              </div>
              <div>
                <span>At transit</span>
                <span>0</span>
                <span>Units</span>
              </div>
              <div>
                <span>Completed</span>
                <span>0K</span>
                <span>Units</span>
              </div>
            </div>

          </div>
        </div>

        <div className="date-picker">
          <h4>Shipment to Demo Center</h4>
          <div>
            <DatePicker />
          </div>
        </div>
        <Row className="m-0" gutter={20}>
          <Col md={12} sm={24}>
            <div className="arriving-today">
              <span>Arriving Today</span>
              <div className="shipped-detail">
                <div className="shipment">
                  <span><LocalShippingOutlinedIcon fontSize="large" /></span>
                  <span>18k</span>
                  <span>Shipments</span>
                </div>
                <div className="units">
                  <span><InboxOutlinedIcon fontSize="large" /></span>
                  <span>18k</span>
                  <span>Units</span>
                </div>
              </div>
            </div>
          </Col>
          <Col md={12} sm={24}>
            <div className="received-today">
              <span>Received Today</span>
              <div className="shipped-detail">
                <div className="shipment">
                  <Progress type="circle" percent={63} width={90} />
                  <span>Shipments</span>
                </div>
                <div className="units">
                  <Progress type="circle" percent={37} width={90} />
                  <span>Units</span>
                </div>
              </div>
            </div>
          </Col>
        </Row>
        <div className="unit_received">
          <HighchartsReact
            highcharts={Highcharts}

            options={{
              title: {
                text: 'Units Received',

              },
              subtitle: {
                text: '435,789'
              },
              chart: {
                type: 'area',
              },
              xAxis: {
                categories: [
                  'Monday',
                  'Tuesday',
                  'Wednesday',
                  'Thursday',
                  'Friday',
                  'Saturday',
                  'Sunday'
                ],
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
                name: 'John',
                data: [12, 10, 20, 25, 14, 20, 12],
                color: '#b5e6f7',
              }],
              credits: {
                enabled: false
              }
            }}
          />
        </div>
        <div className="date-picker">
          <h4>Amazon</h4>
          <div>
            <DatePicker />
          </div>
        </div>
        <Row className="m-0" gutter={20}>
          <Col md={12} sm={24}>
            <div className="shipped_today">
              <span>Shipped Today</span>
              <div className="shipped-detail">
                <div className="shipment">
                  <span><LocalShippingOutlinedIcon fontSize="large" /></span>
                  <span>18k</span>
                  <span>Shipments</span>
                </div>
                <div className="units">
                  <span><InboxOutlinedIcon fontSize="large" /></span>
                  <span>18k</span>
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
                  <span>18k</span>
                  <span>Shipments</span>
                </div>
                <div className="units">
                  <span><InboxOutlinedIcon fontSize="large" /></span>
                  <span>18k</span>
                  <span>Units</span>
                </div>
              </div>
            </div>
          </Col>
        </Row>
        <div className="unit_received">
          <HighchartsReact
            highcharts={Highcharts}

            options={{
              title: {
                text: 'Units Received',

              },
              subtitle: {
                text: '435,789'
              },
              chart: {
                type: 'area',
              },
              xAxis: {
                categories: [
                  'Monday',
                  'Tuesday',
                  'Wednesday',
                  'Thursday',
                  'Friday',
                  'Saturday',
                  'Sunday'
                ],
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
                name: 'John',
                data: [12, 10, 20, 25, 14, 20, 12],
                color: '#cef2c5',
              }],
              credits: {
                enabled: false
              }
            }}
          />
        </div>
      </div>
    </div>
  )
}

export default Stats
