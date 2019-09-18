import PropTypes from 'prop-types';
import React from 'react';
import { round, find } from 'lodash';
import moment from 'moment';
import { Progress } from 'antd';
import ReactOnRails from 'react-on-rails';
import axios from 'axios';
import { AgGridReact } from 'ag-grid-react';
import customDropDownFilter from './ag-grid/customDropdownFilter';
import Catalog from '../../components/processedMainCatalogs/Grid'
class Grid extends React.Component {
  componentDidMount() {
    const queryString = location.search;
    const fileId = queryString.split('=')[1];
    this.setState({fileId});
  }

  state = {
    fileId: -1    
  }

  componentWillReceiveProps(nextProps){
    const { vendors } = this.props;
    // if ((vendors.length !== nextProps.vendors.length) && (nextProps.vendors.length)){
    //   const vendorsFilter = this.gridApi && this.gridApi.getFilterInstance('vendors');
    //   console.log({vendorsFilter});
    //   vendorsFilter.setModel({
    //     type: 'set',
    //     values: ['Spain', 'Ireland', 'South Africa', 'Australia', 'England']
    //   });
      
    //   this.gridApi.filterManager.onFilterChanged();
    // }
  }

  onPageSizeChange = (current, pageSize) => {
    // const { setPageNumber, setPageSize, getProducts } = this.props;

    // setPageNumber(1);
    // setPageSize(pageSize);
    // getProducts();
  }

  onPageChange = (pageNumber) => {
    // const { setPageNumber, getProducts } = this.props;
    // setPageNumber(pageNumber);
    // getProducts();
  }

  onKeywordFilterChange = _.debounce(function (event) {
    // const { setKeywordFilter, setPageNumber, getProducts, getAggregateDataForProducts } = this.props;
    // const keyword = event.target.value;

    // setKeywordFilter(keyword);
    // setPageNumber(1);
    // getProducts();
    // getAggregateDataForProducts();
  }, 500)

  onSortChange = (params) => {
    // const { setSortOptions, getProducts } = this.props;
    // const sort = params.api.getSortModel();
    // let sortOptions = {};
    // if (sort.length > 0) {
    //   sort.forEach(({ colId, sort }) => {
    //     sortOptions[colId] = sort
    //   });
    // }

    // setSortOptions(sortOptions);
    // getProducts();
  }

  onFilterChange = (params) => {
    const { setPageNumber, setGridFilters, getProducts, getAggregateDataForProducts, vendors } = this.props;
    let filters = params.api.getFilterModel();
    filters = Object.keys(filters).map((key) => {
      let { values } = filters[key];
      if (values.length !== 0) {
        if (key === 'days_of_sale') {
          values = Number(values.sale_days_filter);
        }
        if (key === 'vendors_1') {
          values = Number(values.vendors_filter);
          key = 'vendor_id'
        }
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
    // getAggregateDataForProducts();
    // getProducts();
  }
  refreshGrid = () => {
    const { getProducts } = this.props;
  }

  defaultColDef = {
    singleClickEdit: true,
    resizable: true,
    sortable: true
  }

  gridReady = (params) => {
    window.grid = params;
    this.gridApi = params.api;
    this.columnApi = params.columnApi;
  }

  sendDataForPo = () => {
    console.log('sendDataForPo called')
  }

  exportData = () => {
    console.log('exportData called')
  }

  render() {
    const { fileId } = this.state;
    return (
      <div style={{ height: '100%' }}>
        <Catalog fileId={fileId} pageHeader='Processed Catalogs' {...this.props} />
        <div style={{height:'100px', marginTop:'-180px', textAlign:'center'}}>
          <div style={{ width: '50%', height: '100%', display:'inline-block', marginTop: '20px' }}>
            <Progress percent={100} showInfo={true}/>
            <Progress percent={70} status="active" showInfo={true}/>
            <Progress percent={30} status="exception" showInfo={true}/>
          </div>
        </div>
      </div>
    );
  }
}

export default Grid;



