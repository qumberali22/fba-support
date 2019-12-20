import React from "react";
import {
  Row,
  Col,
  Card,
  PageHeader,
  Select,
  Spin,
  DatePicker,
  Statistic
} from "antd";

import Highcharts from 'highcharts/highstock'
import HighchartsReact from 'highcharts-react-official'
import { round } from 'lodash'

const { Option } = Select;
const { RangePicker } = DatePicker;

class Stats extends React.Component {
  componentDidMount() {
    const { getUsers, getSaleStats, getInventoryStats } = this.props;
    getUsers();
    getSaleStats({ userId: 8 });
    getInventoryStats({ userId: 8 })
  }

  onDateChange = ([startDate, endDate]) => {
    const { setDateRange, getSaleStats } = this.props;
    setDateRange(startDate, endDate);
    getSaleStats({ userId: 8 });
    getInventoryStats({ userId: 8 })
  }

  priceFormate = (amount) => {
    return `$${round(amount).toFixed(2)}`;
  }

  render() {
    const { users, dateRange, saleStats, fetching, inventoryStats } = this.props;
    const { startDate, endDate } = dateRange;
    const { 
      total_orders,
      total_units_sold,
      total_sale_amount,
      total_sale_cost_price,
      total_amazon_fee,
      total_taxes,
      total_promotions,
      total_other_finances,
      total_gross_profit,
      total_net_profit
    } = saleStats;

    const {
      inventory_count,
      active_inventory_count,
      total_sellable_quantity,
      total_sellable_cost,
      fba_inventory_count,
      fbm_inventory_count
    } = inventoryStats;

    const saleData = [
      { key: 0, name: 'Orders', y: total_orders },
      { key: 1, name: 'Unit Sold', y: total_units_sold },
      { key: 2, name: 'Sale Amount', y: total_sale_amount },
      { key: 3, name: 'Sale Cost Price', y: total_sale_cost_price },
      { key: 4, name: 'Amazon Fee', y: total_amazon_fee },
      { key: 5, name: 'Taxes', y: total_taxes },
      { key: 6, name: 'Promotions', y: total_promotions },
      { key: 7, name: 'Other Finance', y: total_other_finances },
      { key: 8, name: 'Gross Profit', y: total_gross_profit },
      { key: 9, name: 'Net Profit', y: total_net_profit }
    ];

    return (
        <div id='mainDivForAffiliate' style={{ height: '100%', marginLeft: '-20px', marginRight: '-20px', overflowY: 'auto' }}>
            <Spin tip='Loading...' spinning={fetching} style={{ height: '100%' }}>
              <PageHeader
                title="Dashboard"
                style={{ height: '60px' }}
                extra={[
                  <Select
                    placeholder="Select a user"
                    style={{ width: '200px' }}
                    defaultValue={8}
                    key={1}
                  >
                    {users.map(user => <Option key={user.id} value={user.id}>{user.full_name}</Option>)}
                  </Select>,
                  <RangePicker
                    style={{ marginLeft: '20px' }}
                    defaultValue={[startDate, endDate]}
                    format={'DD/MM/YYYY'}
                    onChange={this.onDateChange}
                    key={2}
                  />
                ]}
              >
              </PageHeader>
              <div style={{ padding: '16px' }}>
                <Row gutter={16}>
                  <Col span={12}>
                    <Card size="large" title="Sales" style={{ height: '506px' }}>
                      <HighchartsReact
                        highcharts={Highcharts}
                        options={{
                          title: '',
                          Slice: {
                            categories: [
                              'Inventory Count',
                              'Active Inventory',
                              'Sellable Quantity',
                              'Sellable Cost',
                              'FBA Inventory',
                              'FBM Inventory'
                            ]
                          },
                          tooltip: {
                            formatter: (params) => {
                              let i, temp = '';
                              const data = saleData;
                              for(i = 0; i < data.length; ++i) {
                                if (i == data[i].key) {
                                  if(i < 2) {
                                    temp += '<span style="color:' + data[i].color + '">' + data[i].name + ': </span>' + data[i].y + '<br>';
                                  } else {
                                    temp += '<span style="color:' + data[i].color + '">' + data[i].name + ': </span>$' + data[i].y + '<br>';
                                  }
                                }
                              }
                              return temp;
                            }
                          },
                          plotOptions: {
                            pie: {
                                allowPointSelect: true,
                                cursor: 'pointer',
                                dataLabels: {
                                  enabled: true,
                                  format: '<b>{point.name}</b>: {point.y}'
                                }
                            }
                          },
                          series: [{
                            name: 'Inventory',
                            type: 'pie',
                            data: saleData
                          }],
                          credits: {
                            enabled: false
                          }
                        }}
                      />
                      {
                        /*<Row type='flex'>
                        <Col span={4}>
                          <Statistic
                            title='Orders'
                            value={total_orders}
                          />
                        </Col>
                        <Col span={5}>
                          <Statistic
                            title='Unit Sold'
                            value={total_units_sold}
                          />
                        </Col>
                        <Col span={5}>
                          <Statistic
                            title='Sale Amount'
                            value={this.priceFormate(total_sale_amount)}
                          />
                        </Col>
                        <Col span={5}>
                          <Statistic
                            title='Sale Cost Price'
                            value={this.priceFormate(total_sale_cost_price)}
                          />
                        </Col>
                        <Col span={4}>
                          <Statistic
                            title='Amazon Fee'
                            value={this.priceFormate(total_amazon_fee)}
                          />
                        </Col>
                      </Row>
                      <Row type='flex' style={{ marginTop: '10px'}}>
                        <Col span={4}>
                          <Statistic
                            title='Taxes'
                            value={this.priceFormate(total_taxes)}
                          />
                        </Col>
                        <Col span={5}>
                          <Statistic
                            title='Promotions'
                            value={this.priceFormate(total_promotions)}
                          />
                        </Col>
                        <Col span={5}>
                          <Statistic
                            title='Other Finances'
                            value={this.priceFormate(total_other_finances)}
                          />
                        </Col>
                        <Col span={5}>
                          <Statistic
                            title='Gross Profit'
                            value={this.priceFormate(total_gross_profit)}
                          />
                        </Col>
                        <Col span={4}>
                          <Statistic
                            title='Net Profit'
                            value={this.priceFormate(total_net_profit)}
                          />
                        </Col>
                      </Row>*/
                    }
                    </Card>
                  </Col>
                  <Col span={12}>
                    <Card size="large" title="Inventory">
                      <HighchartsReact
                        highcharts={Highcharts}
                        options={{
                          title: '',
                          xAxis: {
                            categories: [
                              'Inventory Count',
                              'Active Inventory',
                              'Sellable Quantity',
                              'Sellable Cost',
                              'FBA Inventory',
                              'FBM Inventory'
                            ]
                          },
                          series: [{
                            name: 'Inventory',
                            type: 'column',
                            data: [
                              inventory_count,
                              active_inventory_count,
                              total_sellable_quantity,
                              total_sellable_cost,
                              fba_inventory_count,
                              fbm_inventory_count
                            ]
                          }],
                          credits: {
                            enabled: false
                          }
                        }}
                      />
                    </Card>
                  </Col>
                </Row>
              </div>
            </Spin>
        </div>
    );
  }
}

export default Stats;
