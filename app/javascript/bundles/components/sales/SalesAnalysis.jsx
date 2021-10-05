import PropTypes from 'prop-types';
import React, { Fragment } from 'react';
import { round, find, isEmpty } from 'lodash';
import moment from 'moment';
import { Tooltip, Spin, Badge, Pagination, Skeleton, Modal, Icon, Typography, PageHeader, InputNumber, Input, Row, Col, List, Select, Checkbox, Button, Table, DatePicker } from 'antd';
import ReactOnRails from 'react-on-rails';
import axios from 'axios';
import Highcharts from 'highcharts/highstock'
import HighchartsReact from 'highcharts-react-official'
import { AgGridReact } from 'ag-grid-react';
import { exportAsXlsx } from '../../actions/utils/export';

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

let graphDataColumns = [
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
]

class SalesAnalysis extends React.Component {
  componentDidMount() {
    const { groupPeriod } = this.state;
    const { getProducts, getGraphAndAggregateData, fetchVendorNames, setDates } = this.props;
    const sDate = moment().startOf('month').format('DD/MM/YYYY')
    const eDate = moment().endOf('month').format('DD/MM/YYYY')
    setDates(sDate, eDate);

    const { startDate, endDate } = this.props;
    getGraphAndAggregateData(startDate, endDate).then(() => {
      const { graph_data } = this.props;
      this.saveGraphData(graph_data);
    });
    getProducts(startDate, endDate).then(() => {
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

    task: { options: ['Total', 'FBA', 'FBM'], extras: ['Units Sold', "Sale", 'Cost Price', 'Amazon', 'Promotion', 'Others', 'Miscellaneous Charges', 'Prep Fee', 'Gross Profit', 'Net Profit'] },
    chartOptions: {
      title: {
        text: 'Sales chart'
      },
      tooltip: {
        shared: true,
        split: false,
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
      series: graphDataColumns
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
    current_data_filter: 'amazon'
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
      exportRenderer: ({ value }) => value || 'N/A',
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
      headerName: 'Channel',
      field: 'fulfillment_channel',
      width: 130,
      sortable: false,
      cellRenderer: ({ value }) => {
        return (value === "AMAZON_NA" ? "FBA" : "FBM");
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
            if (value || value === 0) {
              return value;
            }
            return 'N/A'
          }
        },
        {
          headerName: 'Sold',
          field: 'sold_units',
          width: 90,
          sortable: true,
          sortingOrder: ['desc', 'asc', null],
          cellRenderer: ({ value }) => {
            if (value || value === 0) {
              return value;
            }
            return 'N/A'
          }
        }
      ]
    },

    {
      headerName: 'Price',
      children: [
        {
          headerName: 'Cost',
          field: 'total_cost',
          width: 90,
          sortable: false,
          cellRenderer: (params) => this.formatAmount(params.value)
        },
        {
          headerName: 'Sale',
          field: 'sold_amount_for_sales',
          width: 90,
          sortable: false,
          cellRenderer: (params) => this.formatAmount(params.value)
        }
      ]
    },
    {
      headerName: 'Total Fees',
      field: 'total_fees',
      width: 100,
      sortable: false,
      cellRenderer: (params) => {
        const value = Math.abs(params.value);
        return this.formatAmount(value);
      }
    }, {
      headerName: 'Prep Fee',
      field: 'additional_fee',
      width: 100,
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
      sortable: true,
      sortingOrder: ['desc', 'asc', null],
      cellRenderer: (params) => this.formatPercent(params.value)
    }, {
      headerName: 'Profit($)',
      field: 'total_profit',
      width: 120,
      sortable: true,
      sortingOrder: ['desc', 'asc', null],
      cellRenderer: (params) => this.formatAmount(params.value)
    }, {
      headerName: 'ROI',
      width: 120,
      field: 'return_on_investment',
      sortable: true,
      sortingOrder: ['desc', 'asc', null],
      cellRenderer: (params) => this.formatPercent(params.value)
    }
  ];

  walmartColumnDefinitions = [
    {
      headerName: 'Amazon Cost',
      field: 'amazonCost',
      width: 130,
      sortable: false,
    },
    {
      headerName: 'Amazon Fees',
      field: 'amazonFees',
      width: 130,
      sortable: false,
    },
    {
      headerName: 'Seller SKU',
      field: 'sku',
      width: 140,
      sortable: false,
    },
    {
      headerName: 'Amazon Tax',
      field: 'amazonTax',
      width: 130,
      sortable: false,
    },
    {
      headerName: 'Cost',
      field: 'cost',
      width: 130,
      sortable: false,
    },
    {
      headerName: 'Date',
      field: 'date',
      width: 140,
      sortable: false,
      cellRenderer: ({ value }) => {
        return moment(value).format('DD/MM/YYYY');
      }
    },
    {
      headerName: 'Fees',
      field: 'fees',
      width: 130,
      sortable: false,
    },
    {
      headerName: 'Profit',
      field: 'profit',
      width: 130,
      sortable: false,
    },
    {
      headerName: 'Sale',
      field: 'sale',
      width: 130,
      sortable: false,
    },
    {
      headerName: 'Sold',
      field: 'sold',
      width: 130,
      sortable: false
    },
    {
      headerName: 'Tax',
      field: 'tax',
      width: 130,
      sortable: false
    }
  ];

  onPageSizeChange = (current, pageSize) => {
    const { current_data_filter } = this.state;
    const { setPageNumber, setPageSize, getProducts, getFilteredProducts, startDate, endDate } = this.props;

    setPageNumber(1);
    setPageSize(pageSize);
    current_data_filter === 'walmart' ? getFilteredProducts(moment(startDate, 'DD-MM-YYYY').toISOString(), moment(endDate, 'DD-MM-YYYY').toISOString()) : getProducts(startDate, endDate);
  }

  onPageChange = (pageNumber) => {
    const { current_data_filter } = this.state;
    const { setPageNumber, getProducts, getFilteredProducts, startDate, endDate } = this.props;
    setPageNumber(pageNumber);
    current_data_filter === 'walmart' ? getFilteredProducts(moment(startDate, 'DD-MM-YYYY').toISOString(), moment(endDate, 'DD-MM-YYYY').toISOString()) : getProducts(startDate, endDate);
  }

  onSortChange = (params) => {
    const { setSortOptions, getProducts, startDate, endDate } = this.props;
    const sort = params.api.getSortModel();
    let sortOptions = {};
    if (sort.length > 0) {
      sort.forEach(({ colId, sort }) => {
        sortOptions['column_to_sort'] = colId
        sortOptions['order'] = sort
      });
    }

    setSortOptions(sortOptions);
    getProducts(startDate, endDate);
  }

  onFilterChange = (params) => {
    const { setPageNumber, setGridFilters, getProducts, startDate, endDate } = this.props;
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
    const { current_data_filter } = this.state;
    const { getProducts, getFilteredProducts, startDate, endDate } = this.props;
    current_data_filter === 'walmart' ? getFilteredProducts(moment(startDate, 'DD-MM-YYYY').toISOString(), moment(endDate, 'DD-MM-YYYY').toISOString()) : getProducts(startDate, endDate);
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
    this.setState({ groupPeriod });
    const { graph_data } = this.props;
    this.saveGraphData(graph_data, groupPeriod);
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
    this.setState({ quarterPeriod });
  }

  setDailyOrWeeklyPeriod = (periodDate) => {
    const { selectedPeriod, groupPeriod, current_data_filter } = this.state;
    const { getGraphAndAggregateData, getProducts, setPageNumber, setDates } = this.props;
    let sDate, eDate;

    if (selectedPeriod === 'daily') {
      this.setState({ dailyValue: periodDate });
      sDate = moment(periodDate).startOf('day').format('DD/MM/YYYY');
      eDate = moment(periodDate).endOf('day').format('DD/MM/YYYY');
    }
    else if (selectedPeriod === 'weekly') {
      this.setState({ weeklyValue: periodDate });
      sDate = moment(periodDate).format('DD/MM/YYYY');
      eDate = moment(periodDate).add(6, 'days').format('DD/MM/YYYY');
    }

    setDates(sDate, eDate);
    this.setState({
      groupPeriod: 'day'
    });

    if (current_data_filter === 'walmart') {
      this.setDataFilter(current_data_filter);
    }
    else {
      const { startDate, endDate } = this.props;
      getGraphAndAggregateData(startDate, endDate).then(() => {
        const { graph_data } = this.props;
        this.saveGraphData(graph_data);
      });
      setPageNumber(1);
      getProducts(startDate, endDate);
    }
  }

  setWeeklyPeriod = (weeklyPeriod) => {
    console.log({ weeklyPeriod });
  }

  setMonthlyPeriod = (monthlyPeriod) => {
    const { getGraphAndAggregateData, getProducts, setPageNumber, setDates } = this.props;
    const { current_data_filter } = this.state;

    console.log('current_data_filter: ', { current_data_filter })

    let sDate = moment(monthlyPeriod).startOf('month').format('DD/MM/YYYY')
    let eDate = moment(monthlyPeriod).endOf('month').format('DD/MM/YYYY')

    setDates(sDate, eDate);
    this.setState({
      groupPeriod: 'day'
    });

    console.log

    if (current_data_filter === 'walmart') {
      this.setDataFilter({ current_data_filter, sDate, eDate });
    }
    else {
      const { startDate, endDate } = this.props;
      // getGraphAndAggregateData(startDate, endDate).then(() => {

      console.log({ sDate, eDate })
      getGraphAndAggregateData(sDate, eDate).then(() => {
        const { graph_data } = this.props;
        this.saveGraphData(graph_data);
      });
      setPageNumber(1);
      getProducts(startDate, endDate);
    }
  }

  setQuarterlyPeriod = (quarterlyPeriod) => {
    this.setState({ yearValueWithQuarter: quarterlyPeriod, isOpenForQuarter: false });
    const { quarterValue, groupPeriod } = this.state;
    this.getGraphDataForYear(quarterValue, quarterlyPeriod);
  }

  saveGraphData = (graphData, groupPeriod) => {
    if (!groupPeriod) {
      ({ groupPeriod } = this.state);

      groupPeriod = groupPeriod || 'month';
    }

    if (graphData) {
      const {
        total_sale_cost_price,
        total_net_profit,
        total_amazon_fee,
        total_taxes,
        total_promotions,
        total_orders,
        total_other_finances,
        total_units_sold,

        amazon_fee,
        gross_profit,
        net_profit,
        orders,
        sale_amount,
        sale_cost_price,
        taxes,
        units_sold
      } = graphData;

      const { current_data_filter } = this.state;

      if (current_data_filter === 'amazon') {
        this.setState({
          chartOptions: {
            series: [
              { data: total_sale_cost_price, name: 'Total Cost Price', color: '#1679C1', dataGrouping: { forced: true, units: [[groupPeriod, [1]]] } },
              { data: total_amazon_fee, name: 'Total Amazon Fees', color: '#CF191A', dataGrouping: { forced: true, units: [[groupPeriod, [1]]] } },
              { data: total_promotions, name: 'Total Promotions Amount', color: '#FA870C', dataGrouping: { forced: true, units: [[groupPeriod, [1]]] } },
              { data: total_net_profit, name: 'Net Profit', color: '#16AA3A', dataGrouping: { forced: true, units: [[groupPeriod, [1]]] } },
              { data: total_taxes, name: 'Total Taxes', color: '#D837FF', dataGrouping: { forced: true, units: [[groupPeriod, [1]]] } },
              { data: total_other_finances, name: 'Others', color: '#965B33', dataGrouping: { forced: true, units: [[groupPeriod, [1]]] } },
              { data: total_orders, name: 'Total Orders', color: '#E9AD02', dataGrouping: { forced: true, units: [[groupPeriod, [1]]] } },
              { data: total_units_sold, name: 'Units Sold', color: '#26292A', dataGrouping: { forced: true, units: [[groupPeriod, [1]]] } }
            ]
          }
        });
      }
      else if (current_data_filter === 'walmart') {
        this.setState({
          chartOptions: {
            series: [
              { data: sale_cost_price, name: 'Cost Price', color: '#1679C1', dataGrouping: { forced: true, units: [[groupPeriod, [1]]] } },
              { data: amazon_fee, name: 'Amazon Fee', color: '#CF191A', dataGrouping: { forced: true, units: [[groupPeriod, [1]]] } },
              { data: gross_profit, name: 'Gross Profit', color: '#FA870C', dataGrouping: { forced: true, units: [[groupPeriod, [1]]] } },
              { data: net_profit, name: 'Net Profit', color: '#16AA3A', dataGrouping: { forced: true, units: [[groupPeriod, [1]]] } },
              { data: taxes, name: 'Taxes', color: '#D837FF', dataGrouping: { forced: true, units: [[groupPeriod, [1]]] } },
              { data: sale_amount, name: 'Sale Amount', color: '#965B33', dataGrouping: { forced: true, units: [[groupPeriod, [1]]] } },
              { data: orders, name: 'Orders', color: '#E9AD02', dataGrouping: { forced: true, units: [[groupPeriod, [1]]] } },
              { data: units_sold, name: 'Units Sold', color: '#26292A', dataGrouping: { forced: true, units: [[groupPeriod, [1]]] } }
            ]
          }
        });
      }
    } else {
      this.setState({
        chartOptions: {
          series: graphDataColumns
        }
      });
    }
  }

  setYearlyPeriod = (yearlyPeriod) => {
    this.setState({ yearValue: yearlyPeriod, isOpenForYear: false, groupPeriod: 'month' });
    const { getGraphAndAggregateData, getProducts, setPageNumber, setDates } = this.props;
    const { current_data_filter } = this.state;

    const sDate = moment(yearlyPeriod).startOf('year').format('DD/MM/YYYY')
    const eDate = moment(yearlyPeriod).endOf('year').format('DD/MM/YYYY')
    setDates(sDate, eDate);

    if (current_data_filter === 'walmart') {
      this.setDataFilter(current_data_filter);
    }
    else {
      const { startDate, endDate } = this.props;
      getGraphAndAggregateData(startDate, endDate).then(() => {
        const { graph_data } = this.props;
        this.saveGraphData(graph_data);
      });
      setPageNumber(1);
      getProducts(startDate, endDate);
    }
  }

  setDataFilter = ({ current_data_filter: val, sDate, eDate }) => {
    const { getGraphAndAggregateData, getProducts, setPageNumber, getFilteredData, fetchVendorNames, getFilteredProducts, startDate, endDate } = this.props;
    const { current_data_filter } = this.state;
    console.log('this is the value: ', { val, sDate, eDate })
    if (current_data_filter !== val && (val === 'walmart' || val === 'amazon')) {
      this.setState({ current_data_filter: val })
    }
    // alert(startDate);
    // alert(endDate);

    if (val === 'walmart') {
      // getFilteredData(moment(startDate, 'DD-MM-YYYY').add(1, 'days').toISOString(), moment(endDate, 'DD-MM-YYYY').add(1, 'days').toISOString()).then(({ payload: { data: { graphData } } }) => {
      getFilteredData(moment(sDate, 'DD-MM-YYYY').add(1, 'days').toISOString(), moment(eDate, 'DD-MM-YYYY').add(1, 'days').toISOString()).then(({ payload: { data: { graphData } } }) => {
        this.saveGraphData(graphData);
        getFilteredProducts(moment(startDate, 'DD-MM-YYYY').add(1, 'days').toISOString(), moment(endDate, 'DD-MM-YYYY').add(1, 'days').toISOString());
      });
    }
    else if (val === 'amazon') {
      getGraphAndAggregateData(startDate, endDate).then(() => {
        const { graph_data } = this.props
        this.saveGraphData(graph_data);
      });
      setPageNumber(1);
      getProducts(startDate, endDate).then(() => {
        fetchVendorNames();
      });
    }
  }

  getGraphDataForYear = (quarterValue, quarterlyPeriod) => {
    const { getGraphAndAggregateData, getProducts, setPageNumber, setDates } = this.props;
    let sDate, eDate;
    if (quarterValue === 'q1') {
      sDate = moment(quarterlyPeriod).startOf('year').format('DD/MM/YYYY')
      eDate = moment(quarterlyPeriod).startOf('year').add(2, 'months').endOf('month').format('DD/MM/YYYY')
    } else if (quarterValue === 'q2') {
      sDate = moment(quarterlyPeriod).startOf('year').add(3, 'months').startOf('month').format('DD/MM/YYYY')
      eDate = moment(quarterlyPeriod).startOf('year').add(5, 'months').endOf('month').format('DD/MM/YYYY')
    } else if (quarterValue === 'q3') {
      sDate = moment(quarterlyPeriod).startOf('year').add(6, 'months').startOf('month').format('DD/MM/YYYY')
      eDate = moment(quarterlyPeriod).startOf('year').add(8, 'months').endOf('month').format('DD/MM/YYYY')
    } else if (quarterValue === 'q4') {
      sDate = moment(quarterlyPeriod).startOf('year').add(9, 'months').startOf('month').format('DD/MM/YYYY')
      eDate = moment(quarterlyPeriod).startOf('year').add(11, 'months').endOf('month').format('DD/MM/YYYY')
    }

    setDates(sDate, eDate);
    this.setState({
      groupPeriod: 'month'
    });

    const { current_data_filter } = this.state;
    if (current_data_filter === 'walmart') {
      this.setDataFilter(current_data_filter);
    }
    else {
      const { startDate, endDate } = this.props;
      getGraphAndAggregateData(startDate, endDate).then(() => {
        const { graph_data } = this.props;
        this.saveGraphData(graph_data);
      });
      setPageNumber(1);
      getProducts(startDate, endDate);
    }
  }

  setCustomPeriod = (customPeriod) => {
    const { getGraphAndAggregateData, getProducts, setPageNumber, setDates } = this.props;
    const { groupPeriod, current_data_filter } = this.state;
    const sDate = moment(customPeriod[0]).format('DD/MM/YYYY');
    const eDate = moment(customPeriod[1]).format('DD/MM/YYYY');
    setDates(sDate, eDate);

    if (current_data_filter === 'walmart') {
      this.setDataFilter(current_data_filter);
    }
    else {
      const { startDate, endDate } = this.props;
      getGraphAndAggregateData(startDate, endDate).then(() => {
        const { graph_data } = this.props;
        this.saveGraphData(graph_data);
      });
      setPageNumber(1);
      getProducts(startDate, endDate);
    }
  }

  setKeywordFilter = (event) => {
    const { setKeywordFilter, setPageNumber, getProducts, getGraphAndAggregateData, startDate, endDate } = this.props;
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
    this.setState({ quarterValue });

    if (yearValueWithQuarter) {
      this.getGraphDataForYear(quarterValue, yearValueWithQuarter);
    }
  }

  createSalesListFromData = (combined_data) => {

    let salesList = [
      {
        name: 'Units Sold',
        total: 'N/A',
        by_fba: 'N/A',
        by_fbm: 'N/A'
      },
      {
        name: 'Sale',
        total: 'N/A',
        by_fba: 'N/A',
        by_fbm: 'N/A'
      },
      {
        name: 'Cost Price',
        total: 'N/A',
        by_fba: 'N/A',
        by_fbm: 'N/A'
      },
      {
        name: 'Amazon',
        total: 'N/A',
        by_fba: 'N/A',
        by_fbm: 'N/A'
      },
      {
        name: 'Promotions',
        total: 'N/A',
        by_fba: 'N/A',
        by_fbm: 'N/A'
      },
      {
        name: 'Others',
        total: 'N/A',
        by_fba: 'N/A',
        by_fbm: 'N/A'
      },
      {
        name: 'Miscellaneous Charges',
        total: 'N/A',
        by_fba: 'N/A',
        by_fbm: 'N/A'
      },
      {
        name: 'Prep Fee',
        total: 'N/A',
        by_fba: 'N/A',
        by_fbm: 'N/A'
      },
      {
        name: 'Gross Profit',
        total: 'N/A',
        by_fba: 'N/A',
        by_fbm: 'N/A'
      },
      {
        name: 'Net Profit',
        total: 'N/A',
        by_fba: 'N/A',
        by_fbm: 'N/A'
      },
    ];

    Object.entries(combined_data).forEach(([key, value]) => {

      switch (key) {
        case 'total_amazon_fees':
        case 'total_amazon_fees_by_fba':
        case 'total_amazon_fees_by_fbm': {
          let something = salesList[3];
          if (key.includes('fba')) {
            something.by_fba = this.formatAmount(value)
          } else if (key.includes('fbm')) {
            something.by_fbm = this.formatAmount(value)
          } else {
            something.total = this.formatAmount(value)
          }
          break;
        }
        case 'total_gross_profit':
        case 'total_gross_profit_by_fba':
        case 'total_gross_profit_by_fbm': {
          let something = salesList[8];
          if (key.includes('fba')) {
            something.by_fba = this.formatAmount(value)
          } else if (key.includes('fbm')) {
            something.by_fbm = this.formatAmount(value)
          } else {
            something.total = this.formatAmount(value)
          }
          break;
        }
        case 'total_net_profit':
        case 'total_net_profit_by_fba':
        case 'total_net_profit_by_fbm': {
          let something = salesList[9];
          if (key.includes('fba')) {
            something.by_fba = this.formatAmount(value)
          } else if (key.includes('fbm')) {
            something.by_fbm = this.formatAmount(value)
          } else {
            something.total = this.formatAmount(value)
          }
          break;
        }
        case 'total_miscellaneous_charges':
        case 'total_miscellaneous_charges_by_fba':
        case 'total_miscellaneous_charges_by_fbm': {
          let something = salesList[6];
          if (key.includes('fba')) {
            something.by_fba = this.formatAmount(value * -1)
          } else if (key.includes('fbm')) {
            something.by_fbm = this.formatAmount(value * -1)
          } else {
            something.total = this.formatAmount(value * -1)
          }
          break;
        }
        case 'total_prep_fee':
        case 'total_prep_fee_by_fba':
        case 'total_prep_fee_by_fbm': {
          let something = salesList[7];
          if (key.includes('fba')) {
            something.by_fba = this.formatAmount(value * -1)
          } else if (key.includes('fbm')) {
            something.by_fbm = this.formatAmount(value * -1)
          } else {
            something.total = this.formatAmount(value * -1)
          }
          break;
        }
        case 'total_other_finances':
        case 'total_other_finances_by_fba':
        case 'total_other_finances_by_fbm': {
          let something = salesList[5];
          if (key.includes('fba')) {
            something.by_fba = this.formatAmount(value)
          } else if (key.includes('fbm')) {
            something.by_fbm = this.formatAmount(value)
          } else {
            something.total = this.formatAmount(value)
          }
          break;
        }
        case 'total_promotions':
        case 'total_promotions_by_fba':
        case 'total_promotions_by_fbm': {
          let something = salesList[4];
          if (key.includes('fba')) {
            something.by_fba = this.formatAmount(value)
          } else if (key.includes('fbm')) {
            something.by_fbm = this.formatAmount(value)
          } else {
            something.total = this.formatAmount(value)
          }
          break;
        }
        case 'total_sales':
        case 'total_sales_by_fba':
        case 'total_sales_by_fbm': {
          let something = salesList[1];
          if (key.includes('fba')) {
            something.by_fba = this.formatAmount(value)
          } else if (key.includes('fbm')) {
            something.by_fbm = this.formatAmount(value)
          } else {
            something.total = this.formatAmount(value)
          }
          break;
        }
        case 'total_sale_costs':
        case 'total_sale_costs_by_fba':
        case 'total_sale_costs_by_fbm': {
          let something = salesList[2];
          if (key.includes('fba')) {
            something.by_fba = this.formatAmount(value)
          } else if (key.includes('fbm')) {
            something.by_fbm = this.formatAmount(value)
          } else {
            something.total = this.formatAmount(value)
          }
          break;
        }
        case 'total_units_sold':
        case 'total_units_sold_by_fba':
        case 'total_units_sold_by_fbm': {
          let something = salesList[0];
          if (key.includes('fba')) {
            something.by_fba = value
          } else if (key.includes('fbm')) {
            something.by_fbm = value
          } else {
            something.total = value
          }
          break;
        }
      }
    })

    return salesList
  }

  handleOpenChange = (status) => {
    if (status) {
      this.setState({ isOpenForYear: true })
    } else {
      this.setState({ isOpenForYear: false })
    }
  }

  selectVendorFilter = (vendorId) => {
    const { setVendorNameFilter, setPageNumber, getProducts, getGraphAndAggregateData, startDate, endDate } = this.props;

    setVendorNameFilter(Number(vendorId));
    setPageNumber(1);
    getGraphAndAggregateData(startDate, endDate);
    getProducts();
  }

  clearValue = () => {
    this.setState({
      yearValue: null
    })
  }

  handleOpenChangeForQuarter = (status) => {
    if (status) {
      this.setState({ isOpenForQuarter: true })
    } else {
      this.setState({ isOpenForQuarter: false })
    }
  }

  clearValueForQuarter = () => {
    this.setState({
      yearValueWithQuarter: null
    })
  }

  handleExportAsXslx = () => {
    const { getExportSales, startDate, endDate } = this.props;

    getExportSales({
      startDate,
      endDate,
      withoutPagination: true
    })
      .then(({ products }) => {
        if (!products || !products.length) return;

        const columns = this.columnApi
          .getAllDisplayedColumns()
          .map(({ colDef }) => colDef)
          .filter(({ headerName }) => headerName && headerName !== 'Actions');

        exportAsXlsx({
          gridData: products,
          columns,
          sheetName: 'Sales',
          fileName: `Sales_${Date.now()}`,
        });
      });
  }

  tableColumns = [
    {
      dataIndex: 'Headers',
      title: 'Sales'
    },
    {
      title: 'FBA',
      dataIndex: 'fba'
    },
    {
      title: 'FBM',
      dataIndex: 'fbm'
    },
    {
      title: 'Total',
      dataIndex: 'total'
    }
  ]

  render() {
    const { fetchingForGrid, fetchingForGraphData, combined_data, skus_without_cost, vendors, products, pagination, total_records } = this.props;

    let salesList = [];
    let vendorNamesList = [];
    if (combined_data && (!isEmpty(combined_data))) {
      salesList = this.createSalesListFromData(combined_data);
    }
    if (vendors && vendors.length) {
      vendorNamesList = vendors.map(({ id, name }) => {
        return <Option key={id}>{name}</Option>;
      });
    };

    let columns = [];
    columns.push({
      title: "",
      dataIndex: "name",
      key: "name",
      width: "10rem"
    });

    this.state.task.options.forEach((option, i) => {
      columns.push({
        title: option,
        key: option,
        width: '9rem',
        render: (row, record, index) => {
          if (option == 'FBA') {
            return (
              record?.by_fba
            );
          } else if (option == 'FBM') {
            return record?.by_fbm
          } else {
            return record?.total
          }
        }
      });
    });

    const { chartOptions, groupPeriod, dailyValue, weeklyValue, selectedPeriod, defaultValueForMonth, yearValue, isOpenForYear, quarterValue, isOpenForQuarter, yearValueWithQuarter, current_data_filter } = this.state;
    return (
      <Fragment>
        <div id='mainDivForSalesModule' style={{ height: '100%', marginLeft: '-5px', marginRight: '-5px' }}>
          <PageHeader
            style={{ height: '55px' }}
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
              <Tooltip title='Filter Sales By:'>
                <Select getPopupContainer={trigger => trigger.parentNode} defaultValue={current_data_filter} style={{ width: 110, marginRight: 10 }} onChange={(current_data_filter) => this.setDataFilter({ current_data_filter })}>
                  <Option value="walmart">Walmart</Option>
                  <Option value="amazon">Amazon</Option>
                </Select>
              </Tooltip>,
              <Tooltip key="filterSalesBy" title='Filter Sales By:'>
                <Select getPopupContainer={trigger => trigger.parentNode} key='7' defaultValue={selectedPeriod} style={{ width: 110, marginRight: 10 }} onChange={this.selectPeriod}>
                  <Option key='8' value="daily">Daily</Option>
                  <Option key='9' value="weekly">Weekly</Option>
                  <Option key='10' value="monthly">Monthly</Option>
                  <Option key='11' value="quarterly">Quarterly</Option>
                  <Option key='12' value="yearly">Yearly</Option>
                  <Option key='13' value="custom">Custom</Option>
                </Select>
              </Tooltip>,
              (selectedPeriod === 'daily' || selectedPeriod === 'weekly') && <DatePicker value={selectedPeriod === 'daily' ? dailyValue : (selectedPeriod === 'weekly' && weeklyValue)} allowClear={false} style={{ width: 130, marginRight: 5 }} key='14' onChange={this.setDailyOrWeeklyPeriod} />,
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
                  <Select getPopupContainer={trigger => trigger.parentNode} style={{ width: 65, marginRight: 10 }} defaultValue={quarterValue} onChange={(quarterValue) => this.setQuarter(quarterValue)}>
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
                  <RangePicker allowClear={false} onChange={this.setCustomPeriod} style={{ width: 240, marginRight: 5 }} />
                </div>
              ),
              <Tooltip key="groupGraph" title='Group Graph By::'>
                <Select getPopupContainer={trigger => trigger.parentNode} key='2' value={groupPeriod} style={{ width: 100 }} onChange={this.selectGroupPeriod}>
                  <Option key='3' value='day'>Daily</Option>
                  <Option key='4' value='week'>Weekly</Option>
                  <Option key='5' value='month'>Monthly</Option>
                  <Option key='6' value='year'>Yearly</Option>
                </Select>
              </Tooltip>,
              <Button
                key='export-sale-data'
                onClick={this.handleExportAsXslx}
                type='primary'>
                Export
              </Button>
            ]}
          />

          <div style={{ height: 'calc(100% - 54px)' }}>
            <Row style={{ height: '45%', borderTop: '2px solid' }}>
              <Spin tip='Loading...' spinning={fetchingForGraphData}>
                <Col span={8} style={{ height: '100%' }}>
                  <Table
                    columns={columns}
                    dataSource={salesList.length > 0 ? salesList : this.state.task.options}
                    size="small"
                    bordered
                    pagination={false}
                    style={{ overflowY: 'auto', height: '100%' }}
                  />

                </Col>
                <Col id='containerForGraph' span={16} style={{ height: '100%' }}>
                  <HighchartsReact
                    highcharts={Highcharts}
                    options={chartOptions}
                    constructorType={'stockChart'}
                  />
                </Col>
              </Spin>
            </Row>
            <Row style={{ margin: "20px 10px" }}>
              <b>Missing SKUs Cost</b>: <a href="/react/products?missing-cost=active" target="_blank">{skus_without_cost}</a>
            </Row>

            <Row style={{ height: 'calc(40% - 56px)' }}>
              <Spin tip='Loading...' spinning={fetchingForGrid}>
                <Col style={{ height: '100%' }} span={24}>
                  <div className='ag-theme-balham' style={{ height: 'calc(100% - 20px)' }}>
                    <AgGridReact
                      reactNext={true}
                      onGridReady={this.gridReady}
                      rowSelection='multiple'
                      deltaRowDataMode={false}
                      animateRows={true}
                      columnDefs={current_data_filter === 'walmart' ? this.walmartColumnDefinitions : this.columnDefinitions}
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
      </Fragment>
    );
  }
}

export default SalesAnalysis;
