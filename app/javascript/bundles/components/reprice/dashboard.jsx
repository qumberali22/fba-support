import React from 'react';
import { Icon, PageHeader, DatePicker, Spin, Row, Col, List, Card } from 'antd';
import Highcharts from 'highcharts/highstock'
import HighchartsReact from 'highcharts-react-official'

const { RangePicker } = DatePicker;

const DATA_GROUPING = { forced: true ,units: [['day', [1]]] };

class Settings extends React.Component {
  state = {
    chartOptions: {
      title: {
        text: ''
      },
      tooltip: {
        shared: true,
        split:false,
        valueDecimals: 0,
        useHTML: true,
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
          stacking: 'normal',
          dataLabels: {
              enabled: true,
              color: 'white',
              style: {
                'font-family': 'initial',
              }
          }
        },
        line: {
          dataLabels: {
            enabled: true,
            color: 'black',
            style: {
              'font-family': 'initial',
            }
        }
        }
      },
      xAxis: {
        type: 'datetime',
        dateTimeLabelFormats: {
          day: '%b %e',
          week: '%e. %b',
          month: '%b \'%y'
        },
        events: {
          setExtremes: (e) => {
            $.each(this.series, (index, obj) => {
              obj.options.dataGrouping.units = [['day', [1]]];
            });
          }
        }
      },
      yAxis:
      [{
        className: 'highcharts-color-0',
        title: {
          text: 'Uints'
        },
        opposite: false
      }],
      series: [
        {
          type: 'column',
          name: 'Total Buy Box Winners (<6h/d)',
          color: '#f2b720',
          data: [],
        }, {
          type: 'column',
          name: 'Total Buy Box Winners (6h-15h/d)',
          color: '#3fc829',
          data: [],
        }, {
          type: 'column',
          name: 'Total Buy Box Winners (>15h/d)',
          color: '#36d7b0',
          data: [],
        }, {
          type: 'line',
          name: 'Total Repriced Products',
          data: [],
          color: '#fc7a1d',
          marker: {
            lineWidth: 5,
            fillColor: 'white'
          },
        },{
          type: 'line',
          name: 'Total Buy Box Winners',
          data: [],
          color: '#ff2a2a',
          marker: {
            lineWidth: 5,
          },
        }, {
          type: 'line',
          name: 'Total Eligible For Buy Box',
          data: [],
          color: '#f833d8',
          marker: {
            lineWidth: 5,
          },
        }
      ],
      credits: {
        enabled: false
      }
    },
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
      const { allRepricedProducts, allTotalEligibleBuyBoxWinner, allTotalBuyBoxWinner, allLessThan6BuyBoxWinner, allBetween6And15BuyBoxWinner, allBetween15And24BuyBoxWinner, aggregateStats } = graphData;

      const {
        combinedRepricedProducts,
        combinedTotalBuyBoxWinner,
        combinedTotalEligibleBuyBoxWinner,
        combinedLessThan6BuyBoxWinner,
        combinedBetween6And15BuyBoxWinner,
        combinedBetween15And24BuyBoxWinner
      } = aggregateStats;

      this.setState({
        chartOptions: {
          series: [
            { data: allLessThan6BuyBoxWinner, name: 'Total Buy Box Winners (<6h/d)', dataGrouping: DATA_GROUPING},
            { data: allBetween6And15BuyBoxWinner, name: 'Total Buy Box Winners (6h-15h/d)', dataGrouping: DATA_GROUPING },
            { data: allBetween15And24BuyBoxWinner, name: 'Total Buy Box Winners (>15h/d)', dataGrouping: DATA_GROUPING },
            { data: allRepricedProducts, name: 'Total Repriced Products', dataGrouping: DATA_GROUPING },
            { data: allTotalBuyBoxWinner, name: 'Total Buy Box Winners', dataGrouping: DATA_GROUPING },
            { data: allTotalEligibleBuyBoxWinner, name: 'Total Eligible For Buy Box', dataGrouping: DATA_GROUPING },
          ]
        },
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
    const { chartOptions, aggregateStatList } = this.state;
    const { showSyncSpin } = this.state;

    return (
      <div id='mainDivForRepriceModule' style={{ height: '100%', marginLeft: '-20px', marginRight: '-20px' }}>
      <Spin
        style={{ color: 'red', fontSize: 16 }}
        tip="We are setting up Repricer's Data. It may take up to 30 minutes. Please come back later."
        spinning={showSyncSpin}
        indicator={<div style={{margin: '-60px'}} ><Icon type="info-circle" style={{ fontSize: 60, color: 'red' }} /></div>}
      >
      
        <Spin spinning={this.props.Dashboard.fetching} tip="Loading..." indicator={<Icon type="loading" style={{ fontSize: 24 }} spin />}>
          <PageHeader
            style={{ height: '54px' }}
            title='Reprice -> Dashboard'
            extra={[
              <RangePicker
                key='rangeSelector'
                defaultValue={[moment().subtract(1, 'week').subtract(1, 'day'), moment().subtract(1, 'day')]}
                allowClear={false}
                onChange={this.setCustomPeriod}
                style={{ width: 240, marginRight: 5 }}
              />
            ]}
          />
          <div style={{ height: 'calc(100% - 55px)', padding: '10px', marginBottom: '10px' }}>
            < Row style={{ marginTop: 5, backgroundColor: '#f5f7fa', height: '100%' }}>
              <Col span={17} style={{ paddingRight: '10px', height: '100%'}}>
                <Card>
                  <HighchartsReact
                    highcharts={Highcharts}
                    options={chartOptions}
                    constructorType='stockChart'
                  />
                </Card>
              </Col>
              <Col span={7} style={{ background: 'white', height: '400px' }}>
                <Card style={{ height: '450px'}}>
                  <List
                    dataSource={aggregateStatList}
                    renderItem={item => (
                      <List.Item>
                        <span>
                          <strong style={{ fontSize: '27px', color: '#2fb4de' }}> {item.value} </strong>{item.name}
                        </span>
                      </List.Item>
                    )}
                  />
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
