import PropTypes from 'prop-types';
import React from 'react';
import { round, find } from 'lodash';
import moment from 'moment';
import { notification, Spin, Pagination, Skeleton, Modal, Icon, Typography, PageHeader, InputNumber, Input, Row, Col, List, Select, Checkbox, Button, Table, DatePicker } from 'antd';
import ReactOnRails from 'react-on-rails';
import axios from 'axios';
import Highcharts from 'highcharts/highstock'
import HighchartsReact from 'highcharts-react-official'
import { AgGridReact } from 'ag-grid-react';
import { CONDITION_TYPE } from '../constants/products'
import customDropDownFilter from './ag-grid/customDropdownFilter';

const { Option } = Select;
const { MonthPicker, RangePicker, WeekPicker } = DatePicker;

const sideBar = {
  toolPanels: [{
    id: 'columns',
    labelDefault: 'Columns',
    labelKey: 'columns',
    iconKey: 'columns',
    toolPanel: 'agColumnsToolPanel',
    toolPanelParams: {
      suppressPivots: true,
      suppressPivotMode: true,
      suppressValues: true
    }
  }, {
    id: 'filters',
    labelDefault: 'Filters',
    labelKey: 'filters',
    iconKey: 'filter',
    toolPanel: 'agFiltersToolPanel'
  }],
  defaultToolPanel: false
};

class Grid extends React.Component {
  componentDidMount() {
    const { getProducts, getGraphAndAggregateData } = this.props;
    getGraphAndAggregateData().then((result) => {
      const {payload} = result;
      const {data} = payload;
      const { graph_data } = data;
      const {total_sale_cost_price, total_amazon_fee, total_taxes, total_promotions, total_sale_amount, total_orders, total_other_finances} = graph_data;
      this.setState({
        chartOptions: {
          series: [
            { data: total_sale_cost_price, name: 'Total Cost Price' },
            { data: total_amazon_fee, name: 'Total Amazon Fees' },
            { data: total_promotions, name: 'Total Promotions Amount' },
            { data: total_sale_amount, name: 'Total Net Profit' },
            { data: total_taxes, name: 'Total Taxes' },
            { data: total_other_finances, name: 'Others' },
            { data: total_orders, name: 'Total Orders' }
          ]
        }
      });
    });
  }

  createArrayForChart = () => {
    let startDate;
    let endDate;
    startDate = new Date();
    endDate = moment().add(15, 'days').toDate();


    let totalOrders = 0, totalUnitsSold = 0, totalSaleAmount = 0.0;
    let totalSaleCostPrice = 0.0, totalRefundCostPrice = 0.0;
    let totalRefunds = 0, totalAmazonFees = 0.0, totalTaxes = 0.0;
    let totalPromotions = 0.0, totalOthers = 0.0;
    let totalGrossProfit = 0.0, totalNetProfit = 0.0;

    const ordersData = [];
    const unitsSoldData = [];
    const saleCostPriceData = [];
    const refundCostPriceData = [];
    const amazonFeesData = [];
    const taxesData = [];
    const promotionsData = [];
    const othersData = [];
    const netProfitData = [];

    let startTime = startDate.getTime();

    while (startTime <= endDate) {
      const currentDate = new Date(startTime);

      const day = currentDate.getDate();
      const month = currentDate.getMonth() + 1;
      const year = currentDate.getFullYear();

      let orders = 154, unitsSold = 634, salePrice = 656.23;
      let saleCostPrice = 14.43, refundCostPrice = 234.31;
      let refundedUnits = 244, fees = 34.52, taxes = 562;
      let promotions = 151.3, others = 54.2;
      let grossProfit = 1453.33, netProfit = 53.4;

      ordersData.push([startTime, (orders || 0)]);
      unitsSoldData.push([startTime, (unitsSold || 0)]);
      saleCostPriceData.push([startTime, (saleCostPrice || 0)]);
      refundCostPriceData.push([startTime, (refundCostPrice || 0)]);
      amazonFeesData.push([startTime, Math.abs((fees || 0))]);
      taxesData.push([startTime, Math.abs((taxes || 0))]);
      promotionsData.push([startTime, Math.abs((promotions || 0))]);
      othersData.push([startTime, Math.abs((others || 0))]);
      netProfitData.push([startTime, Math.abs((netProfit || 0))]);

      totalOrders += orders;
      totalUnitsSold += unitsSold;
      totalSaleAmount += salePrice;
      totalSaleCostPrice += saleCostPrice;
      totalRefundCostPrice += refundCostPrice;
      totalRefunds += refundedUnits;
      totalAmazonFees += fees;
      totalTaxes += taxes;
      totalPromotions += promotions;
      totalOthers += others;
      totalGrossProfit += grossProfit;
      totalNetProfit += netProfit;

      startTime += (3600000 * 24);
    }
    const graphData = [ordersData, unitsSoldData, saleCostPriceData, refundCostPriceData, amazonFeesData, taxesData, promotionsData, othersData, netProfitData];
    return graphData;
  }

  state = {
    chartOptions: {
      title: {
        text: 'Sales chart'
      },
      tooltip: {
        shared: true,
        valueDecimals: 2,
        useHTML: true,
        formatter: function () {
          const formats = {
            hour: '%A, %b %e, %H:%M',
            day: '%A, %b %e, %Y',
            week: 'Week from %A, %b %e, %Y',
            month: '%B %Y',
            year: '%Y'
          };

          let totalSale = 0;
          let formatedString = '';
          $.each(this.points, (index, point) => {
            const seriesName = point.series.name;
            const seriesType = point.series.type;
            const value = point.y;
            if (seriesType === 'line') {
              formatedString = `${formatedString} ${seriesName}: <b> ${value} </b> <br/>`;
            } else {
              totalSale += value;
              formatedString = `${formatedString} ${seriesName}: <b> $${value.toFixed(2)} </b> <br/>`;
            }
          });

          const unit = $('input[name=frequency]:checked').val();
          const dateString = `<br/> <hr/> <b> ${Highcharts.dateFormat(formats[unit], this.x)} </b>`;

          const saleString = `Total Sale: <b> $${totalSale.toFixed(2)} </b> <br/> <br/>`;

          return `${saleString} ${formatedString}  ${dateString}`;
        },
        borderColor: 'black',
        borderRadius: 10,
        borderWidth: 3,
        crosshairs: [true]
      },
      scrollbar: {
        enabled: false
      },
      legend: {
        enabled: true
      },
      rangeSelector: {
        enabled: false
      },
      navigator: {
        enabled: false
      },
      exporting: {
        enabled: true
      },
      plotOptions: {
        column: {
          borderRadius: 1,
          stacking: 'normal'
        }
      },
      xAxis: {
        type: 'datetime',
        dateTimeLabelFormats: {
          day: '%b %e',
          week: '%e. %b',
          month: '%b \'%y'
        }
      },
      yAxis: [{
        className: 'highcharts-color-0',
        title: {
          text: 'Amount($)'
        },
        opposite: false
      }, {
        className: 'highcharts-color-1',
        opposite: true,
        title: {
          text: 'Quantity'
        }
      }],
      series: [
        {
          type: 'column',
          name: 'Total Net Profit',
          color: '#72bf73',
          data: [],
          stack: 'sale',
          dataGrouping: {
            approximation: 'sum',
            units: [['month', [1]]]
          }
        }, {
          type: 'column',
          name: 'Total Cost Price',
          data: [],
          color: '#2046a2',
          stack: 'sale',
          dataGrouping: {
            approximation: 'sum',
            units: [['month', [1]]]
          }
        }, {
          type: 'column',
          name: 'Total Promotions Amount',
          color: 'rgba(248,161,63,1)',
          data: [],
          stack: 'sale',
          dataGrouping: {
            approximation: 'sum',
            units: [['month', [1]]]
          }
        }, {
          type: 'column',
          name: 'Total Amazon Fees',
          color: 'rgba(255,0,0,1)',
          data: [],
          stack: 'sale',
          dataGrouping: {
            approximation: 'sum',
            units: [['month', [1]]]
          }
        }, {
          type: 'line',
          name: 'Total Taxes',
          data: [],
          color: 'rgba(0,0,0,1)',
          dataGrouping: {
            approximation: 'sum',
            units: [['month', [1]]]
          },
          marker: {
            lineWidth: 2,
            lineColor: Highcharts.getOptions().colors[3],
            fillColor: 'white'
          },
          yAxis: 1,
          visible: false
        }, {
          type: 'line',
          name: 'Total Orders',
          data: [],
          color: '#FFA500',
          dataGrouping: {
            approximation: 'sum',
            units: [['month', [1]]]
          },
          marker: {
            lineWidth: 2,
            lineColor: Highcharts.getOptions().colors[2],
            fillColor: 'white'
          },
          yAxis: 1
        },
        {
          type: 'line',
          name: 'Others',
          data: [],
          color: '#FFA500',
          dataGrouping: {
            approximation: 'sum',
            units: [['month', [1]]]
          },
          marker: {
            lineWidth: 2,
            lineColor: Highcharts.getOptions().colors[2],
            fillColor: 'white'
          },
          yAxis: 1
        }
      ]
    },
    selectedPeriod: 'daily',
    quarterValue: ''
  }

  isVendorAvailable = false;
  unshiftedItem = {};

  columnDefinitions = [
    {
      headerName: 'ID',
      field: 'id',
      width: 100,
      
    }, {
      headerName: 'Name',
      field: 'item_name',
      width: 300,
     }, {
      headerName: 'Vendor',
      field: 'recent_vendor.name',
      width: 300
    }, {
      headerName: 'SKU',
      field: 'sku',
      width: 100
    }, {
      headerName: 'ASIN',
      field: 'asin',
      width: 150
    }, {
      headerName: 'VendorSKU',
      field: 'vendorasin_id',
      width: 150
    }, {
      headerName: 'UPC',
      field: 'upc',
      width: 300
    }, {
      headerName: 'PackCount',
      field: 'pack-count',
      width: 150
    }, {
      headerName: 'PackCost',
      field: 'pack-cost',
      width: 150
    }, {
      headerName: 'BBP',
      field: 'buy_box_price',
      width: 150
    }, {
      headerName: 'Sales Rank',
      field: 'sales_rank',
      width: 150
    }, {
      headerName: 'BBS',
      field: 'bbs',
      width: 100
    }, {
      headerName: 'Profit',
      field: 'profit',
      width: 150
    }, {
      headerName: 'Margin',
      field: 'margin',
      width: 150
    }, {
      headerName: 'FBA Fee',
      field: 'total_fba_fee',
      width: 150
    }, {
      headerName: 'ComPCT',
      field: 'com-pct',
      width: 400
    }, {
      headerName: 'ComFee',
      field: 'com-fee',
      width: 400
    }, {
      headerName: 'EST',
      field: 'estimate',
      width: 400
    }, {
      headerName: 'Review',
      field: 'review',
      width: 200
    } 
  ];

  onPageSizeChange = (current, pageSize) => {
  }

  onPageChange = (pageNumber) => {
  }

  onSortChange = (params) => {
  }

  onFilterChange = (params) => {
  }
  refreshGrid = () => {
  }

  defaultColDef = {
    singleClickEdit: true,
    resizable: true
  }

  gridReady = (params) => {
    window.grid = params;
    this.gridApi = params.api;
    this.columnApi = params.columnApi;
  }

  selectGroupPeriod = (groupPeriod) => {
    console.log({ groupPeriod });
  }

  selectPeriod = (selectedPeriod) => {
    this.setState({ selectedPeriod })
  }
  selectQuarterPeriod = (quarterPeriod) => {
    this.setState({ quarterPeriod })
  }
  
  setDailyPeriod = (dailyPeriod) => {
    console.log({dailyPeriod});
  }

  setWeeklyPeriod = (weeklyPeriod) => {
    console.log({ weeklyPeriod });
  }

  setMonthlyPeriod = (monthlyPeriod) => {
    console.log({ monthlyPeriod });
  }

  setQuarterlyPeriod = (quarterlyPeriod) => {
    console.log({ quarterlyPeriod });
  }

  setYearlyPeriod = (yearlyPeriod) => {
    console.log({ yearlyPeriod });
  }

  setCustomStartingPeriod = (customPeriod) => {
    console.log({ customPeriod });
  }

  setCustomEndingPeriod = (customPeriod) => {
    console.log({ customPeriod });
  }

  setKeywordFilter = (keyword) => {
    console.log({keyword});
  }

  render() {
    const {  aggregate_data, products, pagination, total } = this.props;
    let aggregateDataList = [];
    Object.entries(aggregate_data).forEach(([key, value]) => {
      if (key.includes('orders')){
        aggregateDataList.push({key: 'Orders', value});
      } else if (key.includes('units')) {
        aggregateDataList.push({ key: 'Units Sold', value });
      } else if (key.includes('amount')) {
        aggregateDataList.push({ key: 'Sale', value });
      } else if (key.includes('cost')) {
        aggregateDataList.push({ key: 'Cost Price', value });
      } else if (key.includes('amazon')) {
        aggregateDataList.push({ key: 'Amazon Fees', value });
      } else if (key.includes('taxes')) {
        aggregateDataList.push({ key: 'Taxes', value });
      } else if (key.includes('promotions')) {
        aggregateDataList.push({ key: 'Promotions', value });
      } else if (key.includes('finances')) {
        aggregateDataList.push({ key: 'Others', value });
      } else if (key.includes('gross')) {
        aggregateDataList.push({ key: 'Gross Profit', value });
      } else if (key.includes('finances')) {
        aggregateDataList.push({ key: 'Others', value });
      } else if (key.includes('net')) {
        aggregateDataList.push({ key: 'Net Profit', value });
      }
    });
    const { chartOptions, selectedPeriod } = this.state;
    return (
      <div style={{ height: '100%', marginLeft: '-20px', marginRight: '-20px' }}>
        <PageHeader
          style={{ height: '54px' }}
          title='Sales'
          extra={[
              <Input key='1' style={{ width: 300, float: 'right' }} onChange={this.setKeywordFilter} placeholder="Keyword" />,
              <Select key='2' defaultValue='weeklyGroup' style={{ width: 100, marginRight: 20, float: 'right' }} onChange={this.selectGroupPeriod}>
                <Option key='3' value="dailyGroup">Daily</Option>
                <Option key='4' value="weeklyGroup">Weekly</Option>
                <Option key='5' value="monthlyGroup">Monthly</Option>
                <Option key='6' value="yearlyGroup">Yearly</Option>
              </Select>,
              <Select key='7' defaultValue='weekly' style={{ width: 150, marginRight: 10 }} onChange={this.selectPeriod}>
                <Option key='8' value="daily">Daily</Option>
                <Option key='9' value="weekly">Weekly</Option>
                <Option key='10' value="monthly">Monthly</Option>
                <Option key='11' value="quarterly">Quarterly</Option>
                <Option key='12' value="yearly">Yearly</Option>
                <Option key='13' value="custom">Custom</Option>
              </Select>,
              (selectedPeriod === 'daily' || selectedPeriod === 'weekly') && <DatePicker style={{ width: 250, marginRight: 5 }} key='14' onChange={this.setDailyPeriod}/>,
              (selectedPeriod === 'monthly') && <MonthPicker placeholder='Select month' style={{ width: 250, marginRight: 5 }} key='15' onChange={this.setMonthlyPeriod}/>,
              (selectedPeriod === 'quarterly') && (
                  <div style={{ float: 'right' }} key='16'>
                    <Select defaultValue='q1' style={{ width: 70, marginRight: 10 }} onChange={(quarterValue) => this.setState({ quarterValue })}>
                      <Option key='17' value="q1">Q1</Option>
                      <Option key='18' value="q2">Q2</Option>
                      <Option key='19' value="q3">Q3</Option>
                      <Option key='20' value="q4">Q4</Option>
                    </Select>
                    <DatePicker placeholder='Select year' style={{ marginRight: 5 }} onChange={this.setQuarterlyPeriod} mode='year' />
                  </div>
              ),
              (selectedPeriod === 'yearly') && <DatePicker placeholder='Select year' mode='year' onChange={this.setYearlyPeriod} style={{ width: 250, marginRight: 5 }} key='21'/>,
              (selectedPeriod === 'custom') && (
                <div style={{ float: 'right' }} key='22'>
                  <DatePicker onChange={this.setCustomStartingPeriod} style={{ marginRight: 5 }}/>
                  <DatePicker style={{ marginRight: 5 }} onChange={this.setCustomEndingPeriod}/>
                </div>
              ),
          ]}
        />
        <div id="chartContainer" style={{ height: '400px', width: '100%', borderTop: '2px solid', marginTop: 5 }}>
          <div style={{ width: '30%', height: '100%', float:'left' }}>
            <List
              size="small"
              bordered
              dataSource={aggregateDataList}
              renderItem={item => 
                <List.Item>
                  <List.Item.Meta
                    title={item.key}
                  />
                  <div>{item.value}</div>
                </List.Item>
            }
            />
          </div>
          <div style={{ width:'70%', height: '100%', float:'right' }}>
            <HighchartsReact
              highcharts={Highcharts}
              options={chartOptions}
              constructorType='stockChart'
            />
          </div>
        </div>
        <div className='ag-theme-balham' style={{ height: 'calc(100% - 54px - 20px - 400px)', padding: '10px' }}>
          <AgGridReact
            reactNext={true}
            onGridReady={this.gridReady}
            rowSelection='multiple'
            deltaRowDataMode={false}
            animateRows={true}
            columnDefs={this.columnDefinitions}
            rowData={products}
            rowHeight={30}
            getRowNodeId={({ id }) => id}
            pagination={false}
            suppressRowClickSelection={true}
            suppressPaginationPanel={true}
            suppressScrollOnNewData={true}
            sideBar={sideBar}
            defaultColDef={this.defaultColDef}
            onSortChanged={this.onSortChange}
            onFilterChanged={this.onFilterChange}
          />
        </div>
        <div style={{ marginTop: '5px', marginBottom: '3px', height: '20px' }}>
          <Row gutter={24}>
            <Col span={22}>
              <Pagination
                style={{ float: 'right' }}
                current={pagination.pageNumber}
                defaultPageSize={pagination.pageSize}
                pageSizeOptions={['25', '50', '100']}
                showSizeChanger
                onShowSizeChange={this.onPageSizeChange}
                showQuickJumper
                total={total}
                onChange={this.onPageChange}
                showTotal={(total, range) => `${range[0]}-${range[1]} of ${total} items`}
              />
            </Col>
            <Col span={1}>
              <div>
                <Button onClick={this.refreshGrid} key="2" type="primary" icon="reload"></Button>
              </div>
            </Col>
          </Row>
        </div>
      </div>
    );
  }
}

export default Grid;



