import React from 'react';
import { Icon, PageHeader, DatePicker, Spin, Row, Col, List, Statistic } from 'antd';
import Highcharts from 'highcharts/highstock'
import HighchartsReact from 'highcharts-react-official'

const { RangePicker } = DatePicker;

const DATA_GROUPING = { forced: true ,units: [['day', [1]]] };

class Settings extends React.Component {
  state = {
    chartOptions: {
      title: {
        text: 'Daily Histories Chart'
      },
      tooltip: {
        shared: true,
        split:false,
        valueDecimals: 0,
        useHTML: true,
        // formatter: function () {
        //   const formats = {
        //     hour: '%A, %b %e, %H:%M',
        //     day: '%A, %b %e, %Y',
        //     week: 'Week from %A, %b %e, %Y',
        //     month: '%B %Y',
        //     year: '%Y'
        //   };

        //   let totalSale = 0;
        //   let formatedString = '';
        //   $.each(this.points, (index, point) => {
        //     const seriesName = point.series.name;
        //     const seriesType = point.series.type;
        //     const value = point.y;
        //     if (seriesType === 'line') {
        //       formatedString = `${formatedString} ${seriesName}: <b> ${value} </b> <br/>`;
        //     } else {
        //       totalSale += value;
        //       formatedString = `${formatedString} ${seriesName}: <b> $${value.toFixed(2)} </b> <br/>`;
        //     }
        //   });

        //   const unit = $('input[name=frequency]:checked').val();
        //   const dateString = `<br/> <hr/> <b> ${Highcharts.dateFormat(formats[unit], this.x)} </b>`;

        //   const saleString = `Total Sale: <b> $${totalSale.toFixed(2)} </b> <br/> <br/>`;

        //   return `${saleString} ${formatedString}  ${dateString}`;
        // },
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
              color: 'white'
          }
        },
        line: {
          dataLabels: {
            enabled: true,
            color: 'black'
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
      // [{
      //   className: 'highcharts-color-0',
      //   title: {
      //     text: 'Uints'
      //   },
      //   opposite: false
      // }, {
      //   className: 'highcharts-color-1',
      //   opposite: true,
      //   title: {
      //     text: 'Unit'
      //   }
      // }],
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
            lineWidth: 4,
            lineColor: Highcharts.getOptions().colors[2],
            fillColor: 'white'
          },
          // yAxis: 1
        },{
          type: 'line',
          name: 'Buy Box Winners',
          data: [],
          color: '#ff2a2a',
          marker: {
            lineWidth: 5,
            lineColor: Highcharts.getOptions().colors[2],
            fillColor: 'white'
          },
          // yAxis: 1
        }
      ],
      credits: {
        enabled: false
      }
    },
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
      const { allRepricedProducts, allTotalBuyBoxWinner, allLessThan6BuyBoxWinner, allBetween6And15BuyBoxWinner, allBetween15And24BuyBoxWinner } = graphData;
      this.setState({
        chartOptions: {
          series: [
            { data: allLessThan6BuyBoxWinner, name: 'Total Buy Box Winners (<6h/d)', dataGrouping: DATA_GROUPING},
            { data: allBetween6And15BuyBoxWinner, name: 'Total Buy Box Winners (6h-15h/d)', dataGrouping: DATA_GROUPING },
            { data: allBetween15And24BuyBoxWinner, name: 'Total Buy Box Winners (>15h/d)', dataGrouping: DATA_GROUPING },
            { data: allRepricedProducts, name: 'Total Repriced Products', dataGrouping: DATA_GROUPING },
            { data: allTotalBuyBoxWinner, name: 'Buy Box Winners', dataGrouping: DATA_GROUPING },
          ]
        }
      });
    });
  }

  componentDidMount() {
    this.getGraphData();
  }
 
  setCustomPeriod = (customPeriod) => {
    const startDate = moment(customPeriod[0]).format();
    const endDate = moment(customPeriod[1]).format();
    this.setState({ startDate, endDate });

    this.getGraphData();
  }

  render() {
    const { chartOptions } = this.state;

    const data = [
      { name: 'Total Repriced Products', value: 100},
      { name: 'Buy Box Winners', value: 70},
      { name: 'Total Buy Box Winners (<6h/d)', value: 30},
      { name: 'Total Buy Box Winners (6h-15h/d)', value: 25},
      { name: 'Total Buy Box Winners (>15h/d)', value: 15},
    ];

    return (
      <div id='mainDivForRepriceModule' style={{ height: 'calc(100% - 43px)', marginLeft: '-20px', marginRight: '-20px' }}>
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
          <div style={{ height: '100%', padding: '10px', marginBottom: '10px' }}>

          < Row style={{ marginTop: 5 }}>
              <Col span={14}>
                <HighchartsReact
                  highcharts={Highcharts}
                  options={chartOptions}
                  constructorType='stockChart'
                />
              </Col>
              <Col span={1}></Col>
              <Col span={9} style={{ background: 'white', height: '400px' }}>
                <List
                  bordered
                  dataSource={data}
                  renderItem={item => (
                    <List.Item>
                      <span>
                        <Statistic title="" value={item.value} />
                        {item.name}
                      </span>
                    </List.Item>
                  )}
                />
              </Col>
            </Row>
          </div>
        </Spin>
      </div>
    )
  }
}

export default Settings;
