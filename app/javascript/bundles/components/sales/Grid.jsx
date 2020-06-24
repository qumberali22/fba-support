import PropTypes from 'prop-types';
import React from 'react';
import { round, find, isEmpty } from 'lodash';
import moment from 'moment';
import { Tooltip, Spin, Badge, Pagination, Skeleton, Modal, Icon, Typography, PageHeader, InputNumber, Input, Row, Col, List, Select, Checkbox, Button, Table, DatePicker } from 'antd';
import ReactOnRails from 'react-on-rails';
import axios from 'axios';
import Highcharts from 'highcharts/highstock'
import HighchartsReact from 'highcharts-react-official'
import { AgGridReact } from 'ag-grid-react';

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
    const { groupPeriod } = this.state;
    const { getProducts, getGraphAndAggregateData, fetchVendorNames } = this.props;
    const startDate = moment().startOf('month').format('DD/MM/YYYY')
    const endDate = moment().endOf('month').format('DD/MM/YYYY')
    this.setState({
      startDate,
      endDate
    });

    getGraphAndAggregateData(startDate, endDate).then(() => {
      const { graph_data } = this.props;
      const {total_sale_cost_price, total_net_profit, total_amazon_fee, total_taxes, total_promotions, total_sale_amount, total_orders, total_other_finances, total_units_sold, refund_sale, refund_units, total_refund_sale_cost_price} = graph_data;
      this.setState({
        chartOptions: {
          series: [
            { data: total_sale_cost_price, name: 'Total Cost Price', color: '#1679C1' },
            { data: total_amazon_fee, name: 'Total Amazon Fees', color: '#CF191A'},
            { data: total_promotions, name: 'Total Promotions Amount', color: '#FA870C'},
            { data: total_net_profit, name: 'Net Profit', color: '#16AA3A'},
            { data: total_taxes, name: 'Total Taxes', color: '#D837FF'},
            { data: total_other_finances, name: 'Others', color: '#965B33'},
            { data: total_orders, name: 'Total Orders', color: '#E9AD02'},
            { data: total_units_sold, name: 'Units Sold', color: '#26292A'},
            { data: refund_sale, name: 'Sale Refunded', color: '#23b7e5'},
            { data: refund_units, name: 'Units Refunded', color: '#8085e8'},
            { data: total_refund_sale_cost_price, name: 'Total Cost Refunded', color: '#D68910'}
          ]
        }
      });
    });
    getProducts(startDate,endDate).then(() => {
      fetchVendorNames();
    });
  }

  formatAmount = (amount) => {
    let value = 'N/A';
    if (amount || amount === 0) {
      value = round(amount, 2).toFixed(2);
      value = `$${value}`;
    }
    return value;
  }

  formatPercent = (amount) => {
    let value = 'N/A';
    if (amount || amount === 0) {
      value = round(amount, 2).toFixed(2);
      value = `${value}%`;
    }
    return value;
  }

  state = {
    chartOptions: {
      title: {
        text: 'Sales chart'
      },
      tooltip: {
        shared: true,
        split:false,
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
        },
        events: {
          setExtremes: (e) => {
            $.each(this.series, (index, obj) => {
              obj.options.dataGrouping.units = [['day', [1]]];
            });
          }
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
          name: 'Net Profit',
          color: '#16AA3A',
          data: [],
          stack: 'sale'
        }, {
          type: 'column',
          name: 'Total Cost Price',
          data: [],
          color: '#1679C1',
          stack: 'sale'
        }, {
          type: 'column',
          name: 'Total Promotions Amount',
          color: '#FA870C',
          data: [],
          stack: 'sale'
        }, {
          type: 'column',
          name: 'Total Amazon Fees',
          color: '#CF191A',
          data: [],
          stack: 'sale'
        }, {
          type: 'column',
          name: 'Total Taxes',
          data: [],
          color: '#D837FF',
          stack: 'sale'
        },
        {
          type: 'column',
          name: 'Others',
          data: [],
          color: '#965B33',
          stack: 'sale'
        },
        {
          type: 'line',
          name: 'Total Orders',
          data: [],
          color: '#E9AD02',
          marker: {
            lineWidth: 2,
            lineColor: Highcharts.getOptions().colors[2],
            fillColor: 'white'
          },
          yAxis: 1
        },
        {
          type: 'line',
          name: 'Units Sold',
          data: [],
          color: '#26292A',
          marker: {
            lineWidth: 2,
            lineColor: Highcharts.getOptions().colors[2],
            fillColor: 'white'
          },
          yAxis: 1
        },
        {
          type: 'column',
          name: 'Sale Refunded',
          data: [],
          color: '#23b7e5',
          stack: 'sale'
        },
        {
          type: 'line',
          name: 'Units Refunded',
          data: [],
          color: '#8085e8',
          stack: 'sale',
          yAxis: 1
        },
        {
          type: 'column',
          name: 'Total Cost Refunded',
          data: [],
          color: '#D68910',
          stack: 'sale'
        },
      ]
    },
    selectedPeriod: 'monthly',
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
    startDate: '',
    endDate: '',
  }

  isVendorAvailable = false;
  unshiftedItem = {};

  columnDefinitions = [
    {
      headerName: 'Title',
      field: 'item_name',
      width: 350,
      sortable: false,
      pinned: 'left',
      cellRenderer: ({ data, value }) => {
        const { small_image } = data;
        return `<img style='margin-right:10px' width='30px' height='30px' src='${(small_image && small_image.length) ? small_image : '/assets/no-image.png'}' />${value}`;
      }
    }, {
      headerName: 'ASIN',
      field: 'asin',
      width: 130,
      sortable: false,
     }, {
      headerName: 'Seller SKU',
      field: 'sku',
      width: 130,
      sortable: false,
      cellRenderer: ({ value }) => {
        return (value || 'N/A');
      }
    }, {
      headerName: 'Quantity',
      children: [
        {
          headerName: 'Available',
          field: 'fulfillable_quantity',
          width: 120,
          sortable: false,
          cellRenderer: ({ value }) => {
            if (value || value === 0){
              return value;
            }
            return 'N/A'
          }
        },
      ]
    },
    {
      headerName: 'Units',
      children: [{
          headerName: 'Sold',
          field: 'sold_units',
          width: 90,
          sortable: false,
          cellRenderer: ({ value }) => {
            if (value || value === 0){
              return value;
            }
            return 'N/A'
          }
        }, {
          headerName: 'Refunded',
          field: 'refund_units',
          width: 110,
          sortable: false,
          cellRenderer: ({ value }) => {
            if (value || value === 0){
              return value;
            }
            return 'N/A'
          }
        }
      ]
    },{
      headerName: 'Cost',
      children: [
        {
          headerName: 'Total',
          field: 'total_cost',
          width: 90,
          sortable: false,
          cellRenderer: (params) => this.formatAmount(params.value)
        },
        {
          headerName: 'Refunded',
          field: 'total_refund_cost',
          width: 110,
          sortable: false,
          cellRenderer: (params) => this.formatAmount(params.value)
        }
      ]
    },
    {
      headerName: 'Sale',
      children: [{
        headerName: 'Total',
        field: 'sold_amount_for_sales',
        width: 90,
        sortable: false,
        cellRenderer: (params) => this.formatAmount(params.value)
      }, {
        headerName: 'Refunded',
        field: 'refund_sales',
        width: 110,
        sortable: false,
        cellRenderer: (params) => this.formatAmount(params.value)
      }
      ]
    }, {
      headerName: 'Total Fees',
      field: 'total_fees',
      width: 150,
      sortable: false,
      cellRenderer: (params) => {
        const value = Math.abs(params.value);
        return this.formatAmount(value);
      }
    }, {
      headerName: 'Promos',
      field: 'promotions',
      width: 110,
      sortable: false,
      cellRenderer: (params) => this.formatAmount(params.value)
    }, {
      headerName: 'Others',
      field: 'others',
      width: 100,
      sortable: false,
      cellRenderer: (params) => this.formatAmount(params.value)
    }, {
      headerName: 'Profit',
      field: 'percentage_profit',
      width: 100,
      sortable: false,
      cellRenderer: (params) => this.formatPercent(params.value)
    }, {
      headerName: 'ROI',
      width: 120,
      field: 'return_on_investment',
      sortable: false,
      cellRenderer: (params) => this.formatPercent(params.value)
    }
  ];

  onPageSizeChange = (current, pageSize) => {
    const { startDate, endDate } = this.state;
    const { setPageNumber, setPageSize, getProducts } = this.props;

    setPageNumber(1);
    setPageSize(pageSize);
    getProducts(startDate, endDate);
  }

  onPageChange = (pageNumber) => {
    const { startDate, endDate } = this.state;
    const { setPageNumber, getProducts } = this.props;
    setPageNumber(pageNumber);
    getProducts(startDate, endDate);
  }

  onSortChange = (params) => {
    const { startDate, endDate } = this.state;
    const { setSortOptions, getProducts } = this.props;
    const sort = params.api.getSortModel();
    let sortOptions = {};
    if (sort.length > 0) {
      sort.forEach(({ colId, sort }) => {
        sortOptions[colId] = sort
      });
    }

    setSortOptions(sortOptions);
    getProducts(startDate,endDate);
  }

  onFilterChange = (params) => {
    const { startDate, endDate } = this.state;
    const { setPageNumber, setGridFilters, getProducts } = this.props;
    let filters = params.api.getFilterModel();
    filters = Object.keys(filters).map((key) => {
      let { values } = filters[key];
      if (values.length !== 0) {
        return {
          field: key,
          operator: 'in',
          value: values
        }
      }
    });
    filters = filters.filter((filter) => {
      return filter && filter.value;
    });
    setGridFilters(filters);
    setPageNumber(1);
    getProducts(startDate, endDate);
  }

  refreshGrid = () => {
    const { startDate, endDate } = this.state;
    const { getProducts } = this.props;
    getProducts(startDate, endDate);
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
    const { graph_data } = this.props;
    const {total_sale_cost_price, total_amazon_fee, total_net_profit, total_taxes, total_promotions, total_sale_amount, total_orders, total_other_finances, total_units_sold, refund_sale, refund_units, total_refund_sale_cost_price} = graph_data;
    this.setState({
      groupPeriod,
      chartOptions: {
        series: [
          { data: total_sale_cost_price, name: 'Total Cost Price', color: '#1679C1', dataGrouping: { forced: true ,units: [[groupPeriod, [1]]] } },
          { data: total_amazon_fee, name: 'Total Amazon Fees', color: '#CF191A',dataGrouping: { forced: true ,units: [[groupPeriod, [1]]] }  },
          { data: total_promotions, name: 'Total Promotions Amount', color: '#FA870C',dataGrouping: { forced: true ,units: [[groupPeriod, [1]]] }  },
          { data: total_net_profit, name: 'Net Profit', color: '#16AA3A',dataGrouping: { forced: true ,units: [[groupPeriod, [1]]] }  },
          { data: total_taxes, name: 'Total Taxes', color: '#D837FF',dataGrouping: { forced: true ,units: [[groupPeriod, [1]]] }  },
          { data: total_other_finances, name: 'Others', color: '#965B33',dataGrouping: { forced: true ,units: [[groupPeriod, [1]]] }  },
          { data: total_orders, name: 'Total Orders', color: '#E9AD02',dataGrouping: { forced: true ,units: [[groupPeriod, [1]]] }  },
          { data: total_units_sold, name: 'Units Sold', color: '#26292A',dataGrouping: { forced: true ,units: [[groupPeriod, [1]]] }  },
          { data: refund_sale, name: 'Sale Refunded', color: '#23b7e5' ,dataGrouping: { forced: true ,units: [[groupPeriod, [1]]] }  },
          { data: refund_units, name: 'Units Refunded', color: '#8085e8' ,dataGrouping: { forced: true ,units: [[groupPeriod, [1]]] }  },
          { data: total_refund_sale_cost_price, name: 'Total Cost Refunded', color: '#D68910' ,dataGrouping: { forced: true ,units: [[groupPeriod, [1]]] }  }
        ]
      }
    });
  }

  selectPeriod = (selectedPeriod) => {
    this.setState({
      selectedPeriod,
      yearValue: null,
      yearValueWithQuarter: null,
      quarterValue: 'q1',
      dailyValue: null,
      weeklyValue: null,
      defaultValueForMonth: null,
      monthlyValue: null
    })
  }
  selectQuarterPeriod = (quarterPeriod) => {
    this.setState({ quarterPeriod })
  }

  setDailyOrWeeklyPeriod = (periodDate) => {
    const { selectedPeriod, groupPeriod } = this.state;
    const { getGraphAndAggregateData, getProducts, setPageNumber } = this.props;
    let startDate;
    let endDate;

    if (selectedPeriod === 'daily'){
      this.setState({dailyValue: periodDate});
      startDate = moment(periodDate).startOf('day').format('DD/MM/YYYY');
      endDate = moment(periodDate).endOf('day').format('DD/MM/YYYY');
      this.setState({
        startDate,
        endDate,
        groupPeriod: 'day'
      });


      getGraphAndAggregateData(startDate, endDate).then(() => {
        const { graph_data } = this.props;
        const {total_sale_cost_price, total_net_profit, total_amazon_fee, total_taxes, total_promotions, total_sale_amount, total_orders, total_other_finances, total_units_sold, refund_sale, refund_units, total_refund_sale_cost_price} = graph_data;

        this.setState({
          chartOptions: {
            series: [
              { data: total_sale_cost_price, name: 'Total Cost Price', color: '#1679C1', dataGrouping: { forced: true ,units: [['day', [1]]] } },
              { data: total_amazon_fee, name: 'Total Amazon Fees', color: '#CF191A',dataGrouping: { forced: true ,units: [['day', [1]]] }  },
              { data: total_promotions, name: 'Total Promotions Amount', color: '#FA870C',dataGrouping: { forced: true ,units: [['day', [1]]] }  },
              { data: total_net_profit, name: 'Net Profit', color: '#16AA3A',dataGrouping: { forced: true ,units: [['day', [1]]] }  },
              { data: total_taxes, name: 'Total Taxes', color: '#D837FF',dataGrouping: { forced: true ,units: [['day', [1]]] }  },
              { data: total_other_finances, name: 'Others', color: '#965B33',dataGrouping: { forced: true ,units: [['day', [1]]] }  },
              { data: total_orders, name: 'Total Orders', color: '#E9AD02',dataGrouping: { forced: true ,units: [['day', [1]]] }  },
              { data: total_units_sold, name: 'Units Sold', color: '#26292A',dataGrouping: { forced: true ,units: [['day', [1]]] }  },
              { data: refund_sale, name: 'Sale Refunded', color: '#23b7e5' ,dataGrouping: { forced: true ,units: [['day', [1]]] }  },
              { data: refund_units, name: 'Units Refunded', color: '#8085e8' ,dataGrouping: { forced: true ,units: [['day', [1]]] }  },
              { data: total_refund_sale_cost_price, name: 'Total Cost Refunded', color: '#D68910' ,dataGrouping: { forced: true ,units: [['day', [1]]] }  }
            ]
          }
        });
      });
    } else if (selectedPeriod === 'weekly') {
      this.setState({weeklyValue: periodDate});
      startDate = moment(periodDate).format('DD/MM/YYYY');
      endDate = moment(periodDate).add(6, 'days').format('DD/MM/YYYY');
      this.setState({
        startDate,
        endDate,
        groupPeriod: 'day'
      });
      getGraphAndAggregateData(startDate, endDate).then(() => {
        const { graph_data } = this.props;
        const {total_sale_cost_price, total_net_profit, total_amazon_fee, total_taxes, total_promotions, total_sale_amount, total_orders, total_other_finances, total_units_sold, refund_sale, refund_units, total_refund_sale_cost_price} = graph_data;
        this.setState({
          chartOptions: {
            series: [
              { data: total_sale_cost_price, name: 'Total Cost Price', color: '#1679C1', dataGrouping: { forced: true ,units: [['day', [1]]] } },
              { data: total_amazon_fee, name: 'Total Amazon Fees', color: '#CF191A',dataGrouping: { forced: true ,units: [['day', [1]]] }  },
              { data: total_promotions, name: 'Total Promotions Amount', color: '#FA870C',dataGrouping: { forced: true ,units: [['day', [1]]] }  },
              { data: total_net_profit, name: 'Net Profit', color: '#16AA3A',dataGrouping: { forced: true ,units: [['day', [1]]] }  },
              { data: total_taxes, name: 'Total Taxes', color: '#D837FF',dataGrouping: { forced: true ,units: [['day', [1]]] }  },
              { data: total_other_finances, name: 'Others', color: '#965B33',dataGrouping: { forced: true ,units: [['day', [1]]] }  },
              { data: total_orders, name: 'Total Orders', color: '#E9AD02',dataGrouping: { forced: true ,units: [['day', [1]]] }  },
              { data: total_units_sold, name: 'Units Sold', color: '#26292A',dataGrouping: { forced: true ,units: [['day', [1]]] }  },
              { data: refund_sale, name: 'Sale Refunded', color: '#23b7e5' ,dataGrouping: { forced: true ,units: [['day', [1]]] }  },
              { data: refund_units, name: 'Units Refunded', color: '#8085e8' ,dataGrouping: { forced: true ,units: [['day', [1]]] }  },
              { data: total_refund_sale_cost_price, name: 'Total Cost Refunded', color: '#D68910' ,dataGrouping: { forced: true ,units: [['day', [1]]] }  }
            ]
          }
        });
      });
    }
    setPageNumber(1);
    getProducts(startDate, endDate);
  }

  setWeeklyPeriod = (weeklyPeriod) => {
    console.log({ weeklyPeriod });
  }

  setMonthlyPeriod = (monthlyPeriod) => {
    const { groupPeriod } = this.state;
    const { getGraphAndAggregateData, getProducts, setPageNumber } = this.props;

    const startDate = moment(monthlyPeriod).startOf('month').format('DD/MM/YYYY')
    const endDate = moment(monthlyPeriod).endOf('month').format('DD/MM/YYYY')
    this.setState({
      startDate,
      endDate,
      groupPeriod: 'day'
    });

    getGraphAndAggregateData(startDate, endDate).then(() => {
      const { graph_data } = this.props;
      const {total_sale_cost_price, total_net_profit, total_amazon_fee, total_taxes, total_promotions, total_sale_amount, total_orders, total_other_finances, total_units_sold, refund_sale, refund_units, total_refund_sale_cost_price} = graph_data;
      this.setState({
        chartOptions: {
          series: [
            { data: total_sale_cost_price, name: 'Total Cost Price', color: '#1679C1', dataGrouping: { forced: true ,units: [['day', [1]]] } },
            { data: total_amazon_fee, name: 'Total Amazon Fees', color: '#CF191A',dataGrouping: { forced: true ,units: [['day', [1]]] }  },
            { data: total_promotions, name: 'Total Promotions Amount', color: '#FA870C',dataGrouping: { forced: true ,units: [['day', [1]]] }  },
            { data: total_net_profit, name: 'Net Profit', color: '#16AA3A',dataGrouping: { forced: true ,units: [['day', [1]]] }  },
            { data: total_taxes, name: 'Total Taxes', color: '#D837FF',dataGrouping: { forced: true ,units: [['day', [1]]] }  },
            { data: total_other_finances, name: 'Others', color: '#965B33',dataGrouping: { forced: true ,units: [['day', [1]]] }  },
            { data: total_orders, name: 'Total Orders', color: '#E9AD02',dataGrouping: { forced: true ,units: [['day', [1]]] }  },
            { data: total_units_sold, name: 'Units Sold', color: '#26292A',dataGrouping: { forced: true ,units: [['day', [1]]] }  },
            { data: refund_sale, name: 'Sale Refunded', color: '#23b7e5' ,dataGrouping: { forced: true ,units: [['day', [1]]] }  },
            { data: refund_units, name: 'Units Refunded', color: '#8085e8' ,dataGrouping: { forced: true ,units: [['day', [1]]] }  },
            { data: total_refund_sale_cost_price, name: 'Total Cost Refunded', color: '#D68910' ,dataGrouping: { forced: true ,units: [['day', [1]]] }  }
          ]
        }
      });
    });
    setPageNumber(1);
    getProducts(startDate,endDate);
  }


  setQuarterlyPeriod = (quarterlyPeriod) => {
    this.setState({yearValueWithQuarter :quarterlyPeriod, isOpenForQuarter: false});
    const { quarterValue, groupPeriod } = this.state;

    this.getGraphDataForYear(quarterValue, quarterlyPeriod);
  }

  setYearlyPeriod = (yearlyPeriod) => {
    this.setState({yearValue :yearlyPeriod, isOpenForYear: false, groupPeriod: 'month'});
    const { getGraphAndAggregateData, getProducts, setPageNumber } = this.props;

    const startDate = moment(yearlyPeriod).startOf('year').format('DD/MM/YYYY')
    const endDate = moment(yearlyPeriod).endOf('year').format('DD/MM/YYYY')
    this.setState({
      startDate,
      endDate
    });

    getGraphAndAggregateData(startDate, endDate).then(() => {
      const { graph_data } = this.props;
      const {total_sale_cost_price, total_net_profit, total_amazon_fee, total_taxes, total_promotions, total_sale_amount, total_orders, total_other_finances, total_units_sold, refund_sale, refund_units, total_refund_sale_cost_price} = graph_data;
      this.setState({
        chartOptions: {
          series: [
            { data: total_sale_cost_price, name: 'Total Cost Price', color: '#1679C1', dataGrouping: { forced: true ,units: [['month', [1]]] } },
            { data: total_amazon_fee, name: 'Total Amazon Fees', color: '#CF191A',dataGrouping: { forced: true ,units: [['month', [1]]] }  },
            { data: total_promotions, name: 'Total Promotions Amount', color: '#FA870C',dataGrouping: { forced: true ,units: [['month', [1]]] }  },
            { data: total_net_profit, name: 'Net Profit', color: '#16AA3A',dataGrouping: { forced: true ,units: [['month', [1]]] }  },
            { data: total_taxes, name: 'Total Taxes', color: '#D837FF',dataGrouping: { forced: true ,units: [['month', [1]]] }  },
            { data: total_other_finances, name: 'Others', color: '#965B33',dataGrouping: { forced: true ,units: [['month', [1]]] }  },
            { data: total_orders, name: 'Total Orders', color: '#E9AD02',dataGrouping: { forced: true ,units: [['month', [1]]] }  },
            { data: total_units_sold, name: 'Units Sold', color: '#26292A',dataGrouping: { forced: true ,units: [['month', [1]]] }  },
            { data: refund_sale, name: 'Sale Refunded', color: '#23b7e5' ,dataGrouping: { forced: true ,units: [['month', [1]]] }  },
            { data: refund_units, name: 'Units Refunded', color: '#8085e8' ,dataGrouping: { forced: true ,units: [['month', [1]]] }  },
            { data: total_refund_sale_cost_price, name: 'Total Cost Refunded', color: '#D68910' ,dataGrouping: { forced: true ,units: [['month', [1]]] }  }
          ]
        }
      });
    });
    setPageNumber(1);
    getProducts(startDate, endDate);
  }

  getGraphDataForYear = (quarterValue, quarterlyPeriod) => {
    const { getGraphAndAggregateData, getProducts, setPageNumber } = this.props;
    let startDate;
    let endDate;
    if (quarterValue === 'q1'){
      startDate = moment(quarterlyPeriod).startOf('year').format('DD/MM/YYYY')
      endDate = moment(quarterlyPeriod).startOf('year').add(2, 'months').endOf('month').format('DD/MM/YYYY')
      this.setState({
        startDate,
        endDate,
        groupPeriod: 'month'
      });

      getGraphAndAggregateData(startDate, endDate).then(() => {
        const { graph_data } = this.props;
        const {total_sale_cost_price, total_net_profit, total_amazon_fee, total_taxes, total_promotions, total_sale_amount, total_orders, total_other_finances, total_units_sold, refund_sale, refund_units, total_refund_sale_cost_price} = graph_data;
        this.setState({
          chartOptions: {
            series: [
              { data: total_sale_cost_price, name: 'Total Cost Price', color: '#1679C1', dataGrouping: { forced: true ,units: [['month', [1]]] } },
              { data: total_amazon_fee, name: 'Total Amazon Fees', color: '#CF191A',dataGrouping: { forced: true ,units: [['month', [1]]] }  },
              { data: total_promotions, name: 'Total Promotions Amount', color: '#FA870C',dataGrouping: { forced: true ,units: [['month', [1]]] }  },
              { data: total_net_profit, name: 'Net Profit', color: '#16AA3A',dataGrouping: { forced: true ,units: [['month', [1]]] }  },
              { data: total_taxes, name: 'Total Taxes', color: '#D837FF',dataGrouping: { forced: true ,units: [['month', [1]]] }  },
              { data: total_other_finances, name: 'Others', color: '#965B33',dataGrouping: { forced: true ,units: [['month', [1]]] }  },
              { data: total_orders, name: 'Total Orders', color: '#E9AD02',dataGrouping: { forced: true ,units: [['month', [1]]] }  },
              { data: total_units_sold, name: 'Units Sold', color: '#26292A',dataGrouping: { forced: true ,units: [['month', [1]]] }  },
              { data: refund_sale, name: 'Sale Refunded', color: '#23b7e5' ,dataGrouping: { forced: true ,units: [['month', [1]]] }  },
              { data: refund_units, name: 'Units Refunded', color: '#8085e8' ,dataGrouping: { forced: true ,units: [['month', [1]]] }  },
              { data: total_refund_sale_cost_price, name: 'Total Cost Refunded', color: '#D68910' ,dataGrouping: { forced: true ,units: [['month', [1]]] }  }
            ]
          }
        });
      });
    } else if (quarterValue === 'q2'){
      startDate = moment(quarterlyPeriod).startOf('year').add(3, 'months').startOf('month').format('DD/MM/YYYY')
      endDate = moment(quarterlyPeriod).startOf('year').add(5, 'months').endOf('month').format('DD/MM/YYYY')
      this.setState({
        startDate,
        endDate,
        groupPeriod: 'month'
      });

      getGraphAndAggregateData(startDate, endDate).then(() => {
        const { graph_data } = this.props;
        const {total_sale_cost_price, total_net_profit, total_amazon_fee, total_taxes, total_promotions, total_sale_amount, total_orders, total_other_finances, total_units_sold, refund_sale, refund_units, total_refund_sale_cost_price} = graph_data;
        this.setState({
          chartOptions: {
            series: [
              { data: total_sale_cost_price, name: 'Total Cost Price', color: '#1679C1', dataGrouping: { forced: true ,units: [['month', [1]]] } },
              { data: total_amazon_fee, name: 'Total Amazon Fees', color: '#CF191A',dataGrouping: { forced: true ,units: [['month', [1]]] }  },
              { data: total_promotions, name: 'Total Promotions Amount', color: '#FA870C',dataGrouping: { forced: true ,units: [['month', [1]]] }  },
              { data: total_net_profit, name: 'Net Profit', color: '#16AA3A',dataGrouping: { forced: true ,units: [['month', [1]]] }  },
              { data: total_taxes, name: 'Total Taxes', color: '#D837FF',dataGrouping: { forced: true ,units: [['month', [1]]] }  },
              { data: total_other_finances, name: 'Others', color: '#965B33',dataGrouping: { forced: true ,units: [['month', [1]]] }  },
              { data: total_orders, name: 'Total Orders', color: '#E9AD02',dataGrouping: { forced: true ,units: [['month', [1]]] }  },
              { data: total_units_sold, name: 'Units Sold', color: '#26292A',dataGrouping: { forced: true ,units: [['month', [1]]] }  },
              { data: refund_sale, name: 'Sale Refunded', color: '#23b7e5' ,dataGrouping: { forced: true ,units: [['month', [1]]] }  },
              { data: refund_units, name: 'Units Refunded', color: '#8085e8' ,dataGrouping: { forced: true ,units: [['month', [1]]] }  },
              { data: total_refund_sale_cost_price, name: 'Total Cost Refunded', color: '#D68910' ,dataGrouping: { forced: true ,units: [['month', [1]]] }  }
            ]
          }
        });
      });
    } else if(quarterValue === 'q3'){
      startDate = moment(quarterlyPeriod).startOf('year').add(6, 'months').startOf('month').format('DD/MM/YYYY')
      endDate = moment(quarterlyPeriod).startOf('year').add(8, 'months').endOf('month').format('DD/MM/YYYY')
      this.setState({
        startDate,
        endDate,
        groupPeriod: 'month'
      });

      getGraphAndAggregateData(startDate, endDate).then(() => {
        const { graph_data } = this.props;
        const {total_sale_cost_price, total_net_profit, total_units_sold, total_amazon_fee, total_taxes, total_promotions, total_sale_amount, total_orders, total_other_finances, refund_sale, refund_units, total_refund_sale_cost_price} = graph_data;
        this.setState({
          chartOptions: {
            series: [
              { data: total_sale_cost_price, name: 'Total Cost Price', color: '#1679C1', dataGrouping: { forced: true ,units: [['month', [1]]] } },
              { data: total_amazon_fee, name: 'Total Amazon Fees', color: '#CF191A',dataGrouping: { forced: true ,units: [['month', [1]]] }  },
              { data: total_promotions, name: 'Total Promotions Amount', color: '#FA870C',dataGrouping: { forced: true ,units: [['month', [1]]] }  },
              { data: total_net_profit, name: 'Net Profit', color: '#16AA3A',dataGrouping: { forced: true ,units: [['month', [1]]] }  },
              { data: total_taxes, name: 'Total Taxes', color: '#D837FF',dataGrouping: { forced: true ,units: [['month', [1]]] }  },
              { data: total_other_finances, name: 'Others', color: '#965B33',dataGrouping: { forced: true ,units: [['month', [1]]] }  },
              { data: total_orders, name: 'Total Orders', color: '#E9AD02',dataGrouping: { forced: true ,units: [['month', [1]]] }  },
              { data: total_units_sold, name: 'Units Sold', color: '#26292A',dataGrouping: { forced: true ,units: [['month', [1]]] }  },
              { data: refund_sale, name: 'Sale Refunded', color: '#23b7e5' ,dataGrouping: { forced: true ,units: [['month', [1]]] }  },
              { data: refund_units, name: 'Units Refunded', color: '#8085e8' ,dataGrouping: { forced: true ,units: [['month', [1]]] }  },
              { data: total_refund_sale_cost_price, name: 'Total Cost Refunded', color: '#D68910' ,dataGrouping: { forced: true ,units: [['month', [1]]] }  }
            ]
          }
        });
      });
    } else if(quarterValue === 'q4'){
      startDate = moment(quarterlyPeriod).startOf('year').add(9, 'months').startOf('month').format('DD/MM/YYYY')
      endDate = moment(quarterlyPeriod).startOf('year').add(11, 'months').endOf('month').format('DD/MM/YYYY')
      this.setState({
        startDate,
        endDate,
        groupPeriod: 'month'
      });

      getGraphAndAggregateData(startDate, endDate).then(() => {
        const { graph_data } = this.props;
        const {total_sale_cost_price, total_net_profit, total_units_sold, total_amazon_fee, total_taxes, total_promotions, total_sale_amount, total_orders, total_other_finances, refund_sale, refund_units, total_refund_sale_cost_price} = graph_data;
        this.setState({
          chartOptions: {
            series: [
              { data: total_sale_cost_price, name: 'Total Cost Price', color: '#1679C1', dataGrouping: { forced: true ,units: [['month', [1]]] } },
              { data: total_amazon_fee, name: 'Total Amazon Fees', color: '#CF191A',dataGrouping: { forced: true ,units: [['month', [1]]] }  },
              { data: total_promotions, name: 'Total Promotions Amount', color: '#FA870C',dataGrouping: { forced: true ,units: [['month', [1]]] }  },
              { data: total_net_profit, name: 'Net Profit', color: '#16AA3A',dataGrouping: { forced: true ,units: [['month', [1]]] }  },
              { data: total_taxes, name: 'Total Taxes', color: '#D837FF',dataGrouping: { forced: true ,units: [['month', [1]]] }  },
              { data: total_other_finances, name: 'Others', color: '#965B33',dataGrouping: { forced: true ,units: [['month', [1]]] }  },
              { data: total_orders, name: 'Total Orders', color: '#E9AD02',dataGrouping: { forced: true ,units: [['month', [1]]] }  },
              { data: total_units_sold, name: 'Units Sold', color: '#26292A',dataGrouping: { forced: true ,units: [['month', [1]]] }  },
              { data: refund_sale, name: 'Sale Refunded', color: '#23b7e5' ,dataGrouping: { forced: true ,units: [['month', [1]]] }  },
              { data: refund_units, name: 'Units Refunded', color: '#8085e8' ,dataGrouping: { forced: true ,units: [['month', [1]]] }  },
              { data: total_refund_sale_cost_price, name: 'Total Cost Refunded', color: '#D68910' ,dataGrouping: { forced: true ,units: [['month', [1]]] }  }
            ]
          }
        });
      });
    }

    setPageNumber(1);
    getProducts(startDate,endDate);
  }

  setCustomPeriod = (customPeriod) => {
    const { getGraphAndAggregateData, getProducts, setPageNumber } = this.props;
    const { groupPeriod } = this.state;
    const startDate = moment(customPeriod[0]).format('DD/MM/YYYY');
    const endDate = moment(customPeriod[1]).format('DD/MM/YYYY');
    this.setState({
      startDate,
      endDate
    });

    getGraphAndAggregateData(startDate, endDate).then(() => {
      const { graph_data } = this.props;
      const {total_sale_cost_price, total_net_profit, total_units_sold, total_amazon_fee, total_taxes, total_promotions, total_sale_amount, total_orders, total_other_finances, refund_sale, refund_units, total_refund_sale_cost_price} = graph_data;
      this.setState({
        chartOptions: {
          series: [
            { data: total_sale_cost_price, name: 'Total Cost Price', color: '#1679C1' },
            { data: total_amazon_fee, name: 'Total Amazon Fees', color: '#CF191A' },
            { data: total_promotions, name: 'Total Promotions Amount', color: '#FA870C' },
            { data: total_net_profit, name: 'Net Profit', color: '#16AA3A' },
            { data: total_taxes, name: 'Total Taxes', color: '#D837FF' },
            { data: total_other_finances, name: 'Others', color: '#965B33' },
            { data: total_orders, name: 'Total Orders', color: '#E9AD02' },
            { data: total_units_sold, name: 'Units Sold', color: '#26292A'},
            { data: refund_sale, name: 'Sale Refunded', color: '#23b7e5' },
            { data: refund_units, name: 'Units Refunded', color: '#8085e8' },
            { data: total_refund_sale_cost_price, name: 'Total Cost Refunded', color: '#D68910' }
          ]
        }
      });
    });
    setPageNumber(1);
    getProducts(startDate, endDate);
  }

  setKeywordFilter = (event) => {
    const { startDate, endDate } = this.state;
    const { setKeywordFilter, setPageNumber, getProducts, getGraphAndAggregateData } = this.props;
    const keyword = event.target.value;

    setKeywordFilter(keyword);
    setPageNumber(1);
    getGraphAndAggregateData(startDate, endDate);
    getProducts();
  }

  formatAmount = (amount) => {
    let value = 'N/A';
    if (amount || amount === 0) {
      value = round(amount, 2).toFixed(2);
      value = `$${value}`;
    }
    return value;
  }

  setQuarter = (quarterValue) => {
    const { yearValueWithQuarter } = this.state;
    this.setState({quarterValue});

    if (yearValueWithQuarter){
      this.getGraphDataForYear(quarterValue, yearValueWithQuarter);
    }
  }

  createSalesListFromData = (aggregate_data) => {
    const salesList = [];
    Object.entries(aggregate_data).forEach(([key, value]) => {
      if (key.includes('orders')){
        salesList.push({key: 'Orders', value, order: 1, color: '#E9AD02'});
      } else if (key == 'total_units_sold') {
        salesList.push({ key: 'Units Sold', value, order: 2, color: '#27292A' });
      } else if (key == 'refund_units') {
        salesList.push({ key: 'Units Refunded', value, order: 3, color: '#8085e8' });
      } else if (key == 'total_sale_amount' ) {
        const sales = this.formatAmount(value);
        salesList.push({ key: 'Sale', value: sales, order: 4, color: '#DEDEDE' });
      } else if (key == 'refund_sale') {
        const refundSale = this.formatAmount(value);
        salesList.push({ key: 'Sale Refunded', value: refundSale, order: 5, color: '#23b7e5' });
      } else if (key =='total_sale_cost_price') {
        const costPrice = this.formatAmount(value);
        salesList.push({ key: 'Cost', value: costPrice, order: 6, color: '#1679C1' });
      }  else if (key =='total_refund_sale_cost_price') {
        const costPrice = this.formatAmount(value);
        salesList.push({ key: 'Cost Refunded', value: costPrice, order: 6, color: '#D68910' });
      } else if (key == 'total_amazon_fee') {
        const amazonFees = this.formatAmount(value);
        salesList.push({ key: 'Amazon Fees', value: amazonFees, order: 7, color: '#CF191A' });
      } else if (key.includes('taxes')) {
        const taxes = this.formatAmount(value);
        salesList.push({ key: 'Taxes', value: taxes, order: 8, color: '#D837FF' });
      } else if (key == 'total_promotions') {
        const promotions = this.formatAmount(value);
        salesList.push({ key: 'Promotions', value: promotions, order: 9, color: 'orange' });
      } else if (key == 'total_other_finances') {
        const finances = this.formatAmount(value);
        salesList.push({ key: 'Others', value: finances, order: 10, color: '#965B33' });
      } else if (key == 'total_gross_profit') {
        const grossProfit = this.formatAmount(value);
        salesList.push({ key: 'Gross Profit', value: grossProfit, order: 11, color: '#DEDEDE' });
      } else if (key == 'total_net_profit') {
        const netProfit = this.formatAmount(value);
        salesList.push({ key: 'Net Profit', value: netProfit, order: 12, color: '#16AA3A' });
      }
    });

    return salesList.sort((a, b) =>  a.order - b.order);
  }

  handleOpenChange = (status) => {
    if(status){
        this.setState({isOpenForYear: true})
    } else {
        this.setState({isOpenForYear: false})
    }
  }

  selectVendorFilter = (vendorId) => {
    const { startDate, endDate } = this.state;
    const { setVendorNameFilter, setPageNumber, getProducts, getGraphAndAggregateData } = this.props;

    setVendorNameFilter(Number(vendorId));
    setPageNumber(1);
    getGraphAndAggregateData(startDate,endDate);
    getProducts();
  }

  clearValue = () => {
    this.setState({
      yearValue: null
    })
  }

  handleOpenChangeForQuarter = (status) => {
    if(status){
        this.setState({isOpenForQuarter: true})
    } else {
        this.setState({isOpenForQuarter: false})
    }
  }

  clearValueForQuarter = () => {
    this.setState({
      yearValueWithQuarter: null
    })
  }

  render() {
    const {  fetchingForGrid, fetchingForGraphData, aggregate_data, vendors, products, pagination, total_records } = this.props;
    let salesList = [];
    let vendorNamesList = [];
    if (aggregate_data && (!isEmpty(aggregate_data))){
      salesList = this.createSalesListFromData(aggregate_data);
    }
    if (vendors && vendors.length) {
      vendorNamesList = vendors.map(({id, name}) => {
        return <Option key={id}>{name}</Option>;
      });
    }
    const { chartOptions, groupPeriod, dailyValue, weeklyValue, selectedPeriod, defaultValueForMonth, yearValue, isOpenForYear, quarterValue, isOpenForQuarter, yearValueWithQuarter } = this.state;
    return (
      <div id='mainDivForSalesModule' style={{ height: '100%', marginLeft: '-20px', marginRight: '-20px' }}>
        <PageHeader
          style={{ height: '54px' }}
          title='Sales Analysis'
          extra={[
              // <Input key='1' style={{ width: 200, float: 'right' }} onChange={this.setKeywordFilter} placeholder="Enter Keyword" />,
              // <Select
              //   key='23'
              //   showSearch
              //   allowClear={true}
              //   optionFilterProp='children'
              //   maxTagTextLength={10}
              //   style={{ width: '200px' }}
              //   placeholder="Search by Vendors"
              //   onChange={this.selectVendorFilter}>
              //   {vendorNamesList && vendorNamesList}
              // </Select>,
              <Tooltip key="filterSalesBy" title='Filter Sales By:'>
                <Select key='7' defaultValue={selectedPeriod} style={{ width: 110, marginRight: 10 }} onChange={this.selectPeriod}>
                  <Option key='8' value="daily">Daily</Option>
                  <Option key='9' value="weekly">Weekly</Option>
                  <Option key='10' value="monthly">Monthly</Option>
                  <Option key='11' value="quarterly">Quarterly</Option>
                  <Option key='12' value="yearly">Yearly</Option>
                  <Option key='13' value="custom">Custom</Option>
                </Select>
              </Tooltip>,
              (selectedPeriod === 'daily' || selectedPeriod === 'weekly') && <DatePicker value={selectedPeriod === 'daily' ? dailyValue : (selectedPeriod === 'weekly' && weeklyValue)} allowClear={false} style={{ width: 130, marginRight: 5 }} key='14' onChange={this.setDailyOrWeeklyPeriod}/>,
              (selectedPeriod === 'monthly') &&
              <MonthPicker
                allowClear={false}
                placeholder='Select month'
                format='MMMM YYYY'
                defaultValue={defaultValueForMonth}
                style={{ width: 152, marginRight: 5 }}
                key='15'
                onChange={this.setMonthlyPeriod}
              />,
              (selectedPeriod === 'quarterly') && (
                  <div style={{ float: 'right' }} key='16'>
                    <Select style={{ width: 65, marginRight: 10 }} defaultValue={quarterValue} onChange={(quarterValue) => this.setQuarter(quarterValue)}>
                      <Option key='17' value="q1">Q1</Option>
                      <Option key='18' value="q2">Q2</Option>
                      <Option key='19' value="q3">Q3</Option>
                      <Option key='20' value="q4">Q4</Option>
                    </Select>
                    <DatePicker
                      disabled={quarterValue ? false : true}
                      placeholder='Select year'
                      style={{ marginRight: 5, width: 130 }}
                      onPanelChange={this.setQuarterlyPeriod}
                      onChange={this.clearValueForQuarter}
                      onOpenChange={this.handleOpenChangeForQuarter}
                      mode='year'
                      allowClear={false}
                      value={yearValueWithQuarter}
                      open={isOpenForQuarter}
                      format='YYYY'
                    />
                  </div>
              ),
              (selectedPeriod === 'yearly') &&
              <DatePicker
                value={yearValue}
                open={isOpenForYear}
                mode='year'
                allowClear={false}
                placeholder='Select year'
                format='YYYY'
                onOpenChange={this.handleOpenChange}
                onPanelChange={this.setYearlyPeriod}
                onChange={this.clearValue}
                style={{ width: 130, marginRight: 5 }}
                key='21'
              />,
              (selectedPeriod === 'custom') && (
                <div style={{ float: 'right' }} key='22'>
                  <RangePicker allowClear={false} onChange={this.setCustomPeriod} style={{ width: 240, marginRight: 5 }}/>
                </div>
              ),
              <Tooltip key="groupGraph" title='Group Graph By::'>
                <Select key='2' value={groupPeriod} style={{ width: 100 }} onChange={this.selectGroupPeriod}>
                  <Option key='3' value='day'>Daily</Option>
                  <Option key='4' value='week'>Weekly</Option>
                  <Option key='5' value='month'>Monthly</Option>
                  <Option key='6' value='year'>Yearly</Option>
                </Select>
              </Tooltip>
          ]}
        />
        <div style={{height:'calc(100% - 54px)'}}>
          <Row style={{height: '50%',borderTop: '2px solid'}}>
            <Spin tip='Loading...' spinning={fetchingForGraphData}>
              <Col span={6} style={{height:'100%'}}>
                <List
                  size='small'
                  bordered
                  style={{height:'100%', overflowY: 'auto'}}
                  dataSource={salesList}
                  renderItem={item =>
                    <List.Item>
                      <Badge color={item.color} />
                      <List.Item.Meta
                        title={item.key}
                      />
                      <div><b>{item.value}</b></div>
                    </List.Item>
                }
                />
              </Col>
              <Col id='containerForGraph' span={18} style={{height:'100%'}}>
                <HighchartsReact
                  highcharts={Highcharts}
                  options={chartOptions}
                  constructorType='stockChart'
                />
              </Col>
            </Spin>
          </Row>
          <Row style={{height: '50%'}}>
            <Spin tip='Loading...' spinning={fetchingForGrid}>
              <Col style={{height:'100%'}} span={24}>
                <div className='ag-theme-balham' style={{height:'calc(100% - 20px)'}}>
                  <AgGridReact
                    reactNext={true}
                    onGridReady={this.gridReady}
                    rowSelection='multiple'
                    deltaRowDataMode={false}
                    animateRows={true}
                    columnDefs={this.columnDefinitions}
                    rowData={products}
                    rowHeight={30}
                    enableCellTextSelection={true}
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
                <div style={{ marginTop: '5px', height: '20px' }}>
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
                        total={total_records}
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
              </Col>
            </Spin>
          </Row>
        </div>
      </div>
    );
  }
}

export default Grid;



