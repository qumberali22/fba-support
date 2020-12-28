import React from 'react';
import { Icon, DatePicker, Spin, Row, Col, List, Card, Tooltip as AntTooltip } from 'antd';
import moment from 'moment';
import { PieChart, Pie, Sector, Cell, ResponsiveContainer, Legend, Tooltip, ComposedChart, Area, Bar, Line, XAxis, YAxis } from 'recharts';
import { round } from 'lodash';
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { library } from "@fortawesome/fontawesome-svg-core";
import { faExternalLinkAlt } from "@fortawesome/free-solid-svg-icons";

import { formatDefaultCurrency } from '../../../utils/format';

library.add(faExternalLinkAlt);

const COLORS = ['#003f5c', '#0088FE', '#FF8042', '#00C49F', '#f5222d'];
const NAME_MAPING = [
  { name: 'At Min', key: 'atMin' },
  { name: 'At Lowest', key: 'atLowest' },
  { name: 'At Max', key: 'atMax' },
  { name: 'Need Min/Max', key: 'minMaxRequired' },
  { name: 'At Best', key: 'atBest' },
  { name: 'Errors', key: 'errors' },
]

const EXTRA_DATA = [
  { name: 'Need Min/Max', key: 'minMaxRequired' },
  { name: 'Total Repriced', key: 'totalSkusReprice' },
  { name: 'Total Products', key: 'totalProducts' },
]

const { RangePicker } = DatePicker;

class Settings extends React.Component {
  state = {
    showSyncSpin: false,
    selectedPeriod: 'weekly',
    quarterValue: 'q1',
    isOpenForYear: false,
    groupPeriod: 'day',
    yearValue: null,
    dailyValue: null,
    weeklyValue: null,
    monthlyValue: null,
    defaultValueForMonth: moment(),
    isOpenForQuarter: false,
    yearValueWithQuarter: null,
    startDate: moment().subtract(1, 'week').subtract(1, 'day').format(),
    endDate: moment().subtract(1, 'day').format()
  }

  getGraphData = () => {
    const { startDate, endDate } = this.state;
    this.props.getDailyHistoriesGraphData(startDate, endDate).then(() => {
      const { graphData } = this.props.Dashboard;
      const { aggregateStats } = graphData;

      const {
        combinedRepricedProducts,
        combinedTotalBuyBoxWinner,
        combinedTotalEligibleBuyBoxWinner,
        combinedLessThan6BuyBoxWinner,
        combinedBetween6And15BuyBoxWinner,
        combinedBetween15And24BuyBoxWinner
      } = aggregateStats;

      this.setState({
        aggregateStatList: [
          { name: 'Total Repriced Products', value: combinedRepricedProducts},
          { name: 'Total Eligible For Buy Box', value: combinedTotalEligibleBuyBoxWinner},
          { name: 'Total Buy Box Winners', value: combinedTotalBuyBoxWinner},
          { name: 'Total Buy Box Winners (<6h/d)', value: combinedLessThan6BuyBoxWinner},
          { name: 'Total Buy Box Winners (6h-15h/d)', value: combinedBetween6And15BuyBoxWinner},
          { name: 'Total Buy Box Winners (>15h/d)', value: combinedBetween15And24BuyBoxWinner},
        ]
      });
    });
  }

  componentDidMount() {
    this.props.isDataSynced()
      .then(() => {
        if (this.props.Setting.dataSynced === true) {
          this.getGraphData();
          this.props.getAllProductStats({ userId: this.props.currentUser.id});
          this.props.getSaleStats();
        } else if (this.props.Setting.dataSynced === false) {
          this.setState({ showSyncSpin: true });
        }
      });
  }

  setCustomPeriod = (customPeriod) => {
    const startDate = moment(customPeriod[0]).format();
    const endDate = moment(customPeriod[1]).format();
    this.setState({ startDate, endDate });

    setTimeout(() => (this.getGraphData()), 0);
  }

  render() {
    const { aggregateStatList } = this.state;
    const { showSyncSpin } = this.state;
    const { allProductStat, fetching } = this.props.Products;
    const { graphData, saleStats, fetchingSaleGraph } = this.props.Dashboard;
    const { graphResult } = graphData || {};
    const { totalSkusReprice, totalProducts, minMaxRequired, ...rest }  = allProductStat || {};

    const data = Object.keys(rest).map((key) => ({
      key,
      value: allProductStat[key]
    }));

    const extra = { totalProducts,  minMaxRequired, totalSkusReprice };
    const extraData = Object.keys(extra).map((key) => ({
      key,
      value: extra[key]
    }));

    return (
      <div id='mainDivForRepriceModule' style={{ height: '100%', marginLeft: '-20px', marginRight: '-20px' }}>
        <Spin
          style={{ color: 'red', fontSize: 16 }}
          tip="We are setting up Repricer's Data. It may take up to 30 minutes. Please come back later."
          spinning={showSyncSpin}
          indicator={<div style={{ margin: '-60px' }} ><Icon type="info-circle" style={{ fontSize: 60, color: 'red' }} /></div>}>

          <Spin spinning={this.props.Dashboard.fetching || fetching || fetchingSaleGraph} tip="Loading..." indicator={<Icon type="loading" style={{ fontSize: 24 }} spin />}>
            <div style={{ height: '100%', padding: '10px', marginBottom: '10px' }}>
              <Row style={{ marginTop: 5, backgroundColor: '#f5f7fa', height: '50%' }}>
                <Col span={17} style={{ height: '100%', paddingRight: '10px' }}>
                  <Card
                    id='reprice-dashboard-buybox-graph'
                    style={{ height: '100%' }}
                    extra={[
                      <RangePicker
                        key='rangeSelector'
                        defaultValue={[moment().subtract(1, 'week').subtract(1, 'day'), moment().subtract(1, 'day')]}
                        allowClear={false}
                        size='small'
                        onChange={this.setCustomPeriod}
                        style={{ width: 240, marginRight: 5 }}
                      />
                    ]}>
                    <ResponsiveContainer width='100%' height='100%'>
                      <ComposedChart
                        data={graphResult}>
                        <XAxis
                          dataKey="createdAt"
                          tickFormatter={(createdAt) => moment(createdAt).format('MMM DD')}
                        />
                        <YAxis />
                        <Tooltip labelFormatter={(createdAt) => moment(createdAt).format('LL')} />
                        <Legend />
                        <Bar stackId='1' name='BuyBox Winner < 6h/d' dataKey='lessThan6BuyBoxWinner' barSize={40} fill='#2196F3' />
                        <Bar stackId='1' name='BuyBox Winner 6-15/d' dataKey='between6And15BuyBoxWinner' barSize={40} fill='#009688' />
                        <Bar stackId='1' name='BuyBox Winner > 15/d' dataKey='between15And24BuyBoxWinner' barSize={40} fill='#E91E63' />
                        <Line dot={false} strokeWidth='2' name='Total Repriced Products' dataKey='repricedProducts' stroke='#444e86' />
                        <Line dot={false} strokeWidth='2' name='Eligible for BuyBox' dataKey='totalEligibleBuyBox' stroke='#955196' />
                        <Line dot={false} strokeWidth='2' name='BuyBox Winners' dataKey='totalBuyBoxWinner' stroke='#ffa600' />
                      </ComposedChart>
                    </ResponsiveContainer>
                  </Card>
                </Col>
                <Col span={7} style={{ background: 'white', height: '100%' }}>
                  <div id='reprice-dashboard-card-body' style={{ height: '100%' }}>
                    <Card style={{ height: '100%' }}>
                      <List
                        dataSource={aggregateStatList}
                        renderItem={item => (
                          <List.Item>
                            <span>
                              <strong style={{ fontSize: '17px', color: '#2fb4de' }}> {item.value} </strong>{item.name}
                            </span>
                          </List.Item>
                        )}
                      />
                    </Card>
                  </div>
                </Col>
              </Row>
              < Row style={{ marginTop: 5, height: '50%' }}>
                <Col span={12} style={{ paddingRight: '10px', height: '100%' }}>
                  <div id='reprice-dashboard-card-body' style={{ height: '100%' }}>
                    <Card style={{ height: '100%' }}>
                      <div style={{ display: 'flex', height: '100%' }}>
                        <div style={{ width: '50%' }}>
                          <List
                            dataSource={[...extraData, ...data]}
                            renderItem={({ key, value }) => (
                              <List.Item>
                                <div
                                  onClick={() => (key == 'errors' && window.open('/react/reprice/products?error=true'))}
                                  style={{
                                    display: 'flex',
                                    width: '100%',
                                    justifyContent: 'space-between',
                                    cursor: key == 'errors' && 'pointer'
                                  }}>
                                  <div>
                                    {data.some(x => x.key == key) ? NAME_MAPING.find(x => x.key == key).name : EXTRA_DATA.find(x => x.key == key).name}
                                    {' '}
                                    {key == 'errors'
                                      && (
                                        <AntTooltip title='Go to error Products'>
                                          <FontAwesomeIcon icon='external-link-alt' />
                                        </AntTooltip>
                                      )
                                    }
                                  </div>
                                  <div>
                                    <strong style={{ fontSize: '14px', color: '#2fb4de' }}> {value} {data.some(x => x.key == key) ? `(${round((value / totalSkusReprice) * 100, 2)}%)` : ''} </strong>
                                  </div>
                                </div>
                              </List.Item>
                            )}
                          />
                        </div>
                        <div style={{ width: '50%' }}>
                        <ResponsiveContainer width='100%' height='100%'>
                          <PieChart>
                            <Legend
                              formatter={(value, { payload }) => NAME_MAPING.find(x => x.key == payload.key).name}
                            />
                            <Tooltip
                              formatter={(value, name, { payload }) => [`${round((value / totalSkusReprice) * 100, 2).toString().replace('NaN', 0)}%`, NAME_MAPING.find(x => x.key == payload.key).name]}
                            />
                            <Pie
                              data={data}
                              onClick={({ key }) => (key == 'errors' && window.open('/react/reprice/products?error=true'))}
                              fill="#8884d8"
                              dataKey="value">
                              {data.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} label />)}
                            </Pie>
                          </PieChart>
                        </ResponsiveContainer>
                        </div>
                      </div>
                    </Card>
                  </div>
                </Col>
                <Col span={12} style={{ height: '100%' }}>
                  <Card id='reprice-dashboard-sale-chart' style={{ height: '100%' }}>
                    <ResponsiveContainer width='100%' height='100%'>
                      <ComposedChart
                        margin={{ left: 20 }}
                        data={saleStats}>
                        <XAxis
                          dataKey='date'
                          tickFormatter={(date) => moment(date, 'YYYY-MM-DD').format('MMM DD')}
                        />
                        <YAxis
                          yAxisId='amount'
                          tickFormatter={(price) => formatDefaultCurrency({ value: price })}
                        />
                        <YAxis
                          yAxisId='percentage'
                          orientation='right'
                          tickFormatter={(percentage) => `${percentage}%`}
                        />
                        <Tooltip formatter={(value, name) => [name == 'Profit Margin' ? `${Math.round(value)}%` : formatDefaultCurrency({ value }), name]} />
                        <Legend />
                        <Area yAxisId='amount' name='Total Net Profit' dataKey='total_net_profit' stackId='1' stroke='#8884d8' fill='#8884d8' />
                        <Line yAxisId='amount' name='Total Sale Amount' dot={false} strokeWidth='2' dataKey='total_sale_amount' stroke='#ff7300' />
                        <Line yAxisId='percentage' name='Profit Margin' dot={false} strokeWidth='2' dataKey='percentage_profit' stroke='#00C49F' />
                      </ComposedChart>
                    </ResponsiveContainer>
                  </Card>
                </Col>
              </Row>
            </div>
          </Spin>
        </Spin>
      </div>
    )
  }
}

export default Settings;
