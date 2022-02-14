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
    name: 'Total Cost Price',
    data: [],
    color: '#1679C1',
    stack: 'sale'
  }, {
    type: 'column',
    name: 'Total Amazon Fees',
    color: '#CF191A',
    data: [],
    stack: 'sale'
  }, {
    type: 'column',
    name: 'Net Profit',
    color: '#16AA3A',
    data: [],
    stack: 'sale'
  }, {
    type: 'column',
    name: 'Total Taxes',
    data: [],
    color: '#D837FF',
    stack: 'sale'
  }, {
    type: 'column',
    name: 'Total Promotions Amount',
    // name: 'Total Promotions Amount' || 'Gross Profit',
    color: '#FA870C',
    data: [],
    stack: 'sale'
  }, {
    type: 'column',
    name: 'Others' || 'Sale Amount',
    data: [],
    color: '#965B33',
    stack: 'sale'
  }, {
    type: 'column',
    name: 'Total Orders',
    data: [],
    color: '#E9AD02',
    stack: 'sale'
  }, {
    type: 'column',
    name: 'Total Sold',
    data: [],
    color: '#26292A',
    stack: 'sale'
  }, {
    type: 'line',
    name: 'Orders',
    data: [],
    color: '#E9AD02',
    stack: 'sale',
    marker: {
      lineWidth: 2,
      lineColor: Highcharts.getOptions().colors[2],
      fillColor: 'white'
    },
    yAxis: 1
  }, {
    type: 'line',
    name: 'Sold',
    data: [],
    color: '#26292A',
    stack: 'sale',
    marker: {
      lineWidth: 2,
      lineColor: Highcharts.getOptions().colors[2],
      fillColor: 'white'
    },
    yAxis: 1
  }
]

let market_filter = 'amazon';
class SalesAnalysis extends React.Component {
  componentDidMount() {
    const { groupPeriod } = this.state;
    const { getProducts, getGraphAndAggregateData, fetchVendorNames, setDates } = this.props;
    const sDate = moment().startOf('month').format('DD/MM/YYYY')
    const eDate = moment().endOf('month').format('DD/MM/YYYY')
    setDates(sDate, eDate);

    getGraphAndAggregateData(sDate, eDate).then(() => {
      const { graph_data } = this.props;
      this.saveGraphData(graph_data);
    });
    getProducts(sDate, eDate).then(() => {
      fetchVendorNames();
    });
  }

  componentDidUpdate() {
    market_filter = this.state.current_marketPlace_filter;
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

    //task: { options: ['Total', 'FBA', 'FBM'], extras: ['Units Sold', "Sale", 'Cost Price', 'Amazon', 'Promotion', 'Others', 'Miscellaneous Charges', 'Prep Fee', 'Gross Profit', 'Net Profit'] },
    task: { options: ['Total', 'FBA', 'FBM'], extras: ['Units Sold', "Sale", 'Cost Price', 'Amazon', 'Promotion', 'Others', 'Miscellaneous Charges', 'Prep Fee', 'Net Profit'] },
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

          let totalSale_amazon = 0, totalSale_walmart = 0, totalSale = 0;
          let formatedString = '';
          this.points.forEach((index, point) => {
            const seriesName = point.series.name;
            const value = point.y;

            if (market_filter === "walmart" && seriesName === "Sale Amount") {
              totalSale_walmart = value;
            }
            else {
              if (seriesName === 'Units Sold' || seriesName === 'Total Orders') {
                formatedString = `${formatedString} ${seriesName}: <b> ${value} </b> <br/>`;
              }
              else if (seriesName === 'Sold' || seriesName === 'Orders') {
                //do nothing because we don't to show these columns in graph
              }
              else {
                totalSale_amazon += value;
                formatedString = `${formatedString} ${seriesName}: <b> $${value.toFixed(2)} </b> <br/>`;
              }
            }
          });
          // const unit = $('input[name=frequency]:checked').val();
          const unit = undefined;
          const dateString = `<br/> <b> ${Highcharts.dateFormat(formats[unit], this.x)} </b>`;

          market_filter === "walmart" ? totalSale = totalSale_walmart : totalSale = totalSale_amazon;
          const saleString = `Total Sale: <b> $${totalSale.toFixed(2)} </b> <br/> <br/>`;

          return `${saleString} ${formatedString} ${dateString}`;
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
            this.series.forEach((index, obj) => {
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
    current_marketPlace_filter: 'amazon'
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
      headerName: 'Prep Fee',
      field: 'additional_fee',
      width: 100,
      sortable: false,
      cellRenderer: (params) => {
        const value = Math.abs(params.value);
        return this.formatAmount(value);
      }
    },
    {
      headerName: 'Shipping Fees',
      width: 120,
      field: 'total_shipping_fee',
      sortable: false,
      sortingOrder: ['desc', 'asc', null],
      cellRenderer: (params) => {
        const value = Math.abs(params.value);
        return this.formatAmount(value)
      }
    },
    {
      headerName: 'Prep Fee',
      field: 'total_packaging_fee',
      width: 120,
      sortable: false,
      sortingOrder: ['desc', 'asc', null],
      cellRenderer: (params) => {
        const value = Math.abs(params.value);
        return this.formatAmount(value);
      }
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

  onPageSizeChange = (current, pageSize) => {
    const { current_marketPlace_filter } = this.state;
    const { setPageNumber, setPageSize, getProducts, getFilteredMarketPlaceProducts, startDate, endDate } = this.props;

    setPageNumber(1);
    setPageSize(pageSize);
    let s_date = moment(startDate, 'DD-MM-YYYY').add(1, 'days').toISOString();
    let e_date = moment(endDate, 'DD-MM-YYYY').add(1, 'days').toISOString();
    s_date = s_date.split('T')[0] + 'T00:00:00.000Z';
    e_date = e_date.split('T')[0] + 'T00:00:00.000Z';

    current_marketPlace_filter === 'walmart' ? getFilteredMarketPlaceProducts(s_date, e_date) : getProducts(startDate, endDate);
  }

  onPageChange = (pageNumber) => {
    const { current_marketPlace_filter } = this.state;
    const { setPageNumber, getProducts, getFilteredMarketPlaceProducts, startDate, endDate } = this.props;
    setPageNumber(pageNumber);

    let s_date = moment(startDate, 'DD-MM-YYYY').add(1, 'days').toISOString();
    let e_date = moment(endDate, 'DD-MM-YYYY').add(1, 'days').toISOString();
    s_date = s_date.split('T')[0] + 'T00:00:00.000Z';
    e_date = e_date.split('T')[0] + 'T00:00:00.000Z';

    current_marketPlace_filter === 'walmart' ? getFilteredMarketPlaceProducts(s_date, e_date) : getProducts(startDate, endDate);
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
    const { current_marketPlace_filter } = this.state;
    const { getProducts, getFilteredMarketPlaceProducts, startDate, endDate } = this.props;

    let s_date = moment(startDate, 'DD-MM-YYYY').add(1, 'days').toISOString();
    let e_date = moment(endDate, 'DD-MM-YYYY').add(1, 'days').toISOString();
    s_date = s_date.split('T')[0] + 'T00:00:00.000Z';
    e_date = e_date.split('T')[0] + 'T00:00:00.000Z';

    current_marketPlace_filter === 'walmart' ? getFilteredMarketPlaceProducts(s_date, e_date) : getProducts(startDate, endDate);
  }

  defaultColDef = {
    singleClickEdit: true,
    resizable: true
  }

  gridReady = (params) => {
    const { current_marketPlace_filter } = this.state;
    window.grid = params;
    this.gridApi = params.api;
    this.columnApi = params.columnApi;
    if (current_marketPlace_filter === 'amazon') {
      this.columnApi?.setColumnVisible('total_shipping_fee', false);
      this.columnApi?.setColumnVisible('total_packaging_fee', false);
    }
  }

  selectGroupPeriod = (groupPeriod) => {
    this.setState({ groupPeriod });
    const { graph_data } = this.props;
    const { current_marketPlace_filter } = this.state;

    if (current_marketPlace_filter === 'walmart') {
      const {
        amazon_fee,
        gross_profit,
        net_profit,
        orders,
        sale_amount,
        sale_cost_price,
        taxes,
        units_sold
      } = graph_data;

      const mapped_graph_data = {
        total_sale_cost_price: sale_cost_price,
        total_net_profit: net_profit,
        total_amazon_fee: amazon_fee,
        total_taxes: taxes,
        total_promotions: gross_profit,
        total_orders: orders,
        total_other_finances: sale_amount,
        total_units_sold: units_sold,
      }
      this.saveGraphData(mapped_graph_data, groupPeriod);
    }
    else {
      this.saveGraphData(graph_data, groupPeriod);
    }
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
    const { selectedPeriod, current_marketPlace_filter } = this.state;
    const { setDates } = this.props;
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

    this.setMarketPlaceFilter({ current_marketPlace_filter, sDate, eDate });
  }

  setWeeklyPeriod = (weeklyPeriod) => {
    console.log({ weeklyPeriod });
  }

  setMonthlyPeriod = (monthlyPeriod) => {
    const { setDates } = this.props;
    const { current_marketPlace_filter } = this.state;

    let sDate = moment(monthlyPeriod).startOf('month').format('DD/MM/YYYY')
    let eDate = moment(monthlyPeriod).endOf('month').format('DD/MM/YYYY')

    setDates(sDate, eDate);
    this.setState({
      groupPeriod: 'day'
    });

    this.setMarketPlaceFilter({ current_marketPlace_filter, sDate, eDate });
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
      } = graphData;

      const { current_marketPlace_filter } = this.state;

      this.setState({
        chartOptions: {
          series: [
            { data: total_sale_cost_price, name: 'Total Cost Price', color: '#1679C1', dataGrouping: { forced: true, units: [[groupPeriod, [1]]] } },
            { data: total_amazon_fee, name: 'Total Amazon Fees', color: '#CF191A', dataGrouping: { forced: true, units: [[groupPeriod, [1]]] } },
            { data: total_net_profit, name: 'Net Profit', color: '#16AA3A', dataGrouping: { forced: true, units: [[groupPeriod, [1]]] } },
            { data: total_taxes, name: 'Total Taxes', color: '#D837FF', dataGrouping: { forced: true, units: [[groupPeriod, [1]]] } },
            current_marketPlace_filter === 'amazon' && {
              data: total_promotions,
              name: 'Total Promotions Amount',
              //   name: current_marketPlace_filter === 'amazon' ? 'Total Promotions Amount' : 'Gross Profit',
              color: '#FA870C', dataGrouping: { forced: true, units: [[groupPeriod, [1]]] }
            },
            {
              data: total_other_finances,
              name: current_marketPlace_filter === 'amazon' ? 'Others' : 'Sale Amount',
              color: '#965B33', dataGrouping: { forced: true, units: [[groupPeriod, [1]]] }
            },
            { data: total_orders, name: 'Total Orders', color: '#E9AD02', dataGrouping: { forced: true, units: [[groupPeriod, [1]]] } },
            { data: total_units_sold, name: 'Units Sold', color: '#26292A', dataGrouping: { forced: true, units: [[groupPeriod, [1]]] } },
            { data: total_orders, name: 'Orders', color: '#E9AD02', dataGrouping: { forced: true, units: [[groupPeriod, [1]]] } },
            { data: total_units_sold, name: 'Sold', color: '#26292A', dataGrouping: { forced: true, units: [[groupPeriod, [1]]] } },
          ]
        }
      });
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
    const { setDates } = this.props;
    const { current_marketPlace_filter } = this.state;

    const sDate = moment(yearlyPeriod).startOf('year').format('DD/MM/YYYY')
    const eDate = moment(yearlyPeriod).endOf('year').format('DD/MM/YYYY')
    setDates(sDate, eDate);

    this.setMarketPlaceFilter({ current_marketPlace_filter, sDate, eDate });
  }

  setMarketPlaceFilter = ({ current_marketPlace_filter: currentMarketPlace, sDate, eDate }) => {
    const { getGraphAndAggregateData, getProducts, setPageNumber, getFilteredMarketPlaceData, getFilteredMarketPlaceProducts, startDate, endDate } = this.props;
    const { current_marketPlace_filter } = this.state;
    setPageNumber(1);
    if (sDate === undefined) {
      sDate = startDate;
    }
    if (eDate === undefined) {
      eDate = endDate;
    }

    if (current_marketPlace_filter !== currentMarketPlace && (currentMarketPlace === 'walmart' || currentMarketPlace === 'amazon')) {
      this.setState({ current_marketPlace_filter: currentMarketPlace })
    }

    if (currentMarketPlace === 'walmart') {
      let s_date = moment(sDate, 'DD-MM-YYYY').add(1, 'days').toISOString();
      let e_date = moment(eDate, 'DD-MM-YYYY').add(1, 'days').toISOString();

      s_date = s_date.split('T')[0] + 'T00:00:00.000Z';
      e_date = e_date.split('T')[0] + 'T00:00:00.000Z';

      this.columnApi.setColumnVisible('others', false);
      this.columnApi.setColumnVisible('promotions', false);
      this.columnApi.setColumnVisible('additional_fee', false);
      this.columnApi.setColumnVisible('total_shipping_fee', true);
      this.columnApi.setColumnVisible('total_packaging_fee', true);
      this.columnApi.setColumnVisible('asin', false);
      this.columnApi.setColumnVisible('fulfillable_quantity', false);

      getFilteredMarketPlaceData(s_date, e_date).then((res) => {
        const { payload } = res || {};
        const { data } = payload || {};
        const { graphData } = data || {};
        const {
          amazon_fee,
          gross_profit,
          net_profit,
          orders,
          sale_amount,
          sale_cost_price,
          taxes,
          units_sold
        } = graphData;

        const mapped_graph_data = {
          total_sale_cost_price: sale_cost_price,
          total_net_profit: net_profit,
          total_amazon_fee: amazon_fee,
          total_taxes: taxes,
          total_promotions: gross_profit,
          total_orders: orders,
          total_other_finances: sale_amount,
          total_units_sold: units_sold,
        }
        this.saveGraphData(mapped_graph_data);
        getFilteredMarketPlaceProducts(s_date, e_date);
      });
    }
    else if (currentMarketPlace === 'amazon') {
      this.columnApi.setColumnVisible('others', true);
      this.columnApi.setColumnVisible('promotions', true);
      this.columnApi.setColumnVisible('additional_fee', true);
      this.columnApi.setColumnVisible('total_shipping_fee', false);
      this.columnApi.setColumnVisible('total_packaging_fee', false);
      this.columnApi.setColumnVisible('asin', true);
      this.columnApi.setColumnVisible('fulfillable_quantity', true);

      getGraphAndAggregateData(sDate, eDate).then(() => {
        const { graph_data } = this.props;
        this.saveGraphData(graph_data);
      });
      getProducts(sDate, eDate);
    }
  }

  getGraphDataForYear = (quarterValue, quarterlyPeriod) => {
    const { setDates } = this.props;
    let sDate, eDate, sDate_monthInc = 0, eDate_monthInc = 0;
    if (quarterValue === 'q1') {
      sDate = moment(quarterlyPeriod).startOf('year').format('DD/MM/YYYY')
      eDate_monthInc = 2;
    } else if (quarterValue === 'q2') {
      sDate_monthInc = 3;
      eDate_monthInc = 5;
    } else if (quarterValue === 'q3') {
      sDate_monthInc = 6;
      eDate_monthInc = 8;
    } else if (quarterValue === 'q4') {
      sDate_monthInc = 9;
      eDate_monthInc = 11;
    }

    if (sDate_monthInc !== 0) {
      sDate = moment(quarterlyPeriod).startOf('year').add(sDate_monthInc, 'months').startOf('month').format('DD/MM/YYYY')
    }
    eDate = moment(quarterlyPeriod).startOf('year').add(eDate_monthInc, 'months').endOf('month').format('DD/MM/YYYY')

    setDates(sDate, eDate);
    this.setState({
      groupPeriod: 'month'
    });

    const { current_marketPlace_filter } = this.state;
    this.setMarketPlaceFilter({ current_marketPlace_filter, sDate, eDate });
  }

  setCustomPeriod = (customPeriod) => {
    const { setDates } = this.props;
    const { current_marketPlace_filter } = this.state;
    const sDate = moment(customPeriod[0]).format('DD/MM/YYYY');
    const eDate = moment(customPeriod[1]).format('DD/MM/YYYY');
    setDates(sDate, eDate);

    this.setMarketPlaceFilter({ current_marketPlace_filter, sDate, eDate });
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
        total: 0,
        by_fba: 0,
        by_fbm: 0
      },
      {
        name: 'Sale',
        total: '$0',
        by_fba: '$0',
        by_fbm: '$0'
      },
      {
        name: 'Cost Price',
        total: '$0',
        by_fba: '$0',
        by_fbm: '$0'
      },
      {
        name: 'Amazon',
        total: '$0',
        by_fba: '$0',
        by_fbm: '$0'
      },
      {
        name: 'Promotions',
        total: '$0',
        by_fba: '$0',
        by_fbm: '$0'
      },
      {
        name: 'Others',
        total: '$0',
        by_fba: '$0',
        by_fbm: '$0'
      },
      {
        name: 'Miscellaneous Charges',
        total: '$0',
        by_fba: '$0',
        by_fbm: '$0'
      },
      {
        name: 'Prep Fee',
        total: '$0',
        by_fba: '$0',
        by_fbm: '$0'
      },
      // {
      //   name: 'Gross Profit',
      //   total: '$0',
      //   by_fba: '$0',
      //   by_fbm: '$0'
      // },
      {
        name: 'Net Profit',
        total: '$0',
        by_fba: '$0',
        by_fbm: '$0'
      },
    ];

    const { current_marketPlace_filter } = this.state;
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
            if (current_marketPlace_filter === 'walmart') {
              something.by_fbm = this.formatAmount(value)
            }
          }
          break;
        }
        // case 'total_gross_profit':
        // case 'total_gross_profit_by_fba':
        // case 'total_gross_profit_by_fbm': {
        //   let something = salesList[8];
        //   if (key.includes('fba')) {
        //     something.by_fba = this.formatAmount(value)
        //   } else if (key.includes('fbm')) {
        //     something.by_fbm = this.formatAmount(value)
        //   } else {
        //     something.total = this.formatAmount(value)
        //     if (current_marketPlace_filter === 'walmart') {
        //       something.by_fbm = this.formatAmount(value)
        //     }
        //   }
        //   break;
        // }
        case 'total_net_profit':
        case 'total_net_profit_by_fba':
        case 'total_net_profit_by_fbm': {
          let something = salesList[8];
          if (key.includes('fba')) {
            something.by_fba = this.formatAmount(value)
          } else if (key.includes('fbm')) {
            something.by_fbm = this.formatAmount(value)
          } else {
            something.total = this.formatAmount(value)
            if (current_marketPlace_filter === 'walmart') {
              something.by_fbm = this.formatAmount(value)
            }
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
            if (current_marketPlace_filter === 'walmart') {
              something.by_fbm = this.formatAmount(value * -1)
            }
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
            if (current_marketPlace_filter === 'walmart') {
              something.by_fbm = this.formatAmount(value * -1)
            }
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
            if (current_marketPlace_filter === 'walmart') {
              something.by_fbm = this.formatAmount(value)
            }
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
            if (current_marketPlace_filter === 'walmart') {
              something.by_fbm = this.formatAmount(value)
            }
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
            if (current_marketPlace_filter === 'walmart') {
              something.by_fbm = this.formatAmount(value)
            }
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
            if (current_marketPlace_filter === 'walmart') {
              something.by_fbm = this.formatAmount(value)
            }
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
            if (current_marketPlace_filter === 'walmart') {
              something.by_fbm = value
            }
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

    const { chartOptions, groupPeriod, dailyValue, weeklyValue, selectedPeriod, defaultValueForMonth, yearValue, isOpenForYear, quarterValue, isOpenForQuarter, yearValueWithQuarter, current_marketPlace_filter } = this.state;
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
                <Select getPopupContainer={trigger => trigger.parentNode} defaultValue={current_marketPlace_filter} style={{ width: 110, marginRight: 10 }} onChange={(current_marketPlace_filter) => this.setMarketPlaceFilter({ current_marketPlace_filter })}>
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
            {current_marketPlace_filter === 'amazon' ?
              <Row style={{ margin: "20px 10px" }}>
                <b>Missing SKUs Cost</b>: <a href="/react/products?missing-cost=active" target="_blank">{skus_without_cost}</a>
              </Row>
              :
              <Row style={{ margin: "20px 10px" }}>
                <b>Missing SKUs Cost</b>: {skus_without_cost}
              </Row>
            }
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
      </Fragment>
    );
  }
}

export default SalesAnalysis;
