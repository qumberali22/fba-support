import React from 'react';
import { Icon, PageHeader, DatePicker, Spin } from 'antd';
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
          borderRadius: 1,
          stacking: 'normal',
          pointWidth: 13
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
          name: 'Less Than 6Hour Buy Box Winner',
          color: '#16AA3A',
          data: [],
        }, {
          type: 'column',
          name: 'Between 6Hour & 15Hour Buy Box Winner',
          color: '#1679C1',
          data: [],
        }, {
          type: 'column',
          name: 'Between 15Hour & 24Hour BuyBox Winner',
          color: '#FA870C',
          data: [],
        }, {
          type: 'line',
          name: 'Repriced Products',
          data: [],
          color: '#E9AD02',
          marker: {
            lineWidth: 2,
            lineColor: Highcharts.getOptions().colors[2],
            fillColor: 'white'
          },
          // yAxis: 1
        },{
          type: 'line',
          name: 'Buy Box Winner',
          data: [],
          color: '#26292A',
          marker: {
            lineWidth: 2,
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

  componentDidMount() {
    const { startDate, endDate } = this.state;
    this.props.getDailyHistoriesGraphData(startDate, endDate).then(() => {
      const { graphData } = this.props.Dashboard;
      const { allRepricedProducts, allTotalBuyBoxWinner, allLessThan6BuyBoxWinner, allBetween6And15BuyBoxWinner, allBetween15And24BuyBoxWinner } = graphData;
      this.setState({
        chartOptions: {
          series: [
            { data: allLessThan6BuyBoxWinner, name: 'Less Than 6Hour Buy Box Winner', dataGrouping: DATA_GROUPING , color: '#FA870C' },
            { data: allBetween6And15BuyBoxWinner, name: 'Between 6Hour & 15Hour Buy Box Winner', dataGrouping: DATA_GROUPING, color: '#16AA3A' },
            { data: allBetween15And24BuyBoxWinner, name: 'Between 15Hour & 24Hour BuyBox Winner', dataGrouping: DATA_GROUPING, color: '#D837FF' },
            { data: allRepricedProducts, name: 'Repriced Products', dataGrouping: DATA_GROUPING, color: '#1679C1' },
            { data: allTotalBuyBoxWinner, name: 'Buy Box Winner', dataGrouping: DATA_GROUPING, color: '#CF191A' },
          ]
        }
      });
    });
  }
 
  setCustomPeriod = (customPeriod) => {
    const startDate = moment(customPeriod[0]).format();
    const endDate = moment(customPeriod[1]).format();
    this.setState({
      startDate,
      endDate
    });

    this.props.getDailyHistoriesGraphData(startDate, endDate).then(() => {
      const { graphData } = this.props.Dashboard;
      const { allRepricedProducts, allTotalBuyBoxWinner, allLessThan6BuyBoxWinner, allBetween6And15BuyBoxWinner, allBetween15And24BuyBoxWinner } = graphData;
      this.setState({
        chartOptions: {
          series: [
            { data: allLessThan6BuyBoxWinner, name: 'Less Than 6Hour Buy Box Winner', dataGrouping: DATA_GROUPING, color: '#FA870C' },
            { data: allBetween6And15BuyBoxWinner, name: 'Between 6Hour & 15Hour Buy Box Winner', dataGrouping: DATA_GROUPING, color: '#16AA3A' },
            { data: allBetween15And24BuyBoxWinner, name: 'Between 15Hour & 24Hour BuyBox Winner', dataGrouping: DATA_GROUPING, color: '#D837FF' },
            { data: allRepricedProducts, name: 'Repriced Products', dataGrouping: DATA_GROUPING, color: '#1679C1' },
            { data: allTotalBuyBoxWinner, name: 'Buy Box Winner', dataGrouping: DATA_GROUPING, color: '#CF191A' },
          ]
        }
      });
    });
  }

  render() {
    const { chartOptions } = this.state;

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
            <HighchartsReact
              highcharts={Highcharts}
              options={chartOptions}
              constructorType='stockChart'
            />
          </div>
        </Spin>
      </div>
    )
  }
}

export default Settings;
